-- =====================================================
-- AllinOne Services - Database Migrations
-- =====================================================
-- This file contains all incremental database changes
-- Run this script ONLY if you have an existing database
-- For fresh installations, use schema.sql instead
-- =====================================================

USE allinone_services;

-- =====================================================
-- MIGRATION HELPER FUNCTIONS
-- =====================================================
-- These checks prevent errors when re-running migrations

-- =====================================================
-- 1. USER TABLE ENHANCEMENTS
-- =====================================================

-- Add mobile and date_of_birth to users table
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'users' 
    AND COLUMN_NAME = 'mobile'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE users ADD COLUMN mobile VARCHAR(20) NULL AFTER email, ADD COLUMN date_of_birth DATE NULL AFTER mobile',
    'SELECT ''Columns mobile and date_of_birth already exist'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- =====================================================
-- 2. SERVICE PROVIDER ENHANCEMENTS
-- =====================================================

-- Add fields to service_providers table
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'service_providers' 
    AND COLUMN_NAME = 'years_of_experience'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE service_providers ADD COLUMN years_of_experience INT NULL AFTER service_category, ADD COLUMN residential_address JSON NULL AFTER years_of_experience, ADD COLUMN current_address JSON NULL AFTER residential_address, ADD COLUMN additional_details TEXT NULL AFTER current_address, ADD COLUMN rejection_reason TEXT NULL AFTER status, ADD COLUMN reviewed_at DATETIME NULL AFTER rejection_reason, ADD COLUMN reviewed_by INT NULL AFTER reviewed_at, ADD FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL',
    'SELECT ''Service provider enhancements already applied'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- =====================================================
-- 3. CATEGORIES TABLE
-- =====================================================

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT NULL,
    icon VARCHAR(50) NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category_name (category_name),
    INDEX idx_display_order (display_order),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add category_id to services table
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'services' 
    AND COLUMN_NAME = 'category_id'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE services ADD COLUMN category_id INT NULL AFTER provider_id, ADD FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL, ADD INDEX idx_category_id (category_id)',
    'SELECT ''Category support already added to services'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Make provider_id nullable
SET @col_nullable = (
    SELECT IS_NULLABLE 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'services' 
    AND COLUMN_NAME = 'provider_id'
);

