import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLocation as useLocationContext } from '../context/LocationContext';
import { bookingService } from '../services/bookingService';
import { walletService } from '../services/walletService';
import { couponService } from '../services/couponService';
import { toast } from 'react-toastify';

const MultiServiceBooking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, clearCart, getCartTotal } = useCart();
  const { user } = useAuth();
  const { userLocation } = useLocationContext();
  const { register, handleSubmit, formState: { errors }, watch } = useForm();
  
  const [wallet, setWallet] = useState(null);
  const [walletLoading, setWalletLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState('');
  
  const selectedPaymentMethod = watch('payment_method');
  
  // Calculate amounts
  const subtotal = getCartTotal();
  const discountAmount = appliedCoupon?.discount_amount || 0;
  const finalAmount = Math.max(0, subtotal - discountAmount);

  useEffect(() => {
    if (cartItems.length === 0 && !location.state?.fromCart) {
      toast.error('Your cart is empty');
      navigate('/services');
      return;
    }

    if (user?.user_type === 'customer') {
      loadWallet();
    }
  }, []);

  const loadWallet = async () => {
    try {
      setWalletLoading(true);
      const response = await walletService.getWallet();
      setWallet(response.data.wallet);
    } catch (error) {
      console.error('Failed to load wallet:', error);
    } finally {
      setWalletLoading(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    if (cartItems.length === 0) {
      setCouponError('Cart is empty');
      return;
    }

    setValidatingCoupon(true);
    setCouponError('');

    try {
      // For multi-service, validate coupon against total amount
      // Use first service for validation (coupon validation logic)
      const response = await couponService.validateCoupon({
        coupon_code: couponCode.trim().toUpperCase(),
        service_id: cartItems[0].service_id,
        amount: subtotal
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
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    if (!acceptTerms) {
      toast.error('Please accept the terms and conditions to proceed');
      return;
    }

    // Prepare booking payload
    const bookingPayload = {
      items: cartItems.map(item => ({
        service_id: item.service_id,
        quantity: item.quantity || 1,
        special_requirements: item.special_requirements || null
      })),
      booking_time: data.booking_time,
      address: data.address,
      special_requirements: data.special_requirements || null,
      payment_method: data.payment_method || 'cash'
    };

    if (appliedCoupon) {
      bookingPayload.coupon_id = appliedCoupon.id;
    }

    // If dummy payment is selected, redirect to payment page
    if (data.payment_method === 'dummy') {
      // Prepare services array with proper structure
      const servicesForPayment = cartItems.map(item => ({
        service: item.service,
        service_id: item.service.id,
        service_name: item.service.service_name,
        price: item.service.price,
        quantity: item.quantity || 1
      }));

      navigate('/payment', {
        state: {
          bookingData: {
            ...bookingPayload,
            total_amount: finalAmount // Include total amount for multi-service
          },
          services: servicesForPayment,
          appliedCoupon: appliedCoupon,
          isMultiService: true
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
        // First, pay using wallet
        const paymentResponse = await walletService.pay({
          amount: finalAmount,
          description: `Payment for ${cartItems.length} service(s)${appliedCoupon ? ` (Coupon: ${appliedCoupon.coupon_code})` : ''}`
        });

        // Then create booking
        await bookingService.create(bookingPayload);

        // Update wallet state
        setWallet(paymentResponse.data.wallet);
        toast.success('Booking created successfully! Payment deducted from wallet.');
        clearCart();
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
      clearCart();
      navigate('/customer/dashboard?tab=bookings');
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to create booking');
    } finally {
      setBookingLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
          <button
            onClick={() => navigate('/services')}
            className="bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200"
          >
            Browse Services
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Book Multiple Services</h1>
          <p className="text-gray-600 mt-1">
            Complete your booking for {cartItems.length} {cartItems.length === 1 ? 'service' : 'services'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Services Summary */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Services to Book</h2>
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div key={item.service_id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{item.service_name}</p>
                    <p className="text-sm text-gray-500">
                      {item.service_category} {item.quantity > 1 && `× ${item.quantity}`}
                    </p>
                  </div>
                  <p className="font-semibold text-gray-900">
                    ₹{(parseFloat(item.price) * (item.quantity || 1)).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Booking Form Fields */}
          <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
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
                placeholder="Any special instructions or requirements for all services..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Service Charge Calculation */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Service Charges</h3>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-gray-900 font-medium">₹{subtotal.toFixed(2)}</span>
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

            {/* Payment Method */}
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

            {/* Submit Button */}
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
              >
                Back to Cart
              </button>
              <button
                type="submit"
                disabled={bookingLoading || !acceptTerms}
                className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {bookingLoading ? 'Processing...' : 'Complete Booking'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MultiServiceBooking;

