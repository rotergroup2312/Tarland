import type { RowDataPacket } from 'mysql2/promise';
import type {
  CartSummary,
  CheckoutOrder,
  CheckoutOrderItem,
  CheckoutOrderStatus,
  CustomerUser,
  PaymentTransaction,
  RawCartItemInput,
  Tour,
} from '../src/types/tarland.ts';
import {
  computeCartPricing,
  getTourAvailableSpots,
  mergeGuestCartItems,
  mergeGuestWishlistIds,
  toStripeMinorAmount,
} from '../src/utils/commerceLogic.ts';
import { createSafeId, getLocalized } from '../src/utils/tarlandLogic.ts';
import { hashPassword, verifyPassword } from './auth.ts';
import { getActivePool, getMemoryStore, type CustomerRecord } from './db.ts';

function parseJson<T>(raw: unknown): T {
  return typeof raw === 'string' ? (JSON.parse(raw) as T) : (raw as T);
}

function toIso(raw: unknown): string {
  if (!raw) return new Date().toISOString();
  if (raw instanceof Date) return raw.toISOString();
  return String(raw);
}

export async function listActiveTours(): Promise<Tour[]> {
  const pool = getActivePool();
  if (!pool) {
    return getMemoryStore().tours.filter((t) => !t.isDeleted && t.status === 'published');
  }
  const [rows] = await pool.execute<RowDataPacket[]>(
    "SELECT available_spots, data_json FROM tours WHERE is_deleted = 0 AND status = 'published'"
  );
  return rows.map((r) => {
    const t = parseJson<Tour>(r.data_json);
    if (r.available_spots !== null && r.available_spots !== undefined) {
      t.availableSpots = Number(r.available_spots);
    }
    return t;
  });
}

// ==================== CUSTOMER AUTH ====================
export async function findCustomerByEmail(email: string): Promise<CustomerRecord | null> {
  const cleanEmail = email.trim().toLowerCase();
  const pool = getActivePool();
  if (!pool) {
    return getMemoryStore().customers.find((c) => c.email.toLowerCase() === cleanEmail) || null;
  }
  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT id, email, full_name, phone, password_hash, active, created_at FROM customers WHERE email = ? LIMIT 1',
    [cleanEmail]
  );
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: String(r.id),
    email: String(r.email),
    fullName: String(r.full_name),
    phone: r.phone ? String(r.phone) : undefined,
    passwordHash: String(r.password_hash),
    active: Boolean(r.active),
    createdAt: toIso(r.created_at),
  };
}

