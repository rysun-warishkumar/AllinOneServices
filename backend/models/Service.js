const pool = require('../config/database');

class Service {
  static async create(serviceData) {
    const { provider_id, service_name, description, price, service_category, category_id, image_url, status, created_by } = serviceData;

    // Default status: 'approved' for admin, 'pending' for provider
    const defaultStatus = created_by === 'provider' ? 'pending' : (status || 'approved');
    const defaultCreatedBy = created_by || 'admin';

    const [result] = await pool.execute(
      'INSERT INTO services (provider_id, category_id, service_category, service_name, description, image_url, price, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [provider_id || null, category_id || null, service_category || null, service_name, description, image_url || null, price, defaultStatus, defaultCreatedBy]
    );

    return result.insertId;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT s.*, 
              COALESCE(c.category_name, s.service_category, sp.service_category) as service_category,
              c.category_name as category_name,
              c.id as category_id,
              u.name as provider_name, 
              u.email as provider_email
       FROM services s
       LEFT JOIN categories c ON s.category_id = c.id
       LEFT JOIN service_providers sp ON s.provider_id = sp.id
       LEFT JOIN users u ON sp.user_id = u.id
       WHERE s.id = ?`,
      [id]
    );
    return rows[0];
  }

  static async findAll(filters = {}) {
    let query = `
      SELECT s.*, 
              COALESCE(c.category_name, s.service_category, sp.service_category) as service_category,
              c.category_name as category_name,
              c.id as category_id,
              u.name as provider_name, 
              u.email as provider_email,
              sp.current_address as provider_address
      FROM services s
      LEFT JOIN categories c ON s.category_id = c.id
      LEFT JOIN service_providers sp ON s.provider_id = sp.id
      LEFT JOIN users u ON sp.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    // For customer-facing queries, only show approved services with active providers OR services without providers (admin-created)
    if (filters.customer_view) {
      query += ` AND s.status = 'approved' AND (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.status = 'active'))`;
    }

    // Filter by status if provided
    if (filters.status) {
      query += ' AND s.status = ?';
      params.push(filters.status);
    }

    // Filter by created_by if provided
    if (filters.created_by) {
      query += ' AND s.created_by = ?';
      params.push(filters.created_by);
    }

    if (filters.service_category) {
      query += ' AND (c.category_name = ? OR s.service_category = ? OR sp.service_category = ?)';
      params.push(filters.service_category, filters.service_category, filters.service_category);
    }

    if (filters.category_id) {
      query += ' AND s.category_id = ?';
      params.push(filters.category_id);
    }

    if (filters.provider_id) {
      query += ' AND s.provider_id = ?';
      params.push(filters.provider_id);
    }

    if (filters.search) {
      query += ' AND (s.service_name LIKE ? OR s.description LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm);
    }

    // Location-based filtering
    // Only filter by location if city or state is provided
    // Show services without providers (admin-created) OR services with matching location
    if (filters.city || filters.state) {
      let locationConditions = [];
      let locationParams = [];
      
      // If city is specified, match by city
      if (filters.city) {
        locationConditions.push(`JSON_UNQUOTE(JSON_EXTRACT(sp.current_address, '$.city')) = ?`);
        locationParams.push(filters.city);
      }
      
      // If state is specified, match by state
      if (filters.state) {
        locationConditions.push(`JSON_UNQUOTE(JSON_EXTRACT(sp.current_address, '$.state')) = ?`);
        locationParams.push(filters.state);
      }
      
      // Show services that either:
      // 1. Have no provider (admin-created services) - these are available everywhere
      // 2. Have a provider with matching location
      if (locationConditions.length > 0) {
        const locationCondition = locationConditions.join(' AND ');
        query += ` AND (s.provider_id IS NULL OR (s.provider_id IS NOT NULL AND sp.current_address IS NOT NULL AND ${locationCondition}))`;
        // Add location parameters to the params array
        params.push(...locationParams);
      }
    }

    query += ' ORDER BY s.created_at DESC';

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];

    if (updateData.service_name) {
      fields.push('service_name = ?');
      values.push(updateData.service_name);
    }
    if (updateData.description) {
      fields.push('description = ?');
      values.push(updateData.description);
    }
    if (updateData.price !== undefined) {
      fields.push('price = ?');
      values.push(updateData.price);
    }
    if (updateData.service_category !== undefined) {
      fields.push('service_category = ?');
      values.push(updateData.service_category);
    }
    if (updateData.category_id !== undefined) {
      fields.push('category_id = ?');
      values.push(updateData.category_id || null);
    }
    if (updateData.image_url !== undefined) {
      fields.push('image_url = ?');
      values.push(updateData.image_url || null);
    }
    if (updateData.provider_id !== undefined) {
      fields.push('provider_id = ?');
      values.push(updateData.provider_id || null);
    }
    if (updateData.status !== undefined) {
      fields.push('status = ?');
      values.push(updateData.status);
      // If status is being changed, update reviewed_at
      if (updateData.status === 'approved' || updateData.status === 'rejected') {
        fields.push('reviewed_at = NOW()');
      }
    }
    if (updateData.rejection_reason !== undefined) {
      fields.push('rejection_reason = ?');
      values.push(updateData.rejection_reason || null);
    }
    if (updateData.reviewed_by !== undefined) {
      fields.push('reviewed_by = ?');
      values.push(updateData.reviewed_by || null);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE services SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM services WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  static async approve(id, reviewedBy) {
    const [result] = await pool.execute(
      'UPDATE services SET status = ?, reviewed_at = NOW(), reviewed_by = ?, rejection_reason = NULL WHERE id = ?',
      ['approved', reviewedBy, id]
    );
    return result.affectedRows > 0;
  }

  static async reject(id, reviewedBy, rejectionReason) {
    const [result] = await pool.execute(
      'UPDATE services SET status = ?, reviewed_at = NOW(), reviewed_by = ?, rejection_reason = ? WHERE id = ?',
      ['rejected', reviewedBy, rejectionReason || null, id]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Service;

