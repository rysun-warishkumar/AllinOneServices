const pool = require('../config/database');

class Category {
  static async create(categoryData) {
    const { category_name, description, icon, display_order, is_active } = categoryData;

    const [result] = await pool.execute(
      'INSERT INTO categories (category_name, description, icon, display_order, is_active) VALUES (?, ?, ?, ?, ?)',
      [category_name, description || null, icon || null, display_order || 0, is_active !== undefined ? is_active : true]
    );

    return result.insertId;
  }

  static async findAll(filters = {}) {
    let query = 'SELECT * FROM categories WHERE 1=1';
    const params = [];

    if (filters.is_active !== undefined) {
      query += ' AND is_active = ?';
      params.push(filters.is_active);
    }

    query += ' ORDER BY display_order ASC, category_name ASC';

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async findByName(category_name) {
    const [rows] = await pool.execute(
      'SELECT * FROM categories WHERE category_name = ?',
      [category_name]
    );
    return rows[0];
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];

    if (updateData.category_name) {
      fields.push('category_name = ?');
      values.push(updateData.category_name);
    }
    if (updateData.description !== undefined) {
      fields.push('description = ?');
      values.push(updateData.description);
    }
    if (updateData.icon !== undefined) {
      fields.push('icon = ?');
      values.push(updateData.icon);
    }
    if (updateData.display_order !== undefined) {
      fields.push('display_order = ?');
      values.push(updateData.display_order);
    }
    if (updateData.is_active !== undefined) {
      fields.push('is_active = ?');
      values.push(updateData.is_active);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  static async delete(id) {
    // Check if any services are using this category
    const [services] = await pool.execute(
      'SELECT COUNT(*) as count FROM services WHERE category_id = ?',
      [id]
    );

    if (services[0].count > 0) {
      throw new Error('Cannot delete category. There are services associated with this category.');
    }

    const [result] = await pool.execute(
      'DELETE FROM categories WHERE id = ?',
      [id]
    );

    return result.affectedRows > 0;
  }
}

module.exports = Category;