export async function registerCustomerAccount(input: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}): Promise<CustomerUser> {
  const cleanEmail = input.email.trim().toLowerCase();
  const existing = await findCustomerByEmail(cleanEmail);
  if (existing) {
    throw new Error('Bu e-poçt ünvanı ilə artıq müştəri hesabı mövcuddur.');
  }

  const record: CustomerRecord = {
    id: createSafeId('cus'),
    email: cleanEmail,
    fullName: input.fullName.trim(),
    phone: input.phone?.trim() || undefined,
    passwordHash: hashPassword(input.password),
    active: true,
    createdAt: new Date().toISOString(),
  };

  const pool = getActivePool();
  if (!pool) {
    getMemoryStore().customers.unshift(record);
  } else {
    await pool.execute(
      `INSERT INTO customers (id, email, full_name, phone, password_hash, active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [record.id, record.email, record.fullName, record.phone || null, record.passwordHash]
    );
  }

  const { passwordHash: _omitted, ...safe } = record;
  return safe;
}

export async function authenticateCustomerAccount(
  email: string,
  password: string
): Promise<CustomerUser | null> {
  const record = await findCustomerByEmail(email);
  if (!record || !record.active) return null;
  if (!verifyPassword(password, record.passwordHash)) return null;
  const { passwordHash: _omitted, ...safe } = record;
  return safe;
}

export async function listCustomerAccountsAdmin(): Promise<CustomerUser[]> {
  const pool = getActivePool();
  if (!pool) {
    return getMemoryStore().customers.map(({ passwordHash: _omitted, ...safe }) => safe);
  }
  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT id, email, full_name, phone, active, created_at FROM customers ORDER BY created_at DESC LIMIT 200'
  );
  return rows.map((r) => ({
    id: String(r.id),
    email: String(r.email),
    fullName: String(r.full_name),
    phone: r.phone ? String(r.phone) : undefined,
    active: Boolean(r.active),
    createdAt: toIso(r.created_at),
  }));
}

// ==================== WISHLIST (DB PERSISTENCE) ====================
export async function getCustomerWishlistTourIds(customerId: string): Promise<string[]> {
  const pool = getActivePool();
  if (!pool) {
    return [...(getMemoryStore().wishlists.get(customerId) || [])];
  }
  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT tour_id FROM customer_wishlists WHERE customer_id = ? ORDER BY created_at DESC',
    [customerId]
  );
  return rows.map((r) => String(r.tour_id));
}

export async function toggleCustomerWishlistTour(
  customerId: string,
  tourId: string
): Promise<{ tourIds: string[]; added: boolean }> {
  const activeTours = await listActiveTours();
  if (!activeTours.some((t) => t.id === tourId)) {
    throw new Error('Seçilən tur tapılmadı.');
  }

  const pool = getActivePool();
  if (!pool) {
    const store = getMemoryStore();
    const current = store.wishlists.get(customerId) || [];
    const exists = current.includes(tourId);
    const next = exists ? current.filter((id) => id !== tourId) : [tourId, ...current];
    store.wishlists.set(customerId, next);
    return { tourIds: next, added: !exists };
  }

  const [existing] = await pool.execute<RowDataPacket[]>(
    'SELECT tour_id FROM customer_wishlists WHERE customer_id = ? AND tour_id = ? LIMIT 1',
    [customerId, tourId]
  );
  let added = false;
  if (existing.length > 0) {
    await pool.execute(
      'DELETE FROM customer_wishlists WHERE customer_id = ? AND tour_id = ?',
      [customerId, tourId]
    );
  } else {
    await pool.execute(
      'INSERT IGNORE INTO customer_wishlists (customer_id, tour_id) VALUES (?, ?)',
      [customerId, tourId]
    );
    added = true;
  }

  const tourIds = await getCustomerWishlistTourIds(customerId);
  return { tourIds, added };
}

export async function mergeCustomerWishlistTours(
  customerId: string,
  guestTourIds: string[]
): Promise<string[]> {
  const activeTours = await listActiveTours();
  const validSet = new Set(activeTours.map((t) => t.id));
  const cleanGuest = guestTourIds.filter((id) => validSet.has(id));
  const current = await getCustomerWishlistTourIds(customerId);
  const merged = mergeGuestWishlistIds(cleanGuest, current);

  const pool = getActivePool();
  if (!pool) {
    getMemoryStore().wishlists.set(customerId, merged);
    return merged;
  }

  for (const tourId of merged) {
    await pool.execute(
      'INSERT IGNORE INTO customer_wishlists (customer_id, tour_id) VALUES (?, ?)',
      [customerId, tourId]
    );
  }
  return getCustomerWishlistTourIds(customerId);
}

// ==================== SERVER CART (CUSTOMER + GUEST SESSION) ====================
interface CartOwner {
  customerId?: string | null;
  guestSessionId?: string | null;
}

function ownerMemoryKey(owner: CartOwner): string | null {
  if (owner.customerId) return `cus:${owner.customerId}`;
  if (owner.guestSessionId) return `gst:${owner.guestSessionId}`;
  return null;
}

async function getOrCreateCartId(owner: CartOwner): Promise<string> {
  const pool = getActivePool();
  if (!pool) {
    const key = ownerMemoryKey(owner);
    if (!key) throw new Error('Səbət sessiyası tapılmadı.');
    const store = getMemoryStore();
    const existing = store.carts.get(key);
    if (existing && existing.status === 'active') return existing.id;
    const id = createSafeId('crt');
    store.carts.set(key, {
      id,
      customerId: owner.customerId || null,
      guestSessionId: owner.guestSessionId || null,
      status: 'active',
      items: [],
      updatedAt: new Date().toISOString(),
    });
    return id;
  }

  if (owner.customerId) {
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT id FROM carts WHERE customer_id = ? AND status = 'active' LIMIT 1",
      [owner.customerId]
    );
    if (rows.length > 0) return String(rows[0].id);
    const id = createSafeId('crt');
    await pool.execute(
      `INSERT INTO carts (id, customer_id, guest_session_id, status) VALUES (?, ?, NULL, 'active')`,
      [id, owner.customerId]
    );
    return id;
  }

  if (!owner.guestSessionId) throw new Error('Səbət sessiyası tapılmadı.');
  const [rows] = await pool.execute<RowDataPacket[]>(
    "SELECT id FROM carts WHERE guest_session_id = ? AND status = 'active' LIMIT 1",
    [owner.guestSessionId]
  );
  if (rows.length > 0) return String(rows[0].id);
  const id = createSafeId('crt');
  await pool.execute(
    `INSERT INTO carts (id, customer_id, guest_session_id, status) VALUES (?, NULL, ?, 'active')`,
    [id, owner.guestSessionId]
  );
  return id;
}

async function loadRawCartItems(owner: CartOwner): Promise<Array<RawCartItemInput & { id: string }>> {
  const pool = getActivePool();
  if (!pool) {
    const key = ownerMemoryKey(owner);
    if (!key) return [];
    const cart = getMemoryStore().carts.get(key);
    if (!cart || cart.status !== 'active') return [];
    return [...cart.items];
  }

  let cartId: string | null = null;
  if (owner.customerId) {
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT id FROM carts WHERE customer_id = ? AND status = 'active' LIMIT 1",
      [owner.customerId]
    );
    cartId = rows[0] ? String(rows[0].id) : null;
  } else if (owner.guestSessionId) {
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT id FROM carts WHERE guest_session_id = ? AND status = 'active' LIMIT 1",
      [owner.guestSessionId]
    );
    cartId = rows[0] ? String(rows[0].id) : null;
  }

  if (!cartId) return [];
  const [itemRows] = await pool.execute<RowDataPacket[]>(
    'SELECT id, tour_id, travel_date, guests, quantity FROM cart_items WHERE cart_id = ? ORDER BY created_at ASC',
    [cartId]
  );
  return itemRows.map((r) => ({
    id: String(r.id),
    tourId: String(r.tour_id),
    travelDate: String(r.travel_date),
    guests: Number(r.guests),
    quantity: Number(r.quantity),
  }));
}

async function saveRawCartItems(
  owner: CartOwner,
  items: Array<RawCartItemInput & { id: string }>
): Promise<void> {
  const cartId = await getOrCreateCartId(owner);
  const pool = getActivePool();
  if (!pool) {
    const key = ownerMemoryKey(owner)!;
    const store = getMemoryStore();
    store.carts.set(key, {
      id: cartId,
      customerId: owner.customerId || null,
      guestSessionId: owner.guestSessionId || null,
      status: 'active',
      items,
      updatedAt: new Date().toISOString(),
    });
    return;
  }

  await pool.execute('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
  for (const item of items) {
    await pool.execute(
      `INSERT INTO cart_items (id, cart_id, tour_id, travel_date, guests, quantity)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [item.id, cartId, item.tourId, item.travelDate, item.guests, item.quantity ?? 1]
    );
  }
}

