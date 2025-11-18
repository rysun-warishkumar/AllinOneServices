const Wallet = require('../models/Wallet');
const WalletTransaction = require('../models/WalletTransaction');
const { sendResponse } = require('../utils/response');
const { validationResult } = require('express-validator');
const pool = require('../config/database');

// Get wallet balance and info
const getWallet = async (req, res, next) => {
  try {
    const wallet = await Wallet.findByUserId(req.user.id);
    
    if (!wallet) {
      // Auto-create wallet if it doesn't exist
      const walletId = await Wallet.create(req.user.id);
      const newWallet = await Wallet.findById(walletId);
      return sendResponse(res, 200, true, 'Wallet retrieved successfully', { wallet: newWallet });
    }

    sendResponse(res, 200, true, 'Wallet retrieved successfully', { wallet });
  } catch (error) {
    next(error);
  }
};

// Get wallet transactions
const getTransactions = async (req, res, next) => {
  try {
    const wallet = await Wallet.findByUserId(req.user.id);
    
    if (!wallet) {
      return sendResponse(res, 404, false, 'Wallet not found');
    }

    const { transaction_type, status, limit = 50, offset = 0, start_date, end_date } = req.query;
    const filters = {};
    
    if (transaction_type) filters.transaction_type = transaction_type;
    if (status) filters.status = status;
    if (limit) filters.limit = parseInt(limit);
    if (offset) filters.offset = parseInt(offset);
    if (start_date) filters.start_date = start_date;
    if (end_date) filters.end_date = end_date;

    const transactions = await WalletTransaction.findByWalletId(wallet.id, filters);
    
    sendResponse(res, 200, true, 'Transactions retrieved successfully', { transactions });
  } catch (error) {
    next(error);
  }
};

// Top-up wallet (add money)
const topUpWallet = async (req, res, next) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { amount, payment_method = 'dummy' } = req.body;

    if (amount <= 0) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Amount must be greater than 0');
    }

    if (amount > 50000) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Maximum top-up amount is ₹50,000');
    }

    let wallet = await Wallet.findByUserId(req.user.id);
    
    if (!wallet) {
      const walletId = await Wallet.create(req.user.id);
      wallet = await Wallet.findById(walletId);
    }

    // In a real scenario, you would process payment here
    // For now, we'll simulate successful payment
    if (payment_method === 'dummy') {
      // Simulate payment processing
      // In production, integrate with payment gateway
    }

    // Add balance to wallet
    await Wallet.addBalance(wallet.id, amount);

    // Create credit transaction
    const transactionId = await WalletTransaction.create({
      wallet_id: wallet.id,
      transaction_type: 'credit',
      amount: amount,
      description: `Wallet top-up via ${payment_method}`,
      reference_type: 'topup',
      reference_id: null,
      status: 'completed'
    });

    await connection.commit();

    // Get updated wallet
    const updatedWallet = await Wallet.findById(wallet.id);
    const transaction = await WalletTransaction.findById(transactionId);

    sendResponse(res, 200, true, 'Wallet topped up successfully', {
      wallet: updatedWallet,
      transaction
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Pay using wallet
const payWithWallet = async (req, res, next) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { amount, booking_id, description } = req.body;

    if (amount <= 0) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Amount must be greater than 0');
    }

    const wallet = await Wallet.findByUserId(req.user.id);
    
    if (!wallet) {
      await connection.rollback();
      return sendResponse(res, 404, false, 'Wallet not found. Please create a wallet first.');
    }

    if (parseFloat(wallet.balance) < amount) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Insufficient wallet balance');
    }

    // Deduct balance from wallet
    const deducted = await Wallet.deductBalance(wallet.id, amount);
    
    if (!deducted) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Failed to deduct amount. Insufficient balance.');
    }

    // Create debit transaction
    const transactionId = await WalletTransaction.create({
      wallet_id: wallet.id,
      transaction_type: 'debit',
      amount: amount,
      description: description || `Payment for booking #${booking_id}`,
      reference_type: 'booking',
      reference_id: booking_id || null,
      status: 'completed'
    });

    await connection.commit();

    // Get updated wallet
    const updatedWallet = await Wallet.findById(wallet.id);
    const transaction = await WalletTransaction.findById(transactionId);

    sendResponse(res, 200, true, 'Payment successful', {
      wallet: updatedWallet,
      transaction
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Refund to wallet
const refundToWallet = async (req, res, next) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { amount, booking_id, description } = req.body;

    if (amount <= 0) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Amount must be greater than 0');
    }

    const wallet = await Wallet.findByUserId(req.user.id);
    
    if (!wallet) {
      // Create wallet if it doesn't exist
      const walletId = await Wallet.create(req.user.id);
      wallet = await Wallet.findById(walletId);
    }

    // Add balance to wallet
    await Wallet.addBalance(wallet.id, amount);

    // Create credit transaction
    const transactionId = await WalletTransaction.create({
      wallet_id: wallet.id,
      transaction_type: 'credit',
      amount: amount,
      description: description || `Refund for booking #${booking_id}`,
      reference_type: 'refund',
      reference_id: booking_id || null,
      status: 'completed'
    });

    await connection.commit();

    // Get updated wallet
    const updatedWallet = await Wallet.findById(wallet.id);
    const transaction = await WalletTransaction.findById(transactionId);

    sendResponse(res, 200, true, 'Refund processed successfully', {
      wallet: updatedWallet,
      transaction
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

module.exports = {
  getWallet,
  getTransactions,
  topUpWallet,
  payWithWallet,
  refundToWallet
};
