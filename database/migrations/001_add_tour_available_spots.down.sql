-- Migration 001 DOWN: Remove available_spots column from tours
ALTER TABLE tours DROP COLUMN available_spots;
