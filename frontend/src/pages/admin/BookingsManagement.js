import React, { useState, useEffect } from 'react';
import { bookingService } from '../../services/bookingService';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

const BookingsManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      
      const [bookingsRes, providersRes] = await Promise.all([
        bookingService.getAll(params),
        adminService.getAllProviders({}) // Load all providers, not just active ones
      ]);

      let filteredBookings = bookingsRes.data.bookings || [];
      if (searchTerm) {
        filteredBookings = filteredBookings.filter(
          b => 
            b.service_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.user_name.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      setBookings(filteredBookings);
      const allProviders = providersRes.data.providers || [];
      setProviders(allProviders);
      
      // Debug: Log providers for troubleshooting
      console.log('Loaded providers:', allProviders);
      console.log('Provider statuses:', allProviders.map(p => ({ name: p.name, status: p.status, categories: p.categories || p.service_category })));
      
      if (allProviders.length === 0) {
        console.warn('No providers found. Check if providers exist in database and are properly approved.');
      } else {
        const activeProviders = allProviders.filter(p => p.status === 'active');
        console.log(`Total providers: ${allProviders.length}, Active: ${activeProviders.length}`);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load bookings');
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
      toast.success(`Booking status updated to ${status} successfully`);
      if (selectedBooking && selectedBooking.id === bookingId) {
        // Update the selected booking status in the modal
        setSelectedBooking({...selectedBooking, status});
      }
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Bookings Management</h1>
        <p className="text-gray-600 mt-1">Manage and assign bookings to service providers</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              type="text"
              placeholder="Search by service or customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && loadData()}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Booking Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Provider
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-4 text-center text-gray-500">
                    No bookings found
                  </td>
                </tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{booking.service_name}</div>
                      <div className="text-sm text-gray-500">{booking.service_category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {booking.user_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(booking.booking_time).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ₹{booking.price}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          booking.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : booking.status === 'assigned'
                            ? 'bg-blue-100 text-blue-800'
                            : booking.status === 'in_progress'
                            ? 'bg-purple-100 text-purple-800'
                            : booking.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {booking.status === 'in_progress' ? 'In Progress' : booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {booking.assigned_provider_name || (
                        <span className="text-yellow-600">Not assigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {booking.status === 'completed' && booking.review ? (
                        <div className="flex items-center">
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <svg
                                key={star}
                                className={`w-4 h-4 ${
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
                          <span className="ml-1 text-sm font-medium text-gray-700">
                            {booking.review.rating}/5
                          </span>
                        </div>
                      ) : booking.status === 'completed' ? (
                        <span className="text-sm text-gray-400">No review</span>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className="text-primary-600 hover:text-primary-900 mr-2"
                      >
                        View Details
                      </button>
                      {booking.status === 'pending' && (
                        <button
                          onClick={() => setSelectedBooking({...booking, action: 'assign'})}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Assign Provider
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-semibold text-gray-900">Booking Details</h3>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Booking Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Service Information</h4>
                <p className="text-lg font-semibold text-gray-900">{selectedBooking.service_name}</p>
                <p className="text-sm text-gray-600 mt-1">Category: {selectedBooking.service_category}</p>
                <p className="text-lg font-bold text-primary-600 mt-2">₹{selectedBooking.price}</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Customer Information</h4>
                <p className="text-lg font-semibold text-gray-900">{selectedBooking.user_name}</p>
                <p className="text-sm text-gray-600 mt-1">{selectedBooking.user_email}</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Booking Time</h4>
                <p className="text-lg font-semibold text-gray-900">
                  {new Date(selectedBooking.booking_time).toLocaleString()}
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Payment Method</h4>
                <p className="text-lg font-semibold text-gray-900 capitalize">
                  {selectedBooking.payment_method || 'Cash'}
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Status</h4>
                <span
                  className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
                    selectedBooking.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : selectedBooking.status === 'assigned'
                      ? 'bg-blue-100 text-blue-800'
                      : selectedBooking.status === 'in_progress'
                      ? 'bg-purple-100 text-purple-800'
                      : selectedBooking.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {selectedBooking.status === 'in_progress' ? 'In Progress' : selectedBooking.status.charAt(0).toUpperCase() + selectedBooking.status.slice(1)}
                </span>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Assigned Provider</h4>
                <p className="text-lg font-semibold text-gray-900">
                  {selectedBooking.assigned_provider_name || (
                    <span className="text-yellow-600 font-normal">Not assigned yet</span>
                  )}
                </p>
                {selectedBooking.assigned_provider_email && (
                  <p className="text-sm text-gray-600 mt-1">{selectedBooking.assigned_provider_email}</p>
                )}
              </div>
            </div>

            {/* Address and Special Requirements */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Service Address</h4>
              <p className="text-gray-900 bg-gray-50 rounded-lg p-4">{selectedBooking.address || 'Not provided'}</p>
            </div>

            {selectedBooking.special_requirements && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Special Requirements</h4>
                <p className="text-gray-900 bg-gray-50 rounded-lg p-4">{selectedBooking.special_requirements}</p>
              </div>
            )}

            {/* Amount Breakdown */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-500 uppercase mb-3">Amount Breakdown</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Service Amount:</span>
                    <span className="font-semibold text-gray-900">₹{parseFloat(selectedBooking.price || 0).toFixed(2)}</span>
                  </div>
                  
                  {/* Extra Charges */}
                  {selectedBooking.extra_charges && selectedBooking.extra_charges.length > 0 && (
                    <>
                      <div className="border-t border-gray-300 pt-2 mt-2">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Extra Charges:</p>
                        {selectedBooking.extra_charges.map((charge, index) => (
                          <div key={charge.id || index} className="flex justify-between items-center text-sm mb-1 ml-4">
                            <span className="text-gray-600">• {charge.item_name}:</span>
                            <span className="font-medium text-gray-900">₹{parseFloat(charge.price || 0).toFixed(2)}</span>
                          </div>
                        ))}
                        <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-300">
                          <span className="text-gray-700">Extra Charges Total:</span>
                          <span className="font-semibold text-gray-900">₹{parseFloat(selectedBooking.extra_charges_total || 0).toFixed(2)}</span>
                        </div>
                      </div>
                    </>
                  )}
                  
                  {/* Total Amount */}
                  <div className="border-t-2 border-gray-400 pt-3 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-900">Total Amount:</span>
                      <span className="text-xl font-bold text-primary-600">
                        ₹{(parseFloat(selectedBooking.price || 0) + parseFloat(selectedBooking.extra_charges_total || 0)).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Review and Rating */}
            {selectedBooking.status === 'completed' && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Customer Review</h4>
                {selectedBooking.review ? (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <span className="text-sm font-medium text-gray-700 mr-2">Rating:</span>
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <svg
                            key={star}
                            className={`w-5 h-5 ${
                              star <= selectedBooking.review.rating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                        <span className="ml-2 text-sm font-semibold text-gray-700">
                          {selectedBooking.review.rating}/5
                        </span>
                      </div>
                    </div>
                    {selectedBooking.review.comment && (
                      <p className="text-gray-700 mt-2">{selectedBooking.review.comment}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      Reviewed on {new Date(selectedBooking.review.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-500 bg-gray-50 rounded-lg p-4">No review submitted yet</p>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="border-t border-gray-200 pt-6">
              {selectedBooking.action === 'assign' && selectedBooking.status === 'pending' ? (
                <>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Assign Provider</h4>
                  <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
                    {(() => {
                      // Debug: Log providers and booking category
                      console.log('All providers:', providers);
                      console.log('Booking service category:', selectedBooking.service_category);
                      
                      // Category mapping to handle variations (e.g., "Plumber" vs "Plumbing")
                      const categoryMapping = {
                        'plumber': ['plumber', 'plumbing'],
                        'plumbing': ['plumber', 'plumbing'],
                        'electrician': ['electrician', 'electrical'],
                        'electrical': ['electrician', 'electrical'],
                        'carpenter': ['carpenter', 'carpentry'],
                        'carpentry': ['carpenter', 'carpentry'],
                        'cleaning': ['cleaning'],
                        'home painting': ['home painting', 'painting'],
                        'painting': ['home painting', 'painting'],
                        "men's salon & spa": ["men's salon & spa", "men's salon", 'salon'],
                        "women's salon & spa": ["women's salon & spa", "women's salon", 'salon'],
                        'ac & appliance repair': ['ac & appliance repair', 'appliance repair', 'appliance'],
                        'appliance repair': ['ac & appliance repair', 'appliance repair', 'appliance'],
                      };

                      // Helper function to check if categories match
                      const categoriesMatch = (bookingCat, providerCat) => {
                        const bookingNormalized = bookingCat.trim().toLowerCase();
                        const providerNormalized = String(providerCat).trim().toLowerCase();
                        
                        // Exact match
                        if (bookingNormalized === providerNormalized) {
                          return true;
                        }
                        
                        // Check mapping
                        const bookingVariants = categoryMapping[bookingNormalized] || [bookingNormalized];
                        const providerVariants = categoryMapping[providerNormalized] || [providerNormalized];
                        
                        // Check if any variant matches
                        return bookingVariants.some(bv => providerVariants.includes(bv));
                      };

                      // Filter providers by category and status
                      const filteredProviders = providers.filter(p => {
                        // Only show active providers
                        if (p.status !== 'active') {
                          console.log(`Provider ${p.name} filtered out: status is ${p.status}, not active`);
                          return false;
                        }
                        
                        // If booking has a service category, check if provider has it
                        if (selectedBooking.service_category) {
                          // Get provider categories - check both categories array and service_category field
                          const providerCategories = p.categories || (p.service_category ? [p.service_category] : []);
                          
                          // Check if any provider category matches the booking category
                          const hasCategory = providerCategories.some(cat => 
                            categoriesMatch(selectedBooking.service_category, cat)
                          );
                          
                          if (!hasCategory) {
                            console.log(`Provider ${p.name} filtered out: categories [${providerCategories.join(', ')}] don't match ${selectedBooking.service_category}`);
                          }
                          
                          return hasCategory;
                        }
                        return true;
                      });

                      console.log('Filtered providers:', filteredProviders);

                      if (filteredProviders.length === 0) {
                        const inactiveCount = providers.filter(p => p.status !== 'active').length;
                        const activeCount = providers.filter(p => p.status === 'active').length;
                        const activeButWrongCategory = providers.filter(p => {
                          if (p.status !== 'active') return false;
                          if (!selectedBooking.service_category) return false;
                          const providerCategories = p.categories || (p.service_category ? [p.service_category] : []);
                          const bookingCategory = selectedBooking.service_category.trim().toLowerCase();
                          return !providerCategories.some(cat => 
                            String(cat).trim().toLowerCase() === bookingCategory
                          );
                        }).length;

                        return (
                          <div className="text-center py-4">
                            <p className="text-gray-500 mb-2">
                              No active providers available{selectedBooking.service_category ? ` for category: ${selectedBooking.service_category}` : ''}
                            </p>
                            <div className="text-sm text-gray-400 space-y-1">
                              {inactiveCount > 0 && (
                                <p>{inactiveCount} provider(s) are pending approval.</p>
                              )}
                              {activeCount > 0 && activeButWrongCategory > 0 && (
                                <p>{activeButWrongCategory} active provider(s) don't have this category.</p>
                              )}
                              {activeCount === 0 && (
                                <p>No active providers found in the system.</p>
                              )}
                            </div>
                          </div>
                        );
                      }

                      return filteredProviders.map((provider) => (
                        <button
                          key={provider.id}
                          onClick={() => handleAssignProvider(selectedBooking.id, provider.id)}
                          className="w-full text-left p-3 border border-gray-300 rounded-md hover:bg-blue-50 hover:border-blue-400 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-gray-900">{provider.name}</p>
                              <p className="text-sm text-gray-600">{provider.email}</p>
                              <p className="text-xs text-gray-500 mt-1">
                                Categories: {(provider.categories || (provider.service_category ? [provider.service_category] : [])).join(', ')}
                              </p>
                            </div>
                            <span className="text-blue-600 text-sm font-medium">Assign →</span>
                          </div>
                        </button>
                      ));
                    })()}
                  </div>
                </>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {/* Status Update Options */}
                  {selectedBooking.status === 'pending' && (
                    <button
                      onClick={() => setSelectedBooking({...selectedBooking, action: 'assign'})}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Assign Provider
                    </button>
                  )}
                  
                  {selectedBooking.status === 'assigned' && (
                    <button
                      onClick={() => handleUpdateStatus(selectedBooking.id, 'in_progress')}
                      className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                    >
                      Mark as In Progress
                    </button>
                  )}

                  {selectedBooking.status === 'in_progress' && (
                    <button
                      onClick={() => handleUpdateStatus(selectedBooking.id, 'completed')}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      Mark as Completed
                    </button>
                  )}

                  {selectedBooking.status !== 'cancelled' && selectedBooking.status !== 'completed' && (
                    <button
                      onClick={() => {
                        if (window.confirm('Are you sure you want to cancel this booking?')) {
                          handleUpdateStatus(selectedBooking.id, 'cancelled');
                          setSelectedBooking(null);
                        }
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                    >
                      Cancel Booking
                    </button>
                  )}

                  <button
                    onClick={() => setSelectedBooking(null)}
                    className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingsManagement;