export async function getValidatedCartSummary(
  owner: CartOwner,
  currency = 'AZN'
): Promise<CartSummary> {
  const [tours, rawItems] = await Promise.all([listActiveTours(), loadRawCartItems(owner)]);
  return computeCartPricing(rawItems, tours, currency).summary;
}

export async function addCartItemServer(
  owner: CartOwner,
  input: RawCartItemInput,
  currency = 'AZN'
): Promise<CartSummary> {
  const tours = await listActiveTours();
  const tour = tours.find((t) => t.id === input.tourId);
  if (!tour) {
    throw new Error('Seçilən tur tapılmadı və ya dərc olunmayıb.');
  }

  const maxSpots = getTourAvailableSpots(tour);
  const travelDate = input.travelDate.trim() || tour.departureDates[0] || '';
  const current = await loadRawCartItems(owner);
  const existingIdx = current.findIndex(
    (item) => item.tourId === input.tourId && item.travelDate === travelDate
  );

  const reqGuests = Math.max(1, Math.floor(input.guests));
  const reqQty = Math.max(1, Math.floor(input.quantity || 1));

  if (existingIdx >= 0) {
    const existing = current[existingIdx];
    const combinedSeats = existing.guests * (existing.quantity || 1) + reqGuests * reqQty;
    if (combinedSeats > maxSpots) {
      throw new Error(`Bu tur üçün mövcud maksimum yer sayı: ${maxSpots}.`);
    }
    current[existingIdx] = {
      ...existing,
      guests: combinedSeats,
      quantity: 1,
    };
  } else {
    if (reqGuests * reqQty > maxSpots) {
      throw new Error(`Bu tur üçün mövcud maksimum yer sayı: ${maxSpots}.`);
    }
    current.push({
      id: createSafeId('ci'),
      tourId: tour.id,
      travelDate,
      guests: reqGuests,
      quantity: reqQty,
    });
  }

  await saveRawCartItems(owner, current);
  return computeCartPricing(current, tours, currency).summary;
}

