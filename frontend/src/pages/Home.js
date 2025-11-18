import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { APP_CONFIG } from '../config/app';
import { serviceService } from '../services/serviceService';
import { categoryService } from '../services/categoryService';
import { adminService } from '../services/adminService';
import ServiceCard from '../components/ServiceCard';
import { ServiceCardSkeleton, CategoryCardSkeleton } from '../components/SkeletonLoader';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [featuredServices, setFeaturedServices] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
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

      // Load gallery images
      try {
        const galleryResponse = await adminService.getHomeGalleryImages();
        const images = galleryResponse.data?.images || galleryResponse.data || [];
        setGalleryImages(images);
      } catch (error) {
        console.error('Failed to load gallery images:', error);
        setGalleryImages([]);
      }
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


      {/* Service Categories Section - Redesigned */}
      <section className="py-20 px-4 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Section - Textual Content */}
            <div className="space-y-8 animate-fade-in-up">
              <div className="space-y-4">
                <div className="inline-block">
                  <span className="px-4 py-2 bg-gradient-to-r from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-800/30 text-primary-700 dark:text-primary-300 rounded-full text-sm font-semibold">
                    #No.1 Service Provider
                  </span>
                </div>
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                  <span className="bg-gradient-to-r from-gray-900 via-primary-700 to-gray-900 dark:from-gray-100 dark:via-primary-400 dark:to-gray-100 bg-clip-text text-transparent">
                    Services At Your
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 dark:from-primary-400 dark:via-primary-500 dark:to-primary-600 bg-clip-text text-transparent">
                    Door Step
                  </span>
                </h2>
                <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 leading-relaxed">
                  What are you looking for?
                </p>
              </div>

              <div className="space-y-6 pt-4">
                <div className="flex items-start space-x-4 group">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl">✨</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Expert Professionals</h3>
                    <p className="text-gray-600 dark:text-gray-400">Verified and skilled service providers ready to help</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4 group">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl">⚡</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Quick & Easy</h3>
                    <p className="text-gray-600 dark:text-gray-400">Book services in minutes with our simple platform</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4 group">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl">🛡️</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Safe & Secure</h3>
                    <p className="text-gray-600 dark:text-gray-400">Your safety and satisfaction is our priority</p>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                  {[...Array(4)].map((_, i) => (
                    <CategoryCardSkeleton key={i} />
                  ))}
                </div>
              ) : categories.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                  {categories.slice(0, 4).map((category) => (
                    <Link
                      key={category.id}
                      to={`/services?category=${encodeURIComponent(category.category_name)}`}
                      className="relative bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-center hover:shadow-xl hover:shadow-primary-500/10 dark:hover:shadow-primary-400/10 hover:border-primary-500 dark:hover:border-primary-400 transition-all duration-300 transform hover:-translate-y-2 group overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-600/0 group-hover:from-primary-500/5 group-hover:to-primary-600/10 transition-all duration-300 rounded-xl"></div>
                      <div className="relative z-10">
                        <div className="text-4xl mb-2 transform group-hover:scale-125 group-hover:rotate-6 transition-all duration-300">
                          {category.icon || categoryIcons[category.category_name] || categoryIcons.default}
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                          {category.category_name}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Right Section - Geometric Gallery Design */}
            <div className="relative animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              {galleryImages.length > 0 ? (
                <div className="relative w-full h-[500px] md:h-[650px] lg:h-[700px]">
                  {galleryImages.slice(0, 6).map((image, index) => {
                    // Define positions and sizes for geometric clustered layout (matching the design pattern)
                    const positions = [
                      { top: '0%', left: '32%', width: '38%', height: '38%', zIndex: 6, rotate: '0deg' }, // Top center - largest
                      { top: '42%', left: '52%', width: '32%', height: '32%', zIndex: 5, rotate: '2deg' }, // Bottom right - large
                      { top: '25%', left: '0%', width: '28%', height: '28%', zIndex: 4, rotate: '-3deg' }, // Middle left - medium
                      { top: '5%', left: '5%', width: '22%', height: '22%', zIndex: 3, rotate: '4deg' }, // Top left - small
                      { top: '48%', left: '20%', width: '24%', height: '24%', zIndex: 2, rotate: '-2deg' }, // Middle bottom - small
                      { top: '12%', left: '68%', width: '20%', height: '20%', zIndex: 1, rotate: '3deg' }, // Top right - smallest
                    ];
                    const pos = positions[index] || positions[0];
                    
                    return (
                      <div
                        key={image.id}
                        className="absolute rounded-lg overflow-hidden group cursor-pointer transform transition-all duration-500 hover:scale-110 hover:z-50"
                        style={{
                          top: pos.top,
                          left: pos.left,
                          width: pos.width,
                          height: pos.height,
                          zIndex: pos.zIndex,
                          transform: `rotate(${pos.rotate})`,
                          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.2)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = `rotate(0deg) scale(1.1)`;
                          e.currentTarget.style.zIndex = '50';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = `rotate(${pos.rotate}) scale(1)`;
                          e.currentTarget.style.zIndex = pos.zIndex;
                        }}
                      >
                        <img
                          src={image.image_url}
                          alt={`Gallery ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/400x400?text=Image+Not+Found';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        {image.custom_text && (
                          <div className="absolute bottom-0 left-0 right-0 p-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                            <div className="text-white text-xs font-semibold">{image.custom_text}</div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="relative w-full h-[500px] md:h-[650px] lg:h-[700px]">
                  {[...Array(6)].map((_, index) => {
                    const positions = [
                      { top: '0%', left: '32%', width: '38%', height: '38%', zIndex: 6, rotate: '0deg' },
                      { top: '42%', left: '52%', width: '32%', height: '32%', zIndex: 5, rotate: '2deg' },
                      { top: '25%', left: '0%', width: '28%', height: '28%', zIndex: 4, rotate: '-3deg' },
                      { top: '5%', left: '5%', width: '22%', height: '22%', zIndex: 3, rotate: '4deg' },
                      { top: '48%', left: '20%', width: '24%', height: '24%', zIndex: 2, rotate: '-2deg' },
                      { top: '12%', left: '68%', width: '20%', height: '20%', zIndex: 1, rotate: '3deg' },
                    ];
                    const pos = positions[index] || positions[0];
                    
                    return (
                      <div
                        key={index}
                        className="absolute rounded-lg overflow-hidden bg-gradient-to-br from-primary-500 to-primary-700 dark:from-primary-600 dark:to-primary-800 flex items-center justify-center transform transition-all duration-500 hover:scale-110"
                        style={{
                          top: pos.top,
                          left: pos.left,
                          width: pos.width,
                          height: pos.height,
                          zIndex: pos.zIndex,
                          transform: `rotate(${pos.rotate})`,
                          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.2)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = `rotate(0deg) scale(1.1)`;
                          e.currentTarget.style.zIndex = '50';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = `rotate(${pos.rotate}) scale(1)`;
                          e.currentTarget.style.zIndex = pos.zIndex;
                        }}
                      >
                        <div className="text-4xl md:text-6xl opacity-40">🏠</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Categories Grid Below */}
          {!loading && categories.length > 4 && (
            <div className="mt-16 pt-12 border-t border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
                {categories.slice(4).map((category) => (
                  <Link
                    key={category.id}
                    to={`/services?category=${encodeURIComponent(category.category_name)}`}
                    className="relative bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 text-center hover:shadow-xl hover:shadow-primary-500/10 dark:hover:shadow-primary-400/10 hover:border-primary-500 dark:hover:border-primary-400 transition-all duration-300 transform hover:-translate-y-2 group overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-600/0 group-hover:from-primary-500/5 group-hover:to-primary-600/10 transition-all duration-300 rounded-xl"></div>
                    <div className="relative z-10">
                      <div className="text-5xl mb-3 transform group-hover:scale-125 group-hover:rotate-6 transition-all duration-300">
                        {category.icon || categoryIcons[category.category_name] || categoryIcons.default}
                      </div>
                      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {category.category_name}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Featured Services Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">Featured Services</h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">Popular services you might like</p>
            </div>
            <Link
              to="/services"
              className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-500 font-semibold flex items-center group"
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
      <section className="py-16 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">Why Choose {APP_CONFIG.name}?</h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">Experience the difference with our trusted service marketplace</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="group relative bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg dark:shadow-gray-900/50 text-center hover:shadow-2xl hover:shadow-primary-500/10 dark:hover:shadow-primary-400/10 transition-all duration-500 transform hover:-translate-y-3 hover:scale-105 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-600/0 group-hover:from-primary-500/5 group-hover:to-primary-600/10 transition-all duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="text-5xl mb-4 transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">✅</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">Verified Providers</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  All service providers are verified and background-checked for your safety and peace of mind
                </p>
              </div>
            </div>
            <div className="group relative bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg dark:shadow-gray-900/50 text-center hover:shadow-2xl hover:shadow-primary-500/10 dark:hover:shadow-primary-400/10 transition-all duration-500 transform hover:-translate-y-3 hover:scale-105 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-600/0 group-hover:from-primary-500/5 group-hover:to-primary-600/10 transition-all duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="text-5xl mb-4 transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">⚡</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">Quick & Easy Booking</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Book services in minutes with our simple, user-friendly platform. Track your bookings in real-time
                </p>
              </div>
            </div>
            <div className="group relative bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg dark:shadow-gray-900/50 text-center hover:shadow-2xl hover:shadow-primary-500/10 dark:hover:shadow-primary-400/10 transition-all duration-500 transform hover:-translate-y-3 hover:scale-105 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-600/0 group-hover:from-primary-500/5 group-hover:to-primary-600/10 transition-all duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="text-5xl mb-4 transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">💰</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">Transparent Pricing</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  No hidden fees. See upfront pricing and choose payment methods that work for you
                </p>
              </div>
            </div>
            <div className="group relative bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg dark:shadow-gray-900/50 text-center hover:shadow-2xl hover:shadow-primary-500/10 dark:hover:shadow-primary-400/10 transition-all duration-500 transform hover:-translate-y-3 hover:scale-105 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-600/0 group-hover:from-primary-500/5 group-hover:to-primary-600/10 transition-all duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="text-5xl mb-4 transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">⭐</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">Customer Reviews</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Read authentic reviews from real customers to make informed decisions
                </p>
              </div>
            </div>
            <div className="group relative bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg dark:shadow-gray-900/50 text-center hover:shadow-2xl hover:shadow-primary-500/10 dark:hover:shadow-primary-400/10 transition-all duration-500 transform hover:-translate-y-3 hover:scale-105 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-600/0 group-hover:from-primary-500/5 group-hover:to-primary-600/10 transition-all duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="text-5xl mb-4 transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">🛡️</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">Secure & Safe</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Your data and transactions are protected with industry-standard security measures
                </p>
              </div>
            </div>
            <div className="group relative bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg dark:shadow-gray-900/50 text-center hover:shadow-2xl hover:shadow-primary-500/10 dark:hover:shadow-primary-400/10 transition-all duration-500 transform hover:-translate-y-3 hover:scale-105 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-600/0 group-hover:from-primary-500/5 group-hover:to-primary-600/10 transition-all duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="text-5xl mb-4 transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">📍</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">Location-Based</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Find services available in your city. We connect you with local, trusted professionals
                </p>
              </div>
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
