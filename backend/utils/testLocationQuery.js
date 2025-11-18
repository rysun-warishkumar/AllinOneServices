// Test script to verify location-based service filtering
// Run with: node backend/utils/testLocationQuery.js

const pool = require('../config/database');

async function testLocationFiltering() {
  try {
    console.log('Testing location-based service filtering...\n');

    // Test 1: Get all services without location filter
    console.log('1. All services (no location filter):');
    const [allServices] = await pool.execute(`
      SELECT s.*, 
              COALESCE(s.service_category, sp.service_category) as service_category,
              u.name as provider_name, 
              sp.current_address as provider_address
      FROM services s
      LEFT JOIN service_providers sp ON s.provider_id = sp.id
      LEFT JOIN users u ON sp.user_id = u.id
      WHERE (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.status = 'active'))
      ORDER BY s.created_at DESC
    `);
    console.log(`   Found ${allServices.length} services`);
    allServices.forEach(s => {
      const address = s.provider_address ? (typeof s.provider_address === 'string' ? JSON.parse(s.provider_address) : s.provider_address) : null;
      console.log(`   - ${s.service_name} (Provider: ${s.provider_name || 'Admin'}, Location: ${address ? `${address.city}, ${address.state}` : 'N/A'})`);
    });

    // Test 2: Filter by city (Patna)
    console.log('\n2. Services in Patna, Bihar:');
    const [patnaServices] = await pool.execute(`
      SELECT s.*, 
              COALESCE(s.service_category, sp.service_category) as service_category,
              u.name as provider_name, 
              sp.current_address as provider_address
      FROM services s
      LEFT JOIN service_providers sp ON s.provider_id = sp.id
      LEFT JOIN users u ON sp.user_id = u.id
      WHERE (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.status = 'active'))
      AND (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.current_address IS NOT NULL AND JSON_EXTRACT(sp.current_address, '$.city') = ?))
      ORDER BY s.created_at DESC
    `, ['Patna']);
    console.log(`   Found ${patnaServices.length} services`);
    patnaServices.forEach(s => {
      const address = s.provider_address ? (typeof s.provider_address === 'string' ? JSON.parse(s.provider_address) : s.provider_address) : null;
      console.log(`   - ${s.service_name} (Provider: ${s.provider_name || 'Admin'}, Location: ${address ? `${address.city}, ${address.state}` : 'N/A'})`);
    });

    // Test 3: Filter by state (Bihar)
    console.log('\n3. Services in Bihar state:');
    const [biharServices] = await pool.execute(`
      SELECT s.*, 
              COALESCE(s.service_category, sp.service_category) as service_category,
              u.name as provider_name, 
              sp.current_address as provider_address
      FROM services s
      LEFT JOIN service_providers sp ON s.provider_id = sp.id
      LEFT JOIN users u ON sp.user_id = u.id
      WHERE (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.status = 'active'))
      AND (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.current_address IS NOT NULL AND JSON_EXTRACT(sp.current_address, '$.state') = ?))
      ORDER BY s.created_at DESC
    `, ['Bihar']);
    console.log(`   Found ${biharServices.length} services`);
    biharServices.forEach(s => {
      const address = s.provider_address ? (typeof s.provider_address === 'string' ? JSON.parse(s.provider_address) : s.provider_address) : s.provider_address) : null;
      console.log(`   - ${s.service_name} (Provider: ${s.provider_name || 'Admin'}, Location: ${address ? `${address.city}, ${address.state}` : 'N/A'})`);
    });

    // Test 4: Filter by city and state (Delhi)
    console.log('\n4. Services in Delhi, Delhi:');
    const [delhiServices] = await pool.execute(`
      SELECT s.*, 
              COALESCE(s.service_category, sp.service_category) as service_category,
              u.name as provider_name, 
              sp.current_address as provider_address
      FROM services s
      LEFT JOIN service_providers sp ON s.provider_id = sp.id
      LEFT JOIN users u ON sp.user_id = u.id
      WHERE (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.status = 'active'))
      AND (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.current_address IS NOT NULL AND JSON_EXTRACT(sp.current_address, '$.city') = ? AND JSON_EXTRACT(sp.current_address, '$.state') = ?))
      ORDER BY s.created_at DESC
    `, ['Delhi', 'Delhi']);
    console.log(`   Found ${delhiServices.length} services`);
    delhiServices.forEach(s => {
      const address = s.provider_address ? (typeof s.provider_address === 'string' ? JSON.parse(s.provider_address) : s.provider_address) : null;
      console.log(`   - ${s.service_name} (Provider: ${s.provider_name || 'Admin'}, Location: ${address ? `${address.city}, ${address.state}` : 'N/A'})`);
    });

    // Test 5: Check provider addresses
    console.log('\n5. Provider addresses in database:');
    const [providers] = await pool.execute(`
      SELECT sp.id, u.name, sp.current_address
      FROM service_providers sp
      JOIN users u ON sp.user_id = u.id
      WHERE sp.status = 'active'
    `);
    providers.forEach(p => {
      const address = p.current_address ? (typeof p.current_address === 'string' ? JSON.parse(p.current_address) : p.current_address) : null;
      console.log(`   - ${p.name}: ${address ? `${address.city}, ${address.state}` : 'No address'}`);
    });

    console.log('\n✅ Location filtering test completed!');
  } catch (error) {
    console.error('❌ Error testing location filtering:', error);
  } finally {
    process.exit(0);
  }
}

testLocationFiltering();

