-- Add service status and created_by fields to services table
-- This enables provider-created services to require admin approval

USE allinone_services;

-- Add status field (pending, approved, rejected)
-- Default 'approved' for backward compatibility (existing services are approved)
ALTER TABLE services
ADD COLUMN status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved' AFTER image_url,
ADD COLUMN created_by ENUM('admin', 'provider') NOT NULL DEFAULT 'admin' AFTER status,
ADD COLUMN rejection_reason TEXT NULL AFTER created_by,
ADD COLUMN reviewed_at DATETIME NULL AFTER rejection_reason,
ADD COLUMN reviewed_by INT NULL AFTER reviewed_at,
ADD INDEX idx_status (status),
ADD INDEX idx_created_by (created_by);

-- Update existing services to be marked as created by admin
UPDATE services SET created_by = 'admin', status = 'approved' WHERE created_by IS NULL OR created_by = '';

