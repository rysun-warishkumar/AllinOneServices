import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { serviceService } from '../services/serviceService';
import { bookingService } from '../services/bookingService';
import { reviewService } from '../services/reviewService';
import { walletService } from '../services/walletService';
import { couponService } from '../services/couponService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { toast } from 'react-toastify';
import ServiceCard from '../components/ServiceCard';

const ServiceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { selectedLocation, detectLocation, locationState } = useLocation();
  const { addToCart } = useCart();
  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [ratingStats, setRatingStats] = useState(null);
  const [relatedServices, setRelatedServices] = useState([]);
  const [loadingRelatedServices, setLoadingRelatedServices] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [isServiceAvailable, setIsServiceAvailable] = useState(true);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [walletLoading, setWalletLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, watch } = useForm();
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState('');
  
  const selectedPaymentMethod = watch('payment_method');
  
  // Calculate amounts
  const servicePrice = parseFloat(service?.price || 0);
  const discountAmount = appliedCoupon?.discount_amount || 0;
  const finalAmount = Math.max(0, servicePrice - discountAmount);

  useEffect(() => {
    loadService();
    loadReviews();
    if (isAuthenticated && user?.user_type === 'customer') {
      loadWallet();
    }
  }, [id, isAuthenticated, user]);

  useEffect(() => {
    if (service && service.service_category) {
      loadRelatedServices();
    }
  }, [service]);

  // Check location when service loads
  useEffect(() => {
    if (service) {
      checkLocationAndAvailability();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service]);

  // Check location and service availability when component loads or location changes
  const checkLocationAndAvailability = async () => {
    if (!service) return;
    
    try {
      setCheckingAvailability(true);
      
      // Get user's location (from context or detect)
      let location = selectedLocation;
      if (!location) {
        // Try to detect location automatically
        try {
          await detectLocation();
          // Wait a bit for state to update
          await new Promise(resolve => setTimeout(resolve, 100));
          location = selectedLocation;
        } catch (error) {
          console.log('Location detection failed:', error.message);
          // If detection fails, service is still available (will check on booking)
          setIsServiceAvailable(true);
          setCheckingAvailability(false);
          return;
        }
      }
      
      setUserLocation(location);
      
      // If we have location, check service availability
      if (location && location.city) {
        await checkServiceAvailability(location);
      } else {
        // No location selected, service is available (will check on booking)
        setIsServiceAvailable(true);
      }
    } catch (error) {
      console.error('Error checking location:', error);
      setIsServiceAvailable(true); // Default to available if check fails
    } finally {
      setCheckingAvailability(false);
    }
  };

  // Check if service is available in the user's location
  const checkServiceAvailability = async (location) => {
    if (!service) return;
    
    try {
      // If service has no provider (admin-created), it's available everywhere
      if (!service.provider_id || !service.provider_address) {
        setIsServiceAvailable(true);
        return;
      }

      // Parse provider address
      let providerAddress = service.provider_address;
      if (typeof providerAddress === 'string') {
        try {
          providerAddress = JSON.parse(providerAddress);
        } catch (e) {
          // Invalid JSON, assume available
          setIsServiceAvailable(true);
          return;
        }
      }

      // Check if provider's location matches user's location
      if (providerAddress && typeof providerAddress === 'object') {
        const cityMatch = !location.city || providerAddress.city === location.city;
        const stateMatch = !location.state || providerAddress.state === location.state;
        
        setIsServiceAvailable(cityMatch && stateMatch);
      } else {
        setIsServiceAvailable(true);
      }
    } catch (error) {
      console.error('Error checking availability:', error);
      setIsServiceAvailable(true); // Default to available on error
    }
  };

  // Update availability when service or location changes
  useEffect(() => {
    if (service && userLocation && userLocation.city) {
      checkServiceAvailability(userLocation);
    }
  }, [service, userLocation]);

  const loadService = async () => {
    try {
      setLoading(true);
      const response = await serviceService.getById(id);
      setService(response.data.service);
    } catch (error) {
      toast.error('Failed to load service');
      navigate('/services');
    } finally {
      setLoading(false);
    }
  };

  const loadRelatedServices = async () => {
    if (!service || !service.service_category) return;
    
    try {
      setLoadingRelatedServices(true);
      const response = await serviceService.getAll({
        service_category: service.service_category
      });
      
      // Filter out the current service and limit to 4 related services
      const related = (response.data.services || [])
        .filter(s => s.id !== parseInt(id))
        .slice(0, 4);
      
      setRelatedServices(related);
    } catch (error) {
      console.error('Error loading related services:', error);
    } finally {
      setLoadingRelatedServices(false);
    }
  };

  const loadReviews = async () => {
    try {
      const response = await reviewService.getByService(id);
      const reviewsData = response.data.reviews || [];
      const stats = response.data.rating_stats || {};
      
      setReviews(reviewsData);
      setRatingStats(stats);
      
      // Debug: Log rating stats
      console.log('Rating Stats:', stats);
      console.log('Reviews:', reviewsData);
    } catch (error) {
      console.error('Error loading reviews:', error);
      // Reviews might not exist, that's okay
      setReviews([]);
      setRatingStats(null);
    }
  };

  const loadWallet = async () => {
    try {
      setWalletLoading(true);
      const response = await walletService.getWallet();
      setWallet(response.data.wallet);
    } catch (error) {
      console.error('Failed to load wallet:', error);
      // Wallet might not exist yet, that's okay
    } finally {
      setWalletLoading(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    if (!service) {
      setCouponError('Service information is missing');
      return;
    }

    setValidatingCoupon(true);
    setCouponError('');

    try {
      const response = await couponService.validateCoupon({
        coupon_code: couponCode.trim().toUpperCase(),
        service_id: parseInt(id),
        amount: servicePrice
      });

      if (response.data?.coupon) {
        setAppliedCoupon(response.data.coupon);
        toast.success('Coupon applied successfully!');
        setCouponError('');
      }
    } catch (error) {
      setCouponError(error.response?.data?.message || error.message || 'Invalid coupon code');
      setAppliedCoupon(null);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };

  const onSubmit = async (data) => {
    if (!isAuthenticated) {
      toast.error('Please login to book a service');
      navigate('/login');
      return;
    }

    if (user.user_type !== 'customer') {
      toast.error('Only customers can book services');
      return;
    }

    // Check terms acceptance
    if (!acceptTerms) {
      toast.error('Please accept the terms and conditions to proceed');
      return;
    }

    // Final check: Ensure service is available in user's location
    if (!isServiceAvailable && userLocation) {
      toast.error(`This service is not available in ${userLocation.city}, ${userLocation.state}. Please select a different location.`);
      return;
    }

    // Prepare booking data with coupon if applied
    const bookingPayload = {
      service_id: parseInt(id),
      booking_time: data.booking_time,
      address: data.address,
      special_requirements: data.special_requirements,
      payment_method: data.payment_method || 'cash'
    };

    if (appliedCoupon) {
      bookingPayload.coupon_id = appliedCoupon.id;
    }

    // If dummy payment is selected, redirect to payment page
    if (data.payment_method === 'dummy') {
      navigate('/payment', {
        state: {
          bookingData: bookingPayload,
          service: service,
          appliedCoupon: appliedCoupon
        }
      });
      return;
    }

    // If wallet payment is selected, process wallet payment first
    if (data.payment_method === 'wallet') {
      if (!wallet || parseFloat(wallet.balance) < finalAmount) {
        toast.error(`Insufficient wallet balance. You need ₹${finalAmount.toFixed(2)} but have ₹${parseFloat(wallet?.balance || 0).toFixed(2)}.`);
        return;
      }

      setBookingLoading(true);
      try {
        // First, pay using wallet (use final amount after coupon discount)
        const paymentResponse = await walletService.pay({
          amount: finalAmount,
          description: `Payment for ${service.service_name}${appliedCoupon ? ` (Coupon: ${appliedCoupon.coupon_code})` : ''}`
        });

        // Then create booking with wallet payment and coupon
        await bookingService.create(bookingPayload);

        // Update wallet state
        setWallet(paymentResponse.data.wallet);
        toast.success('Booking created successfully! Payment deducted from wallet.');
        setShowBookingForm(false);
        setAppliedCoupon(null);
        setCouponCode('');
        navigate('/customer/dashboard?tab=bookings');
      } catch (error) {
        toast.error(error.response?.data?.message || error.message || 'Failed to process wallet payment');
      } finally {
        setBookingLoading(false);
      }
      return;
    }

    // For cash payment, create booking directly
    setBookingLoading(true);
    try {
      await bookingService.create(bookingPayload);
      toast.success('Booking created successfully! Your booking is pending and awaiting admin approval.');
      setShowBookingForm(false);
      setAppliedCoupon(null);
      setCouponCode('');
      navigate('/customer/dashboard?tab=bookings');
    } catch (error) {
      toast.error(error.message || 'Failed to create booking');
    } finally {
      setBookingLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Cleaning': '🧹',
      'Plumbing': '🔧',
      'Electrical': '⚡',
      'Salon': '💇',
      'Carpentry': '🪚',
      'Painting': '🎨',
      'default': '🔨'
    };
    return icons[category] || icons.default;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!service) {
    return null;
  }

  // Ensure averageRating is always a valid number
  const averageRating = ratingStats?.average_rating 
    ? (isNaN(parseFloat(ratingStats.average_rating)) ? 0 : parseFloat(ratingStats.average_rating))
    : 0;
  const totalReviews = ratingStats?.total_reviews || reviews.length || 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Service Header */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
          <div className="md:flex">
            <div className="md:w-1/3 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center p-12 relative overflow-hidden">
              {service.image_url ? (
                <img
                  src={service.image_url}
                  alt={service.service_name}
                  className="w-full h-full object-cover absolute inset-0"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextElementSibling) {
                      e.target.nextElementSibling.style.display = 'flex';
                    }
                  }}
                />
              ) : null}
              <div 
                className={`text-9xl opacity-20 ${service.image_url ? 'hidden' : ''}`}
                style={{ display: service.image_url ? 'none' : 'flex', position: 'relative', zIndex: 1 }}
              >
                {getCategoryIcon(service.service_category)}
              </div>
            </div>
            <div className="md:w-2/3 p-8">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="inline-block bg-primary-100 text-primary-600 px-3 py-1 rounded-full text-sm font-semibold mb-3">
                    {service.service_category}
                  </span>
                  <h1 className="text-4xl font-bold text-gray-900 mb-2">{service.service_name}</h1>
                </div>
              </div>
              
              {/* Rating */}
              <div className="flex items-center mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(averageRating)
                          ? 'text-yellow-400'
                          : i < averageRating
                          ? 'text-yellow-300'
                          : 'text-gray-300'
                      }`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="ml-2 text-gray-600">
                  {totalReviews > 0 ? (
                    <>
                      {averageRating.toFixed(1)} ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
                    </>
                  ) : (
                    <span className="text-gray-400">No ratings yet</span>
                  )}
                </span>
              </div>

              <p className="text-gray-700 text-lg mb-6 leading-relaxed">{service.description}</p>
              
              <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                <div>
                  <span className="text-4xl font-bold text-primary-600">₹{service.price}</span>
                  <span className="text-gray-500 ml-2">/service</span>
                </div>
                {isAuthenticated && user.user_type === 'customer' && (
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        addToCart(service);
                        toast.success(`${service.service_name} added to cart!`);
                      }}
                      disabled={checkingAvailability || !isServiceAvailable}
                      className={`w-full px-8 py-3 rounded-lg transition-all transform font-semibold text-lg shadow-lg flex items-center justify-center gap-2 ${
                        checkingAvailability || !isServiceAvailable
                          ? 'bg-gray-400 text-gray-600 cursor-not-allowed transform-none'
                          : 'bg-green-600 text-white hover:bg-green-700 hover:scale-105'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Add Services to Cart
                    </button>
                    {checkingAvailability && (
                      <p className="text-sm text-gray-500 text-center">Detecting your location...</p>
                    )}
                    {!isServiceAvailable && userLocation && (
                      <p className="text-sm text-red-600 text-center">
                        Service not available in {userLocation.city}, {userLocation.state}
                      </p>
                    )}
                    {!userLocation && !checkingAvailability && (
                      <p className="text-sm text-gray-500 text-center">
                        Location will be checked when you book
                      </p>
                    )}
                  </div>
                )}
                {!isAuthenticated && (
                  <button
                    onClick={() => navigate('/login')}
                    className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all transform hover:scale-105 font-semibold text-lg shadow-lg"
                  >
                    Login to Book
                  </button>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">Provider:</span> {service.provider_name}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  <span className="font-semibold">Email:</span> {service.provider_email}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Form Modal */}
        {showBookingForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-3xl font-bold text-gray-900">Book This Service</h2>
                  <button
                    onClick={() => setShowBookingForm(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div>
                    <label htmlFor="booking_time" className="block text-sm font-semibold text-gray-700 mb-2">
                      Preferred Date & Time *
                    </label>
                    <input
                      {...register('booking_time', {
                        required: 'Booking time is required'
                      })}
                      type="datetime-local"
                      min={new Date().toISOString().slice(0, 16)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    />
                    {errors.booking_time && (
                      <p className="mt-1 text-sm text-red-600">{errors.booking_time.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="address" className="block text-sm font-semibold text-gray-700 mb-2">
                      Service Address *
                    </label>
                    <textarea
                      {...register('address', {
                        required: 'Address is required'
                      })}
                      rows="3"
                      placeholder="Enter the address where service is needed"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    />
                    {errors.address && (
                      <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="special_requirements" className="block text-sm font-semibold text-gray-700 mb-2">
                      Special Requirements (Optional)
                    </label>
                    <textarea
                      {...register('special_requirements')}
                      rows="3"
                      placeholder="Any special instructions or requirements..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    />
                  </div>

                  {/* Service Charge Calculation */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Service Charges</h3>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Service Charge</span>
                        <span className="text-gray-900 font-medium">₹{servicePrice.toFixed(2)}</span>
                      </div>
                      
                      {appliedCoupon && (
                        <div className="flex justify-between text-sm">
                          <span className="text-green-600">Discount ({appliedCoupon.coupon_code})</span>
                          <span className="text-green-600 font-medium">-₹{discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      
                      <div className="pt-2 border-t border-gray-300 flex justify-between">
                        <span className="text-base font-semibold text-gray-900">Total Amount</span>
                        <span className="text-xl font-bold text-primary-600">₹{finalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Coupon Code Section */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Have a coupon code?
                    </label>
                    {!appliedCoupon ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => {
                            setCouponCode(e.target.value.toUpperCase());
                            setCouponError('');
                          }}
                          placeholder="Enter coupon code"
                          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          disabled={validatingCoupon || bookingLoading}
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={validatingCoupon || bookingLoading || !couponCode.trim()}
                          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {validatingCoupon ? 'Applying...' : 'Apply'}
                        </button>
                      </div>
                    ) : (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-green-800">
                              {appliedCoupon.coupon_code} Applied!
                            </p>
                            <p className="text-xs text-green-600 mt-1">
                              You saved ₹{discountAmount.toFixed(2)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveCoupon}
                            disabled={bookingLoading}
                            className="text-green-700 hover:text-green-900 text-sm font-medium disabled:opacity-50"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                    {couponError && (
                      <p className="mt-2 text-xs text-red-600">{couponError}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="payment_method" className="block text-sm font-semibold text-gray-700 mb-2">
                      Payment Method *
                    </label>
                    <select
                      {...register('payment_method', {
                        required: 'Payment method is required'
                      })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      defaultValue="cash"
                    >
                      <option value="cash">Cash on Service</option>
                      <option value="wallet" disabled={!wallet || parseFloat(wallet?.balance || 0) < finalAmount}>
                        Wallet Payment {wallet ? `(Balance: ₹${parseFloat(wallet.balance).toFixed(2)})` : ''}
                        {wallet && parseFloat(wallet.balance) < finalAmount ? ' - Insufficient Balance' : ''}
                      </option>
                      <option value="dummy">Dummy Payment (Test)</option>
                    </select>
                    {selectedPaymentMethod === 'wallet' && wallet && (
                      <p className="mt-2 text-sm text-gray-600">
                        {parseFloat(wallet.balance) >= finalAmount ? (
                          <span className="text-green-600">✓ Sufficient balance available</span>
                        ) : (
                          <span className="text-red-600">
                            Insufficient balance. You need ₹{(finalAmount - parseFloat(wallet.balance)).toFixed(2)} more.
                          </span>
                        )}
                      </p>
                    )}
                    {errors.payment_method && (
                      <p className="mt-1 text-sm text-red-600">{errors.payment_method.message}</p>
                    )}
                  </div>

                  {/* Terms and Conditions */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <label className="flex items-start space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(e) => setAcceptTerms(e.target.checked)}
                        className="mt-1 w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900">
                          I accept the terms and conditions
                        </span>
                        <p className="text-xs text-gray-600 mt-1">
                          Please note that if any additional appliances, parts, or extra services are required during the service, 
                          extra charges may apply accordingly. The final amount will be communicated and agreed upon before 
                          proceeding with any additional work.
                        </p>
                      </div>
                    </label>
                    {!acceptTerms && (
                      <p className="mt-2 text-xs text-red-600">You must accept the terms and conditions to proceed</p>
                    )}
                  </div>

                  <div className="flex space-x-4 pt-4">
                    <button
                      type="submit"
                      disabled={bookingLoading}
                      className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBookingForm(false)}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg font-semibold transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Related Services Section */}
        {relatedServices.length > 0 && (
          <div className="bg-white rounded-xl shadow-md p-8 mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Related Services</h2>
            <p className="text-gray-600 mb-6">
              Other services in the <span className="font-semibold text-primary-600">{service?.service_category}</span> category
            </p>
            {loadingRelatedServices ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-gray-200 rounded-xl h-80 animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {relatedServices.map((relatedService) => (
                  <ServiceCard key={relatedService.id} service={relatedService} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reviews Section */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
          {reviews.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">⭐</div>
              <p className="text-gray-500 text-lg">No reviews yet</p>
              <p className="text-gray-400 text-sm mt-2">Be the first to review this service!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                        <span className="text-primary-600 font-semibold">
                          {review.user_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{review.user_name}</p>
                        <div className="flex items-center mt-1">
                          {[...Array(5)].map((_, i) => (
                            <svg
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                              }`}
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-gray-700 ml-13">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;
