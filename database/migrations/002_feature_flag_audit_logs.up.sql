-- Migration 002 UP: Feature flag audit logs and default ON feature flags record
CREATE TABLE IF NOT EXISTS feature_flag_audit_logs (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  flag_key VARCHAR(64) NOT NULL,
  old_value TINYINT(1) NOT NULL,
  new_value TINYINT(1) NOT NULL,
  changed_by_uid VARCHAR(64) NOT NULL,
  changed_by_email VARCHAR(191) NOT NULL,
  changed_by_role VARCHAR(40) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ff_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO cms_kv (doc_key, data_json)
VALUES ('feature_flags', '{"cartEnabled":true,"cardPaymentEnabled":true,"wishlistEnabled":true}');
