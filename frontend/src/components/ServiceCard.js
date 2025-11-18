import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const ServiceCard = ({ service, onBookNow }) => {
  const { addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/services/${service.id}`);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated || user?.user_type !== 'customer') {
      toast.error('Please login as a customer to add services to cart');
      return;
    }

    addToCart(service);
    toast.success(`${service.service_name} added to cart!`);
  };
  // Generate a placeholder image based on category
  const getCategoryImage = (category) => {
    const images = {
      'Cleaning': '🧹',
      'Plumbing': '🔧',
      'Electrical': '⚡',
      'Salon': '💇',
      'Carpentry': '🪚',
      'Painting': '🎨',
      'default': '🔨'
    };
    return images[category] || images.default;
  };

  // Calculate average rating (mock for now)
  const averageRating = 4.5; // This would come from reviews
  const reviewCount = 12; // This would come from reviews

  return (
    <div 
      onClick={handleCardClick}
      className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/50 overflow-hidden hover:shadow-2xl hover:shadow-primary-500/10 dark:hover:shadow-primary-400/10 transition-all duration-500 transform hover:-translate-y-2 hover:scale-[1.02] group flex flex-col h-full cursor-pointer border border-gray-200/50 dark:border-gray-700/50"
    >
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-600/0 group-hover:from-primary-500/5 group-hover:to-primary-600/10 transition-all duration-500 rounded-2xl z-0"></div>
      
      {/* Service Image/Icon */}
      <div className="h-48 bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600 dark:from-primary-600 dark:via-primary-700 dark:to-primary-800 flex items-center justify-center relative overflow-hidden">
        {service.image_url ? (
          <img
            src={service.image_url}
            alt={service.service_name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            onError={(e) => {
              // Fallback to default icon if image fails to load
              e.target.style.display = 'none';
              const fallback = e.target.parentElement.querySelector('.fallback-icon');
              if (fallback) fallback.style.display = 'flex';
            }}
          />
        ) : null}
        <div 
          className={`text-8xl opacity-20 group-hover:scale-125 group-hover:rotate-6 transition-all duration-500 fallback-icon ${service.image_url ? 'hidden' : ''}`}
          style={{ display: service.image_url ? 'none' : 'flex' }}
        >
          {getCategoryImage(service.service_category)}
        </div>
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-400/0 to-primary-600/0 group-hover:from-primary-400/20 group-hover:to-primary-600/30 transition-all duration-500"></div>
        <div className="absolute top-4 right-4 z-10">
          <span className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-primary-600 dark:text-primary-400 px-3 py-1 rounded-full text-xs font-semibold shadow-lg group-hover:scale-110 transition-transform duration-300">
            {service.service_category || 'Service'}
          </span>
        </div>
      </div>

      {/* Service Content */}
      <div className="p-6 flex flex-col flex-1 relative z-10">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2 line-clamp-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
          {service.service_name}
        </h3>
        
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2 min-h-[2.5rem] flex-grow">
          {service.description || 'No description available'}
        </p>

        {/* Rating */}
        <div className="flex items-center mb-4">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-4 h-4 ${
                  i < Math.floor(averageRating)
                    ? 'text-yellow-400'
                    : i < averageRating
                    ? 'text-yellow-300'
                    : 'text-gray-300 dark:text-gray-600'
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
            {averageRating.toFixed(1)} ({reviewCount} reviews)
          </span>
        </div>

        {/* Price */}
        <div className="mb-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-baseline">
            <span className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-400 dark:to-primary-500 bg-clip-text text-transparent">₹{parseFloat(service.price || 0).toFixed(2)}</span>
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">/service</span>
          </div>
        </div>

        {/* Provider Info */}
        {service.provider_name && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Provider: <span className="font-medium text-gray-700 dark:text-gray-300">{service.provider_name}</span>
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-700" onClick={(e) => e.stopPropagation()}>
          {isAuthenticated && user?.user_type === 'customer' && (
            <button
              onClick={handleAddToCart}
              className="w-full px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-700 dark:from-green-500 dark:to-green-600 text-white rounded-xl hover:from-green-700 hover:to-green-800 dark:hover:from-green-600 dark:hover:to-green-700 transition-all duration-300 text-sm font-medium flex items-center justify-center gap-1.5 shadow-lg hover:shadow-xl hover:shadow-green-500/25 dark:hover:shadow-green-400/25 transform hover:scale-105 active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Add Services to Cart
            </button>
          )}
          {!isAuthenticated && (
            <Link
              to="/login"
              className="block w-full px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 transition-all duration-300 text-sm font-medium text-center shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95"
              onClick={(e) => e.stopPropagation()}
            >
              Login to Add to Cart
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;

