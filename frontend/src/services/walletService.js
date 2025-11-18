import api from './api';

export const walletService = {
  // Get wallet balance and info
  getWallet: () => api.get('/wallet'),
  
  // Get wallet transactions
  getTransactions: (params) => api.get('/wallet/transactions', { params }),
  
  // Top-up wallet
  topUp: (data) => api.post('/wallet/topup', data),
  
  // Pay using wallet
  pay: (data) => api.post('/wallet/pay', data),
  
  // Refund to wallet
  refund: (data) => api.post('/wallet/refund', data),
};
