const pool = require('../config/database');

class Wallet {
  static async create(user_id) {
    const [result] = await pool.execute(
      'INSERT INTO wallets (user_id, balance) VALUES (?, 0.00)',
      [user_id]
    );
    return result.insertId;
  }

  static async findByUserId(user_id) {
    const [rows] = await pool.execute(
      'SELECT * FROM wallets WHERE user_id = ?',
      [user_id]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM wallets WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async updateBalance(wallet_id, newBalance) {
    const [result] = await pool.execute(
      'UPDATE wallets SET balance = ?, updated_at = NOW() WHERE id = ?',
      [newBalance, wallet_id]
    );
    return result.affectedRows > 0;
  }

  static async addBalance(wallet_id, amount) {
    const [result] = await pool.execute(
      'UPDATE wallets SET balance = balance + ?, updated_at = NOW() WHERE id = ?',
      [amount, wallet_id]
    );
    return result.affectedRows > 0;
  }

  static async deductBalance(wallet_id, amount) {
    const [result] = await pool.execute(
      'UPDATE wallets SET balance = balance - ?, updated_at = NOW() WHERE id = ? AND balance >= ?',
      [amount, wallet_id, amount]
    );
    return result.affectedRows > 0;
  }

  static async findAll(filters = {}) {
    let query = `
      SELECT w.*, u.name, u.email, u.mobile
      FROM wallets w
      JOIN users u ON w.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.user_id) {
      query += ' AND w.user_id = ?';
      params.push(filters.user_id);
    }

    if (filters.min_balance !== undefined) {
      query += ' AND w.balance >= ?';
      params.push(filters.min_balance);
    }

    if (filters.max_balance !== undefined) {
      query += ' AND w.balance <= ?';
      params.push(filters.max_balance);
    }

    query += ' ORDER BY w.updated_at DESC';

    const [rows] = await pool.execute(query, params);
    return rows;
  }
}

module.exports = Wallet;
