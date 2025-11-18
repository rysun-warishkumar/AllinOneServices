const pool = require('../config/database');

class WalletTransaction {
  static async create(transactionData) {
    const {
      wallet_id,
      transaction_type,
      amount,
      description,
      reference_type,
      reference_id,
      status = 'completed'
    } = transactionData;

    const [result] = await pool.execute(
      `INSERT INTO wallet_transactions 
       (wallet_id, transaction_type, amount, description, reference_type, reference_id, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [wallet_id, transaction_type, amount, description, reference_type || null, reference_id || null, status]
    );
    return result.insertId;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM wallet_transactions WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async findByWalletId(wallet_id, filters = {}) {
    let query = `
      SELECT * FROM wallet_transactions 
      WHERE wallet_id = ?
    `;
    const params = [wallet_id];

    if (filters.transaction_type) {
      query += ' AND transaction_type = ?';
      params.push(filters.transaction_type);
    }

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters.reference_type) {
      query += ' AND reference_type = ?';
      params.push(filters.reference_type);
    }

    if (filters.start_date) {
      query += ' AND created_at >= ?';
      params.push(filters.start_date);
    }

    if (filters.end_date) {
      query += ' AND created_at <= ?';
      params.push(filters.end_date);
    }

    query += ' ORDER BY created_at DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(filters.limit);
    }

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async findAll(filters = {}) {
    let query = `
      SELECT wt.*, w.user_id, u.name as user_name, u.email as user_email
      FROM wallet_transactions wt
      JOIN wallets w ON wt.wallet_id = w.id
      JOIN users u ON w.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.user_id) {
      query += ' AND w.user_id = ?';
      params.push(filters.user_id);
    }

    if (filters.transaction_type) {
      query += ' AND wt.transaction_type = ?';
      params.push(filters.transaction_type);
    }

    if (filters.status) {
      query += ' AND wt.status = ?';
      params.push(filters.status);
    }

    if (filters.reference_type) {
      query += ' AND wt.reference_type = ?';
      params.push(filters.reference_type);
    }

    if (filters.start_date) {
      query += ' AND wt.created_at >= ?';
      params.push(filters.start_date);
    }

    if (filters.end_date) {
      query += ' AND wt.created_at <= ?';
      params.push(filters.end_date);
    }

    query += ' ORDER BY wt.created_at DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(parseInt(filters.limit));
    }

    if (filters.offset) {
      query += ' OFFSET ?';
      params.push(parseInt(filters.offset));
    }

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async updateStatus(id, status) {
    const [result] = await pool.execute(
      'UPDATE wallet_transactions SET status = ? WHERE id = ?',
      [status, id]
    );
    return result.affectedRows > 0;
  }

  static async getTotalByType(wallet_id, transaction_type, filters = {}) {
    let query = `
      SELECT COALESCE(SUM(amount), 0) as total
      FROM wallet_transactions
      WHERE wallet_id = ? AND transaction_type = ? AND status = 'completed'
    `;
    const params = [wallet_id, transaction_type];

    if (filters.start_date) {
      query += ' AND created_at >= ?';
      params.push(filters.start_date);
    }

    if (filters.end_date) {
      query += ' AND created_at <= ?';
      params.push(filters.end_date);
    }

    const [rows] = await pool.execute(query, params);
    return parseFloat(rows[0].total || 0);
  }
}

module.exports = WalletTransaction;
