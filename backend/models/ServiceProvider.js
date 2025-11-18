const pool = require('../config/database');

class ServiceProvider {
  static async create(providerData) {
    const { 
      user_id, 
      service_category, 
      years_of_experience,
      residential_address,
      current_address,
      additional_details,
      profile_details, 
      status = 'pending' 
    } = providerData;

    const [result] = await pool.execute(
      `INSERT INTO service_providers 
       (user_id, service_category, years_of_experience, residential_address, current_address, additional_details, profile_details, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id, 
        service_category, 
        years_of_experience || null,
        residential_address ? JSON.stringify(residential_address) : null,
        current_address ? JSON.stringify(current_address) : null,
        additional_details || null,
        profile_details ? JSON.stringify(profile_details) : null, 
        status
      ]
    );

    return result.insertId;
  }

  static async findByUserId(user_id) {
    const [rows] = await pool.execute(
      'SELECT * FROM service_providers WHERE user_id = ?',
      [user_id]
    );
    if (rows[0]) {
      const provider = rows[0];
      // Parse JSON fields
      if (typeof provider.residential_address === 'string') {
        try {
          provider.residential_address = JSON.parse(provider.residential_address);
        } catch (e) {
          // Invalid JSON, keep as is
        }
      }
      if (typeof provider.current_address === 'string') {
        try {
          provider.current_address = JSON.parse(provider.current_address);
        } catch (e) {
          // Invalid JSON, keep as is
        }
      }
      if (typeof provider.profile_details === 'string') {
        try {
          provider.profile_details = JSON.parse(provider.profile_details);
        } catch (e) {
          // Invalid JSON, keep as is
        }
      }
    }
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT sp.*, u.name, u.email 
       FROM service_providers sp 
       JOIN users u ON sp.user_id = u.id 
       WHERE sp.id = ?`,
      [id]
    );
    return rows[0];
  }

  static async findAll(filters = {}) {
    let query = `
      SELECT sp.*, u.name, u.email 
      FROM service_providers sp 
      JOIN users u ON sp.user_id = u.id 
      WHERE 1=1
    `;
    const params = [];

    if (filters.status) {
      query += ' AND sp.status = ?';
      params.push(filters.status);
    }

    // For category filtering, we'll check both the old service_category field and the new provider_categories table
    if (filters.service_category) {
      query += ` AND (sp.service_category = ? OR sp.id IN (
        SELECT provider_id FROM provider_categories WHERE category = ?
      ))`;
      params.push(filters.service_category, filters.service_category);
    }

    query += ' ORDER BY sp.created_at DESC';

    const [rows] = await pool.execute(query, params);
    const ProviderCategory = require('./ProviderCategory');
    
    // Get categories for each provider
    const providersWithCategories = await Promise.all(
      rows.map(async (row) => {
        const provider = { ...row };
        // Parse JSON fields safely
        if (typeof provider.profile_details === 'string') {
          try {
            provider.profile_details = JSON.parse(provider.profile_details);
          } catch (e) {
            provider.profile_details = null;
          }
        }
        if (typeof provider.residential_address === 'string') {
          try {
            provider.residential_address = JSON.parse(provider.residential_address);
          } catch (e) {
            provider.residential_address = null;
          }
        }
        if (typeof provider.current_address === 'string') {
          try {
            provider.current_address = JSON.parse(provider.current_address);
          } catch (e) {
            provider.current_address = null;
          }
        }
        
        // Get categories from provider_categories table
        const categories = await ProviderCategory.getByProviderId(provider.id);
        provider.categories = categories.length > 0 
          ? categories 
          : (provider.service_category ? [provider.service_category] : []);
        
        return provider;
      })
    );
    
    return providersWithCategories;
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];

    if (updateData.service_category) {
      fields.push('service_category = ?');
      values.push(updateData.service_category);
    }
    if (updateData.profile_details) {
      fields.push('profile_details = ?');
      values.push(JSON.stringify(updateData.profile_details));
    }
    if (updateData.status) {
      fields.push('status = ?');
      values.push(updateData.status);
    }
    if (updateData.rejection_reason !== undefined) {
      fields.push('rejection_reason = ?');
      values.push(updateData.rejection_reason);
    }
    if (updateData.reviewed_by) {
      fields.push('reviewed_by = ?');
      values.push(updateData.reviewed_by);
      fields.push('reviewed_at = NOW()');
    }

    if (fields.length === 0) return null;

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE service_providers SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }
}

module.exports = ServiceProvider;

