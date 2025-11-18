-- Make provider_id nullable and add service_category to services table
-- This allows admin to create services without requiring a provider initially

USE allinone_services;

-- Make provider_id nullable
ALTER TABLE services 
MODIFY COLUMN provider_id INT NULL;

-- Add service_category column to services table
ALTER TABLE services
ADD COLUMN service_category VARCHAR(255) NULL AFTER provider_id;

-- Update foreign key constraint to allow NULL
ALTER TABLE services
DROP FOREIGN KEY services_ibfk_1;

ALTER TABLE services
ADD CONSTRAINT services_ibfk_1 
FOREIGN KEY (provider_id) REFERENCES service_providers(id) ON DELETE SET NULL;

