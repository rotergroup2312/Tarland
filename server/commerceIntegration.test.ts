import test from 'node:test';
import assert from 'node:assert/strict';
import type { NextFunction, Request, Response } from 'express';
import { getMemoryStore, initDatabase } from './db.ts';
import {
  getFeatureFlags,
  invalidateFeatureFlagsCache,
  requireFeatureFlag,
  updateFeatureFlagsWithAudit,
} from './featureFlags.ts';
import {
  addCartItemServer,
  createPendingCheckoutOrder,
  listCustomerAccountsAdmin,
  markCheckoutOrderOutcomeIdempotent,
  mergeCustomerWishlistTours,
  mergeGuestCartIntoCustomerServer,
  registerCustomerAccount,
  toggleCustomerWishlistTour,
  updateCartItemServer,
} from './commerce.ts';

function createMockRes() {
  const state: { statusCode: number; body: unknown } = { statusCode: 200, body: null };
  const res = {
    status(code: number) {
      state.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      state.body = payload;
      return this;
    },
  } as unknown as Response;
  return { res, state };
}

test('backend feature flags default to ON, block routes with 403 FEATURE_DISABLED when toggled OFF, and record audit logs', async () => {
  await initDatabase();
  const store = getMemoryStore();
  store.featureFlags = {
    cartEnabled: true,
    cardPaymentEnabled: true,
    wishlistEnabled: true,
    loadingScreenEnabled: true,
  };
  store.featureFlagAuditLogs = [];
  invalidateFeatureFlagsCache();

  const initial = await getFeatureFlags();
  assert.deepEqual(initial, {
    cartEnabled: true,
    cardPaymentEnabled: true,
    wishlistEnabled: true,
    loadingScreenEnabled: true,
  });

  const middleware = requireFeatureFlag('cartEnabled');
  const { res: resInitial } = createMockRes();
  let nextCalledInitial = false;
  await middleware({} as Request, resInitial, (() => {
    nextCalledInitial = true;
  }) as NextFunction);
  assert.equal(nextCalledInitial, true);

  // Admin toggles cartEnabled, wishlistEnabled, and loadingScreenEnabled OFF -> audit log written + middleware blocks with 403
  const disabled = await updateFeatureFlagsWithAudit(
    { cartEnabled: false, wishlistEnabled: false, loadingScreenEnabled: false },
    { uid: 'adm-1', email: 'super@mytravel.az', role: 'super_admin' }
  );
  assert.equal(disabled.flags.cartEnabled, false);
  assert.equal(disabled.flags.wishlistEnabled, false);
  assert.equal(disabled.flags.loadingScreenEnabled, false);
  assert.equal(disabled.flags.cardPaymentEnabled, true);
  assert.equal(disabled.auditLogs.length, 3);
  assert.equal(disabled.auditLogs[0].changedByEmail, 'super@mytravel.az');

  const { res: resOff, state: stateOff } = createMockRes();
  let nextCalledOff = false;
  await middleware({} as Request, resOff, (() => {
    nextCalledOff = true;
  }) as NextFunction);
  assert.equal(nextCalledOff, false);
  assert.equal(stateOff.statusCode, 403);
  assert.equal((stateOff.body as { code?: string }).code, 'FEATURE_DISABLED');

  // Re-enabling cartEnabled and loadingScreenEnabled ON reflects immediately
  const reEnabled = await updateFeatureFlagsWithAudit(
    { cartEnabled: true, loadingScreenEnabled: true },
    { uid: 'adm-1', email: 'super@mytravel.az', role: 'super_admin' }
  );
  assert.equal(reEnabled.flags.cartEnabled, true);
  assert.equal(reEnabled.flags.loadingScreenEnabled, true);
  const { res: resOn } = createMockRes();
  let nextCalledOn = false;
  await middleware({} as Request, resOn, (() => {
    nextCalledOn = true;
  }) as NextFunction);
  assert.equal(nextCalledOn, true);
});

