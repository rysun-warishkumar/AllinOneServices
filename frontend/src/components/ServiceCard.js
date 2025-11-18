import React from 'react';
import { Link } from 'react-router-dom';

const ServiceCard = ({ service, onBookNow }) => {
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
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
      {/* Service Image/Icon */}
      <div className="h-48 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center relative overflow-hidden">
        {service.image_url ? (
          <img
            src={service.image_url}
            alt={service.service_name}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Fallback to default icon if image fails to load
              e.target.style.display = 'none';
              const fallback = e.target.parentElement.querySelector('.fallback-icon');
              if (fallback) fallback.style.display = 'flex';
            }}
          />
        ) : null}
        <div 
          className={`text-8xl opacity-20 group-hover:scale-110 transition-transform duration-300 fallback-icon ${service.image_url ? 'hidden' : ''}`}
          style={{ display: service.image_url ? 'none' : 'flex' }}
        >
          {getCategoryImage(service.service_category)}
        </div>
        <div className="absolute top-4 right-4 z-10">
          <span className="bg-white text-primary-600 px-3 py-1 rounded-full text-xs font-semibold">
            {service.service_category}
          </span>
        </div>
      </div>

      {/* Service Content */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-primary-600 transition-colors">
          {service.service_name}
        </h3>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 min-h-[2.5rem]">
          {service.description}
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
                    : 'text-gray-300'
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="ml-2 text-sm text-gray-600">
            {averageRating.toFixed(1)} ({reviewCount} reviews)
          </span>
        </div>

        {/* Price and Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div>
            <span className="text-3xl font-bold text-primary-600">₹{service.price}</span>
            <span className="text-sm text-gray-500 ml-1">/service</span>
          </div>
          <div className="flex space-x-2">
            <Link
              to={`/services/${service.id}`}
              className="px-4 py-2 text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50 transition-colors text-sm font-medium"
            >
              Details
            </Link>
            {onBookNow ? (
              <button
                onClick={() => onBookNow(service)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
              >
                Book Now
              </button>
            ) : (
              <Link
                to={`/services/${service.id}`}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
              >
                Book Now
              </Link>
            )}
          </div>
        </div>

        {/* Provider Info */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Provider: <span className="font-medium text-gray-700">{service.provider_name}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;

