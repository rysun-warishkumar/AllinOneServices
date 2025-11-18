const pool = require('../config/database');

class ServiceProviderService {
  // Assign a service to a provider in a specific location
  static async assign(serviceId, providerId, city, state) {
    const [result] = await pool.execute(
      `INSERT INTO service_provider_services (service_id, provider_id, city, state, is_active)
       VALUES (?, ?, ?, ?, TRUE)
       ON DUPLICATE KEY UPDATE is_active = TRUE`,
      [serviceId, providerId, city, state]
    );
    return result.insertId || result.affectedRows;
  }

  // Remove service assignment from provider
  static async unassign(serviceId, providerId, city, state) {
    const [result] = await pool.execute(
      `UPDATE service_provider_services 
       SET is_active = FALSE 
       WHERE service_id = ? AND provider_id = ? AND city = ? AND state = ?`,
      [serviceId, providerId, city, state]
    );
    return result.affectedRows > 0;
  }

  // Get all providers for a service in a location
  static async getProvidersForService(serviceId, city, state) {
    const [rows] = await pool.execute(
      `SELECT sps.*, sp.id as provider_id, u.name as provider_name, u.email as provider_email,
              sp.service_category, sp.current_address, sp.status as provider_status
       FROM service_provider_services sps
       JOIN service_providers sp ON sps.provider_id = sp.id
       JOIN users u ON sp.user_id = u.id
       WHERE sps.service_id = ? AND sps.city = ? AND sps.state = ? AND sps.is_active = TRUE
       AND sp.status = 'active'`,
      [serviceId, city, state]
    );
    return rows;
  }

  // Get all services for a provider
  static async getServicesForProvider(providerId) {
    const [rows] = await pool.execute(
      `SELECT sps.*, s.service_name, s.description, s.price, s.service_category
       FROM service_provider_services sps
       JOIN services s ON sps.service_id = s.id
       WHERE sps.provider_id = ? AND sps.is_active = TRUE`,
      [providerId]
    );
    return rows;
  }
}

module.exports = ServiceProviderService;

