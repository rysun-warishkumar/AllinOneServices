const Booking = require('../models/Booking');
const Service = require('../models/Service');
const { sendResponse } = require('../utils/response');
const { validationResult } = require('express-validator');

const createBooking = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { service_id, booking_time, address, special_requirements, payment_method } = req.body;
    const user_id = req.user.id;

    // Check if service exists
    const service = await Service.findById(service_id);
    if (!service) {
      return sendResponse(res, 404, false, 'Service not found.');
    }

    const bookingId = await Booking.create({
      service_id,
      user_id,
      booking_time,
      address,
      special_requirements,
      payment_method: payment_method || 'cash'
    });

    const booking = await Booking.findById(bookingId);

    sendResponse(res, 201, true, 'Booking created successfully. Your booking is pending and awaiting admin approval and provider assignment.', {
      booking
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filters = { user_id: req.user.id };

    if (status) filters.status = status;

    const bookings = await Booking.findAll(filters);

    sendResponse(res, 200, true, 'Bookings retrieved successfully', { bookings });
  } catch (error) {
    next(error);
  }
};

const getProviderBookings = async (req, res, next) => {
  try {
    const ServiceProvider = require('../models/ServiceProvider');
    const { status } = req.query;

    // Get provider profile
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider) {
      return sendResponse(res, 404, false, 'Service provider profile not found.');
    }

    const filters = { assigned_provider_id: provider.id };
    if (status) filters.status = status;

    const bookings = await Booking.findAll(filters);

    sendResponse(res, 200, true, 'Bookings retrieved successfully', { bookings });
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);

    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if user has access to this booking
    if (req.user.user_type !== 'admin' && booking.user_id !== req.user.id) {
      return sendResponse(res, 403, false, 'Access denied.');
    }

    sendResponse(res, 200, true, 'Booking retrieved successfully', { booking });
  } catch (error) {
    next(error);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const { status, user_id, assigned_provider_id } = req.query;
    const filters = {};

    if (status) filters.status = status;
    if (user_id) filters.user_id = user_id;
    if (assigned_provider_id) filters.assigned_provider_id = assigned_provider_id;

    const bookings = await Booking.findAll(filters);

    sendResponse(res, 200, true, 'Bookings retrieved successfully', { bookings });
  } catch (error) {
    next(error);
  }
};

