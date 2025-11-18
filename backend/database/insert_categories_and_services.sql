-- Insert Categories and Services for AllinOne Services
-- Run this script after creating the categories table

USE allinone_services;

-- Insert Categories
INSERT INTO categories (category_name, description, icon, display_order, is_active) VALUES
('Women\'s Salon & Spa', 'Hair care, beauty treatments, and spa services for women', '💇‍♀️', 1, TRUE),
('Men\'s Salon & Spa', 'Haircuts, grooming, and spa services for men', '💇‍♂️', 2, TRUE),
('Cleaning', 'Home cleaning, deep cleaning, and pest control services', '🧹', 3, TRUE),
('Electrician', 'Electrical repairs, installations, and maintenance', '⚡', 4, TRUE),
('Plumber', 'Plumbing repairs, installations, and maintenance', '🔧', 5, TRUE),
('Carpenter', 'Furniture repair, installation, and carpentry work', '🪚', 6, TRUE),
('Home Painting', 'Interior and exterior painting services', '🎨', 7, TRUE),
('AC & Appliance Repair', 'AC, washing machine, geyser, and appliance repair services', '❄️', 8, TRUE)
ON DUPLICATE KEY UPDATE category_name=category_name;

-- Get category IDs (assuming they are inserted in order)
SET @women_salon_id = (SELECT id FROM categories WHERE category_name = 'Women\'s Salon & Spa');
SET @men_salon_id = (SELECT id FROM categories WHERE category_name = 'Men\'s Salon & Spa');
SET @cleaning_id = (SELECT id FROM categories WHERE category_name = 'Cleaning');
SET @electrician_id = (SELECT id FROM categories WHERE category_name = 'Electrician');
SET @plumber_id = (SELECT id FROM categories WHERE category_name = 'Plumber');
SET @carpenter_id = (SELECT id FROM categories WHERE category_name = 'Carpenter');
SET @painting_id = (SELECT id FROM categories WHERE category_name = 'Home Painting');
SET @appliance_id = (SELECT id FROM categories WHERE category_name = 'AC & Appliance Repair');

-- Insert Services for Home repair & installation (Plumber/Electrician/Carpenter)
INSERT INTO services (category_id, service_name, description, price, service_category) VALUES
-- Plumber Services
(@plumber_id, 'Drill & hang (wall decor)', 'Professional drilling and hanging of wall decorations, frames, and fixtures', 129, 'Plumber'),
(@plumber_id, 'Tap repair', 'Complete tap repair and replacement services', 139, 'Plumber'),
(@plumber_id, 'Jet spray installation', 'Installation of jet spray and bidet systems', 139, 'Plumber'),
-- Electrician Services
(@electrician_id, 'Switchboard/switchbox repair', 'Electrical switchboard and switchbox repair and replacement', 110, 'Electrician'),
(@electrician_id, 'Fan repair (ceiling/exhaust/wall)', 'Repair and maintenance of ceiling, exhaust, and wall fans', 199, 'Electrician'),
-- Carpenter Services
(@carpenter_id, 'Furniture assembly', 'Professional furniture assembly and installation', 299, 'Carpenter'),
(@carpenter_id, 'Door repair', 'Door repair, alignment, and lock installation', 249, 'Carpenter'),
(@carpenter_id, 'Cabinet installation', 'Kitchen and wardrobe cabinet installation', 499, 'Carpenter');

-- Insert Services for Men's Salon
INSERT INTO services (category_id, service_name, description, price, service_category) VALUES
(@men_salon_id, 'Haircut & beard styling', 'Professional haircut and beard trimming with styling', 199, 'Men\'s Salon & Spa'),
(@men_salon_id, 'Facial & cleanup', 'Deep cleansing facial and skin cleanup for men', 299, 'Men\'s Salon & Spa'),
(@men_salon_id, 'Pedicure & Manicure', 'Complete pedicure and manicure services for men', 249, 'Men\'s Salon & Spa'),
(@men_salon_id, 'Hair color & Hair spa', 'Hair coloring and spa treatment for men', 599, 'Men\'s Salon & Spa');

-- Insert Services for Women's Salon
INSERT INTO services (category_id, service_name, description, price, service_category) VALUES
(@women_salon_id, 'Waxing', 'Full body and partial waxing services', 399, 'Women\'s Salon & Spa'),
(@women_salon_id, 'Cleanup', 'Facial cleanup and skin treatment', 349, 'Women\'s Salon & Spa'),
(@women_salon_id, 'Hair care', 'Hair spa, treatment, and styling services', 499, 'Women\'s Salon & Spa'),
(@women_salon_id, 'Haircut & styling', 'Professional haircut and styling', 249, 'Women\'s Salon & Spa'),
(@women_salon_id, 'Manicure & Pedicure', 'Complete manicure and pedicure services', 299, 'Women\'s Salon & Spa');

-- Insert Services for Cleaning
INSERT INTO services (category_id, service_name, description, price, service_category) VALUES
(@cleaning_id, 'Bathroom & kitchen cleaning', 'Deep cleaning of bathroom and kitchen areas', 499, 'Cleaning'),
(@cleaning_id, 'Full Home/ Move-in Cleaning', 'Complete home cleaning for move-in or deep cleaning', 1299, 'Cleaning'),
(@cleaning_id, 'Sofa & Carpet Cleaning', 'Professional sofa and carpet cleaning services', 599, 'Cleaning'),
(@cleaning_id, 'Pest Control', 'Complete pest control and fumigation services', 699, 'Cleaning'),
(@cleaning_id, 'Window Cleaning', 'Interior and exterior window cleaning', 299, 'Cleaning');

-- Insert Services for AC & Appliance Repair
INSERT INTO services (category_id, service_name, description, price, service_category) VALUES
(@appliance_id, 'AC Repair & Service', 'AC repair, servicing, and gas filling', 599, 'AC & Appliance Repair'),
(@appliance_id, 'Washing Machine Repair', 'Washing machine repair and maintenance', 399, 'AC & Appliance Repair'),
(@appliance_id, 'Geyser Repair', 'Geyser repair, installation, and maintenance', 349, 'AC & Appliance Repair'),
(@appliance_id, 'Water Purifier Service', 'Water purifier installation, repair, and filter replacement', 299, 'AC & Appliance Repair'),
(@appliance_id, 'Chimney Cleaning & Repair', 'Kitchen chimney cleaning and repair services', 449, 'AC & Appliance Repair'),
(@appliance_id, 'Refrigerator Repair', 'Refrigerator repair and gas filling', 499, 'AC & Appliance Repair'),
(@appliance_id, 'Microwave Repair', 'Microwave oven repair and maintenance', 349, 'AC & Appliance Repair');

-- Insert Services for Home Painting
INSERT INTO services (category_id, service_name, description, price, service_category) VALUES
(@painting_id, 'Interior Painting', 'Complete interior wall painting services', 15, 'Home Painting'), -- per sq ft
(@painting_id, 'Exterior Painting', 'Exterior wall painting and waterproofing', 20, 'Home Painting'), -- per sq ft
(@painting_id, 'Ceiling Painting', 'Ceiling painting and whitewashing', 12, 'Home Painting'), -- per sq ft
(@painting_id, 'Wall Texture & Design', 'Wall texture and decorative painting', 25, 'Home Painting'); -- per sq ft

-- Note: Painting services are typically charged per square foot, but we're setting a base price here
-- You may want to adjust these prices or add a note about per sq ft pricing

