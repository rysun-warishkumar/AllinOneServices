const pool = require('../config/database');

class Booking {
  static async create(bookingData, connection = null) {
    const { 
      service_id, 
      user_id, 
      booking_time, 
      address, 
      special_requirements, 
      payment_method, 
      coupon_id, 
      coupon_discount_amount,
      total_amount,
      items // Array of booking items for multi-service
    } = bookingData;

    const db = connection || pool;
    
    // If items array is provided, it's a multi-service booking
    const isMultiService = items && Array.isArray(items) && items.length > 0;
    
    // For multi-service, use first service_id for backward compatibility
    const firstServiceId = isMultiService ? items[0].service_id : service_id;

    const [result] = await db.execute(
      'INSERT INTO bookings (service_id, user_id, status, booking_time, address, special_requirements, payment_method, coupon_id, coupon_discount_amount, total_amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        firstServiceId, 
        user_id, 
        'pending', 
        booking_time, 
        address || null, 
        special_requirements || null, 
        payment_method || 'cash', 
        coupon_id || null, 
        coupon_discount_amount || 0,
        total_amount || 0
      ]
    );

    const bookingId = result.insertId;

    // Create booking items if multi-service
    if (isMultiService) {
      const BookingItem = require('./BookingItem');
      await BookingItem.createMultiple(items, bookingId, db);
    }

