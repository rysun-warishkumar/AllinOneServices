-- Dummy Data for AllinOne Services
-- Run this after creating the database schema

USE allinone_services;

-- IMPORTANT: Generate password hashes first!
-- Run this in Node.js to generate hashes for 'password123':
-- node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('password123', 10));"
-- Replace the password_hash values below with the generated hash
-- All test users will have password: password123

-- Insert Customer Users
-- Password for all: password123
INSERT INTO users (name, email, password_hash, user_type, mobile, date_of_birth) VALUES
('John Doe', 'john.doe@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'customer', '1234567890', '1990-05-15'),
('Jane Smith', 'jane.smith@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'customer', '9876543210', '1985-08-22'),
('Mike Johnson', 'mike.johnson@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'customer', '5551234567', '1992-11-30'),
('Sarah Williams', 'sarah.williams@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'customer', '4449876543', '1988-03-10'),
('David Brown', 'david.brown@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'customer', '3335557890', '1995-07-18');

-- Insert Service Provider Users (15 providers for different locations)
-- Password for all: password123
-- Providers 7-11: Original providers
-- Providers 12-21: Additional providers for Ahmedabad and other cities
INSERT INTO users (name, email, password_hash, user_type, mobile, date_of_birth) VALUES
-- Original providers
('Tom Plumber', 'tom.plumber@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '1112223333', '1980-01-20'),
('Emma Electrician', 'emma.electrician@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '2223334444', '1985-06-15'),
('Alex Cleaner', 'alex.cleaner@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '3334445555', '1990-09-25'),
('Lisa Salon', 'lisa.salon@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '4445556666', '1987-12-05'),
('Mark Carpenter', 'mark.carpenter@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '5556667777', '1983-04-12'),
-- Additional providers for Patna, Bihar (3 providers for 5-8 services)
('Raj Kumar', 'raj.kumar@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '6667778888', '1985-03-20'),
('Priya Singh', 'priya.singh@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '7778889999', '1990-07-15'),
('Amit Verma', 'amit.verma@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '8889990000', '1988-11-10'),
-- Additional providers for Ahmedabad, Gujarat (10 providers for 15 services)
('Ravi Patel', 'ravi.patel@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '9990001111', '1982-05-25'),
('Sneha Shah', 'sneha.shah@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '0001112222', '1987-09-30'),
('Karan Mehta', 'karan.mehta@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '1112223334', '1984-12-05'),
('Divya Joshi', 'divya.joshi@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '2223334445', '1991-02-18'),
('Vikram Desai', 'vikram.desai@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '3334445556', '1986-06-22'),
('Anjali Trivedi', 'anjali.trivedi@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '4445556667', '1989-10-14'),
('Harsh Bhatt', 'harsh.bhatt@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '5556667778', '1983-04-08'),
('Neha Gandhi', 'neha.gandhi@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '6667778889', '1992-08-12'),
('Rohan Agarwal', 'rohan.agarwal@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '7778889990', '1985-01-28'),
('Kavita Modi', 'kavita.modi@example.com', '$2a$10$f42inelKg5zUVFHFe0t0r.EoqvbWLMXORdtAzDqIE9PdVlouQxhMK', 'provider', '8889990001', '1987-03-16');

-- Insert Service Provider Profiles
-- Note: Get user_id from the users table above (assuming IDs start from 1, adjust if needed)
-- For this example, assuming admin is ID 1, customers are 2-6, providers are 7-21
-- Using Indian cities to match the location selector

-- Original providers (5 providers in different cities)
INSERT INTO service_providers (user_id, service_category, years_of_experience, residential_address, current_address, additional_details, status) VALUES
(7, 'Plumbing', 10, '{"address": "123 MG Road", "city": "Patna", "state": "Bihar", "country": "India"}', '{"address": "123 MG Road", "city": "Patna", "state": "Bihar", "country": "India"}', 'Licensed plumber with 10 years of experience', 'active'),
(8, 'Electrical', 8, '{"address": "456 Connaught Place", "city": "Delhi", "state": "Delhi", "country": "India"}', '{"address": "456 Connaught Place", "city": "Delhi", "state": "Delhi", "country": "India"}', 'Certified electrician specializing in residential work', 'active'),
(9, 'Cleaning', 5, '{"address": "789 Bandra West", "city": "Mumbai", "state": "Maharashtra", "country": "India"}', '{"address": "789 Bandra West", "city": "Mumbai", "state": "Maharashtra", "country": "India"}', 'Professional cleaning services for homes and offices', 'active'),
(10, 'Salon', 12, '{"address": "321 Koramangala", "city": "Bengaluru", "state": "Karnataka", "country": "India"}', '{"address": "321 Koramangala", "city": "Bengaluru", "state": "Karnataka", "country": "India"}', 'Expert hairstylist and beauty services', 'active'),
(11, 'Carpentry', 15, '{"address": "654 T Nagar", "city": "Chennai", "state": "Tamil Nadu", "country": "India"}', '{"address": "654 T Nagar", "city": "Chennai", "state": "Tamil Nadu", "country": "India"}', 'Master carpenter with expertise in custom furniture', 'active'),
-- Additional providers for Patna, Bihar (3 providers)
(12, 'Plumbing', 7, '{"address": "456 Frazer Road", "city": "Patna", "state": "Bihar", "country": "India"}', '{"address": "456 Frazer Road", "city": "Patna", "state": "Bihar", "country": "India"}', 'Expert in pipe repair and installation', 'active'),
(13, 'Electrical', 6, '{"address": "789 Exhibition Road", "city": "Patna", "state": "Bihar", "country": "India"}', '{"address": "789 Exhibition Road", "city": "Patna", "state": "Bihar", "country": "India"}', 'Residential and commercial electrical services', 'active'),
(14, 'Cleaning', 4, '{"address": "321 Boring Road", "city": "Patna", "state": "Bihar", "country": "India"}', '{"address": "321 Boring Road", "city": "Patna", "state": "Bihar", "country": "India"}', 'House and office cleaning services', 'active'),
-- Additional providers for Ahmedabad, Gujarat (10 providers)
(15, 'Plumbing', 12, '{"address": "123 CG Road", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', '{"address": "123 CG Road", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', 'Expert plumber with 12 years experience', 'active'),
(16, 'Electrical', 10, '{"address": "456 SG Highway", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', '{"address": "456 SG Highway", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', 'Certified electrician for all electrical needs', 'active'),
(17, 'Cleaning', 8, '{"address": "789 Satellite", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', '{"address": "789 Satellite", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', 'Professional cleaning services', 'active'),
(18, 'Salon', 9, '{"address": "321 Prahladnagar", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', '{"address": "321 Prahladnagar", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', 'Haircut, styling and beauty services', 'active'),
(19, 'Carpentry', 11, '{"address": "654 Vastrapur", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', '{"address": "654 Vastrapur", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', 'Custom furniture and carpentry work', 'active'),
(20, 'Painting', 7, '{"address": "987 Navrangpura", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', '{"address": "987 Navrangpura", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', 'Interior and exterior painting services', 'active'),
(21, 'Gardening', 5, '{"address": "111 Maninagar", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', '{"address": "111 Maninagar", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', 'Lawn maintenance and gardening', 'active'),
(22, 'Appliance Repair', 6, '{"address": "222 Bodakdev", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', '{"address": "222 Bodakdev", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', 'Repair all home appliances', 'active'),
(23, 'Moving & Packing', 4, '{"address": "333 Ambawadi", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', '{"address": "333 Ambawadi", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', 'Home and office moving services', 'active'),
(24, 'Plumbing', 9, '{"address": "444 Paldi", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', '{"address": "444 Paldi", "city": "Ahmedabad", "state": "Gujarat", "country": "India"}', 'Expert plumbing services', 'active');

-- Insert Services
-- Services for Patna, Bihar (7 services total - 5-8 range)
-- Provider 1 (user_id 7) - Patna - Plumbing
INSERT INTO services (provider_id, service_category, service_name, description, price) VALUES
(1, 'Plumbing', 'Pipe Repair Patna', 'Fix leaking pipes and water damage in Patna', 150.00),
(1, 'Plumbing', 'Drain Cleaning Patna', 'Professional drain cleaning and unclogging in Patna', 100.00),
-- Provider 6 (user_id 12) - Patna - Plumbing
(6, 'Plumbing', 'Water Tank Cleaning', 'Complete water tank cleaning and maintenance', 200.00),
-- Provider 7 (user_id 13) - Patna - Electrical
(7, 'Electrical', 'Wiring Installation Patna', 'Complete electrical wiring for new construction', 500.00),
(7, 'Electrical', 'Outlet Repair Patna', 'Fix and replace electrical outlets', 75.00),
-- Provider 8 (user_id 14) - Patna - Cleaning
(8, 'Cleaning', 'Deep House Cleaning Patna', 'Complete deep cleaning of entire house', 200.00),
(8, 'Cleaning', 'Office Cleaning Patna', 'Regular office cleaning services', 150.00);

-- Services for Ahmedabad, Gujarat (15 services total)
-- Provider 9 (user_id 15) - Ahmedabad - Plumbing
INSERT INTO services (provider_id, service_category, service_name, description, price) VALUES
(9, 'Plumbing', 'Pipe Repair Ahmedabad', 'Fix leaking pipes and water damage', 150.00),
(9, 'Plumbing', 'Drain Cleaning Ahmedabad', 'Professional drain cleaning and unclogging', 100.00),
-- Provider 10 (user_id 16) - Ahmedabad - Electrical
(10, 'Electrical', 'Wiring Installation Ahmedabad', 'Complete electrical wiring for new construction', 500.00),
(10, 'Electrical', 'Outlet Repair Ahmedabad', 'Fix and replace electrical outlets', 75.00),
-- Provider 11 (user_id 17) - Ahmedabad - Cleaning
(11, 'Cleaning', 'Deep House Cleaning Ahmedabad', 'Complete deep cleaning of entire house', 200.00),
(11, 'Cleaning', 'Office Cleaning Ahmedabad', 'Regular office cleaning services', 150.00),
-- Provider 12 (user_id 18) - Ahmedabad - Salon
(12, 'Salon', 'Haircut and Styling Ahmedabad', 'Professional haircut and styling', 50.00),
(12, 'Salon', 'Hair Coloring Ahmedabad', 'Full hair coloring service', 120.00),
-- Provider 13 (user_id 19) - Ahmedabad - Carpentry
(13, 'Carpentry', 'Custom Furniture Ahmedabad', 'Build custom furniture pieces', 800.00),
(13, 'Carpentry', 'Cabinet Installation Ahmedabad', 'Install kitchen and bathroom cabinets', 600.00),
-- Provider 14 (user_id 20) - Ahmedabad - Painting
(14, 'Painting', 'Interior Painting Ahmedabad', 'Professional interior wall painting', 400.00),
(14, 'Painting', 'Exterior Painting Ahmedabad', 'Professional exterior wall painting', 500.00),
-- Provider 15 (user_id 21) - Ahmedabad - Gardening
(15, 'Gardening', 'Lawn Maintenance Ahmedabad', 'Regular lawn mowing and garden maintenance', 120.00),
-- Provider 16 (user_id 22) - Ahmedabad - Appliance Repair
(16, 'Appliance Repair', 'AC Repair Ahmedabad', 'AC repair and maintenance services', 300.00),
-- Provider 17 (user_id 23) - Ahmedabad - Moving & Packing
(17, 'Moving & Packing', 'Home Moving Ahmedabad', 'Complete home moving and packing services', 1000.00),
-- Provider 18 (user_id 24) - Ahmedabad - Plumbing
(18, 'Plumbing', 'Bathroom Fitting Ahmedabad', 'Install and repair bathroom fittings', 250.00);

-- Services for other cities (Delhi, Mumbai, Bengaluru, Chennai) - Original providers
-- Provider 2 (user_id 8) - Delhi - Electrical
INSERT INTO services (provider_id, service_category, service_name, description, price) VALUES
(2, 'Electrical', 'Wiring Installation Delhi', 'Complete electrical wiring for new construction', 500.00),
(2, 'Electrical', 'Outlet Repair Delhi', 'Fix and replace electrical outlets', 75.00),
-- Provider 3 (user_id 9) - Mumbai - Cleaning
(3, 'Cleaning', 'Deep House Cleaning Mumbai', 'Complete deep cleaning of entire house', 200.00),
(3, 'Cleaning', 'Office Cleaning Mumbai', 'Regular office cleaning services', 150.00),
-- Provider 4 (user_id 10) - Bengaluru - Salon
(4, 'Salon', 'Haircut and Styling Bengaluru', 'Professional haircut and styling', 50.00),
(4, 'Salon', 'Hair Coloring Bengaluru', 'Full hair coloring service', 120.00),
-- Provider 5 (user_id 11) - Chennai - Carpentry
(5, 'Carpentry', 'Custom Furniture Chennai', 'Build custom furniture pieces', 800.00),
(5, 'Carpentry', 'Cabinet Installation Chennai', 'Install kitchen and bathroom cabinets', 600.00);

-- Services without providers (admin-created services) - Available everywhere
INSERT INTO services (provider_id, service_category, service_name, description, price) VALUES
(NULL, 'Plumbing', 'AC Cleaning', 'Clean the AC and fix the problem of AC. Exclude the part price.', 999.00),
(NULL, 'Electronic', 'Appliance Repair', 'Repair all types of home appliances', 200.00),
(NULL, 'Cleaning', 'Carpet Cleaning', 'Professional carpet cleaning and stain removal', 180.00),
(NULL, 'Gardening', 'Lawn Maintenance', 'Regular lawn mowing and garden maintenance', 120.00),
(NULL, 'Painting', 'Interior Painting', 'Professional interior wall painting', 400.00),
(NULL, 'Moving & Packing', 'Home Moving', 'Complete home moving and packing services', 1000.00);

-- Insert Bookings
-- Note: Adjust user_id and service_id based on your actual IDs
-- Assuming: customers are user_id 2-6, services are service_id 1-16
INSERT INTO bookings (service_id, user_id, status, booking_time, address, special_requirements) VALUES
(1, 2, 'completed', '2024-01-15 10:00:00', '123 Customer St, Patna, Bihar', 'Please arrive before 10 AM'),
(2, 3, 'assigned', '2024-01-20 14:00:00', '456 Client Ave, Patna, Bihar', 'Need urgent drain cleaning'),
(3, 4, 'pending', '2024-01-25 09:00:00', '789 User Rd, Ahmedabad, Gujarat', NULL),
(11, 2, 'pending', '2024-01-18 11:00:00', '123 Customer St, Patna, Bihar', 'AC is not cooling properly'),
(5, 5, 'completed', '2024-01-10 08:00:00', '321 Home Dr, Ahmedabad, Gujarat', 'Deep clean required for moving out'),
(6, 6, 'assigned', '2024-01-22 13:00:00', '654 Office Blvd, Ahmedabad, Gujarat', 'Weekly cleaning service'),
(7, 2, 'completed', '2024-01-12 15:00:00', '123 Customer St, Patna, Bihar', 'Haircut and styling for event'),
(12, 3, 'pending', '2024-01-19 10:00:00', '456 Client Ave, Ahmedabad, Gujarat', 'Washing machine not working'),
(8, 4, 'assigned', '2024-01-21 16:00:00', '789 User Rd, Ahmedabad, Gujarat', 'Full hair coloring'),
(13, 5, 'pending', '2024-01-17 12:00:00', '321 Home Dr, Ahmedabad, Gujarat', 'Carpet has pet stains');

-- Update some bookings with assigned providers
-- Assign providers to pending/assigned bookings
UPDATE bookings SET assigned_provider_id = 1, status = 'assigned' WHERE id = 2;
UPDATE bookings SET assigned_provider_id = 11, status = 'assigned' WHERE id = 6;
UPDATE bookings SET assigned_provider_id = 12, status = 'assigned' WHERE id = 9;

-- IMPORTANT NOTES:
-- 1. All test users have password: password123
-- 2. The password_hash above is a valid bcrypt hash for 'password123' (generated with salt rounds: 10)
-- 3. User IDs: Admin=1, Customers=2-6, Providers=7-24 (18 providers total)
-- 4. Service Provider IDs: 1-18 (corresponding to providers 7-24)
-- 5. Service Distribution:
--    - Patna, Bihar: 7 services (from providers 1, 6, 7, 8)
--    - Ahmedabad, Gujarat: 15 services (from providers 9-18)
--    - Delhi: 2 services (from provider 2)
--    - Mumbai: 2 services (from provider 3)
--    - Bengaluru: 2 services (from provider 4)
--    - Chennai: 2 services (from provider 5)
--    - Admin-created (no location): 6 services
--    Total: 36 services
-- 6. If you get foreign key errors, check the actual IDs in your database and adjust accordingly
-- 7. To generate a new password hash, run: node backend/utils/generatePasswordHash.js
