-- Add image_url column to services table
USE allinone_services;

ALTER TABLE services
ADD COLUMN image_url VARCHAR(500) NULL AFTER description;

