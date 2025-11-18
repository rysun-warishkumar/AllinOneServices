const pool = require('../config/database');

class ProviderCategory {
  // Get all categories for a provider
  static async getByProviderId(providerId) {
    const [rows] = await pool.execute(
      'SELECT category FROM provider_categories WHERE provider_id = ? ORDER BY category',
      [providerId]
    );
    return rows.map(row => row.category);
  }

  // Set categories for a provider (replaces existing)
  static async setCategories(providerId, categories) {
    // Start transaction
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Delete existing categories
      await connection.execute(
        'DELETE FROM provider_categories WHERE provider_id = ?',
        [providerId]
      );

      // Insert new categories
      if (categories && categories.length > 0) {
        const values = categories.map(category => [providerId, category]);
        const placeholders = values.map(() => '(?, ?)').join(', ');
        const flatValues = values.flat();
        
        await connection.execute(
          `INSERT INTO provider_categories (provider_id, category) VALUES ${placeholders}`,
          flatValues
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

  // Add a single category
  static async addCategory(providerId, category) {
    try {
      await pool.execute(
        'INSERT INTO provider_categories (provider_id, category) VALUES (?, ?)',
        [providerId, category]
      );
      return true;
    } catch (error) {
      // Ignore duplicate key errors
      if (error.code === 'ER_DUP_ENTRY') {
        return false;
      }
      throw error;
    }
  }

  // Remove a single category
  static async removeCategory(providerId, category) {
    const [result] = await pool.execute(
      'DELETE FROM provider_categories WHERE provider_id = ? AND category = ?',
      [providerId, category]
    );
    return result.affectedRows > 0;
  }
}

module.exports = ProviderCategory;

