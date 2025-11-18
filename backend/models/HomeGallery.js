const pool = require('../config/database');

class HomeGallery {
  static async findAll(filters = {}) {
    let query = 'SELECT * FROM home_gallery_images WHERE 1=1';
    const params = [];

    if (filters.is_active !== undefined) {
      query += ' AND is_active = ?';
      params.push(filters.is_active);
    }

    query += ' ORDER BY display_order ASC, created_at DESC';
    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM home_gallery_images WHERE id = ?', [id]);
    return rows[0];
  }

  static async create(imageData) {
    const { image_url, custom_text, display_order, is_active } = imageData;
    const [result] = await pool.execute(
      'INSERT INTO home_gallery_images (image_url, custom_text, display_order, is_active) VALUES (?, ?, ?, ?)',
      [image_url, custom_text || null, display_order || 0, is_active !== undefined ? is_active : true]
    );
    return result.insertId;
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];

    if (updateData.image_url !== undefined) {
      fields.push('image_url = ?');
      values.push(updateData.image_url);
    }
    if (updateData.custom_text !== undefined) {
      fields.push('custom_text = ?');
      values.push(updateData.custom_text || null);
    }
    if (updateData.display_order !== undefined) {
      fields.push('display_order = ?');
      values.push(updateData.display_order);
    }
    if (updateData.is_active !== undefined) {
      fields.push('is_active = ?');
      values.push(updateData.is_active);
    }

    if (fields.length === 0) return false;

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE home_gallery_images SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      values
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await pool.execute('DELETE FROM home_gallery_images WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async updateDisplayOrder(updates) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      for (const { id, display_order } of updates) {
        await connection.execute(
          'UPDATE home_gallery_images SET display_order = ? WHERE id = ?',
          [display_order, id]
        );
      }
      
      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}

module.exports = HomeGallery;