export async function updateCartItemServer(
  owner: CartOwner,
  itemId: string,
  patch: { guests?: number; quantity?: number; travelDate?: string },
  currency = 'AZN'
): Promise<CartSummary> {
  const tours = await listActiveTours();
  const current = await loadRawCartItems(owner);
  const idx = current.findIndex((i) => i.id === itemId);
  if (idx < 0) {
    throw new Error('Səbət kalemi tapılmadı.');
  }

  const target = current[idx];
  const tour = tours.find((t) => t.id === target.tourId);
  if (!tour) {
    throw new Error('Seçilən tur artıq aktiv deyil.');
  }

  const nextGuests = patch.guests != null ? Math.max(1, Math.floor(patch.guests)) : target.guests;
  const nextQty = patch.quantity != null ? Math.max(1, Math.floor(patch.quantity)) : target.quantity || 1;
  const maxSpots = getTourAvailableSpots(tour);
  if (nextGuests * nextQty > maxSpots) {
    throw new Error(`Bu tur üçün mövcud maksimum yer sayı: ${maxSpots}.`);
  }

  current[idx] = {
    ...target,
    guests: nextGuests,
    quantity: nextQty,
    travelDate: patch.travelDate?.trim() || target.travelDate,
  };

  await saveRawCartItems(owner, current);
  return computeCartPricing(current, tours, currency).summary;
}

export async function removeCartItemServer(
  owner: CartOwner,
  itemId: string,
  currency = 'AZN'
): Promise<CartSummary> {
  const tours = await listActiveTours();
  const current = await loadRawCartItems(owner);
  const next = current.filter((i) => i.id !== itemId);
  await saveRawCartItems(owner, next);
  return computeCartPricing(next, tours, currency).summary;
}

export async function mergeGuestCartIntoCustomerServer(
  customerId: string,
  guestSessionId?: string | null,
  clientGuestItems: RawCartItemInput[] = [],
  currency = 'AZN'
): Promise<CartSummary> {
  const tours = await listActiveTours();
  const [accountItems, serverGuestItems] = await Promise.all([
    loadRawCartItems({ customerId }),
    guestSessionId ? loadRawCartItems({ guestSessionId }) : Promise.resolve([]),
  ]);

  const combinedGuest = [...serverGuestItems, ...clientGuestItems];
  const merged = mergeGuestCartItems(combinedGuest, accountItems, tours).map((item) => ({
    ...item,
    id: item.id || createSafeId('ci'),
  }));

  await saveRawCartItems({ customerId }, merged);
  if (guestSessionId) {
    await saveRawCartItems({ guestSessionId }, []);
  }
  return computeCartPricing(merged, tours, currency).summary;
}

export async function clearCartForOwner(owner: CartOwner): Promise<void> {
  if (!owner.customerId && !owner.guestSessionId) return;
  await saveRawCartItems(owner, []);
}

