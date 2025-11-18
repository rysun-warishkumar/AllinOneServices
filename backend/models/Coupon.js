const pool = require('../config/database');

class Coupon {
  static async create(couponData) {
    const {
      coupon_code,
      description,
      discount_type,
      discount_value,
      minimum_amount,
      maximum_discount,
      usage_limit,
      per_user_limit,
      start_date,
      end_date,
      is_active,
      applicable_to,
      applicable_service_id,
      applicable_category_id,
      created_by
    } = couponData;

    const [result] = await pool.execute(
      `INSERT INTO coupons (
        coupon_code, description, discount_type, discount_value, minimum_amount,
        maximum_discount, usage_limit, per_user_limit, start_date, end_date,
        is_active, applicable_to, applicable_service_id, applicable_category_id, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        coupon_code,
        description || null,
        discount_type,
        discount_value,
        minimum_amount || 0,
        maximum_discount || null,
        usage_limit || null,
        per_user_limit || 1,
        start_date,
        end_date,
        is_active !== undefined ? is_active : true,
        applicable_to || 'all',
        applicable_service_id || null,
        applicable_category_id || null,
        created_by || null
      ]
    );

    return result.insertId;
  }

  static async findByCode(coupon_code) {
    const [rows] = await pool.execute(
      'SELECT * FROM coupons WHERE coupon_code = ?',
      [coupon_code]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM coupons WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async findAll(filters = {}) {
    let query = `
      SELECT c.*, 
             u.name as created_by_name,
             s.service_name as applicable_service_name,
             cat.category_name as applicable_category_name
      FROM coupons c
      LEFT JOIN users u ON c.created_by = u.id
      LEFT JOIN services s ON c.applicable_service_id = s.id
      LEFT JOIN categories cat ON c.applicable_category_id = cat.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.is_active !== undefined) {
      query += ' AND c.is_active = ?';
      params.push(filters.is_active);
    }

    if (filters.search) {
      query += ' AND (c.coupon_code LIKE ? OR c.description LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY c.created_at DESC';

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];

    const allowedFields = [
      'coupon_code', 'description', 'discount_type', 'discount_value',
      'minimum_amount', 'maximum_discount', 'usage_limit', 'per_user_limit',
      'start_date', 'end_date', 'is_active', 'applicable_to',
      'applicable_service_id', 'applicable_category_id'
    ];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(updateData[field] === null ? null : updateData[field]);
      }
    });

    if (fields.length === 0) return false;

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE coupons SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM coupons WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  static async validateCoupon(coupon_code, user_id, service_id, amount) {
    const coupon = await this.findByCode(coupon_code);

    if (!coupon) {
      return { valid: false, error: 'Invalid coupon code' };
    }

    if (!coupon.is_active) {
      return { valid: false, error: 'This coupon is not active' };
    }

    const now = new Date();
    const startDate = new Date(coupon.start_date);
    const endDate = new Date(coupon.end_date);

    if (now < startDate) {
      return { valid: false, error: 'This coupon is not yet valid' };
    }

    if (now > endDate) {
      return { valid: false, error: 'This coupon has expired' };
    }

    if (coupon.usage_limit !== null && coupon.usage_count >= coupon.usage_limit) {
      return { valid: false, error: 'This coupon has reached its usage limit' };
    }

    if (amount < coupon.minimum_amount) {
      return { valid: false, error: `Minimum order amount of ₹${coupon.minimum_amount} required` };
    }

    // Check per-user limit
    const [usageRows] = await pool.execute(
      'SELECT COUNT(*) as count FROM coupon_usage WHERE coupon_id = ? AND user_id = ?',
      [coupon.id, user_id]
    );

    if (usageRows[0].count >= coupon.per_user_limit) {
      return { valid: false, error: 'You have already used this coupon maximum times' };
    }

    // Check applicability
    if (coupon.applicable_to === 'service' && coupon.applicable_service_id !== service_id) {
      return { valid: false, error: 'This coupon is not applicable to this service' };
    }

    if (coupon.applicable_to === 'category') {
      // Get service category
      const [serviceRows] = await pool.execute(
        'SELECT category_id FROM services WHERE id = ?',
        [service_id]
      );
      if (serviceRows[0]?.category_id !== coupon.applicable_category_id) {
        return { valid: false, error: 'This coupon is not applicable to this service category' };
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discount_type === 'fixed') {
      discountAmount = Math.min(coupon.discount_value, amount);
    } else {
      discountAmount = (amount * coupon.discount_value) / 100;
      if (coupon.maximum_discount !== null) {
        discountAmount = Math.min(discountAmount, coupon.maximum_discount);
      }
    }

    const finalAmount = Math.max(0, amount - discountAmount);

    return {
      valid: true,
      coupon: {
        id: coupon.id,
        coupon_code: coupon.coupon_code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        discount_amount: discountAmount,
        original_amount: amount,
        final_amount: finalAmount
      }
    };
  }

  static async recordUsage(coupon_id, user_id, booking_id, discount_amount, original_amount, final_amount, connection = null) {
    const useTransaction = !connection;
    if (!connection) {
      connection = await pool.getConnection();
      await connection.beginTransaction();
    }
    
    try {
      // Record usage
      const [result] = await connection.execute(
        `INSERT INTO coupon_usage (coupon_id, user_id, booking_id, discount_amount, original_amount, final_amount)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [coupon_id, user_id, booking_id, discount_amount, original_amount, final_amount]
      );

      // Update usage count
      await connection.execute(
        'UPDATE coupons SET usage_count = usage_count + 1 WHERE id = ?',
        [coupon_id]
      );

      if (useTransaction) {
        await connection.commit();
      }
      return result.insertId;
    } catch (error) {
      if (useTransaction) {
        await connection.rollback();
      }
      throw error;
    } finally {
      if (useTransaction) {
        connection.release();
      }
    }
  }

  static async getUsageStats(coupon_id) {
    const [rows] = await pool.execute(
      `SELECT 
        COUNT(*) as total_uses,
        SUM(discount_amount) as total_discount_given,
        SUM(final_amount) as total_revenue
       FROM coupon_usage
       WHERE coupon_id = ?`,
      [coupon_id]
    );
    return rows[0];
  }

  static async getUserUsage(coupon_id, user_id) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as count FROM coupon_usage WHERE coupon_id = ? AND user_id = ?',
      [coupon_id, user_id]
    );
    return rows[0].count;
  }
}

module.exports = Coupon;

