import React, { useState, useEffect } from 'react';
import { bookingService } from '../services/bookingService';
import { reviewService } from '../services/reviewService';
import ReviewForm from '../components/ReviewForm';
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';
import { useAuth } from '../context/AuthContext';

const MyBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(null); // booking ID for which review form is shown

  useEffect(() => {
    loadBookings();
  }, [statusFilter]);

  const loadBookings = async () => {
    try {
      setLoading(true);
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
      setLoading(false);
    }
  };

  const generateInvoice = (booking) => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      let yPosition = margin;

      // Header
      doc.setFontSize(24);
      doc.setTextColor(37, 99, 235);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Bookings</h1>

      <div className="mb-6">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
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
          <p className="text-gray-500 text-lg">No bookings found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(booking => (
            <div key={booking.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{booking.service_name}</h3>
                  <p className="text-sm text-gray-500">{booking.service_category}</p>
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
              
              <div className="grid md:grid-cols-2 gap-4 mb-4">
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
              </div>

              {booking.status === 'pending' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                  <p className="text-yellow-800">
                    ⏳ Awaiting provider assignment. An admin will assign a provider soon.
                  </p>
                </div>
              )}

              {booking.status === 'assigned' && booking.assigned_provider_name && (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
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
                <div className="bg-purple-50 border border-purple-200 rounded-md p-4">
                  <p className="text-purple-800">
                    🔧 Service In Progress: <strong>{booking.assigned_provider_name}</strong> is currently working on your service.
                  </p>
                  <p className="text-sm text-purple-600 mt-1">
                    Contact: {booking.assigned_provider_email}
                  </p>
                </div>
              )}

              {booking.status === 'completed' && (
                <div className="bg-green-50 border border-green-200 rounded-md p-4">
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;

