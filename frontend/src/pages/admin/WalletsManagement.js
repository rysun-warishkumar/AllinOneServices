import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

const WalletsManagement = () => {
  const [wallets, setWallets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('wallets'); // 'wallets' or 'transactions'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustType, setAdjustType] = useState('credit');
  const [adjustDescription, setAdjustDescription] = useState('');
  const [adjustLoading, setAdjustLoading] = useState(false);
  const [transactionFilter, setTransactionFilter] = useState('');
  const [totalBalance, setTotalBalance] = useState(0);

  useEffect(() => {
    if (activeTab === 'wallets') {
      loadWallets();
    } else {
      loadTransactions();
    }
  }, [activeTab, searchTerm, transactionFilter]);

  const loadWallets = async () => {
    try {
      setLoading(true);
      const response = await adminService.getAllWallets({ search: searchTerm });
      setWallets(response.data.wallets || []);
      setTotalBalance(response.data.total_balance || 0);
    } catch (error) {
      toast.error('Failed to load wallets');
    } finally {
      setLoading(false);
    }
  };

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const params = {};
      if (transactionFilter) {
        params.transaction_type = transactionFilter;
      }
      const response = await adminService.getAllTransactions(params);
      setTransactions(response.data.transactions || []);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustWallet = async () => {
    if (!adjustAmount || parseFloat(adjustAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!adjustDescription.trim()) {
      toast.error('Please provide a description for this adjustment');
      return;
    }

    try {
      setAdjustLoading(true);
      await adminService.adjustWallet(selectedWallet.user_id, {
        amount: parseFloat(adjustAmount),
        transaction_type: adjustType,
        description: adjustDescription
      });
      toast.success(`Wallet ${adjustType === 'credit' ? 'credited' : 'debited'} successfully`);
      setShowAdjustModal(false);
      setAdjustAmount('');
      setAdjustDescription('');
      loadWallets();
      if (selectedWallet) {
        loadWalletDetails(selectedWallet.user_id);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to adjust wallet');
    } finally {
      setAdjustLoading(false);
    }
  };

  const loadWalletDetails = async (userId) => {
    try {
      const response = await adminService.getCustomerWallet(userId);
      const updatedWallet = response.data.wallet;
      setWallets(prev => prev.map(w => 
        w.user_id === userId ? { ...w, ...updatedWallet } : w
      ));
      setSelectedWallet({ ...selectedWallet, ...updatedWallet });
    } catch (error) {
      console.error('Failed to load wallet details:', error);
    }
  };

  const filteredWallets = wallets.filter(wallet => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      wallet.name?.toLowerCase().includes(search) ||
      wallet.email?.toLowerCase().includes(search) ||
      wallet.mobile?.includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Wallet Management</h1>
        <p className="text-gray-600 mt-1">Manage customer wallets and transactions</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-md">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('wallets')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'wallets'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Customer Wallets
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'transactions'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              All Transactions
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Wallets Tab */}
          {activeTab === 'wallets' && (
            <div>
              {/* Summary Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg shadow-md p-6 text-white">
                  <p className="text-primary-100 text-sm font-medium mb-1">Total Wallets</p>
                  <p className="text-3xl font-bold">{wallets.length}</p>
                </div>
                <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg shadow-md p-6 text-white">
                  <p className="text-green-100 text-sm font-medium mb-1">Total Balance</p>
                  <p className="text-3xl font-bold">₹{parseFloat(totalBalance).toFixed(2)}</p>
                </div>
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-md p-6 text-white">
                  <p className="text-blue-100 text-sm font-medium mb-1">Average Balance</p>
                  <p className="text-3xl font-bold">
                    ₹{wallets.length > 0 ? (parseFloat(totalBalance) / wallets.length).toFixed(2) : '0.00'}
                  </p>
                </div>
              </div>

              {/* Search */}
              <div className="mb-6">
                <input
                  type="text"
                  placeholder="Search by customer name, email, or mobile..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              {/* Wallets Table */}
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Customer
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Mobile
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Balance
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                            </div>
                          </td>
                        </tr>
                      ) : filteredWallets.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                            No wallets found
                          </td>
                        </tr>
                      ) : (
                        filteredWallets.map((wallet) => (
                          <tr key={wallet.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{wallet.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">{wallet.email}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">{wallet.mobile || 'N/A'}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-semibold text-gray-900">
                                ₹{parseFloat(wallet.balance || 0).toFixed(2)}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                              <button
                                onClick={() => {
                                  setSelectedWallet(wallet);
                                  loadWalletDetails(wallet.user_id);
                                  setShowAdjustModal(true);
                                }}
                                className="text-primary-600 hover:text-primary-900"
                              >
                                Adjust
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedWallet(wallet);
                                  loadWalletDetails(wallet.user_id);
                                  setActiveTab('transactions');
                                  // Filter transactions by user
                                }}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                View Transactions
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Transactions Tab */}
          {activeTab === 'transactions' && (
            <div>
              {/* Filter */}
              <div className="mb-6">
                <select
                  value={transactionFilter}
                  onChange={(e) => setTransactionFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">All Transactions</option>
                  <option value="credit">Credits</option>
                  <option value="debit">Debits</option>
                </select>
              </div>

              {/* Transactions Table */}
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Customer
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Type
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Reference
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td colSpan="7" className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                            </div>
                          </td>
                        </tr>
                      ) : transactions.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                            No transactions found
                          </td>
                        </tr>
                      ) : (
                        transactions.map((transaction) => (
                          <tr key={transaction.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(transaction.created_at).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{transaction.user_name}</div>
                              <div className="text-sm text-gray-500">{transaction.user_email}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  transaction.transaction_type === 'credit'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {transaction.transaction_type === 'credit' ? 'Credit' : 'Debit'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div
                                className={`text-sm font-semibold ${
                                  transaction.transaction_type === 'credit'
                                    ? 'text-green-600'
                                    : 'text-red-600'
                                }`}
                              >
                                {transaction.transaction_type === 'credit' ? '+' : '-'}₹
                                {parseFloat(transaction.amount).toFixed(2)}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900">{transaction.description}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {transaction.reference_type && transaction.reference_id
                                ? `${transaction.reference_type} #${transaction.reference_id}`
                                : 'N/A'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  transaction.status === 'completed'
                                    ? 'bg-green-100 text-green-800'
                                    : transaction.status === 'pending'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {transaction.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Adjust Wallet Modal */}
      {showAdjustModal && selectedWallet && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-semibold mb-4">Adjust Wallet Balance</h2>
            <div className="mb-4">
              <p className="text-sm text-gray-600">Customer: <strong>{selectedWallet.name}</strong></p>
              <p className="text-sm text-gray-600">Current Balance: <strong>₹{parseFloat(selectedWallet.balance || 0).toFixed(2)}</strong></p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Transaction Type *
                </label>
                <select
                  value={adjustType}
                  onChange={(e) => setAdjustType(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="credit">Add Money (Credit)</option>
                  <option value="debit">Deduct Money (Debit)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={adjustDescription}
                  onChange={(e) => setAdjustDescription(e.target.value)}
                  rows={3}
                  placeholder="Reason for adjustment..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleAdjustWallet}
                  disabled={adjustLoading}
                  className="flex-1 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {adjustLoading ? 'Processing...' : 'Adjust Balance'}
                </button>
                <button
                  onClick={() => {
                    setShowAdjustModal(false);
                    setAdjustAmount('');
                    setAdjustDescription('');
                    setSelectedWallet(null);
                  }}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletsManagement;

