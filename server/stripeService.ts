import Stripe from 'stripe';
import type { CheckoutOrder, StripeStatusInfo } from '../src/types/tarland.ts';
import { toStripeMinorAmount } from '../src/utils/commerceLogic.ts';

function getStripeClient(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim() || '';
  if (!secretKey) return null;
  return new Stripe(secretKey);
}

export function getStripeStatus(): StripeStatusInfo {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim() || '';
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || '';
  let mode: StripeStatusInfo['mode'] = 'unconfigured';
  if (secretKey.startsWith('sk_live_')) {
    mode = 'live';
  } else if (secretKey.startsWith('sk_test_') || secretKey.startsWith('rk_test_')) {
    mode = 'test';
  } else if (secretKey.length > 0) {
    mode = 'test';
  }
  return {
    configured: Boolean(secretKey),
    mode,
    webhookConfigured: Boolean(webhookSecret),
  };
}

export async function createStripeHostedCheckoutSession(params: {
  order: CheckoutOrder;
  origin: string;
}): Promise<{ sessionId: string; url: string }> {
  const stripe = getStripeClient();
  if (!stripe) {
    throw new Error('STRIPE_NOT_CONFIGURED');
  }

  const baseOrigin = params.origin.replace(/\/+$/, '');
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = params.order.items.map((item) => {
    const minorAmount = toStripeMinorAmount(item.unitPrice);
    if (item.unitPrice <= 0 || minorAmount < 50) {
      throw new Error('Kartla ödəniş üçün məhsul qiyməti ən azı 0.50 AZN olmalıdır.');
    }
    return {
      price_data: {
        currency: params.order.currency.toLowerCase(),
        product_data: {
          name: item.tourTitle,
          description: `${item.destination} • ${item.travelDate} (${item.guests} nəfər)`,
        },
        unit_amount: minorAmount,
      },
      quantity: Math.max(1, item.guests * item.quantity),
    };
  });

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: params.order.customerEmail,
    client_reference_id: params.order.id,
    metadata: {
      orderId: params.order.id,
    },
    payment_intent_data: {
      metadata: {
        orderId: params.order.id,
      },
    },
    line_items: lineItems,
    success_url: `${baseOrigin}/odeme/ugurlu?order_id=${encodeURIComponent(params.order.id)}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseOrigin}/odeme/legv-edildi?order_id=${encodeURIComponent(params.order.id)}`,
  });

  if (!session.url) {
    throw new Error('Stripe ödəniş keçidi yaradılmadı.');
  }

  return {
    sessionId: session.id,
    url: session.url,
  };
}

export function constructVerifiedStripeWebhookEvent(
  rawBody: Buffer,
  signature: string
): Stripe.Event {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || '';
  if (!stripe || !webhookSecret) {
    throw new Error('STRIPE_WEBHOOK_NOT_CONFIGURED');
  }
  return stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
}

export async function retrieveStripeSessionIfPaid(sessionId: string): Promise<{
  paid: boolean;
  paymentIntentId: string | null;
  orderId: string | null;
} | null> {
  const stripe = getStripeClient();
  if (!stripe || !sessionId) return null;
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return {
      paid: session.payment_status === 'paid',
      paymentIntentId:
        typeof session.payment_intent === 'string'
          ? session.payment_intent
          : session.payment_intent?.id || null,
      orderId: session.metadata?.orderId || session.client_reference_id || null,
    };
  } catch {
    return null;
  }
}
