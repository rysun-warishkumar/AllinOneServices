-- Script to verify location data in the database
-- Run this to check if providers have correct location data

USE allinone_services;

-- Check all providers and their locations
SELECT 
  sp.id as provider_id,
  u.name as provider_name,
  sp.service_category,
  JSON_EXTRACT(sp.current_address, '$.city') as city,
  JSON_EXTRACT(sp.current_address, '$.state') as state,
  sp.current_address as full_address,
  sp.status
FROM service_providers sp
JOIN users u ON sp.user_id = u.id
ORDER BY sp.id;

-- Count services by location
SELECT 
  JSON_EXTRACT(sp.current_address, '$.city') as city,
  JSON_EXTRACT(sp.current_address, '$.state') as state,
  COUNT(s.id) as service_count
FROM services s
LEFT JOIN service_providers sp ON s.provider_id = sp.id
WHERE s.provider_id IS NOT NULL
GROUP BY city, state
ORDER BY service_count DESC;

-- Count all services (including admin-created)
SELECT 
  CASE 
    WHEN s.provider_id IS NULL THEN 'Admin-created (No location)'
    ELSE CONCAT(JSON_EXTRACT(sp.current_address, '$.city'), ', ', JSON_EXTRACT(sp.current_address, '$.state'))
  END as location,
  COUNT(*) as service_count
FROM services s
LEFT JOIN service_providers sp ON s.provider_id = sp.id
GROUP BY location
ORDER BY service_count DESC;

-- Test query for Patna services
SELECT 
  s.id,
  s.service_name,
  u.name as provider_name,
  JSON_EXTRACT(sp.current_address, '$.city') as city,
  JSON_EXTRACT(sp.current_address, '$.state') as state
FROM services s
LEFT JOIN service_providers sp ON s.provider_id = sp.id
LEFT JOIN users u ON sp.user_id = u.id
WHERE (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.current_address IS NOT NULL 
  AND JSON_UNQUOTE(JSON_EXTRACT(sp.current_address, '$.city')) = 'Patna'
  AND JSON_UNQUOTE(JSON_EXTRACT(sp.current_address, '$.state')) = 'Bihar'))
ORDER BY s.id;

-- Test query for Ahmedabad services
SELECT 
  s.id,
  s.service_name,
  u.name as provider_name,
  JSON_EXTRACT(sp.current_address, '$.city') as city,
  JSON_EXTRACT(sp.current_address, '$.state') as state
FROM services s
LEFT JOIN service_providers sp ON s.provider_id = sp.id
LEFT JOIN users u ON sp.user_id = u.id
WHERE (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.current_address IS NOT NULL 
  AND JSON_UNQUOTE(JSON_EXTRACT(sp.current_address, '$.city')) = 'Ahmedabad'
  AND JSON_UNQUOTE(JSON_EXTRACT(sp.current_address, '$.state')) = 'Gujarat'))
ORDER BY s.id;

