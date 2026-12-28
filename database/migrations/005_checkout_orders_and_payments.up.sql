-- Migration 005 UP: Checkout orders, items, payment transactions, and Stripe webhook idempotency
CREATE TABLE IF NOT EXISTS checkout_orders (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  customer_id VARCHAR(64) NULL,
  guest_session_id VARCHAR(96) NULL,
  customer_name VARCHAR(160) NOT NULL,
  customer_email VARCHAR(191) NOT NULL,
  customer_phone VARCHAR(60) NOT NULL,
  note TEXT NULL,
  currency VARCHAR(12) NOT NULL DEFAULT 'AZN',
  subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0,
  status ENUM('pending_payment', 'paid', 'failed', 'cancelled') NOT NULL DEFAULT 'pending_payment',
  stripe_session_id VARCHAR(255) NULL UNIQUE,
  stripe_payment_intent_id VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_checkout_orders_status (status, created_at),
  INDEX idx_checkout_orders_customer (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS checkout_order_items (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL,
  tour_id VARCHAR(64) NOT NULL,
  tour_slug VARCHAR(191) NOT NULL,
  tour_title VARCHAR(255) NOT NULL,
  destination VARCHAR(200) NOT NULL,
  travel_date VARCHAR(40) NOT NULL,
  guests INT NOT NULL DEFAULT 1,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
  line_total DECIMAL(10, 2) NOT NULL DEFAULT 0,
  INDEX idx_checkout_items_order (order_id),
  CONSTRAINT fk_checkout_items_order FOREIGN KEY (order_id) REFERENCES checkout_orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payment_transactions (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL,
  provider VARCHAR(40) NOT NULL DEFAULT 'stripe',
  provider_session_id VARCHAR(255) NULL,
  provider_payment_intent_id VARCHAR(255) NULL,
  amount_minor INT NOT NULL DEFAULT 0,
  currency VARCHAR(12) NOT NULL DEFAULT 'AZN',
  status ENUM('initiated', 'succeeded', 'failed', 'cancelled') NOT NULL DEFAULT 'initiated',
  failure_message VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_payment_tx_order (order_id),
  CONSTRAINT fk_payment_tx_order FOREIGN KEY (order_id) REFERENCES checkout_orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS stripe_webhook_events (
  event_id VARCHAR(191) NOT NULL PRIMARY KEY,
  event_type VARCHAR(120) NOT NULL,
  order_id VARCHAR(64) NULL,
  processed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
