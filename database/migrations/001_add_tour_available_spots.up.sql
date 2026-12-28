-- Migration 001 UP: Add optional available_spots capacity column to tours
ALTER TABLE tours ADD COLUMN available_spots INT NULL AFTER hotel_stars;
