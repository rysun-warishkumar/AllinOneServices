const pool = require('../config/database');

class ExtraCharge {
  static async create(bookingId, itemName, price) {
    const [result] = await pool.execute(
      'INSERT INTO booking_extra_charges (booking_id, item_name, price) VALUES (?, ?, ?)',
      [bookingId, itemName, price]
    );
    return result.insertId;
  }

  static async findByBookingId(bookingId) {
    const [rows] = await pool.execute(
      'SELECT * FROM booking_extra_charges WHERE booking_id = ? ORDER BY created_at ASC',
      [bookingId]
    );
    return rows;
  }

  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM booking_extra_charges WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  static async deleteByBookingId(bookingId) {
    const [result] = await pool.execute(
      'DELETE FROM booking_extra_charges WHERE booking_id = ?',
      [bookingId]
    );
    return result.affectedRows > 0;
  }

  static async calculateTotal(bookingId) {
    const [rows] = await pool.execute(
      'SELECT COALESCE(SUM(price), 0) as total FROM booking_extra_charges WHERE booking_id = ?',
      [bookingId]
    );
    return parseFloat(rows[0].total || 0);
  }
}

module.exports = ExtraCharge;

