const pool = require('../config/database');

class BookingItem {
  static async create(bookingItemData, connection = null) {
    const {
      booking_id,
      service_id,
      service_price,
      coupon_id,
      coupon_discount_amount,
      quantity,
      special_requirements
    } = bookingItemData;

    const db = connection || pool;
    const [result] = await db.execute(
      `INSERT INTO booking_items (
        booking_id, service_id, service_price, coupon_id, coupon_discount_amount,
        quantity, special_requirements
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        booking_id,
        service_id,
        service_price,
        coupon_id || null,
        coupon_discount_amount || 0,
        quantity || 1,
        special_requirements || null
      ]
    );

    return result.insertId;
  }

  static async createMultiple(items, booking_id, connection = null) {
    const db = connection || pool;
    const itemIds = [];

    for (const item of items) {
      const itemId = await this.create({
        ...item,
        booking_id
      }, db);
      itemIds.push(itemId);
    }

    return itemIds;
  }

  static async findByBookingId(booking_id) {
    const [rows] = await pool.execute(
      `SELECT bi.*, 
              s.service_name, s.description, s.service_category,
              c.coupon_code,
              sp.id as provider_id, sp.service_category as provider_category
       FROM booking_items bi
       JOIN services s ON bi.service_id = s.id
       LEFT JOIN coupons c ON bi.coupon_id = c.id
       LEFT JOIN service_providers sp ON s.provider_id = sp.id
       WHERE bi.booking_id = ?
       ORDER BY bi.created_at ASC`,
      [booking_id]
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT bi.*, 
              s.service_name, s.description, s.service_category
       FROM booking_items bi
       JOIN services s ON bi.service_id = s.id
       WHERE bi.id = ?`,
      [id]
    );
    return rows[0];
  }

  static async update(id, updateData, connection = null) {
    const db = connection || pool;
    const fields = [];
    const values = [];

    const allowedFields = [
      'status', 'assigned_provider_id', 'special_requirements', 'quantity'
    ];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(updateData[field] === null ? null : updateData[field]);
      }
    });

    if (fields.length === 0) return false;

    values.push(id);
    const [result] = await db.execute(
      `UPDATE booking_items SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  static async calculateTotal(booking_id) {
    const [rows] = await pool.execute(
      `SELECT 
        SUM(service_price * quantity) as subtotal,
        SUM(coupon_discount_amount * quantity) as total_discount
       FROM booking_items
       WHERE booking_id = ?`,
      [booking_id]
    );
    return {
      subtotal: parseFloat(rows[0].subtotal || 0),
      total_discount: parseFloat(rows[0].total_discount || 0),
      total: parseFloat(rows[0].subtotal || 0) - parseFloat(rows[0].total_discount || 0)
    };
  }
}

module.exports = BookingItem;

