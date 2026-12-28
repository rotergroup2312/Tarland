-- Migration 002 DOWN: Remove feature flag audit logs and feature_flags config
DROP TABLE IF EXISTS feature_flag_audit_logs;
DELETE FROM cms_kv WHERE doc_key = 'feature_flags';
