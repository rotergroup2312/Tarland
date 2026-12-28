-- Migration 003 DOWN: Remove wishlists and customers tables
DROP TABLE IF EXISTS customer_wishlists;
DROP TABLE IF EXISTS customers;
