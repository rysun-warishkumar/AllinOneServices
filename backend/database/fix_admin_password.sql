-- Fix Admin Password Script
-- Run this if you've already imported the schema and the admin login is not working
-- This will update the admin user's password hash to the correct one for 'admin123'

USE allinone_services;

-- Update admin password hash (password: admin123)
UPDATE users 
SET password_hash = '$2a$10$y09V76zrDw2RmPBgoXy3MOhZWEiwcHS0BeUSWP.0Gm.nDV5hQjcc6'
WHERE email = 'admin@allinone.com' AND user_type = 'admin';

-- Verify the update
SELECT id, name, email, user_type FROM users WHERE email = 'admin@allinone.com';

