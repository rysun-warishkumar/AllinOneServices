import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { serviceService } from '../services/serviceService';
import { useLocation } from '../context/LocationContext';
import { toast } from 'react-toastify';
import ServiceCard from '../components/ServiceCard';
import { ServiceCardSkeleton } from '../components/SkeletonLoader';

const Services = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { selectedLocation, clearLocation } = useLocation();
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');

  useEffect(() => {
    loadServices();
  }, [selectedCategory, selectedLocation, searchTerm]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadServices = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory) params.service_category = selectedCategory;
      if (searchTerm) params.search = searchTerm;
      
      // Don't filter by location on listing page - show all services
      // Location check will happen when user tries to book
      
      const response = await serviceService.getAll(params);
      const allServices = response.data.services || [];
      
      setServices(allServices);
    } catch (error) {
      console.error('Error loading services:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await serviceService.getAll();
      const allServices = response.data.services || [];
      const uniqueCategories = [...new Set(allServices.map(s => s.service_category))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Failed to load categories');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadServices();
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSearchParams(category ? { category } : {});
    setSearchTerm(''); // Clear search when category changes
  };

  const categoryIcons = {
    'Cleaning': '🧹',
    'Plumbing': '🔧',
    'Electrical': '⚡',
    'Salon': '💇',
    'Carpentry': '🪚',
    'Painting': '🎨',
    'default': '🔨'
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Browse Services</h1>
          <p className="text-xl text-gray-600">Find the perfect service for your needs</p>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Search services..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                />
                <svg
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
              >
                Search
              </button>
            </div>
          </form>

          {/* Category Filters */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Filter by Category</h3>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handleCategoryChange('')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  !selectedCategory
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Categories
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryChange(category)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    selectedCategory === category
                      ? 'bg-primary-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>{categoryIcons[category] || categoryIcons.default}</span>
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Count */}
        {!loading && (
          <div className="mb-6">
            <p className="text-gray-600">
              Found <span className="font-semibold text-gray-900">{services.length}</span> service{services.length !== 1 ? 's' : ''}
              {selectedCategory && ` - ${selectedCategory}`}
              {selectedLocation && selectedLocation.city && (
                <>
                  {' '}• Location: <span className="font-semibold">{selectedLocation.city}, {selectedLocation.state}</span>
                  <button
                    onClick={clearLocation}
                    className="ml-2 text-primary-600 hover:text-primary-700 text-sm underline"
                  >
                    (Clear)
                  </button>
                </>
              )}
            </p>
            {selectedLocation && selectedLocation.city && (
              <p className="text-sm text-gray-500 mt-1">
                💡 Services will be checked for availability in your location when you book
              </p>
            )}
          </div>
        )}

        {/* Services Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(6)].map((_, i) => (
              <ServiceCardSkeleton key={i} />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">No services found</h3>
            <p className="text-gray-600 mb-6">
              {selectedCategory
                ? `No services available in ${selectedCategory} category.`
                : 'Try adjusting your search or filters.'}
            </p>
            {(selectedCategory || selectedLocation) && (
              <div className="flex gap-4 justify-center">
                {selectedCategory && (
                  <button
                    onClick={() => handleCategoryChange('')}
                    className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
                  >
                    View All Categories
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Services;
