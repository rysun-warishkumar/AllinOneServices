import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingService } from '../services/bookingService';
import { toast } from 'react-toastify';

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [paymentStatus, setPaymentStatus] = useState(null); // 'processing', 'success', 'failed'

  // Get booking data from location state
  const bookingData = location.state?.bookingData;
  const service = location.state?.service;

  useEffect(() => {
    if (!bookingData || !service) {
      toast.error('Invalid payment request');
      navigate('/services');
      return;
    }
  }, [bookingData, service, navigate]);

  useEffect(() => {
    // Auto-process payment after countdown
    if (countdown > 0 && !processing && !paymentStatus) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && !processing && !paymentStatus) {
      processPayment();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown, processing, paymentStatus]);

  const processPayment = async () => {
    setProcessing(true);
    setPaymentStatus('processing');

    // Simulate payment processing
    setTimeout(async () => {
      try {
        // Create booking with dummy payment
        await bookingService.create({
          ...bookingData,
          payment_method: 'dummy'
        });
        
        setPaymentStatus('success');
        toast.success('Payment successful! Booking confirmed.');
        
        // Redirect after 2 seconds
        setTimeout(() => {
          navigate('/customer/dashboard?tab=bookings');
        }, 2000);
      } catch (error) {
        setPaymentStatus('failed');
        toast.error(error.message || 'Payment failed. Please try again.');
      } finally {
        setProcessing(false);
      }
    }, 2000);
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (!bookingData || !service) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Payment Gateway Header */}
        <div className="bg-white rounded-t-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <span className="text-2xl">💳</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold">Secure Payment</h2>
                  <p className="text-sm text-purple-100">Powered by DummyPay</p>
                </div>
              </div>
              <button
                onClick={handleCancel}
                className="text-white hover:text-purple-200 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Payment Details */}
          <div className="p-6 space-y-6">
            {/* Merchant Info */}
            <div className="text-center border-b pb-4">
              <p className="text-sm text-gray-500 mb-1">Paying to</p>
              <p className="text-lg font-semibold text-gray-900">AllinOne Services</p>
            </div>

            {/* Service Details */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="text-sm text-gray-500">Service</p>
                  <p className="font-semibold text-gray-900">{service.service_name}</p>
                  <p className="text-xs text-gray-500 mt-1">{service.service_category}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Amount</p>
                  <p className="text-xl font-bold text-gray-900">₹{service.price}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Booking Date</span>
                  <span className="font-medium text-gray-900">
                    {new Date(bookingData.booking_time).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-gray-600">Booking Time</span>
                  <span className="font-medium text-gray-900">
                    {new Date(bookingData.booking_time).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Status */}
            {paymentStatus === null && (
              <div className="text-center py-4">
                <div className="inline-block bg-blue-100 rounded-full p-4 mb-4">
                  <svg className="w-12 h-12 text-blue-600 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
                <p className="text-gray-700 font-medium">Preparing payment...</p>
                <p className="text-sm text-gray-500 mt-2">Processing in {countdown} seconds</p>
              </div>
            )}

            {paymentStatus === 'processing' && (
              <div className="text-center py-4">
                <div className="inline-block bg-yellow-100 rounded-full p-4 mb-4">
                  <svg className="w-12 h-12 text-yellow-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-gray-700 font-medium">Processing payment...</p>
                <p className="text-sm text-gray-500 mt-2">Please wait, do not close this window</p>
              </div>
            )}

            {paymentStatus === 'success' && (
              <div className="text-center py-4">
                <div className="inline-block bg-green-100 rounded-full p-4 mb-4">
                  <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-green-700 font-bold text-lg">Payment Successful!</p>
                <p className="text-sm text-gray-500 mt-2">Redirecting to bookings...</p>
              </div>
            )}

            {paymentStatus === 'failed' && (
              <div className="text-center py-4">
                <div className="inline-block bg-red-100 rounded-full p-4 mb-4">
                  <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <p className="text-red-700 font-bold text-lg">Payment Failed</p>
                <p className="text-sm text-gray-500 mt-2">Please try again</p>
                <button
                  onClick={processPayment}
                  className="mt-4 bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                >
                  Retry Payment
                </button>
              </div>
            )}

            {/* Payment Method Selection (Dummy) */}
            {paymentStatus === null && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-gray-700">Select Payment Method</p>
                <div className="space-y-2">
                  <div className="border-2 border-purple-500 bg-purple-50 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                        <span className="text-white text-xl">💳</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Dummy Payment Gateway</p>
                        <p className="text-xs text-gray-500">Test Mode - No real transaction</p>
                      </div>
                    </div>
                    <div className="w-5 h-5 border-2 border-purple-600 rounded-full bg-purple-600 flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Badge */}
            <div className="flex items-center justify-center space-x-2 text-xs text-gray-500 pt-4 border-t">
              <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Secured by 256-bit SSL encryption</span>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="bg-white rounded-b-2xl shadow-2xl p-4 text-center">
          <p className="text-xs text-gray-500">
            This is a dummy payment gateway for testing purposes. No real money will be charged.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;

