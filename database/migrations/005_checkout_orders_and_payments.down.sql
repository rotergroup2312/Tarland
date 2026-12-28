-- Migration 005 DOWN: Remove Stripe webhook events, payment transactions, checkout items, and checkout orders
DROP TABLE IF EXISTS stripe_webhook_events;
DROP TABLE IF EXISTS payment_transactions;
DROP TABLE IF EXISTS checkout_order_items;
DROP TABLE IF EXISTS checkout_orders;
