-- Add new fields to users table for enhanced registration
-- Run this script to update existing database

USE allinone_services;

ALTER TABLE users 
ADD COLUMN mobile VARCHAR(20) NULL AFTER email,
ADD COLUMN date_of_birth DATE NULL AFTER mobile;

-- Update service_providers table to include new fields
ALTER TABLE service_providers
ADD COLUMN years_of_experience INT NULL AFTER service_category,
ADD COLUMN residential_address JSON NULL AFTER years_of_experience,
ADD COLUMN current_address JSON NULL AFTER residential_address,
ADD COLUMN additional_details TEXT NULL AFTER current_address;

