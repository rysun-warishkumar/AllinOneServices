const Wallet = require('../models/Wallet');
const WalletTransaction = require('../models/WalletTransaction');
const { sendResponse } = require('../utils/response');
const { validationResult } = require('express-validator');
const pool = require('../config/database');

// Get all customer wallets
const getAllWallets = async (req, res, next) => {
  try {
    const { search, min_balance, max_balance } = req.query;
    const filters = {};

    if (min_balance !== undefined) filters.min_balance = parseFloat(min_balance);
    if (max_balance !== undefined) filters.max_balance = parseFloat(max_balance);

    let wallets = await Wallet.findAll(filters);

    // Client-side search filtering
    if (search) {
      const searchLower = search.toLowerCase();
      wallets = wallets.filter(w => 
        w.name.toLowerCase().includes(searchLower) ||
        w.email.toLowerCase().includes(searchLower) ||
        (w.mobile && w.mobile.includes(search))
      );
    }

    // Calculate total balance
    const totalBalance = wallets.reduce((sum, w) => sum + parseFloat(w.balance || 0), 0);

    sendResponse(res, 200, true, 'Wallets retrieved successfully', {
      wallets,
      total_balance: totalBalance,
      total_wallets: wallets.length
    });
  } catch (error) {
    next(error);
  }
};

// Get specific customer wallet
const getCustomerWallet = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const wallet = await Wallet.findByUserId(userId);
    
    if (!wallet) {
      return sendResponse(res, 404, false, 'Wallet not found');
    }

    // Get user info
    const [userRows] = await pool.execute(
      'SELECT id, name, email, mobile FROM users WHERE id = ?',
      [userId]
    );

    const walletData = {
      ...wallet,
      user: userRows[0]
    };

    sendResponse(res, 200, true, 'Wallet retrieved successfully', { wallet: walletData });
  } catch (error) {
    next(error);
  }
};

// Get wallet transactions for a customer
const getCustomerTransactions = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { transaction_type, status, limit = 100, offset = 0, start_date, end_date } = req.query;

    const wallet = await Wallet.findByUserId(userId);
    
    if (!wallet) {
      return sendResponse(res, 404, false, 'Wallet not found');
    }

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

// Get all wallet transactions
const getAllTransactions = async (req, res, next) => {
  try {
    const {
      user_id,
      transaction_type,
      status,
      reference_type,
      limit = 100,
      offset = 0,
      start_date,
      end_date
    } = req.query;

    const filters = {};
    if (user_id) filters.user_id = user_id;
    if (transaction_type) filters.transaction_type = transaction_type;
    if (status) filters.status = status;
    if (reference_type) filters.reference_type = reference_type;
    if (limit) filters.limit = parseInt(limit);
    if (offset) filters.offset = parseInt(offset);
    if (start_date) filters.start_date = start_date;
    if (end_date) filters.end_date = end_date;

    const transactions = await WalletTransaction.findAll(filters);

    sendResponse(res, 200, true, 'Transactions retrieved successfully', { transactions });
  } catch (error) {
    next(error);
  }
};

// Adjust wallet balance (admin only)
const adjustWallet = async (req, res, next) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Validation failed', errors.array());
    }

    const { userId } = req.params;
    const { amount, description, transaction_type } = req.body;

    if (!['credit', 'debit'].includes(transaction_type)) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Transaction type must be credit or debit');
    }

    if (amount <= 0) {
      await connection.rollback();
      return sendResponse(res, 400, false, 'Amount must be greater than 0');
    }

    let wallet = await Wallet.findByUserId(userId);
    
    if (!wallet) {
      // Create wallet if it doesn't exist
      const walletId = await Wallet.create(userId);
      wallet = await Wallet.findById(walletId);
    }

    // Adjust balance
    if (transaction_type === 'credit') {
      await Wallet.addBalance(wallet.id, amount);
    } else {
      // For debit, check if balance is sufficient
      if (parseFloat(wallet.balance) < amount) {
        await connection.rollback();
        return sendResponse(res, 400, false, 'Insufficient wallet balance for debit');
      }
      await Wallet.deductBalance(wallet.id, amount);
    }

    // Create transaction
    const transactionId = await WalletTransaction.create({
      wallet_id: wallet.id,
      transaction_type: transaction_type,
      amount: amount,
      description: description || `Admin adjustment: ${transaction_type} ₹${amount}`,
      reference_type: 'admin_adjustment',
      reference_id: req.user.id, // Admin user ID
      status: 'completed'
    });

    await connection.commit();

    // Get updated wallet
    const updatedWallet = await Wallet.findById(wallet.id);
    const transaction = await WalletTransaction.findById(transactionId);

    sendResponse(res, 200, true, 'Wallet adjusted successfully', {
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
  getAllWallets,
  getCustomerWallet,
  getCustomerTransactions,
  getAllTransactions,
  adjustWallet
};
