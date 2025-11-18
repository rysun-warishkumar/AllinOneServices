-- Add address and special_requirements fields to bookings table
-- Run this script to update existing database

USE allinone_services;

ALTER TABLE bookings 
ADD COLUMN address TEXT NULL AFTER booking_time,
ADD COLUMN special_requirements TEXT NULL AFTER address;

-- If you want to add these fields to new installations, update schema.sql as well

