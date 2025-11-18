import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { serviceService } from '../services/serviceService';
import { toast } from 'react-toastify';

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateQuantity, updateSpecialRequirements, clearCart, getCartTotal } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { userLocation } = useLocation();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unavailableServices, setUnavailableServices] = useState([]);

  useEffect(() => {
    if (cartItems.length === 0) {
      setLoading(false);
      return;
    }

    loadServices();
  }, [cartItems]);

  const loadServices = async () => {
    try {
      setLoading(true);
      const unavailable = [];
      
      // Check availability for each service
      for (const item of cartItems) {
        try {
          const response = await serviceService.getById(item.service_id);
          const service = response.data.service;
          
          // Check if service is available in user's location
          if (userLocation && service.provider_location) {
            const providerLocation = typeof service.provider_location === 'string' 
              ? JSON.parse(service.provider_location) 
              : service.provider_location;
            
            const isAvailable = providerLocation.city === userLocation.city && 
                               providerLocation.state === userLocation.state;
            
            if (!isAvailable) {
              unavailable.push({
                ...item,
                reason: `Not available in ${userLocation.city}, ${userLocation.state}`
              });
            }
          }
          
          setServices(prev => [...prev, service]);
        } catch (error) {
          unavailable.push({
            ...item,
            reason: 'Service not found or unavailable'
          });
        }
      }
      
      setUnavailableServices(unavailable);
    } catch (error) {
      toast.error('Failed to load service details');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveUnavailable = (serviceId) => {
    removeFromCart(serviceId);
    setUnavailableServices(prev => prev.filter(item => item.service_id !== serviceId));
  };

  const handleProceedToBook = () => {
    if (!isAuthenticated) {
      toast.error('Please login to proceed with booking');
      navigate('/login');
      return;
    }

    if (user.user_type !== 'customer') {
      toast.error('Only customers can book services');
      return;
    }

    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    if (unavailableServices.length > 0) {
      toast.error('Please remove unavailable services before booking');
      return;
    }

    // Navigate to booking form with cart items
    navigate('/book', { state: { fromCart: true } });
  };

  const subtotal = getCartTotal();
  const total = subtotal;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
          <p className="text-gray-600 mt-1">
            {cartItems.length} {cartItems.length === 1 ? 'service' : 'services'} in your cart
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some services to get started!</p>
            <Link
              to="/services"
              className="inline-block bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200"
            >
              Browse Services
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {/* Unavailable Services Warning */}
              {unavailableServices.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-red-800 mb-2">Unavailable Services</h3>
                  {unavailableServices.map((item) => (
                    <div key={item.service_id} className="flex items-center justify-between bg-white rounded p-3 mb-2">
                      <div>
                        <p className="font-medium text-gray-900">{item.service_name}</p>
                        <p className="text-sm text-red-600">{item.reason}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveUnavailable(item.service_id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Available Services */}
              {cartItems
                .filter(item => !unavailableServices.find(u => u.service_id === item.service_id))
                .map((item) => {
                  const service = services.find(s => s.id === item.service_id);
                  return (
                    <div key={item.service_id} className="bg-white rounded-lg shadow-md p-6">
                      <div className="flex flex-col md:flex-row gap-4">
                        {/* Service Image */}
                        <div className="md:w-32 h-32 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.service_name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <span className="text-5xl opacity-20">
                              {item.service_category === 'Cleaning' ? '🧹' :
                               item.service_category === 'Plumbing' ? '🔧' :
                               item.service_category === 'Electrical' ? '⚡' :
                               item.service_category === 'Salon' ? '💇' :
                               item.service_category === 'Carpentry' ? '🪚' :
                               item.service_category === 'Painting' ? '🎨' : '🔨'}
                            </span>
                          )}
                        </div>

                        {/* Service Details */}
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="text-xl font-bold text-gray-900">{item.service_name}</h3>
                              <p className="text-sm text-gray-500">{item.service_category}</p>
                            </div>
                            <button
                              onClick={() => removeFromCart(item.service_id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>

                          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{item.description}</p>

                          {/* Quantity */}
                          <div className="flex items-center space-x-4 mb-4">
                            <label className="text-sm font-medium text-gray-700">Quantity:</label>
                            <div className="flex items-center border border-gray-300 rounded-lg">
                              <button
                                onClick={() => updateQuantity(item.service_id, (item.quantity || 1) - 1)}
                                className="px-3 py-1 text-gray-600 hover:bg-gray-100"
                              >
                                -
                              </button>
                              <span className="px-4 py-1 text-gray-900 font-medium">{item.quantity || 1}</span>
                              <button
                                onClick={() => updateQuantity(item.service_id, (item.quantity || 1) + 1)}
                                className="px-3 py-1 text-gray-600 hover:bg-gray-100"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* Special Requirements */}
                          <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Special Requirements (Optional)
                            </label>
                            <textarea
                              value={item.special_requirements || ''}
                              onChange={(e) => updateSpecialRequirements(item.service_id, e.target.value)}
                              rows="2"
                              placeholder="Any special instructions for this service..."
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                            />
                          </div>

                          {/* Price */}
                          <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                            <span className="text-sm text-gray-600">Price per service:</span>
                            <span className="text-lg font-bold text-primary-600">
                              ₹{parseFloat(item.price).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-sm text-gray-600">Subtotal:</span>
                            <span className="text-xl font-bold text-gray-900">
                              ₹{(parseFloat(item.price) * (item.quantity || 1)).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
                
                <div className="space-y-3 mb-4">
                  {cartItems
                    .filter(item => !unavailableServices.find(u => u.service_id === item.service_id))
                    .map((item) => (
                      <div key={item.service_id} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {item.service_name} {item.quantity > 1 && `× ${item.quantity}`}
                        </span>
                        <span className="text-gray-900">
                          ₹{(parseFloat(item.price) * (item.quantity || 1)).toFixed(2)}
                        </span>
                      </div>
                    ))}
                </div>

                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between text-base">
                    <span className="font-semibold text-gray-900">Subtotal</span>
                    <span className="font-semibold text-gray-900">₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xl pt-2 border-t border-gray-200">
                    <span className="font-bold text-gray-900">Total</span>
                    <span className="font-bold text-primary-600">₹{total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={handleProceedToBook}
                  disabled={cartItems.length === 0 || unavailableServices.length > 0}
                  className="w-full mt-6 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  Proceed to Book
                </button>

                <Link
                  to="/services"
                  className="block w-full mt-3 text-center text-primary-600 hover:text-primary-700 font-medium"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;

