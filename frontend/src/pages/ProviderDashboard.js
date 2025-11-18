import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { providerService } from '../services/providerService';
import { serviceService } from '../services/serviceService';
import { bookingService } from '../services/bookingService';
import { reviewService } from '../services/reviewService';
import { categoryService } from '../services/categoryService';
import { adminService, uploadService } from '../services/adminService';
import { toast } from 'react-toastify';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ProviderDashboard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [profile, setProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [showAddServiceForm, setShowAddServiceForm] = useState(false);
  const [categories, setCategories] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [extraCharges, setExtraCharges] = useState({});
  const [newCharge, setNewCharge] = useState({ item_name: '', price: '' });
  const [showBillModal, setShowBillModal] = useState(false);
  const [billData, setBillData] = useState(null);
  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm();
  const imageUrl = watch('image_url');

  // Sync activeTab and statusFilter with URL parameters on mount and when URL changes
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab') || 'overview';
    const statusFromUrl = searchParams.get('status') || '';
    
    if (tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
    
    if (statusFromUrl !== statusFilter) {
      setStatusFilter(statusFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    loadData();
    loadCategories();
  }, [statusFilter]);

  const loadCategories = async () => {
    try {
      const response = await categoryService.getAll();
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [profileRes, servicesRes, bookingsRes] = await Promise.all([
        providerService.getProfile().catch(() => null),
        providerService.getMyServices().catch(() => ({ data: { services: [] } })),
        bookingService.getProviderBookings({ status: statusFilter || undefined }).catch(() => ({ data: { bookings: [] } }))
      ]);

      if (profileRes?.data?.provider) {
        setProfile(profileRes.data.provider);
      }

      // Get provider's services (including pending/rejected)
      const providerServices = servicesRes.data.services || [];
      setServices(providerServices);

      const bookingsData = bookingsRes.data.bookings || [];
      setBookings(bookingsData);
      
      // Extract reviews from bookings (bookings that have reviews)
      const reviewsFromBookings = bookingsData
        .filter(booking => booking.status === 'completed' && booking.review)
        .map(booking => ({
          id: booking.id, // Use booking ID as review ID for display
          booking_id: booking.id,
          rating: booking.review.rating,
          comment: booking.review.comment,
          created_at: booking.review.created_at,
          service_name: booking.service_name,
          customer_name: booking.user_name,
          booking_time: booking.booking_time
        }));
      setReviews(reviewsFromBookings);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const calculateRevenue = () => {
    const completedBookings = bookings.filter(b => b.status === 'completed');
    return completedBookings.reduce((sum, b) => sum + parseFloat(b.price || 0), 0);
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      assigned: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }

      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = async () => {
    if (!selectedImage) {
      toast.error('Please select an image first');
      return;
    }

    try {
      setUploadingImage(true);
      const response = await uploadService.uploadServiceImage(selectedImage);
      const imageUrl = response.data.imageUrl;
      
      // Set the image URL in the form
      setValue('image_url', imageUrl);
      toast.success('Image uploaded successfully!');
      setSelectedImage(null);
      setImagePreview(imageUrl);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const onSubmitService = async (data) => {
    try {
      const serviceData = {
        service_name: data.service_name,
        category_id: data.category_id ? parseInt(data.category_id) : null,
        description: data.description,
        price: parseFloat(data.price),
        image_url: data.image_url || null
      };

      await providerService.createService(serviceData);
      toast.success('Service submitted for approval. It will be visible to customers once approved by admin.');
      setShowAddServiceForm(false);
      reset();
      setSelectedImage(null);
      setImagePreview(null);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create service');
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await bookingService.updateStatus(bookingId, status);
      toast.success('Booking status updated');
      loadData();
    } catch (error) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  const handleVerifyOTP = async (bookingId) => {
    try {
      if (!otpInput || otpInput.length !== 6) {
        toast.error('Please enter a valid 6-digit OTP');
        return;
      }
      await bookingService.verifyOTP(bookingId, otpInput);
      toast.success('OTP verified! Service started.');
      setShowOTPModal(false);
      setOtpInput('');
      setSelectedBooking(null);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid OTP. Please try again.');
    }
  };

  const handleAddExtraCharge = async (bookingId) => {
    try {
      if (!newCharge.item_name || !newCharge.price) {
        toast.error('Please fill in both item name and price');
        return;
      }
      await bookingService.addExtraCharge(bookingId, newCharge.item_name, parseFloat(newCharge.price));
      toast.success('Extra charge added');
      setNewCharge({ item_name: '', price: '' });
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add extra charge');
    }
  };

  const handleDeleteExtraCharge = async (bookingId, chargeId) => {
    try {
      await bookingService.deleteExtraCharge(bookingId, chargeId);
      toast.success('Extra charge removed');
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete extra charge');
    }
  };

  const handleGenerateBill = async (bookingId, paymentOption) => {
    try {
      const response = await bookingService.generateBill(bookingId, paymentOption);
      setBillData(response.data.bill);
      setShowBillModal(true);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate bill');
    }
  };

  const handleMarkPaymentReceived = async (bookingId) => {
    try {
      await bookingService.markPaymentReceived(bookingId);
      toast.success('Payment marked as received');
      setShowBillModal(false);
      setBillData(null);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark payment');
    }
  };

  const handleCompleteService = async (bookingId) => {
    try {
      await bookingService.completeService(bookingId);
      toast.success('Service marked as completed');
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to complete service');
    }
  };


  // Prepare chart data
  const revenueData = bookings
    .filter(b => b.status === 'completed')
    .reduce((acc, b) => {
      const date = new Date(b.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      acc[date] = (acc[date] || 0) + parseFloat(b.price || 0);
      return acc;
    }, {});

  const revenueChartData = Object.entries(revenueData).map(([date, revenue]) => ({
    date,
    revenue
  }));

  const statusDistribution = bookings.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const stats = {
    totalBookings: bookings.length,
    pendingBookings: bookings.filter(b => b.status === 'pending').length,
    assignedBookings: bookings.filter(b => b.status === 'assigned').length,
    completedBookings: bookings.filter(b => b.status === 'completed').length,
    totalRevenue: calculateRevenue(),
    averageRating: getAverageRating(),
    totalReviews: reviews.length
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Provider Dashboard</h1>
          <p className="text-xl text-gray-600">Manage your services and bookings</p>
        </div>

        {!profile && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-yellow-800">
              ⚠️ Please complete your provider profile to start offering services.
            </p>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">₹{stats.totalRevenue.toFixed(2)}</p>
              </div>
              <div className="bg-green-100 rounded-full p-4">
                <span className="text-3xl">💰</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalBookings}</p>
              </div>
              <div className="bg-blue-100 rounded-full p-4">
                <span className="text-3xl">📅</span>
              </div>
            </div>
          </div>
          <div 
            onClick={() => {
              const newParams = new URLSearchParams(searchParams);
              newParams.set('tab', 'bookings');
              newParams.set('status', 'assigned');
              setSearchParams(newParams);
            }}
            className="bg-white rounded-xl shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-2 border-transparent hover:border-primary-500"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Assigned Services</p>
                <p className="text-3xl font-bold text-primary-600 mt-2">{stats.assignedBookings}</p>
                <p className="text-xs text-gray-500 mt-1">Click to view</p>
              </div>
              <div className="bg-orange-100 rounded-full p-4">
                <span className="text-3xl">📋</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.averageRating || 'N/A'}</p>
                <p className="text-xs text-gray-500 mt-1">({stats.totalReviews} reviews)</p>
              </div>
              <div className="bg-yellow-100 rounded-full p-4">
                <span className="text-3xl">⭐</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Services</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{services.length}</p>
              </div>
              <div className="bg-purple-100 rounded-full p-4">
                <span className="text-3xl">🔧</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px overflow-x-auto">
              <button
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('tab', 'overview');
                  newParams.delete('status'); // Clear status filter when switching tabs
                  setSearchParams(newParams);
                }}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'overview'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('tab', 'bookings');
                  // Keep status filter if it exists, otherwise clear it
                  if (!searchParams.get('status')) {
                    newParams.delete('status');
                  }
                  setSearchParams(newParams);
                }}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'bookings'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Bookings
              </button>
              <button
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('tab', 'services');
                  newParams.delete('status'); // Clear status filter when switching tabs
                  setSearchParams(newParams);
                }}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'services'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Services
              </button>
              <button
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('tab', 'reviews');
                  newParams.delete('status'); // Clear status filter when switching tabs
                  setSearchParams(newParams);
                }}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'reviews'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Reviews & Feedback
              </button>
              <button
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('tab', 'profile');
                  newParams.delete('status'); // Clear status filter when switching tabs
                  setSearchParams(newParams);
                }}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'profile'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Profile
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-4">Revenue Over Time</h3>
                    {revenueChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={revenueChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip />
                          <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-gray-500 text-center py-8">No revenue data yet</p>
                    )}
                  </div>
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-4">Bookings by Status</h3>
                    {Object.keys(statusDistribution).length > 0 ? (
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={Object.entries(statusDistribution).map(([status, count]) => ({ status, count }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="status" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="count" fill="#0ea5e9" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-gray-500 text-center py-8">No bookings yet</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Booking Requests</h2>
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      const newStatus = e.target.value;
                      setStatusFilter(newStatus);
                      const newParams = new URLSearchParams(searchParams);
                      if (newStatus) {
                        newParams.set('status', newStatus);
                      } else {
                        newParams.delete('status');
                      }
                      setSearchParams(newParams);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="assigned">Assigned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                {bookings.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📅</div>
                    <p className="text-gray-500 text-lg">No bookings found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="bg-gray-50 rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-gray-900 mb-1">{booking.service_name}</h3>
                            <p className="text-sm text-gray-500 mb-2">Customer: {booking.user_name}</p>
                            <div className="grid md:grid-cols-2 gap-4 mt-4">
                              <div>
                                <p className="text-sm text-gray-600">Booking Time</p>
                                <p className="text-gray-900">{new Date(booking.booking_time).toLocaleString()}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-600">Service Charge</p>
                                <p className="text-lg font-semibold text-primary-600">₹{parseFloat(booking.price || 0).toFixed(2)}</p>
                              </div>
                              {booking.address && (
                                <div className="md:col-span-2">
                                  <p className="text-sm text-gray-600">Service Address</p>
                                  <p className="text-gray-900">{booking.address}</p>
                                </div>
                              )}
                              {booking.special_requirements && (
                                <div className="md:col-span-2">
                                  <p className="text-sm text-gray-600">Special Requirements</p>
                                  <p className="text-gray-900">{booking.special_requirements}</p>
                                </div>
                              )}
                              {/* Amount Breakdown */}
                              <div className="md:col-span-2 mt-2 pt-2 border-t border-gray-200">
                                <div className="bg-gray-50 rounded-lg p-3">
                                  <div className="space-y-1 text-sm">
                                    <div className="flex justify-between">
                                      <span className="text-gray-600">Service Charge:</span>
                                      <span className="font-semibold text-gray-900">₹{parseFloat(booking.price || 0).toFixed(2)}</span>
                                    </div>
                                    {booking.extra_charges_total > 0 && (
                                      <>
                                        {booking.extra_charges && booking.extra_charges.length > 0 && (
                                          <div className="ml-4 space-y-1">
                                            {booking.extra_charges.map((charge) => (
                                              <div key={charge.id} className="flex justify-between text-xs">
                                                <span className="text-gray-500">• {charge.item_name}:</span>
                                                <span className="text-gray-700">₹{parseFloat(charge.price || 0).toFixed(2)}</span>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                        <div className="flex justify-between pt-1 border-t border-gray-300">
                                          <span className="text-gray-600">Extra Charges:</span>
                                          <span className="font-semibold text-gray-900">₹{parseFloat(booking.extra_charges_total || 0).toFixed(2)}</span>
                                        </div>
                                      </>
                                    )}
                                    <div className="flex justify-between pt-2 border-t-2 border-gray-400 mt-2">
                                      <span className="font-bold text-gray-900">Total Amount:</span>
                                      <span className="font-bold text-lg text-primary-600">
                                        ₹{(parseFloat(booking.price || 0) + parseFloat(booking.extra_charges_total || 0)).toFixed(2)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(booking.status)}`}>
                            {booking.status === 'in_progress' ? 'In Progress' : booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        </div>

                        {/* Assigned Status - OTP Verification */}
                        {booking.status === 'assigned' && (
                          <div className="mt-4 space-y-3">
                            <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                              <p className="text-sm text-blue-800 mb-2">
                                <strong>OTP Required:</strong> Please verify OTP from customer to start the service.
                              </p>
                              <button
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setShowOTPModal(true);
                                }}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                              >
                                Verify OTP & Start Service
                              </button>
                            </div>
                          </div>
                        )}

                        {/* In Progress Status - Extra Charges & Bill Generation */}
                        {booking.status === 'in_progress' && (
                          <div className="mt-4 space-y-4">
                            {/* Extra Charges Section */}
                            <div className="bg-white border border-gray-200 rounded-md p-4">
                              <h4 className="text-lg font-semibold text-gray-900 mb-3">Extra Charges For</h4>
                              
                              {/* Add Extra Charge Form */}
                              <div className="grid md:grid-cols-3 gap-3 mb-4">
                                <input
                                  type="text"
                                  placeholder="Service/Appliance Name"
                                  value={newCharge.item_name}
                                  onChange={(e) => setNewCharge({ ...newCharge, item_name: e.target.value })}
                                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                />
                                <input
                                  type="number"
                                  placeholder="Price (₹)"
                                  value={newCharge.price}
                                  onChange={(e) => setNewCharge({ ...newCharge, price: e.target.value })}
                                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                />
                                <button
                                  onClick={() => handleAddExtraCharge(booking.id)}
                                  className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                >
                                  Add Charge
                                </button>
                              </div>

                              {/* Display Extra Charges */}
                              {booking.extra_charges && booking.extra_charges.length > 0 && (
                                <div className="mb-4">
                                  <div className="space-y-2">
                                    {booking.extra_charges.map((charge) => (
                                      <div key={charge.id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                                        <span className="text-sm text-gray-700">{charge.item_name}</span>
                                        <div className="flex items-center gap-3">
                                          <span className="text-sm font-semibold text-gray-900">₹{charge.price}</span>
                                          <button
                                            onClick={() => handleDeleteExtraCharge(booking.id, charge.id)}
                                            className="text-red-600 hover:text-red-800 text-sm"
                                          >
                                            Remove
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="mt-3 pt-3 border-t border-gray-200">
                                    <div className="flex justify-between items-center">
                                      <span className="font-semibold text-gray-900">Extra Charges Total:</span>
                                      <span className="font-bold text-lg text-primary-600">₹{booking.extra_charges_total || 0}</span>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Generate Bill Button */}
                              {booking.extra_charges_total > 0 && !booking.bill_generated && (
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                  <p className="text-sm text-gray-600 mb-3">Generate bill for extra charges:</p>
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      onClick={() => handleGenerateBill(booking.id, 'qr_code')}
                                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                    >
                                      Generate QR Code
                                    </button>
                                    <button
                                      onClick={() => handleGenerateBill(booking.id, 'payment_link')}
                                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                    >
                                      Generate Payment Link
                                    </button>
                                    <button
                                      onClick={() => handleGenerateBill(booking.id, 'cash')}
                                      className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                    >
                                      Cash Payment
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* Bill Generated - Show Payment Info */}
                              {booking.bill_generated && (
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                  <div className="bg-green-50 border border-green-200 rounded-md p-4">
                                    <h5 className="font-semibold text-gray-900 mb-2">Bill Generated</h5>
                                    <div className="space-y-2 text-sm">
                                      {/* Show service price only if payment was not already made */}
                                      {(booking.payment_method === 'cash' || !booking.payment_method) && (
                                        <div className="flex justify-between">
                                          <span>Service Price:</span>
                                          <span className="font-semibold">₹{booking.price}</span>
                                        </div>
                                      )}
                                      {booking.extra_charges_total > 0 && (
                                        <div className="flex justify-between">
                                          <span>Extra Charges:</span>
                                          <span className="font-semibold">₹{booking.extra_charges_total || 0}</span>
                                        </div>
                                      )}
                                      <div className="flex justify-between pt-2 border-t border-green-200">
                                        <span className="font-bold">
                                          {(booking.payment_method === 'online' || booking.payment_method === 'dummy') 
                                            ? 'Amount to Pay (Extra Charges):' 
                                            : 'Total Amount:'}
                                        </span>
                                        <span className="font-bold text-lg">
                                          ₹{(booking.payment_method === 'online' || booking.payment_method === 'dummy')
                                            ? (booking.extra_charges_total || 0)
                                            : (parseFloat(booking.price) + parseFloat(booking.extra_charges_total || 0))}
                                        </span>
                                      </div>
                                      <div className="mt-3 pt-3 border-t border-green-200">
                                        <p className="text-gray-700 mb-2">
                                          <strong>Payment Method:</strong> {booking.payment_option === 'qr_code' ? 'QR Code' : booking.payment_option === 'payment_link' ? 'Payment Link' : 'Cash'}
                                        </p>
                                        {booking.payment_option === 'qr_code' && booking.payment_qr_code && (
                                          <div className="mb-2">
                                            <img src={booking.payment_qr_code} alt="Payment QR Code" className="w-32 h-32 border border-gray-300 rounded" />
                                          </div>
                                        )}
                                        {booking.payment_option === 'payment_link' && booking.payment_link && (
                                          <div className="mb-2">
                                            <a href={booking.payment_link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">
                                              {booking.payment_link}
                                            </a>
                                          </div>
                                        )}
                                      </div>
                                      {!booking.payment_received && (
                                        <button
                                          onClick={() => handleMarkPaymentReceived(booking.id)}
                                          className="mt-3 w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                        >
                                          Mark Payment as Received
                                        </button>
                                      )}
                                      {booking.payment_received && (
                                        <div className="mt-3 p-2 bg-green-100 rounded text-green-800 text-sm font-semibold text-center">
                                          ✓ Payment Received
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Mark as Completed Button */}
                              {/* Allow completion if: no extra charges, or bill generated and payment received */}
                              {((booking.extra_charges_total === 0 || !booking.extra_charges_total) || 
                                (booking.bill_generated && (booking.extra_charges_total === 0 || booking.payment_received))) && (
                                <div className="mt-4">
                                  <button
                                    onClick={() => handleCompleteService(booking.id)}
                                    className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                  >
                                    Mark as Completed
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Review and Rating Display */}
                        {booking.status === 'completed' && booking.review && (
                          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-md p-4">
                            <h4 className="text-sm font-semibold text-gray-900 mb-2">Customer Review</h4>
                            <div className="flex items-center mb-2">
                              <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <svg
                                    key={star}
                                    className={`w-5 h-5 ${
                                      star <= booking.review.rating
                                        ? 'text-yellow-400 fill-current'
                                        : 'text-gray-300'
                                    }`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                  </svg>
                                ))}
                              </div>
                              <span className="ml-2 text-sm font-semibold text-gray-700">
                                {booking.review.rating}/5
                              </span>
                            </div>
                            {booking.review.comment && (
                              <p className="text-gray-700 text-sm mt-2">{booking.review.comment}</p>
                            )}
                            <p className="text-xs text-gray-500 mt-2">
                              Reviewed on {new Date(booking.review.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Services Tab */}
            {activeTab === 'services' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">My Services</h2>
                  {profile && profile.status === 'active' && (
                    <button
                      onClick={() => setShowAddServiceForm(!showAddServiceForm)}
                      className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      {showAddServiceForm ? 'Cancel' : 'Add New Services'}
                    </button>
                  )}
                </div>

                {showAddServiceForm && (
                  <div className="mb-6 p-6 bg-white border border-gray-200 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Service</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Your service will be submitted for admin approval. It will be visible to customers once approved.
                    </p>
                    <form onSubmit={handleSubmit(onSubmitService)} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Service Name *
                        </label>
                        <input
                          {...register('service_name', { required: 'Service name is required' })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                        {errors.service_name && (
                          <p className="mt-1 text-sm text-red-600">{errors.service_name.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Category *
                        </label>
                        <select
                          {...register('category_id', { required: 'Category is required' })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        >
                          <option value="">Select a category</option>
                          {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.category_name}
                            </option>
                          ))}
                        </select>
                        {errors.category_id && (
                          <p className="mt-1 text-sm text-red-600">{errors.category_id.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Description *
                        </label>
                        <textarea
                          {...register('description', { required: 'Description is required' })}
                          rows={4}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                        {errors.description && (
                          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Price (₹) *
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          {...register('price', { required: 'Price is required', min: 0 })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                        {errors.price && (
                          <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Service Image (Optional)
                        </label>
                        <div className="space-y-2">
                          <div className="flex space-x-2">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageSelect}
                              className="hidden"
                              id="service-image-upload"
                            />
                            <label
                              htmlFor="service-image-upload"
                              className="flex-1 px-4 py-2 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50 text-center text-sm text-gray-700"
                            >
                              {selectedImage ? 'Change Image' : 'Select Image'}
                            </label>
                            {selectedImage && (
                              <button
                                type="button"
                                onClick={handleImageUpload}
                                disabled={uploadingImage}
                                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                              >
                                {uploadingImage ? 'Uploading...' : 'Upload'}
                              </button>
                            )}
                          </div>
                          {(imagePreview || imageUrl) && (
                            <div className="mt-2">
                              <img
                                src={imagePreview || imageUrl}
                                alt="Service preview"
                                className="w-32 h-32 object-cover rounded-md border border-gray-300"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                }}
                              />
                            </div>
                          )}
                          <input
                            type="hidden"
                            {...register('image_url')}
                          />
                          {imageUrl && (
                            <p className="text-xs text-gray-500">
                              Image URL: {imageUrl}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex space-x-3">
                        <button
                          type="submit"
                          className="flex-1 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
                        >
                          Submit for Approval
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddServiceForm(false);
                            reset();
                            setSelectedImage(null);
                            setImagePreview(null);
                          }}
                          className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md font-medium transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {services.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No services yet</p>
                    {profile && profile.status === 'active' && (
                      <p className="text-sm text-gray-400 mt-2">Click "Add New Services" to create your first service</p>
                    )}
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {services.map(service => (
                      <div key={service.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{service.service_name}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(service.status)}`}>
                            {service.status ? service.status.charAt(0).toUpperCase() + service.status.slice(1) : 'N/A'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1 mb-2">{service.description}</p>
                        <div className="flex justify-between items-center">
                          <p className="text-primary-600 font-semibold">₹{service.price}</p>
                          {service.service_category && (
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                              {service.service_category}
                            </span>
                          )}
                        </div>
                        {service.status === 'pending' && (
                          <p className="text-xs text-yellow-600 mt-2">
                            ⏳ Awaiting admin approval
                          </p>
                        )}
                        {service.status === 'rejected' && service.rejection_reason && (
                          <p className="text-xs text-red-600 mt-2">
                            ❌ Rejected: {service.rejection_reason}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews & Feedback</h2>
                {reviews.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">⭐</div>
                    <p className="text-gray-500 text-lg">No reviews yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id || review.booking_id} className="bg-gray-50 rounded-lg p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">{review.service_name || 'Service'}</h3>
                            <div className="flex items-center mb-2">
                              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                                <span className="text-primary-600 font-semibold">
                                  {(review.customer_name || 'C').charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900">{review.customer_name || 'Customer'}</p>
                                <p className="text-xs text-gray-500">Booking: {new Date(review.booking_time).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="flex items-center mt-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <svg
                                  key={star}
                                  className={`w-5 h-5 ${
                                    star <= review.rating
                                      ? 'text-yellow-400 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                              <span className="ml-2 text-sm font-semibold text-gray-700">{review.rating}/5</span>
                            </div>
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {review.comment && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <p className="text-gray-700">{review.comment}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Profile Information</h2>
                {profile ? (
                  <div className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600">Service Category</p>
                      <p className="text-lg font-semibold text-gray-900">{profile.service_category}</p>
                    </div>
                    {profile.years_of_experience && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600">Years of Experience</p>
                        <p className="text-lg font-semibold text-gray-900">{profile.years_of_experience} years</p>
                      </div>
                    )}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600">Status</p>
                      <p className={`text-lg font-semibold ${profile.status === 'active' ? 'text-green-600' : 'text-yellow-600'}`}>
                        {profile.status.charAt(0).toUpperCase() + profile.status.slice(1)}
                      </p>
                    </div>
                    {profile.residential_address && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600">Residential Address</p>
                        <p className="text-gray-900">
                          {typeof profile.residential_address === 'object' 
                            ? `${profile.residential_address.address}, ${profile.residential_address.city}, ${profile.residential_address.state}`
                            : profile.residential_address}
                        </p>
                      </div>
                    )}
                    {profile.current_address && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600">Current Address</p>
                        <p className="text-gray-900">
                          {typeof profile.current_address === 'object'
                            ? `${profile.current_address.address}, ${profile.current_address.city}, ${profile.current_address.state}`
                            : profile.current_address}
                        </p>
                      </div>
                    )}
                    {profile.additional_details && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600">Additional Details</p>
                        <p className="text-gray-900">{profile.additional_details}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Profile not found. Please complete your registration.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* OTP Verification Modal */}
      {showOTPModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Verify OTP</h3>
            <p className="text-sm text-gray-600 mb-4">
              Please enter the 6-digit OTP received from the customer to start the service.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">OTP</label>
              <input
                type="text"
                maxLength="6"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit OTP"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-center text-2xl tracking-widest"
                autoFocus
              />
              <p className="text-xs text-gray-500 mt-2">Dummy OTP: 123456</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowOTPModal(false);
                  setOtpInput('');
                  setSelectedBooking(null);
                }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleVerifyOTP(selectedBooking.id)}
                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Verify & Start
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderDashboard;
