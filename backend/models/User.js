const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create(userData) {
    const { name, email, password, user_type, mobile, date_of_birth } = userData;
    const password_hash = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, mobile, date_of_birth, password_hash, user_type) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, mobile || null, date_of_birth || null, password_hash, user_type]
    );

    return result.insertId;
  }

  static async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, name, email, mobile, date_of_birth, user_type, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async findAll(filters = {}) {
    let query = 'SELECT id, name, email, mobile, date_of_birth, user_type, created_at FROM users WHERE 1=1';
    const params = [];

    if (filters.user_type) {
      query += ' AND user_type = ?';
      params.push(filters.user_type);
    }

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async verifyPassword(password, password_hash) {
    return await bcrypt.compare(password, password_hash);
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];

    if (updateData.name) {
      fields.push('name = ?');
      values.push(updateData.name);
    }
    if (updateData.email) {
      fields.push('email = ?');
      values.push(updateData.email);
    }
    if (updateData.mobile !== undefined) {
      fields.push('mobile = ?');
      values.push(updateData.mobile || null);
    }
    if (updateData.date_of_birth !== undefined) {
      fields.push('date_of_birth = ?');
      values.push(updateData.date_of_birth || null);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }
}

module.exports = User;

