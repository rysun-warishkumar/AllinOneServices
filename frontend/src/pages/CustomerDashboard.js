import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { bookingService } from '../services/bookingService';
import { reviewService } from '../services/reviewService';
import { walletService } from '../services/walletService';
import ReviewForm from '../components/ReviewForm';
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';

const CustomerDashboard = () => {
  const { user, updateUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'bookings'); // 'bookings', 'profile', or 'wallet'
  const [statusFilter, setStatusFilter] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(null); // booking ID for which review form is shown
  const [wallet, setWallet] = useState(null);
  const [walletTransactions, setWalletTransactions] = useState([]);
  const [walletLoading, setWalletLoading] = useState(false);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [topUpLoading, setTopUpLoading] = useState(false);
  const [transactionFilter, setTransactionFilter] = useState(''); // 'all', 'credit', 'debit'
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || ''
    }
  });

  // Sync activeTab with URL parameter
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab') || 'bookings';
    if (tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        email: user.email || ''
      });
      loadBookings();
      if (activeTab === 'wallet') {
        loadWallet();
      }
    }
  }, [user, statusFilter, activeTab]);

  const loadBookings = async () => {
    try {
      setBookingsLoading(true);
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await bookingService.getMyBookings(params);
      // Load extra charges for each booking
      const bookingsWithExtraCharges = await Promise.all(
        (response.data.bookings || []).map(async (booking) => {
          try {
            const extraChargesResponse = await bookingService.getExtraCharges(booking.id);
            return {
              ...booking,
              extra_charges: extraChargesResponse.data.extra_charges || [],
              extra_charges_total: extraChargesResponse.data.total || 0
            };
          } catch (error) {
            return {
              ...booking,
              extra_charges: [],
              extra_charges_total: 0
            };
          }
        })
      );
      setBookings(bookingsWithExtraCharges);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setBookingsLoading(false);
      setLoading(false);
    }
  };

  const generateInvoice = (booking) => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      let yPosition = margin;

      // Header
      doc.setFontSize(24);
      doc.setTextColor(37, 99, 235); // Primary blue color
      doc.text('AllinOne Services', margin, yPosition);
      
      yPosition += 10;
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text('Invoice', margin, yPosition);
      
      yPosition += 15;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 10;

      // Invoice Details
      doc.setFontSize(10);
      doc.text(`Invoice #: ${booking.id}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Date: ${new Date().toLocaleDateString()}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Booking Date: ${new Date(booking.booking_time).toLocaleDateString()}`, margin, yPosition);
      yPosition += 10;

      // Customer Information
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Bill To:', margin, yPosition);
      yPosition += 7;
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      doc.text(user?.name || 'Customer', margin, yPosition);
      yPosition += 6;
      doc.text(user?.email || '', margin, yPosition);
      yPosition += 6;
      if (booking.address) {
        doc.text(booking.address, margin, yPosition);
        yPosition += 6;
      }
      yPosition += 5;

      // Service Information
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Service Details:', margin, yPosition);
      yPosition += 7;
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      doc.text(`Service: ${booking.service_name}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Category: ${booking.service_category || 'N/A'}`, margin, yPosition);
      yPosition += 6;
      if (booking.assigned_provider_name) {
        doc.text(`Provider: ${booking.assigned_provider_name}`, margin, yPosition);
        yPosition += 6;
      }
      yPosition += 5;

      // Items Table Header
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Items:', margin, yPosition);
      yPosition += 7;
      
      // Table
      const tableStartY = yPosition;
      doc.setFontSize(10);
      doc.setFont(undefined, 'bold');
      doc.text('Description', margin, yPosition);
      doc.text('Amount', pageWidth - margin - 40, yPosition, { align: 'right' });
      yPosition += 6;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 6;

      // Service Item
      doc.setFont(undefined, 'normal');
      doc.text(booking.service_name, margin + 5, yPosition);
      doc.text(`Rs. ${parseFloat(booking.price || 0).toFixed(2)}`, pageWidth - margin - 40, yPosition, { align: 'right' });
      yPosition += 6;

      // Extra Charges
      if (booking.extra_charges && booking.extra_charges.length > 0) {
        booking.extra_charges.forEach((charge) => {
          doc.text(`  • ${charge.item_name}`, margin + 5, yPosition);
          doc.text(`Rs. ${parseFloat(charge.price || 0).toFixed(2)}`, pageWidth - margin - 40, yPosition, { align: 'right' });
          yPosition += 6;
        });
      }

      yPosition += 3;
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 6;

      // Totals
      const serviceAmount = parseFloat(booking.price || 0);
      const extraChargesTotal = parseFloat(booking.extra_charges_total || 0);
      const couponDiscount = parseFloat(booking.coupon_discount_amount || 0);
      const subtotal = serviceAmount + extraChargesTotal;
      const totalAmount = Math.max(0, subtotal - couponDiscount);

      // Calculate consistent positions for alignment
      const summaryStartX = pageWidth - margin - 100;
      const amountEndX = pageWidth - margin;

      // Always show Service Amount
      doc.setFont(undefined, 'bold');
      doc.setFontSize(10);
      doc.text('Service Amount:', summaryStartX, yPosition, { align: 'right' });
      doc.text(`Rs. ${serviceAmount.toFixed(2)}`, amountEndX, yPosition, { align: 'right' });
      yPosition += 6;

      // Show Extra Charges if any
      if (extraChargesTotal > 0) {
        doc.text('Extra Charges:', summaryStartX, yPosition, { align: 'right' });
        doc.text(`Rs. ${extraChargesTotal.toFixed(2)}`, amountEndX, yPosition, { align: 'right' });
        yPosition += 6;
      }

      // Show Subtotal if there are extra charges or coupon
      if (extraChargesTotal > 0 || couponDiscount > 0) {
        doc.text('Subtotal:', summaryStartX, yPosition, { align: 'right' });
        doc.text(`Rs. ${subtotal.toFixed(2)}`, amountEndX, yPosition, { align: 'right' });
        yPosition += 6;
      }

      // Show Coupon Discount if applied
      if (couponDiscount > 0 && booking.coupon_code) {
        doc.setFont(undefined, 'normal');
        doc.setTextColor(0, 128, 0); // Green color for discount
        doc.text(`Discount (${booking.coupon_code}):`, summaryStartX, yPosition, { align: 'right' });
        doc.text(`-Rs. ${couponDiscount.toFixed(2)}`, amountEndX, yPosition, { align: 'right' });
        doc.setTextColor(0, 0, 0); // Reset to black
        yPosition += 6;
      }

      // Draw line before total
      doc.setDrawColor(0, 0, 0);
      doc.line(summaryStartX, yPosition, amountEndX, yPosition);
      yPosition += 6;

      // Total Amount
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Total Amount:', summaryStartX, yPosition, { align: 'right' });
      doc.setTextColor(37, 99, 235);
      doc.text(`Rs. ${totalAmount.toFixed(2)}`, amountEndX, yPosition, { align: 'right' });
      yPosition += 10;

      // Payment Information
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      if (booking.payment_method) {
        doc.text(`Payment Method: ${booking.payment_method.charAt(0).toUpperCase() + booking.payment_method.slice(1)}`, margin, yPosition);
        yPosition += 6;
      }
      doc.text(`Status: ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1).replace('_', ' ')}`, margin, yPosition);
      yPosition += 10;

      // Footer
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text('Thank you for choosing AllinOne Services!', pageWidth / 2, pageHeight - margin - 10, { align: 'center' });
      doc.text('For any queries, please contact our support team.', pageWidth / 2, pageHeight - margin - 5, { align: 'center' });

      // Save PDF
      const fileName = `Invoice_${booking.id}_${booking.service_name.replace(/\s+/g, '_')}.pdf`;
      doc.save(fileName);
      toast.success('Invoice downloaded successfully!');
    } catch (error) {
      console.error('Error generating invoice:', error);
      toast.error('Failed to generate invoice');
    }
  };

  const loadWallet = async () => {
    try {
      setWalletLoading(true);
      const [walletRes, transactionsRes] = await Promise.all([
        walletService.getWallet(),
        walletService.getTransactions({ limit: 50 })
      ]);
      setWallet(walletRes.data.wallet);
      setWalletTransactions(transactionsRes.data.transactions || []);
    } catch (error) {
      toast.error('Failed to load wallet information');
    } finally {
      setWalletLoading(false);
    }
  };

  const handleTopUp = async () => {
    if (!topUpAmount || parseFloat(topUpAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (parseFloat(topUpAmount) > 100000) {
      toast.error('Maximum top-up amount is ₹1,00,000');
      return;
    }

    try {
      setTopUpLoading(true);
      const response = await walletService.topUp({
        amount: parseFloat(topUpAmount),
        payment_method: 'dummy'
      });
      setWallet(response.data.wallet);
      setWalletTransactions(prev => [response.data.transaction, ...prev]);
      setShowTopUpModal(false);
      setTopUpAmount('');
      toast.success('Wallet topped up successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to top up wallet');
    } finally {
      setTopUpLoading(false);
    }
  };

  const onSubmitProfile = async (data) => {
    try {
      const response = await authService.updateProfile(data);
      updateUser(response.data.user);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to update profile');
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      assigned: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    assigned: bookings.filter(b => b.status === 'assigned').length,
    completed: bookings.filter(b => b.status === 'completed').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Dashboard</h1>
          <p className="text-xl text-gray-600">Welcome back, {user?.name}!</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
              </div>
              <div className="bg-primary-100 rounded-full p-4">
                <span className="text-3xl">📅</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pending}</p>
              </div>
              <div className="bg-yellow-100 rounded-full p-4">
                <span className="text-3xl">⏳</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Assigned</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">{stats.assigned}</p>
              </div>
              <div className="bg-blue-100 rounded-full p-4">
                <span className="text-3xl">✅</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{stats.completed}</p>
              </div>
              <div className="bg-green-100 rounded-full p-4">
                <span className="text-3xl">🎉</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('tab', 'bookings');
                  setSearchParams(newParams);
                }}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'bookings'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Bookings
              </button>
              <button
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('tab', 'wallet');
                  setSearchParams(newParams);
                }}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'wallet'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Wallet
              </button>
              <button
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('tab', 'profile');
                  setSearchParams(newParams);
                }}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'profile'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Profile
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'bookings' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Booking History</h2>
                  <Link
                    to="/services"
                    className="bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-4 py-2 rounded-lg font-medium shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200"
                  >
                    Book New Service
                  </Link>
                </div>

                {/* Filter */}
                <div className="mb-6">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="assigned">Assigned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Bookings List */}
                {bookingsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📅</div>
                    <p className="text-gray-500 text-lg mb-4">No bookings found</p>
                    <Link
                      to="/services"
                      className="inline-block bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-6 py-3 rounded-lg font-medium shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200"
                    >
                      Browse Services
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="bg-gray-50 rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-gray-900 mb-1">{booking.service_name}</h3>
                            <p className="text-sm text-gray-500 mb-2">{booking.service_category}</p>
                            <div className="grid md:grid-cols-2 gap-4 mt-4">
                              <div>
                                <p className="text-sm text-gray-600">Price</p>
                                <p className="text-lg font-semibold text-primary-600">₹{booking.price}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-600">Booking Time</p>
                                <p className="text-gray-900">{new Date(booking.created_at).toLocaleString()}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-600">Slot Booking Time</p>
                                <p className="text-gray-900">{new Date(booking.booking_time).toLocaleString()}</p>
                              </div>
                              {booking.payment_method && (
                                <div>
                                  <p className="text-sm text-gray-600">Payment Method</p>
                                  <p className="text-gray-900 capitalize">{booking.payment_method}</p>
                                </div>
                              )}
                              {booking.address && (
                                <div className="md:col-span-2">
                                  <p className="text-sm text-gray-600">Address</p>
                                  <p className="text-gray-900">{booking.address}</p>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(booking.status)}`}>
                              {booking.status === 'in_progress' ? 'In Progress' : booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                            {booking.status === 'completed' && (
                              <button
                                onClick={() => generateInvoice(booking)}
                                className="p-2 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
                                title="Download Invoice"
                              >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </div>

                        {booking.status === 'pending' && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mt-4">
                            <p className="text-yellow-800">
                              ⏳ Awaiting provider assignment. An admin will assign a provider soon.
                            </p>
                          </div>
                        )}

                        {booking.status === 'assigned' && booking.assigned_provider_name && (
                          <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mt-4">
                            <p className="text-blue-800">
                              ✅ Provider Assigned: <strong>{booking.assigned_provider_name}</strong>
                            </p>
                            <p className="text-sm text-blue-600 mt-1">
                              Contact: {booking.assigned_provider_email}
                            </p>
                            <p className="text-sm text-blue-600 mt-2">
                              Provider will arrive at your location and verify OTP to start the service.
                            </p>
                          </div>
                        )}

                        {booking.status === 'in_progress' && booking.assigned_provider_name && (
                          <div className="bg-purple-50 border border-purple-200 rounded-md p-4 mt-4">
                            <p className="text-purple-800">
                              🔧 Service In Progress: <strong>{booking.assigned_provider_name}</strong> is currently working on your service.
                            </p>
                            <p className="text-sm text-purple-600 mt-1">
                              Contact: {booking.assigned_provider_email}
                            </p>
                          </div>
                        )}

                        {booking.status === 'completed' && (
                          <div className="bg-green-50 border border-green-200 rounded-md p-4 mt-4">
                            <p className="text-green-800">✅ Service completed successfully!</p>
                            {booking.payment_method && (
                              <p className="text-sm text-green-600 mt-1">
                                Payment Method: {booking.payment_method.charAt(0).toUpperCase() + booking.payment_method.slice(1)}
                              </p>
                            )}
                            {!booking.has_review && (
                              <div className="mt-3">
                                {showReviewForm === booking.id ? (
                                  <ReviewForm
                                    booking={booking}
                                    onReviewSubmitted={() => {
                                      setShowReviewForm(null);
                                      loadBookings();
                                    }}
                                    onCancel={() => setShowReviewForm(null)}
                                  />
                                ) : (
                                  <button
                                    onClick={() => setShowReviewForm(booking.id)}
                                    className="mt-2 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors text-sm font-medium"
                                  >
                                    ⭐ Write a Review
                                  </button>
                                )}
                              </div>
                            )}
                            {booking.has_review && (
                              <p className="text-sm text-green-600 mt-2">
                                ✓ You have already reviewed this service
                              </p>
                            )}
                          </div>
                        )}

                        {booking.special_requirements && (
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <p className="text-sm text-gray-600">Special Requirements:</p>
                            <p className="text-gray-900">{booking.special_requirements}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wallet' && (
              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                  <h2 className="text-2xl font-bold text-gray-900">My Wallet</h2>
                  <button
                    onClick={() => setShowTopUpModal(true)}
                    className="bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-6 py-2 rounded-lg font-medium shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200 w-full sm:w-auto"
                  >
                    + Add Money
                  </button>
                </div>

                {walletLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                  </div>
                ) : (
                  <>
                    {/* Wallet Balance Card */}
                    <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl shadow-lg p-6 mb-6 text-white">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-primary-100 text-sm font-medium mb-1">Wallet Balance</p>
                          <p className="text-4xl font-bold">₹{parseFloat(wallet?.balance || 0).toFixed(2)}</p>
                        </div>
                        <div className="bg-white bg-opacity-20 rounded-full p-4">
                          <span className="text-4xl">💳</span>
                        </div>
                      </div>
                      <p className="text-primary-100 text-sm">Available for payments and bookings</p>
                    </div>

                    {/* Transaction Filter */}
                    <div className="mb-4">
                      <select
                        value={transactionFilter}
                        onChange={(e) => setTransactionFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="">All Transactions</option>
                        <option value="credit">Credits</option>
                        <option value="debit">Debits</option>
                      </select>
                    </div>

                    {/* Transactions List */}
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Transaction History</h3>
                      {walletTransactions.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-lg">
                          <div className="text-6xl mb-4">💼</div>
                          <p className="text-gray-500 text-lg mb-2">No transactions yet</p>
                          <p className="text-gray-400 text-sm">Start by adding money to your wallet</p>
                        </div>
                      ) : (
                        walletTransactions
                          .filter(t => !transactionFilter || t.transaction_type === transactionFilter)
                          .map((transaction) => (
                            <div
                              key={transaction.id}
                              className="bg-gray-50 rounded-lg p-4 hover:shadow-md transition-shadow border border-gray-200"
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <span
                                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        transaction.transaction_type === 'credit'
                                          ? 'bg-green-100 text-green-800'
                                          : 'bg-red-100 text-red-800'
                                      }`}
                                    >
                                      {transaction.transaction_type === 'credit' ? 'Credit' : 'Debit'}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      {new Date(transaction.created_at).toLocaleString()}
                                    </span>
                                  </div>
                                  <p className="text-gray-900 font-medium">{transaction.description}</p>
                                  {transaction.reference_type && transaction.reference_id && (
                                    <p className="text-sm text-gray-500 mt-1">
                                      Reference: {transaction.reference_type} #{transaction.reference_id}
                                    </p>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p
                                    className={`text-lg font-bold ${
                                      transaction.transaction_type === 'credit'
                                        ? 'text-green-600'
                                        : 'text-red-600'
                                    }`}
                                  >
                                    {transaction.transaction_type === 'credit' ? '+' : '-'}₹
                                    {parseFloat(transaction.amount).toFixed(2)}
                                  </p>
                                  <span
                                    className={`text-xs px-2 py-1 rounded ${
                                      transaction.status === 'completed'
                                        ? 'bg-green-100 text-green-800'
                                        : transaction.status === 'pending'
                                        ? 'bg-yellow-100 text-yellow-800'
                                        : 'bg-red-100 text-red-800'
                                    }`}
                                  >
                                    {transaction.status}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h2>
                <form onSubmit={handleSubmit(onSubmitProfile)} className="max-w-2xl space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                      Full Name
                    </label>
                    <input
                      {...register('name', { required: 'Name is required' })}
                      type="text"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    />
                    {errors.name && (
                      <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      {...register('email', {
                        required: 'Email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Invalid email address'
                        }
                      })}
                      type="email"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-2">Account Type</p>
                    <p className="text-lg font-semibold text-gray-900 capitalize">{user?.user_type}</p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-2">Member Since</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200"
                    >
                      Update Profile
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top-Up Modal */}
      {showTopUpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-semibold mb-4">Add Money to Wallet</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max="100000"
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Minimum: ₹1, Maximum: ₹1,00,000</p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> This is a dummy payment. In production, you would be redirected to a payment gateway.
                </p>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleTopUp}
                  disabled={topUpLoading}
                  className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-4 py-2 rounded-lg font-medium shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {topUpLoading ? 'Processing...' : 'Add Money'}
                </button>
                <button
                  onClick={() => {
                    setShowTopUpModal(false);
                    setTopUpAmount('');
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

export default CustomerDashboard;

