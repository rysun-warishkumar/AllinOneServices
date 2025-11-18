const pool = require('../config/database');

class ServiceLocation {
  // Enable/disable a service in a location
  static async setAvailability(serviceId, city, state, country, isEnabled) {
    const [result] = await pool.execute(
      `INSERT INTO service_locations (service_id, city, state, country, is_enabled)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE is_enabled = ?`,
      [serviceId, city, state, country || 'India', isEnabled, isEnabled]
    );
    return result.insertId || result.affectedRows;
  }

  // Check if service is available in location
  static async isAvailable(serviceId, city, state) {
    const [rows] = await pool.execute(
      `SELECT is_enabled FROM service_locations
       WHERE service_id = ? AND city = ? AND state = ?`,
      [serviceId, city, state]
    );
    // If no record exists, service is available by default
    if (rows.length === 0) return true;
    return rows[0].is_enabled === 1;
  }

  // Get all locations for a service
  static async getLocationsForService(serviceId) {
    const [rows] = await pool.execute(
      `SELECT * FROM service_locations WHERE service_id = ?`,
      [serviceId]
    );
    return rows;
  }

  // Get all services available in a location
  static async getServicesForLocation(city, state) {
    const [rows] = await pool.execute(
      `SELECT s.*, sl.is_enabled
       FROM services s
       LEFT JOIN service_locations sl ON s.id = sl.service_id AND sl.city = ? AND sl.state = ?
       WHERE (sl.is_enabled = TRUE OR sl.id IS NULL)`,
      [city, state]
    );
    return rows;
  }
}

module.exports = ServiceLocation;

