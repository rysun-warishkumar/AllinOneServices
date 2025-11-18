-- Comprehensive Migration Script for Enhanced Service Management
-- Run this script to update your database schema

USE allinone_services;

-- 1. Update bookings table: Add payment_method, OTP fields, and new status values
ALTER TABLE bookings 
MODIFY COLUMN status ENUM('pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'pending';

ALTER TABLE bookings
ADD COLUMN payment_method ENUM('cash', 'dummy', 'online') DEFAULT 'cash' AFTER special_requirements,
ADD COLUMN otp VARCHAR(6) NULL AFTER payment_method,
ADD COLUMN otp_verified BOOLEAN DEFAULT FALSE AFTER otp,
ADD COLUMN assigned_at DATETIME NULL AFTER otp_verified,
ADD COLUMN started_at DATETIME NULL AFTER assigned_at,
ADD COLUMN completed_at DATETIME NULL AFTER started_at;

-- 2. Create service_provider_services table (many-to-many relationship)
-- This allows one service to be assigned to multiple providers in different locations
CREATE TABLE IF NOT EXISTS service_provider_services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_id INT NOT NULL,
    provider_id INT NOT NULL,
    city VARCHAR(255) NOT NULL,
    state VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES service_providers(id) ON DELETE CASCADE,
    UNIQUE KEY unique_service_provider_location (service_id, provider_id, city, state),
    INDEX idx_service_id (service_id),
    INDEX idx_provider_id (provider_id),
    INDEX idx_location (city, state),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Create service_locations table (admin can enable/disable services in specific locations)
CREATE TABLE IF NOT EXISTS service_locations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_id INT NOT NULL,
    city VARCHAR(255) NULL,
    state VARCHAR(255) NULL,
    country VARCHAR(255) DEFAULT 'India',
    is_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    UNIQUE KEY unique_service_location (service_id, city, state, country),
    INDEX idx_service_id (service_id),
    INDEX idx_location (city, state),
    INDEX idx_is_enabled (is_enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Add rejection_reason to service_providers for admin feedback
ALTER TABLE service_providers
ADD COLUMN rejection_reason TEXT NULL AFTER status,
ADD COLUMN reviewed_at DATETIME NULL AFTER rejection_reason,
ADD COLUMN reviewed_by INT NULL AFTER reviewed_at,
ADD FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL;

-- 5. Update existing bookings to have 'confirmed' status instead of 'pending' if they have assigned_provider_id
UPDATE bookings 
SET status = 'confirmed' 
WHERE status = 'pending' AND assigned_provider_id IS NOT NULL;

-- 6. Generate OTP for existing assigned bookings (dummy OTP: 123456)
UPDATE bookings 
SET otp = '123456' 
WHERE assigned_provider_id IS NOT NULL AND otp IS NULL;

-- Note: After running this migration:
-- 1. Services can now be assigned to multiple providers via service_provider_services table
-- 2. Admin can control service availability per location via service_locations table
-- 3. Booking status workflow: confirmed -> assigned -> in_progress -> completed
-- 4. OTP system is in place for provider verification
-- 5. Payment method tracking added

