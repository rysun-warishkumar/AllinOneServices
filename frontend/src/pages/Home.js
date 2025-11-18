import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { APP_CONFIG } from '../config/app';
import { serviceService } from '../services/serviceService';
import { categoryService } from '../services/categoryService';
import ServiceCard from '../components/ServiceCard';
import { ServiceCardSkeleton, CategoryCardSkeleton } from '../components/SkeletonLoader';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [featuredServices, setFeaturedServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load categories from API
      const categoriesResponse = await categoryService.getAll();
      const categoriesData = categoriesResponse.data.categories || [];
      setCategories(categoriesData);
      
      // Load services
      const servicesResponse = await serviceService.getAll();
      const services = servicesResponse.data.services || [];
      
      // Get featured services (first 6)
      setFeaturedServices(services.slice(0, 6));
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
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
    <div className="min-h-screen">
      {/* SEO Meta - This would typically go in the document head via Helmet or similar */}
      <div className="hidden">
        <title>{APP_CONFIG.name} - Your Trusted Service Marketplace in India</title>
        <meta name="description" content="Find trusted service providers for plumbing, electrical, cleaning, carpentry, painting, salon services and more. Book services instantly with verified professionals across India." />
        <meta name="keywords" content="service marketplace, home services, plumbing services, electrical services, cleaning services, service providers India, book services online" />
      </div>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-fade-in">
            Find Trusted Service Providers Near You
          </h1>
          <p className="text-xl md:text-2xl mb-4 text-primary-100 animate-fade-in-delay">
            {APP_CONFIG.name} - Your One-Stop Marketplace for All Home & Professional Services
          </p>
          <p className="text-lg md:text-xl mb-8 text-primary-200 animate-fade-in-delay">
            Connect with verified professionals for plumbing, electrical, cleaning, carpentry, painting, salon services, and more across India
          </p>
          {!isAuthenticated && (
            <div className="flex flex-col sm:flex-row justify-center gap-4 animate-fade-in-delay-2">
            <Link
              to="/register"
              className="bg-white text-primary-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary-50 transition-all transform hover:scale-105 shadow-lg"
            >
              Get Started Free
            </Link>
              <Link
                to="/services"
                className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-primary-600 transition-all transform hover:scale-105"
              >
                Browse Services
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Service Categories Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              Home Services At Your Door Step
            </h2>
            <p className="text-xl text-gray-600">What are you looking for?</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <CategoryCardSkeleton key={i} />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/services?category=${encodeURIComponent(category.category_name)}`}
                  className="bg-white rounded-lg border border-gray-200 p-4 text-center hover:shadow-lg hover:border-primary-500 transition-all duration-300 transform hover:-translate-y-1 group"
                >
                  <div className="text-5xl mb-3 transform group-hover:scale-110 transition-transform duration-300">
                    {category.icon || categoryIcons[category.category_name] || categoryIcons.default}
                  </div>
                  <h3 className="text-base font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                    {category.category_name}
                  </h3>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No categories available yet</p>
            </div>
          )}
        </div>
      </section>

      {/* Featured Services Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Services</h2>
              <p className="text-xl text-gray-600">Popular services you might like</p>
            </div>
            <Link
              to="/services"
              className="text-primary-600 hover:text-primary-700 font-semibold flex items-center group"
            >
              View All
              <svg
                className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <ServiceCardSkeleton key={i} />
              ))}
            </div>
          ) : featuredServices.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredServices.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No services available yet</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose {APP_CONFIG.name}?</h2>
            <p className="text-xl text-gray-600">Experience the difference with our trusted service marketplace</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-md text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-xl font-semibold mb-2">Verified Providers</h3>
              <p className="text-gray-600">
                All service providers are verified and background-checked for your safety and peace of mind
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-md text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="text-5xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-2">Quick & Easy Booking</h3>
              <p className="text-gray-600">
                Book services in minutes with our simple, user-friendly platform. Track your bookings in real-time
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-md text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="text-5xl mb-4">💰</div>
              <h3 className="text-xl font-semibold mb-2">Transparent Pricing</h3>
              <p className="text-gray-600">
                No hidden fees. See upfront pricing and choose payment methods that work for you
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-md text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="text-5xl mb-4">⭐</div>
              <h3 className="text-xl font-semibold mb-2">Customer Reviews</h3>
              <p className="text-gray-600">
                Read authentic reviews from real customers to make informed decisions
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-md text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="text-5xl mb-4">🛡️</div>
              <h3 className="text-xl font-semibold mb-2">Secure & Safe</h3>
              <p className="text-gray-600">
                Your data and transactions are protected with industry-standard security measures
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-md text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="text-5xl mb-4">📍</div>
              <h3 className="text-xl font-semibold mb-2">Location-Based</h3>
              <p className="text-gray-600">
                Find services available in your city. We connect you with local, trusted professionals
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">1000+</div>
              <div className="text-lg text-primary-100">Service Providers</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">50+</div>
              <div className="text-lg text-primary-100">Service Categories</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">100+</div>
              <div className="text-lg text-primary-100">Cities Covered</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">4.8★</div>
              <div className="text-lg text-primary-100">Average Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Get services in 4 simple steps</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-2xl mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Search Services</h3>
              <p className="text-gray-600">
                Browse by category or search for specific services in your location
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-2xl mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Compare & Choose</h3>
              <p className="text-gray-600">
                View provider profiles, read reviews, and compare prices
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-2xl mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Book Instantly</h3>
              <p className="text-gray-600">
                Select your preferred time slot and complete the booking
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-2xl mx-auto mb-4">
                4
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Get Service Done</h3>
              <p className="text-gray-600">
                Provider arrives on time, completes the service, and you rate your experience
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of satisfied customers who trust {APP_CONFIG.name} for their service needs
          </p>
          {!isAuthenticated && (
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/register/customer"
                className="bg-white text-primary-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary-50 transition-all transform hover:scale-105 shadow-lg"
              >
                Sign Up as Customer
              </Link>
              <Link
                to="/register/provider"
                className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-primary-600 transition-all transform hover:scale-105"
              >
                Become a Provider
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
