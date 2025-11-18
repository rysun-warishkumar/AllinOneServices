-- Create table for extra charges in bookings
-- This allows providers to add additional services/appliances with prices

USE allinone_services;

CREATE TABLE IF NOT EXISTS booking_extra_charges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    INDEX idx_booking_id (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add fields to bookings table for bill and payment tracking
ALTER TABLE bookings
ADD COLUMN extra_charges_total DECIMAL(10, 2) DEFAULT 0.00 AFTER completed_at,
ADD COLUMN bill_generated BOOLEAN DEFAULT FALSE AFTER extra_charges_total,
ADD COLUMN bill_generated_at DATETIME NULL AFTER bill_generated,
ADD COLUMN payment_option ENUM('qr_code', 'payment_link', 'cash') NULL AFTER bill_generated_at,
ADD COLUMN payment_received BOOLEAN DEFAULT FALSE AFTER payment_option,
ADD COLUMN payment_received_at DATETIME NULL AFTER payment_received,
ADD COLUMN payment_qr_code TEXT NULL AFTER payment_received_at,
ADD COLUMN payment_link TEXT NULL AFTER payment_qr_code;

