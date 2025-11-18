import React, { useState, useEffect } from 'react';
import { bookingService } from '../services/bookingService';
import { providerService } from '../services/providerService';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [statusFilter, setStatusFilter] = useState('pending');

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [bookingsRes, providersRes] = await Promise.all([
        bookingService.getAll({ status: statusFilter }),
        providerService.getAll({ status: 'active' })
      ]);

      setBookings(bookingsRes.data.bookings || []);
      setProviders(providersRes.data.providers || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignProvider = async (bookingId, providerId) => {
    try {
      await bookingService.assignProvider(bookingId, providerId);
      toast.success('Provider assigned successfully');
      setSelectedBooking(null);
      loadData();
    } catch (error) {
      toast.error(error.message || 'Failed to assign provider');
    }
  };

  const handleUpdateStatus = async (bookingId, status) => {
    try {
      await bookingService.updateStatus(bookingId, status);
      toast.success('Status updated successfully');
      loadData();
    } catch (error) {
      toast.error(error.message || 'Failed to update status');
    }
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
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      <div className="mb-6">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="pending">Pending Assignments</option>
          <option value="assigned">Assigned</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="">All Bookings</option>
        </select>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4">Bookings</h2>
          {bookings.length === 0 ? (
            <p className="text-gray-500">No bookings found</p>
          ) : (
            <div className="space-y-4">
              {bookings.map(booking => (
                <div key={booking.id} className="border-b pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold">{booking.service_name}</h3>
                      <p className="text-sm text-gray-600">Customer: {booking.user_name}</p>
                      <p className="text-sm text-gray-600">Time: {new Date(booking.booking_time).toLocaleString()}</p>
                      <p className="text-sm text-gray-600">Price: ₹{booking.price}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      booking.status === 'assigned' ? 'bg-blue-100 text-blue-800' :
                      booking.status === 'completed' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                  
                  {booking.status === 'pending' && (
                    <button
                      onClick={() => setSelectedBooking(booking)}
                      className="mt-2 bg-primary-600 hover:bg-primary-700 text-white px-3 py-1 rounded text-sm"
                    >
                      Assign Provider
                    </button>
                  )}

                  {booking.status === 'assigned' && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600">
                        Assigned to: {booking.assigned_provider_name || 'N/A'}
                      </p>
                      <button
                        onClick={() => handleUpdateStatus(booking.id, 'completed')}
                        className="mt-2 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm mr-2"
                      >
                        Mark Completed
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4">Active Providers</h2>
          {providers.length === 0 ? (
            <p className="text-gray-500">No active providers</p>
          ) : (
            <div className="space-y-2">
              {providers.map(provider => (
                <div key={provider.id} className="border-b pb-2">
                  <p className="font-semibold">{provider.name}</p>
                  <p className="text-sm text-gray-600">{provider.service_category}</p>
                  <p className="text-sm text-gray-500">{provider.email}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Assign Provider to Booking</h3>
            <p className="mb-4">Service: {selectedBooking.service_name}</p>
            <div className="space-y-2 mb-4">
              {providers
                .filter(p => p.service_category === selectedBooking.service_category)
                .map(provider => (
                  <button
                    key={provider.id}
                    onClick={() => handleAssignProvider(selectedBooking.id, provider.id)}
                    className="w-full text-left p-3 border rounded hover:bg-gray-50"
                  >
                    <p className="font-semibold">{provider.name}</p>
                    <p className="text-sm text-gray-600">{provider.email}</p>
                  </button>
                ))}
            </div>
            <button
              onClick={() => setSelectedBooking(null)}
              className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