test('server cart enforces capacity, merges guest cart & wishlist on customer sign-in, and webhook is idempotent', async () => {
  await initDatabase();
  const store = getMemoryStore();
  const firstTour = store.tours.find((t) => !t.isDeleted && t.status === 'published');
  assert.ok(firstTour, 'Expected at least one seeded published tour');

  // Set explicit test capacity = 5 spots on tour
  firstTour.availableSpots = 5;
  const tourId = firstTour.id;
  const travelDate = firstTour.departureDates[0] || '2026-06-15';

  // Register customer
  const customer = await registerCustomerAccount({
    fullName: 'Leyla Qasımova',
    email: `leyla.${Date.now()}@mytravel.az`,
    phone: '+994501112233',
    password: 'Password123!',
  });

  // Guest wishlist merges cleanly with DB customer wishlist
  await toggleCustomerWishlistTour(customer.id, tourId);
  const mergedWishlist = await mergeCustomerWishlistTours(customer.id, [tourId]);
  assert.deepEqual(mergedWishlist, [tourId]);

  // Guest cart adds 2 guests, rejects exceeding 5 spots
  const guestSession = `gst-test-${Date.now()}`;
  const guestCart = await addCartItemServer(
    { guestSessionId: guestSession },
    { tourId, travelDate, guests: 2, quantity: 1 }
  );
  assert.equal(guestCart.items.length, 1);
  assert.equal(guestCart.subtotal, firstTour.price * 2);

  await assert.rejects(
    () => updateCartItemServer({ guestSessionId: guestSession }, guestCart.items[0].id, { guests: 9 }),
    /maksimum yer/i
  );

  // Merge guest cart into customer account
  const mergedCart = await mergeGuestCartIntoCustomerServer(customer.id, guestSession, []);
  assert.equal(mergedCart.items.length, 1);
  assert.equal(mergedCart.totalGuests, 2);

  // Create pending Stripe checkout order
  const order = await createPendingCheckoutOrder({
    customerId: customer.id,
    customerName: customer.fullName,
    customerEmail: customer.email,
    customerPhone: '+994501112233',
    rawItems: [{ tourId, travelDate, guests: 2, quantity: 1 }],
    currency: 'AZN',
  });
  assert.equal(order.status, 'pending_payment');
  assert.equal(order.subtotal, firstTour.price * 2);

  // First webhook event marks paid and decrements spots from 5 -> 3 and clears customer cart
  const eventId = `evt_test_${Date.now()}`;
  const firstOutcome = await markCheckoutOrderOutcomeIdempotent({
    eventId,
    eventType: 'checkout.session.completed',
    orderId: order.id,
    outcome: 'paid',
    stripeSessionId: 'cs_test_123',
    stripePaymentIntentId: 'pi_test_123',
  });
  assert.equal(firstOutcome.duplicate, false);
  assert.equal(firstOutcome.order?.status, 'paid');
  assert.equal(store.tours.find((t) => t.id === tourId)?.availableSpots, 3);

  // Duplicate webhook replay with same eventId must NOT decrement again!
  const replayOutcome = await markCheckoutOrderOutcomeIdempotent({
    eventId,
    eventType: 'checkout.session.completed',
    orderId: order.id,
    outcome: 'paid',
    stripeSessionId: 'cs_test_123',
    stripePaymentIntentId: 'pi_test_123',
  });
  assert.equal(replayOutcome.duplicate, true);
  assert.equal(store.tours.find((t) => t.id === tourId)?.availableSpots, 3);

  // Admin customer listing omits passwordHash
  const adminCustomers = await listCustomerAccountsAdmin();
  const listed = adminCustomers.find((c) => c.id === customer.id);
  assert.ok(listed);
  assert.equal(listed.email, customer.email);
  assert.equal('passwordHash' in listed, false);
});