SET @sql = IF(@col_nullable = 'NO',
    'ALTER TABLE services MODIFY COLUMN provider_id INT NULL',
    'SELECT ''Provider ID is already nullable'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add service_category to services table
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'services' 
    AND COLUMN_NAME = 'service_category'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE services ADD COLUMN service_category VARCHAR(255) NULL AFTER provider_id',
    'SELECT ''Service category column already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add image_url to services table
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'services' 
    AND COLUMN_NAME = 'image_url'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE services ADD COLUMN image_url VARCHAR(500) NULL AFTER description',
    'SELECT ''Image URL column already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add service status and approval fields
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'services' 
    AND COLUMN_NAME = 'status'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE services ADD COLUMN status ENUM(\'pending\', \'approved\', \'rejected\') NOT NULL DEFAULT \'approved\' AFTER image_url, ADD COLUMN created_by ENUM(\'admin\', \'provider\') NOT NULL DEFAULT \'admin\' AFTER status, ADD COLUMN rejection_reason TEXT NULL AFTER created_by, ADD COLUMN reviewed_at DATETIME NULL AFTER rejection_reason, ADD COLUMN reviewed_by INT NULL AFTER reviewed_at, ADD INDEX idx_status (status), ADD INDEX idx_created_by (created_by), ADD FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL',
    'SELECT ''Service status fields already exist'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Update existing services to be marked as created by admin
UPDATE services SET created_by = 'admin', status = 'approved' WHERE created_by IS NULL OR created_by = '';

-- =====================================================
-- 4. PROVIDER CATEGORIES TABLE
-- =====================================================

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

-- Migrate existing data
INSERT INTO provider_categories (provider_id, category)
SELECT id, service_category 
FROM service_providers 
WHERE service_category IS NOT NULL AND service_category != ''
AND id NOT IN (SELECT provider_id FROM provider_categories WHERE category = service_providers.service_category)
ON DUPLICATE KEY UPDATE category=category;

-- =====================================================
-- 5. SERVICE PROVIDER SERVICES & LOCATIONS
-- =====================================================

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

-- =====================================================
-- 6. BOOKINGS TABLE ENHANCEMENTS
-- =====================================================

-- Update bookings status enum
ALTER TABLE bookings 
MODIFY COLUMN status ENUM('pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'pending';

-- Add address and special_requirements
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'bookings' 
    AND COLUMN_NAME = 'address'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE bookings ADD COLUMN address TEXT NULL AFTER booking_time, ADD COLUMN special_requirements TEXT NULL AFTER address',
    'SELECT ''Address fields already exist'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add payment method and OTP fields
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'bookings' 
    AND COLUMN_NAME = 'payment_method'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE bookings ADD COLUMN payment_method ENUM(\'cash\', \'dummy\', \'online\', \'wallet\') DEFAULT \'cash\' AFTER special_requirements, ADD COLUMN otp VARCHAR(6) NULL AFTER payment_method, ADD COLUMN otp_verified BOOLEAN DEFAULT FALSE AFTER otp, ADD COLUMN assigned_at DATETIME NULL AFTER otp_verified, ADD COLUMN started_at DATETIME NULL AFTER assigned_at, ADD COLUMN completed_at DATETIME NULL AFTER started_at',
    'SELECT ''Payment and OTP fields already exist'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Make service_id nullable for multi-service support
SET @col_nullable = (
    SELECT IS_NULLABLE 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'bookings' 
    AND COLUMN_NAME = 'service_id'
);

SET @sql = IF(@col_nullable = 'NO',
    'ALTER TABLE bookings MODIFY COLUMN service_id INT NULL COMMENT \'First service ID (for backward compatibility)\'',
    'SELECT ''Service ID is already nullable'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add total_amount for multi-service bookings
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'bookings' 
    AND COLUMN_NAME = 'total_amount'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE bookings ADD COLUMN total_amount DECIMAL(10, 2) DEFAULT 0.00 COMMENT \'Total amount for all services in booking\'',
    'SELECT ''Total amount column already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add extra charges and bill tracking fields
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'bookings' 
    AND COLUMN_NAME = 'extra_charges_total'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE bookings ADD COLUMN extra_charges_total DECIMAL(10, 2) DEFAULT 0.00 AFTER completed_at, ADD COLUMN bill_generated BOOLEAN DEFAULT FALSE AFTER extra_charges_total, ADD COLUMN bill_generated_at DATETIME NULL AFTER bill_generated, ADD COLUMN payment_option ENUM(\'qr_code\', \'payment_link\', \'cash\') NULL AFTER bill_generated_at, ADD COLUMN payment_received BOOLEAN DEFAULT FALSE AFTER payment_option, ADD COLUMN payment_received_at DATETIME NULL AFTER payment_received, ADD COLUMN payment_qr_code TEXT NULL AFTER payment_received_at, ADD COLUMN payment_link TEXT NULL AFTER payment_qr_code',
    'SELECT ''Extra charges and bill fields already exist'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add coupon fields
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'bookings' 
    AND COLUMN_NAME = 'coupon_id'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE bookings ADD COLUMN coupon_id INT NULL AFTER payment_method, ADD COLUMN coupon_discount_amount DECIMAL(10, 2) DEFAULT 0.00 AFTER coupon_id, ADD CONSTRAINT fk_booking_coupon FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE SET NULL',
    'SELECT ''Coupon fields already exist'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- =====================================================
-- 7. BOOKING ITEMS TABLE (Multi-service support)
-- =====================================================

CREATE TABLE IF NOT EXISTS booking_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    service_id INT NOT NULL,
    service_price DECIMAL(10, 2) NOT NULL COMMENT 'Price at time of booking',
    coupon_id INT NULL COMMENT 'Coupon applied to this specific item',
    coupon_discount_amount DECIMAL(10, 2) DEFAULT 0.00 COMMENT 'Discount amount for this item',
    quantity INT DEFAULT 1,
    special_requirements TEXT NULL COMMENT 'Item-specific requirements',
    status ENUM('pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
    assigned_provider_id INT NULL COMMENT 'Provider assigned to this specific item',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE SET NULL,
    FOREIGN KEY (assigned_provider_id) REFERENCES service_providers(id) ON DELETE SET NULL,
    INDEX idx_booking_id (booking_id),
    INDEX idx_service_id (service_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 8. BOOKING EXTRA CHARGES TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS booking_extra_charges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    booking_item_id INT NULL COMMENT 'Link to specific booking item',
    item_name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    INDEX idx_booking_id (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add booking_item_id to booking_extra_charges
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'booking_extra_charges' 
    AND COLUMN_NAME = 'booking_item_id'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE booking_extra_charges ADD COLUMN booking_item_id INT NULL COMMENT \'Link to specific booking item\', ADD FOREIGN KEY (booking_item_id) REFERENCES booking_items(id) ON DELETE CASCADE, ADD INDEX idx_booking_item_id (booking_item_id)',
    'SELECT ''Booking item ID already added to extra charges'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- =====================================================
-- 9. WALLET SYSTEM
-- =====================================================

CREATE TABLE IF NOT EXISTS wallets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    balance DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_balance (balance)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wallet_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    wallet_id INT NOT NULL,
    transaction_type ENUM('credit', 'debit') NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    description TEXT NOT NULL,
    reference_type VARCHAR(50) NULL COMMENT 'booking, topup, refund, admin_adjustment, etc.',
    reference_id INT NULL COMMENT 'ID of related booking, topup, etc.',
    status ENUM('pending', 'completed', 'failed', 'cancelled') NOT NULL DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
    INDEX idx_wallet_id (wallet_id),
    INDEX idx_transaction_type (transaction_type),
    INDEX idx_status (status),
    INDEX idx_reference (reference_type, reference_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create wallets for existing customers
INSERT INTO wallets (user_id, balance)
SELECT id, 0.00
FROM users
WHERE user_type = 'customer'
AND id NOT IN (SELECT user_id FROM wallets)
ON DUPLICATE KEY UPDATE balance = balance;

-- =====================================================
-- 10. COUPON SYSTEM
-- =====================================================

CREATE TABLE IF NOT EXISTS coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    coupon_code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT NULL,
    discount_type ENUM('fixed', 'percentage') NOT NULL DEFAULT 'percentage',
    discount_value DECIMAL(10, 2) NOT NULL,
    minimum_amount DECIMAL(10, 2) DEFAULT 0.00 COMMENT 'Minimum order amount to apply coupon',
    maximum_discount DECIMAL(10, 2) NULL COMMENT 'Maximum discount amount (for percentage type)',
    usage_limit INT NULL COMMENT 'Total number of times coupon can be used (NULL = unlimited)',
    usage_count INT DEFAULT 0 COMMENT 'Number of times coupon has been used',
    per_user_limit INT DEFAULT 1 COMMENT 'Number of times a single user can use this coupon',
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    applicable_to ENUM('all', 'service', 'category') DEFAULT 'all',
    applicable_service_id INT NULL COMMENT 'If applicable_to is service, this is the service ID',
    applicable_category_id INT NULL COMMENT 'If applicable_to is category, this is the category ID',
    created_by INT NULL COMMENT 'Admin user ID who created the coupon',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (applicable_service_id) REFERENCES services(id) ON DELETE SET NULL,
    FOREIGN KEY (applicable_category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_coupon_code (coupon_code),
    INDEX idx_is_active (is_active),
    INDEX idx_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS coupon_usage (
    id INT AUTO_INCREMENT PRIMARY KEY,
    coupon_id INT NOT NULL,
    user_id INT NOT NULL,
    booking_id INT NULL COMMENT 'Booking where coupon was applied',
    discount_amount DECIMAL(10, 2) NOT NULL,
    original_amount DECIMAL(10, 2) NOT NULL,
    final_amount DECIMAL(10, 2) NOT NULL,
    used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    INDEX idx_coupon_id (coupon_id),
    INDEX idx_user_id (user_id),
    INDEX idx_booking_id (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 11. NOTIFICATIONS SYSTEM
-- =====================================================

CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type ENUM('booking_created', 'booking_assigned', 'booking_status_changed', 'service_approved', 'service_rejected', 'payment_received', 'review_added') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    reference_type VARCHAR(50) NULL COMMENT 'booking, service, etc.',
    reference_id INT NULL COMMENT 'ID of related booking, service, etc.',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at),
    INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 12. HOME GALLERY
-- =====================================================

CREATE TABLE IF NOT EXISTS home_gallery_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    image_url VARCHAR(500) NOT NULL,
    custom_text VARCHAR(255) NULL,
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_display_order (display_order),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add custom_text if it doesn't exist
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'allinone_services' 
    AND TABLE_NAME = 'home_gallery_images' 
    AND COLUMN_NAME = 'custom_text'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE home_gallery_images ADD COLUMN custom_text VARCHAR(255) NULL AFTER image_url',
    'SELECT ''Custom text column already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- =====================================================
-- 13. DATA MIGRATIONS
-- =====================================================

-- Update existing bookings to have 'confirmed' status if they have assigned_provider_id
UPDATE bookings 
SET status = 'confirmed' 
WHERE status = 'pending' AND assigned_provider_id IS NOT NULL;

-- Generate OTP for existing assigned bookings (dummy OTP: 123456)
UPDATE bookings 
SET otp = '123456' 
WHERE assigned_provider_id IS NOT NULL AND otp IS NULL;

-- =====================================================
-- MIGRATION COMPLETE
-- =====================================================
-- All database migrations have been applied
-- Your database is now up to date with the latest schema
-- =====================================================

