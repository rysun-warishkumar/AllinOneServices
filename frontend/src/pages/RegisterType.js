import React from 'react';
import { Link } from 'react-router-dom';

const RegisterType = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Join AllinOne Services
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose how you'd like to use our platform and start your journey today
          </p>
        </div>

        {/* Registration Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Customer Registration Card */}
          <Link
            to="/register/customer"
            className="group bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-primary-200"
          >
            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-200 transition-colors group-hover:scale-110 transform duration-300">
                <span className="text-5xl">👤</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-primary-600 transition-colors">
                Register as a Customer
              </h2>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Book services from trusted providers. Quick and easy signup to get started with our platform.
              </p>
              <div className="space-y-3 text-sm text-gray-500 mb-6 text-left bg-gray-50 rounded-lg p-4">
                <p className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Simple registration process
                </p>
                <p className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Browse and book services instantly
                </p>
                <p className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Track your bookings in real-time
                </p>
                <p className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Rate and review providers
                </p>
              </div>
              <div className="bg-primary-600 text-white px-8 py-4 rounded-lg font-semibold group-hover:bg-primary-700 transition-colors transform group-hover:scale-105 inline-block">
                Get Started as Customer →
              </div>
            </div>
          </Link>

          {/* Service Provider Registration Card */}
          <Link
            to="/register/provider"
            className="group bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-green-200"
          >
            <div className="text-center">
              <div className="bg-green-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6 group-hover:bg-green-200 transition-colors group-hover:scale-110 transform duration-300">
                <span className="text-5xl">🔧</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-green-600 transition-colors">
                Register as a Service Provider
              </h2>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Offer your services to customers. Access a powerful dashboard to manage your business and grow your clientele.
              </p>
              <div className="space-y-3 text-sm text-gray-500 mb-6 text-left bg-gray-50 rounded-lg p-4">
                <p className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Detailed registration with service categories
                </p>
                <p className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Manage booking requests efficiently
                </p>
                <p className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Track revenue and earnings
                </p>
                <p className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  View customer feedback and ratings
                </p>
              </div>
              <div className="bg-green-600 text-white px-8 py-4 rounded-lg font-semibold group-hover:bg-green-700 transition-colors transform group-hover:scale-105 inline-block">
                Get Started as Provider →
              </div>
            </div>
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-gray-600 mb-2">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500 transition-colors">
              Sign in here
            </Link>
          </p>
          <p className="text-sm text-gray-500">
            By registering, you agree to our{' '}
            <a href="#terms" className="text-primary-600 hover:underline">Terms of Service</a>
            {' '}and{' '}
            <a href="#privacy" className="text-primary-600 hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterType;