    return bookingId;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT b.*, 
              s.service_name, s.description, s.price,
              COALESCE(s.service_category, sp.service_category) as service_category,
              sp.id as provider_id,
              u.name as user_name, u.email as user_email,
              ap.name as assigned_provider_name, ap.email as assigned_provider_email,
              c.coupon_code,
              CASE WHEN r.id IS NOT NULL THEN 1 ELSE 0 END as has_review,
              r.rating as review_rating,
              r.comment as review_comment,
              r.created_at as review_created_at
       FROM bookings b
       LEFT JOIN services s ON b.service_id = s.id
       LEFT JOIN service_providers sp ON s.provider_id = sp.id
       JOIN users u ON b.user_id = u.id
       LEFT JOIN service_providers asp ON b.assigned_provider_id = asp.id
       LEFT JOIN users ap ON asp.user_id = ap.id
       LEFT JOIN coupons c ON b.coupon_id = c.id
       LEFT JOIN reviews r ON b.id = r.booking_id
       WHERE b.id = ?`,
      [id]
    );
    const booking = rows[0];
    if (booking) {
      // Parse JSON fields if they exist
      if (booking.payment_method === null) {
        booking.payment_method = 'cash'; // Default
      }
      booking.has_review = booking.has_review === 1;
      booking.review = booking.has_review ? {
        rating: booking.review_rating,
        comment: booking.review_comment,
        created_at: booking.review_created_at
      } : null;
      
      // Load extra charges
      const ExtraCharge = require('./ExtraCharge');
      booking.extra_charges = await ExtraCharge.findByBookingId(id);
      booking.extra_charges_total = parseFloat(booking.extra_charges_total || 0);
    }
    return booking;
  }

  static async findAll(filters = {}) {
    let query = `
      SELECT b.*, 
             s.service_name, s.description, s.price,
             COALESCE(s.service_category, sp.service_category) as service_category,
             sp.id as provider_id,
             u.name as user_name, u.email as user_email,
             ap.name as assigned_provider_name, ap.email as assigned_provider_email,
             c.coupon_code,
             CASE WHEN r.id IS NOT NULL THEN 1 ELSE 0 END as has_review,
             r.rating as review_rating,
             r.comment as review_comment,
             r.created_at as review_created_at
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      LEFT JOIN service_providers sp ON s.provider_id = sp.id
      JOIN users u ON b.user_id = u.id
      LEFT JOIN service_providers asp ON b.assigned_provider_id = asp.id
      LEFT JOIN users ap ON asp.user_id = ap.id
      LEFT JOIN coupons c ON b.coupon_id = c.id
      LEFT JOIN reviews r ON b.id = r.booking_id
      WHERE 1=1
    `;
    const params = [];

    if (filters.user_id) {
      query += ' AND b.user_id = ?';
      params.push(filters.user_id);
    }

    if (filters.status) {
      query += ' AND b.status = ?';
      params.push(filters.status);
    }

    if (filters.assigned_provider_id) {
      query += ' AND b.assigned_provider_id = ?';
      params.push(filters.assigned_provider_id);
    }

    query += ' ORDER BY b.created_at DESC';

    const [rows] = await pool.execute(query, params);
    // Set default payment_method for bookings that don't have it and load extra charges
    const ExtraCharge = require('./ExtraCharge');
    const BookingItem = require('./BookingItem');
    const bookingsWithExtraCharges = await Promise.all(rows.map(async (booking) => {
      const extraCharges = await ExtraCharge.findByBookingId(booking.id);
      const items = await BookingItem.findByBookingId(booking.id);
      return {
        ...booking,
        payment_method: booking.payment_method || 'cash',
        has_review: booking.has_review === 1,
        review: booking.has_review ? {
          rating: booking.review_rating,
          comment: booking.review_comment,
          created_at: booking.review_created_at
        } : null,
        items: items || [],
        is_multi_service: items && items.length > 0,
        extra_charges: extraCharges,
        extra_charges_total: parseFloat(booking.extra_charges_total || 0)
      };
    }));
    return bookingsWithExtraCharges;
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];

    if (updateData.status) {
      fields.push('status = ?');
      values.push(updateData.status);
    }
    if (updateData.assigned_provider_id !== undefined) {
      fields.push('assigned_provider_id = ?');
      values.push(updateData.assigned_provider_id);
      // When assigning provider, set assigned_at and generate OTP
      if (updateData.assigned_provider_id) {
        fields.push('assigned_at = NOW()');
        fields.push('otp = ?');
        values.push('123456'); // Dummy OTP
      }
    }
    if (updateData.booking_time) {
      fields.push('booking_time = ?');
      values.push(updateData.booking_time);
    }
    if (updateData.otp_verified !== undefined) {
      fields.push('otp_verified = ?');
      values.push(updateData.otp_verified);
      if (updateData.otp_verified) {
        fields.push('started_at = NOW()');
        fields.push('status = ?');
        values.push('in_progress');
      }
    }
    if (updateData.completed_at) {
      fields.push('completed_at = NOW()');
      fields.push('status = ?');
      values.push('completed');
    }
    if (updateData.extra_charges_total !== undefined) {
      fields.push('extra_charges_total = ?');
      values.push(updateData.extra_charges_total);
    }
    if (updateData.bill_generated !== undefined) {
      fields.push('bill_generated = ?');
      values.push(updateData.bill_generated);
      if (updateData.bill_generated) {
        fields.push('bill_generated_at = NOW()');
      }
    }
    if (updateData.payment_option) {
      fields.push('payment_option = ?');
      values.push(updateData.payment_option);
    }
    if (updateData.payment_received !== undefined) {
      fields.push('payment_received = ?');
      values.push(updateData.payment_received);
      if (updateData.payment_received) {
        fields.push('payment_received_at = NOW()');
      }
    }
    if (updateData.payment_qr_code) {
      fields.push('payment_qr_code = ?');
      values.push(updateData.payment_qr_code);
    }
    if (updateData.payment_link) {
      fields.push('payment_link = ?');
      values.push(updateData.payment_link);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE bookings SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  static async verifyOTP(id, otp) {
    const booking = await this.findById(id);
    if (!booking) return false;
    
    // Dummy OTP check
    if (otp === '123456' || otp === booking.otp) {
      await this.update(id, { otp_verified: true });
      return true;
    }
    return false;
  }
}

module.exports = Booking;

