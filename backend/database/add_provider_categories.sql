-- Migration: Add support for multiple categories per provider
-- This creates a many-to-many relationship between providers and categories

USE allinone_services;

-- Create provider_categories table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS provider_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    provider_id INT NOT NULL,
    category VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (provider_id) REFERENCES service_providers(id) ON DELETE CASCADE,
    UNIQUE KEY unique_provider_category (provider_id, category),
    INDEX idx_provider_id (provider_id),
    INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Migrate existing data: Copy service_category from service_providers to provider_categories
INSERT INTO provider_categories (provider_id, category)
SELECT id, service_category 
FROM service_providers 
WHERE service_category IS NOT NULL AND service_category != ''
ON DUPLICATE KEY UPDATE category=category;

-- Note: We keep the service_category column in service_providers for backward compatibility
-- but new code should use provider_categories table