// ==================== CHECKOUT ORDERS & STOCK DECREMENT ====================
export async function createPendingCheckoutOrder(params: {
  customerId?: string | null;
  guestSessionId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  note?: string;
  rawItems: RawCartItemInput[];
  currency?: string;
}): Promise<CheckoutOrder> {
  const currency = params.currency || 'AZN';
  const tours = await listActiveTours();
  const { summary, errors } = computeCartPricing(params.rawItems, tours, currency);

  if (errors.length > 0) {
    throw new Error(errors[0].message);
  }
  if (summary.items.length === 0) {
    throw new Error('Ödəniş üçün səbətinizdə ən azı bir tur olmalıdır.');
  }

  const orderId = createSafeId('chk');
  const nowIso = new Date().toISOString();
  const items: CheckoutOrderItem[] = summary.items.map((item) => ({
    id: createSafeId('coi'),
    orderId,
    tourId: item.tourId,
    tourSlug: item.slug,
    tourTitle: getLocalized(item.title, 'az'),
    destination: getLocalized(item.destination, 'az'),
    travelDate: item.travelDate,
    guests: item.guests,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.lineTotal,
  }));

  const order: CheckoutOrder = {
    id: orderId,
    customerId: params.customerId || null,
    guestSessionId: params.guestSessionId || null,
    customerName: params.customerName.trim(),
    customerEmail: params.customerEmail.trim().toLowerCase(),
    customerPhone: params.customerPhone.trim(),
    note: params.note?.trim() || '',
    currency,
    subtotal: summary.subtotal,
    status: 'pending_payment',
    stripeSessionId: null,
    stripePaymentIntentId: null,
    items,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const tx: PaymentTransaction = {
    id: createSafeId('ptx'),
    orderId,
    provider: 'stripe',
    providerSessionId: null,
    providerPaymentIntentId: null,
    amountMinor: toStripeMinorAmount(summary.subtotal),
    currency,
    status: 'initiated',
    failureMessage: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const pool = getActivePool();
  if (!pool) {
    const store = getMemoryStore();
    store.checkoutOrders.unshift(order);
    store.paymentTransactions.unshift(tx);
    return order;
  }

  await pool.execute(
    `INSERT INTO checkout_orders
     (id, customer_id, guest_session_id, customer_name, customer_email, customer_phone, note, currency, subtotal, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_payment')`,
    [
      order.id,
      order.customerId || null,
      order.guestSessionId || null,
      order.customerName,
      order.customerEmail,
      order.customerPhone,
      order.note || '',
      order.currency,
      order.subtotal,
    ]
  );

  for (const item of order.items) {
    await pool.execute(
      `INSERT INTO checkout_order_items
       (id, order_id, tour_id, tour_slug, tour_title, destination, travel_date, guests, quantity, unit_price, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        order.id,
        item.tourId,
        item.tourSlug,
        item.tourTitle,
        item.destination,
        item.travelDate,
        item.guests,
        item.quantity,
        item.unitPrice,
        item.lineTotal,
      ]
    );
  }

  await pool.execute(
    `INSERT INTO payment_transactions (id, order_id, provider, amount_minor, currency, status)
     VALUES (?, ?, 'stripe', ?, ?, 'initiated')`,
    [tx.id, order.id, tx.amountMinor, tx.currency]
  );

  return order;
}

export async function attachStripeSessionToOrder(
  orderId: string,
  stripeSessionId: string
): Promise<void> {
  const pool = getActivePool();
  if (!pool) {
    const store = getMemoryStore();
    store.checkoutOrders = store.checkoutOrders.map((o) =>
      o.id === orderId ? { ...o, stripeSessionId, updatedAt: new Date().toISOString() } : o
    );
    store.paymentTransactions = store.paymentTransactions.map((t) =>
      t.orderId === orderId
        ? { ...t, providerSessionId: stripeSessionId, updatedAt: new Date().toISOString() }
        : t
    );
    return;
  }

  await pool.execute('UPDATE checkout_orders SET stripe_session_id = ? WHERE id = ?', [
    stripeSessionId,
    orderId,
  ]);
  await pool.execute(
    'UPDATE payment_transactions SET provider_session_id = ? WHERE order_id = ?',
    [stripeSessionId, orderId]
  );
}

export async function getCheckoutOrderById(orderId: string): Promise<CheckoutOrder | null> {
  const pool = getActivePool();
  if (!pool) {
    return getMemoryStore().checkoutOrders.find((o) => o.id === orderId) || null;
  }

  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT * FROM checkout_orders WHERE id = ? LIMIT 1',
    [orderId]
  );
  if (rows.length === 0) return null;
  const r = rows[0];
  const [itemRows] = await pool.execute<RowDataPacket[]>(
    'SELECT * FROM checkout_order_items WHERE order_id = ?',
    [orderId]
  );

  return {
    id: String(r.id),
    customerId: r.customer_id ? String(r.customer_id) : null,
    guestSessionId: r.guest_session_id ? String(r.guest_session_id) : null,
    customerName: String(r.customer_name),
    customerEmail: String(r.customer_email),
    customerPhone: String(r.customer_phone),
    note: r.note ? String(r.note) : '',
    currency: String(r.currency),
    subtotal: Number(r.subtotal),
    status: r.status as CheckoutOrderStatus,
    stripeSessionId: r.stripe_session_id ? String(r.stripe_session_id) : null,
    stripePaymentIntentId: r.stripe_payment_intent_id ? String(r.stripe_payment_intent_id) : null,
    items: itemRows.map((ir) => ({
      id: String(ir.id),
      orderId: String(ir.order_id),
      tourId: String(ir.tour_id),
      tourSlug: String(ir.tour_slug),
      tourTitle: String(ir.tour_title),
      destination: String(ir.destination),
      travelDate: String(ir.travel_date),
      guests: Number(ir.guests),
      quantity: Number(ir.quantity),
      unitPrice: Number(ir.unit_price),
      lineTotal: Number(ir.line_total),
    })),
    createdAt: toIso(r.created_at),
    updatedAt: toIso(r.updated_at),
  };
}

export async function listCheckoutOrdersAdmin(): Promise<CheckoutOrder[]> {
  const pool = getActivePool();
  if (!pool) {
    return getMemoryStore().checkoutOrders;
  }
  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT id FROM checkout_orders ORDER BY created_at DESC LIMIT 100'
  );
  const results: CheckoutOrder[] = [];
  for (const r of rows) {
    const full = await getCheckoutOrderById(String(r.id));
    if (full) results.push(full);
  }
  return results;
}

async function decrementTourSpotsAfterPayment(items: CheckoutOrderItem[]): Promise<void> {
  const pool = getActivePool();
  if (!pool) {
    const store = getMemoryStore();
    for (const item of items) {
      const seats = Math.max(1, item.guests * item.quantity);
      store.tours = store.tours.map((t) => {
        if (t.id !== item.tourId) return t;
        const currentSpots = getTourAvailableSpots(t);
        return { ...t, availableSpots: Math.max(0, currentSpots - seats) };
      });
    }
    return;
  }

  for (const item of items) {
    const seats = Math.max(1, item.guests * item.quantity);
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT available_spots, data_json FROM tours WHERE id = ? LIMIT 1',
      [item.tourId]
    );
    if (rows.length === 0) continue;
    const tourJson = parseJson<Tour>(rows[0].data_json);
    const currentSpots =
      rows[0].available_spots != null
        ? Number(rows[0].available_spots)
        : getTourAvailableSpots(tourJson);
    const nextSpots = Math.max(0, currentSpots - seats);
    tourJson.availableSpots = nextSpots;
    await pool.execute(
      'UPDATE tours SET available_spots = ?, data_json = ? WHERE id = ?',
      [nextSpots, JSON.stringify(tourJson), item.tourId]
    );
  }
}

export async function markCheckoutOrderOutcomeIdempotent(params: {
  eventId: string;
  eventType: string;
  orderId: string;
  outcome: 'paid' | 'failed' | 'cancelled';
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  failureMessage?: string | null;
}): Promise<{ duplicate: boolean; order: CheckoutOrder | null }> {
  const pool = getActivePool();

  if (!pool) {
    const store = getMemoryStore();
    if (store.stripeWebhookEvents.has(params.eventId)) {
      return { duplicate: true, order: await getCheckoutOrderById(params.orderId) };
    }
    store.stripeWebhookEvents.add(params.eventId);

    const existingOrder = store.checkoutOrders.find((o) => o.id === params.orderId);
    if (!existingOrder) {
      return { duplicate: false, order: null };
    }

    // Never double-mark an already paid order
    if (existingOrder.status === 'paid') {
      return { duplicate: true, order: existingOrder };
    }

    const nowIso = new Date().toISOString();
    existingOrder.status = params.outcome;
    if (params.stripeSessionId) existingOrder.stripeSessionId = params.stripeSessionId;
    if (params.stripePaymentIntentId) existingOrder.stripePaymentIntentId = params.stripePaymentIntentId;
    existingOrder.updatedAt = nowIso;

    store.paymentTransactions = store.paymentTransactions.map((tx) =>
      tx.orderId === params.orderId
        ? {
            ...tx,
            status:
              params.outcome === 'paid'
                ? 'succeeded'
                : params.outcome === 'cancelled'
                  ? 'cancelled'
                  : 'failed',
            providerSessionId: params.stripeSessionId || tx.providerSessionId,
            providerPaymentIntentId: params.stripePaymentIntentId || tx.providerPaymentIntentId,
            failureMessage: params.failureMessage || tx.failureMessage,
            updatedAt: nowIso,
          }
        : tx
    );

    if (params.outcome === 'paid') {
      await decrementTourSpotsAfterPayment(existingOrder.items);
      await clearCartForOwner({
        customerId: existingOrder.customerId,
        guestSessionId: existingOrder.guestSessionId,
      });
    }

    return { duplicate: false, order: existingOrder };
  }

  // MySQL Idempotency via unique PRIMARY KEY insert on stripe_webhook_events
  const [dupRows] = await pool.execute<RowDataPacket[]>(
    'SELECT event_id FROM stripe_webhook_events WHERE event_id = ? LIMIT 1',
    [params.eventId]
  );
  if (dupRows.length > 0) {
    return { duplicate: true, order: await getCheckoutOrderById(params.orderId) };
  }

  await pool.execute(
    'INSERT IGNORE INTO stripe_webhook_events (event_id, event_type, order_id) VALUES (?, ?, ?)',
    [params.eventId, params.eventType, params.orderId]
  );

  const existingOrder = await getCheckoutOrderById(params.orderId);
  if (!existingOrder) {
    return { duplicate: false, order: null };
  }
  if (existingOrder.status === 'paid') {
    return { duplicate: true, order: existingOrder };
  }

  await pool.execute(
    `UPDATE checkout_orders
     SET status = ?, stripe_session_id = COALESCE(?, stripe_session_id), stripe_payment_intent_id = COALESCE(?, stripe_payment_intent_id)
     WHERE id = ?`,
    [
      params.outcome,
      params.stripeSessionId || null,
      params.stripePaymentIntentId || null,
      params.orderId,
    ]
  );

  const txStatus =
    params.outcome === 'paid'
      ? 'succeeded'
      : params.outcome === 'cancelled'
        ? 'cancelled'
        : 'failed';

  await pool.execute(
    `UPDATE payment_transactions
     SET status = ?, provider_session_id = COALESCE(?, provider_session_id), provider_payment_intent_id = COALESCE(?, provider_payment_intent_id), failure_message = ?
     WHERE order_id = ?`,
    [
      txStatus,
      params.stripeSessionId || null,
      params.stripePaymentIntentId || null,
      params.failureMessage || null,
      params.orderId,
    ]
  );

  if (params.outcome === 'paid') {
    await decrementTourSpotsAfterPayment(existingOrder.items);
    await clearCartForOwner({
      customerId: existingOrder.customerId,
      guestSessionId: existingOrder.guestSessionId,
    });
  }

  return { duplicate: false, order: await getCheckoutOrderById(params.orderId) };
}
