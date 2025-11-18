-- Update existing provider locations to Indian cities
-- Run this script to update providers that have US locations to Indian locations

USE allinone_services;

-- Update provider locations to Indian cities
UPDATE service_providers 
SET 
  current_address = '{"address": "123 MG Road", "city": "Patna", "state": "Bihar", "country": "India"}',
  residential_address = '{"address": "123 MG Road", "city": "Patna", "state": "Bihar", "country": "India"}'
WHERE id = 1 AND JSON_EXTRACT(current_address, '$.city') = 'New York';

UPDATE service_providers 
SET 
  current_address = '{"address": "456 Connaught Place", "city": "Delhi", "state": "Delhi", "country": "India"}',
  residential_address = '{"address": "456 Connaught Place", "city": "Delhi", "state": "Delhi", "country": "India"}'
WHERE id = 2 AND JSON_EXTRACT(current_address, '$.city') = 'Los Angeles';

UPDATE service_providers 
SET 
  current_address = '{"address": "789 Bandra West", "city": "Mumbai", "state": "Maharashtra", "country": "India"}',
  residential_address = '{"address": "789 Bandra West", "city": "Mumbai", "state": "Maharashtra", "country": "India"}'
WHERE id = 3 AND JSON_EXTRACT(current_address, '$.city') = 'Chicago';

UPDATE service_providers 
SET 
  current_address = '{"address": "321 Koramangala", "city": "Bengaluru", "state": "Karnataka", "country": "India"}',
  residential_address = '{"address": "321 Koramangala", "city": "Bengaluru", "state": "Karnataka", "country": "India"}'
WHERE id = 4 AND JSON_EXTRACT(current_address, '$.city') = 'Miami';

UPDATE service_providers 
SET 
  current_address = '{"address": "654 T Nagar", "city": "Chennai", "state": "Tamil Nadu", "country": "India"}',
  residential_address = '{"address": "654 T Nagar", "city": "Chennai", "state": "Tamil Nadu", "country": "India"}'
WHERE id = 5 AND JSON_EXTRACT(current_address, '$.city') = 'Seattle';

-- Verify the updates
SELECT 
  sp.id,
  u.name as provider_name,
  JSON_EXTRACT(sp.current_address, '$.city') as city,
  JSON_EXTRACT(sp.current_address, '$.state') as state
FROM service_providers sp
JOIN users u ON sp.user_id = u.id
WHERE sp.status = 'active';

