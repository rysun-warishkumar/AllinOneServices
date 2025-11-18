const pool = require('../config/database');

class Review {
  static async create(reviewData) {
    const { booking_id, rating, comment } = reviewData;

    const [result] = await pool.execute(
      'INSERT INTO reviews (booking_id, rating, comment) VALUES (?, ?, ?)',
      [booking_id, rating, comment]
    );

    return result.insertId;
  }

  static async findByBookingId(booking_id) {
    const [rows] = await pool.execute(
      'SELECT * FROM reviews WHERE booking_id = ?',
      [booking_id]
    );
    return rows[0];
  }

  static async findByServiceId(service_id) {
    const [rows] = await pool.execute(
      `SELECT DISTINCT r.*, u.name as user_name
       FROM reviews r
       JOIN bookings b ON r.booking_id = b.id
       JOIN users u ON b.user_id = u.id
       LEFT JOIN booking_items bi ON b.id = bi.booking_id
       WHERE b.service_id = ? OR bi.service_id = ?`,
      [service_id, service_id]
    );
    return rows;
  }

  static async getAverageRating(service_id) {
    const [rows] = await pool.execute(
      `SELECT AVG(r.rating) as average_rating, COUNT(DISTINCT r.id) as total_reviews
       FROM reviews r
       JOIN bookings b ON r.booking_id = b.id
       LEFT JOIN booking_items bi ON b.id = bi.booking_id
       WHERE b.service_id = ? OR bi.service_id = ?`,
      [service_id, service_id]
    );
    return rows[0];
  }
}

module.exports = Review;