const assignProvider = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { id } = req.params;
    const { assigned_provider_id } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    if (booking.status !== 'pending') {
      return sendResponse(res, 400, false, 'Booking must be in pending status to assign a provider.');
    }

    await Booking.update(id, {
      assigned_provider_id,
      status: 'assigned'
    });

    const updatedBooking = await Booking.findById(id);

    sendResponse(res, 200, true, 'Provider assigned successfully', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return sendResponse(res, 400, false, 'Invalid status.');
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check permissions
    if (req.user.user_type === 'provider') {
      // Get provider ID from user_id
      const ServiceProvider = require('../models/ServiceProvider');
      const provider = await ServiceProvider.findByUserId(req.user.id);
      if (!provider || booking.assigned_provider_id !== provider.id) {
        return sendResponse(res, 403, false, 'You can only update bookings assigned to you.');
      }
    } else if (req.user.user_type === 'customer') {
      if (booking.user_id !== req.user.id && status !== 'cancelled') {
        return sendResponse(res, 403, false, 'You can only cancel your own bookings.');
      }
    }

    // If booking is being cancelled and payment was via wallet, process refund
    if (status === 'cancelled' && booking.payment_method === 'wallet' && booking.status !== 'cancelled') {
      try {
        const Wallet = require('../models/Wallet');
        const WalletTransaction = require('../models/WalletTransaction');
        const pool = require('../config/database');
        const connection = await pool.getConnection();
        
        try {
          await connection.beginTransaction();

          // Get customer wallet
          const wallet = await Wallet.findByUserId(booking.user_id);
          if (wallet) {
            // Calculate refund amount (service price + extra charges if any)
            const refundAmount = parseFloat(booking.price || 0) + parseFloat(booking.extra_charges_total || 0);
            
            if (refundAmount > 0) {
              // Add refund to wallet
              await Wallet.addBalance(wallet.id, refundAmount);

              // Create refund transaction
              await WalletTransaction.create({
                wallet_id: wallet.id,
                transaction_type: 'credit',
                amount: refundAmount,
                description: `Refund for cancelled booking #${id}`,
                reference_type: 'refund',
                reference_id: id,
                status: 'completed'
              });
            }
          }

          await connection.commit();
        } catch (refundError) {
          await connection.rollback();
          console.error('Error processing wallet refund:', refundError);
          // Continue with cancellation even if refund fails
        } finally {
          connection.release();
        }
      } catch (error) {
        console.error('Error in refund process:', error);
        // Continue with cancellation even if refund fails
      }
    }

    await Booking.update(id, { status });

    const updatedBooking = await Booking.findById(id);

    sendResponse(res, 200, true, 'Booking status updated successfully', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const verifyOTP = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { otp } = req.body;

    if (!otp) {
      return sendResponse(res, 400, false, 'OTP is required.');
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    const verified = await Booking.verifyOTP(id, otp);
    if (!verified) {
      return sendResponse(res, 400, false, 'Invalid OTP.');
    }

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'OTP verified. Service started.', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const completeService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    if (booking.status !== 'in_progress') {
      return sendResponse(res, 400, false, 'Service must be in progress to complete.');
    }

    // Check if payment is required and received (only if there are extra charges and bill is generated)
    if (booking.extra_charges_total > 0 && booking.bill_generated && !booking.payment_received) {
      return sendResponse(res, 400, false, 'Please mark payment as received before completing the service.');
    }

    await Booking.update(id, { completed_at: true });

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'Service completed successfully.', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const addExtraCharge = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { item_name, price } = req.body;

    if (!item_name || !price) {
      return sendResponse(res, 400, false, 'Item name and price are required.');
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    if (booking.status !== 'in_progress') {
      return sendResponse(res, 400, false, 'Service must be in progress to add extra charges.');
    }

    const ExtraCharge = require('../models/ExtraCharge');
    await ExtraCharge.create(id, item_name, parseFloat(price));

    // Update total extra charges
    const total = await ExtraCharge.calculateTotal(id);
    await Booking.update(id, { extra_charges_total: total });

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'Extra charge added successfully.', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const getExtraCharges = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    const ExtraCharge = require('../models/ExtraCharge');
    const extraCharges = await ExtraCharge.findByBookingId(id);

    sendResponse(res, 200, true, 'Extra charges retrieved successfully.', {
      extra_charges: extraCharges,
      total: booking.extra_charges_total || 0
    });
  } catch (error) {
    next(error);
  }
};

const deleteExtraCharge = async (req, res, next) => {
  try {
    const { id, chargeId } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    const ExtraCharge = require('../models/ExtraCharge');
    await ExtraCharge.delete(chargeId);

    // Update total extra charges
    const total = await ExtraCharge.calculateTotal(id);
    await Booking.update(id, { extra_charges_total: total });

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'Extra charge deleted successfully.', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

const generateBill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { payment_option } = req.body;

    if (!payment_option || !['qr_code', 'payment_link', 'cash'].includes(payment_option)) {
      return sendResponse(res, 400, false, 'Valid payment option is required (qr_code, payment_link, or cash).');
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    if (booking.status !== 'in_progress') {
      return sendResponse(res, 400, false, 'Service must be in progress to generate bill.');
    }

    const ExtraCharge = require('../models/ExtraCharge');
    const extraCharges = await ExtraCharge.findByBookingId(id);
    const extraChargesTotal = await ExtraCharge.calculateTotal(id);

    if (extraChargesTotal === 0) {
      return sendResponse(res, 400, false, 'No extra charges to generate bill for.');
    }

    // Determine bill amount based on payment method
    // USE CASE 1: Payment already made (online/dummy) - generate separate bill for extra charges only
    // USE CASE 2: Payment mode is cash - generate combined bill (service + extra charges)
    const isPaymentAlreadyMade = booking.payment_method === 'online' || booking.payment_method === 'dummy';
    const billAmount = isPaymentAlreadyMade ? extraChargesTotal : (parseFloat(booking.price) + extraChargesTotal);

    // Generate payment details based on option
    let paymentQrCode = null;
    let paymentLink = null;

    if (payment_option === 'qr_code') {
      // Generate dummy QR code data (in production, use actual QR code generation)
      paymentQrCode = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="white"/><text x="50%" y="50%" text-anchor="middle" dy=".3em">QR Code for Booking #${id}</text><text x="50%" y="60%" text-anchor="middle" dy=".3em" font-size="12">Amount: ₹${billAmount}</text></svg>`).toString('base64')}`;
    } else if (payment_option === 'payment_link') {
      // Generate dummy payment link (in production, use actual payment gateway)
      paymentLink = `${req.protocol}://${req.get('host')}/payment/booking/${id}?amount=${billAmount}`;
    }

    await Booking.update(id, {
      bill_generated: true,
      payment_option: payment_option,
      payment_qr_code: paymentQrCode,
      payment_link: paymentLink
    });

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'Bill generated successfully.', {
      booking: updatedBooking,
      bill: {
        service_price: parseFloat(booking.price),
        extra_charges: extraCharges,
        extra_charges_total: extraChargesTotal,
        bill_amount: billAmount,
        total_amount: parseFloat(booking.price) + extraChargesTotal,
        is_combined_bill: !isPaymentAlreadyMade,
        payment_option: payment_option,
        payment_qr_code: paymentQrCode,
        payment_link: paymentLink
      }
    });
  } catch (error) {
    next(error);
  }
};

const markPaymentReceived = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found.');
    }

    // Check if provider is assigned to this booking
    const ServiceProvider = require('../models/ServiceProvider');
    const provider = await ServiceProvider.findByUserId(req.user.id);
    if (!provider || booking.assigned_provider_id !== provider.id) {
      return sendResponse(res, 403, false, 'You are not assigned to this booking.');
    }

    if (!booking.bill_generated) {
      return sendResponse(res, 400, false, 'Bill must be generated before marking payment as received.');
    }

    if (booking.payment_received) {
      return sendResponse(res, 400, false, 'Payment already marked as received.');
    }

    await Booking.update(id, { payment_received: true });

    const updatedBooking = await Booking.findById(id);
    sendResponse(res, 200, true, 'Payment marked as received successfully.', {
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getProviderBookings,
  getBookingById,
  getAllBookings,
  assignProvider,
  updateBookingStatus,
  verifyOTP,
  completeService,
  addExtraCharge,
  getExtraCharges,
  deleteExtraCharge,
  generateBill,
  markPaymentReceived
};

