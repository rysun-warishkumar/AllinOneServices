import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { INDIAN_STATES, getCitiesByState } from '../data/indianCities';

const RegisterProvider = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, watch } = useForm();

  const serviceCategories = [
    'Cleaning',
    'Plumbing',
    'Electrical',
    'Salon',
    'Carpentry',
    'Painting',
    'Carpentry',
    'Gardening',
    'Appliance Repair',
    'Moving & Packing',
    'Other'
  ];

  const states = INDIAN_STATES;

  const selectedState = watch('residential_state');
  const currentState = watch('current_state');

  // Get cities for selected state
  const getCities = (state) => {
    if (!state) return [];
    const cities = getCitiesByState(state);
    return cities.map(city => city.name);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Register user first
      const userResult = await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        mobile: data.mobile,
        user_type: 'provider'
      });

      if (!userResult.success) {
        toast.error(userResult.message || 'Registration failed. Please check your information and try again.');
        setLoading(false);
        return;
      }

      // Create provider profile
      const { providerService } = await import('../services/providerService');
      
      const providerData = {
        service_category: data.service_category,
        years_of_experience: parseInt(data.years_of_experience),
        residential_address: {
          address: data.residential_address,
          state: data.residential_state,
          city: data.residential_city
        },
        current_address: {
          address: data.current_address,
          state: data.current_state,
          city: data.current_city
        },
        additional_details: data.additional_details || ''
      };

      try {
        await providerService.createProfile(providerData);
        toast.success('Registration successful! Your profile is being reviewed.');
        navigate('/provider/dashboard');
      } catch (profileError) {
        toast.warning('Account created but profile setup incomplete. Please complete your profile in the dashboard.');
        navigate('/provider/dashboard');
      }
    } catch (error) {
      toast.error(error.message || 'An error occurred during registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Left Section - Info */}
          <div className="hidden md:block">
            <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-2xl p-8 text-white sticky top-8">
              <div className="mb-6">
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mb-4">
                  <span className="text-3xl">🔧</span>
                </div>
                <h2 className="text-3xl font-bold mb-4">Become a Service Provider</h2>
                <p className="text-green-100 text-lg">
                  Join our platform and start offering your services to customers
                </p>
              </div>
              <div className="space-y-4 mt-8">
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3 mt-1">
                    <span className="text-green-200 text-sm">✓</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Reach More Customers</h3>
                    <p className="text-green-100 text-sm">Connect with customers looking for your services</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3 mt-1">
                    <span className="text-green-200 text-sm">✓</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Manage Your Business</h3>
                    <p className="text-green-100 text-sm">Powerful dashboard to track bookings and revenue</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3 mt-1">
                    <span className="text-green-200 text-sm">✓</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Build Your Reputation</h3>
                    <p className="text-green-100 text-sm">Get reviews and ratings from satisfied customers</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Section - Registration Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Provider Registration
              </h2>
              <p className="text-gray-600">
                Complete your profile to start offering services
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-200 pb-2">Basic Information</h3>
                <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Full Name *
                </label>
                <input
                  {...register('name', { 
                    required: 'Name is required',
                    minLength: {
                      value: 2,
                      message: 'Name must be at least 2 characters'
                    }
                  })}
                  type="text"
                  className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                    errors.name ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span>
                    {errors.name.message}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address *
                </label>
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Please enter a valid email address'
                    }
                  })}
                  type="email"
                  className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                    errors.email ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span>
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="mobile" className="block text-sm font-medium text-gray-700">
                  Mobile Number *
                </label>
                <input
                  {...register('mobile', {
                    required: 'Mobile number is required',
                    pattern: {
                      value: /^[0-9]{10}$/,
                      message: 'Please enter a valid 10-digit mobile number'
                    }
                  })}
                  type="tel"
                  maxLength="10"
                  className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                    errors.mobile ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.mobile && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span>
                    {errors.mobile.message}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password *
                </label>
                <input
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    },
                  })}
                  type="password"
                  className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                    errors.password ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span>
                    {errors.password.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Must be at least 6 characters long
                </p>
              </div>
                </div>
              </div>

            {/* Service Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-200 pb-2">Service Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                <label htmlFor="service_category" className="block text-sm font-medium text-gray-700">
                  Service Category *
                </label>
                <select
                  {...register('service_category', { required: 'Service category is required' })}
                  className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                    errors.service_category ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select a category</option>
                  {serviceCategories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                {errors.service_category && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span>
                    {errors.service_category.message}
                  </p>
                )}
                </div>
                <div>
                  <label htmlFor="years_of_experience" className="block text-sm font-medium text-gray-700 mb-2">
                    Years of Experience *
                  </label>
                <input
                  {...register('years_of_experience', {
                    required: 'Years of experience is required',
                    min: { value: 0, message: 'Must be 0 or greater' },
                    max: { value: 50, message: 'Must be 50 or less' }
                  })}
                  type="number"
                  min="0"
                  max="50"
                  className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                    errors.years_of_experience ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.years_of_experience && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span>
                    {errors.years_of_experience.message}
                  </p>
                )}
                </div>
              </div>
            </div>

            {/* Residential Address */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-200 pb-2">Residential Address</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="residential_address" className="block text-sm font-medium text-gray-700 mb-2">
                    Address *
                  </label>
                <textarea
                  {...register('residential_address', { required: 'Residential address is required' })}
                  rows="2"
                  className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                    errors.residential_address ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.residential_address && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span>
                    {errors.residential_address.message}
                  </p>
                )}
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="residential_state" className="block text-sm font-medium text-gray-700 mb-2">
                      State *
                    </label>
                  <select
                    {...register('residential_state', { required: 'State is required' })}
                    className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                      errors.residential_state ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select State</option>
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                  {errors.residential_state && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <span className="mr-1">⚠️</span>
                      {errors.residential_state.message}
                    </p>
                  )}
                  </div>
                  <div>
                    <label htmlFor="residential_city" className="block text-sm font-medium text-gray-700 mb-2">
                      City *
                    </label>
                  <select
                    {...register('residential_city', { required: 'City is required' })}
                    disabled={!selectedState}
                    className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors disabled:bg-gray-100 ${
                      errors.residential_city ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select City</option>
                    {selectedState && getCities(selectedState).map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                  {errors.residential_city && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <span className="mr-1">⚠️</span>
                      {errors.residential_city.message}
                    </p>
                  )}
                  </div>
                </div>
              </div>
            </div>

            {/* Current Address */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-200 pb-2">Current Address</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="current_address" className="block text-sm font-medium text-gray-700 mb-2">
                    Address *
                  </label>
                <textarea
                  {...register('current_address', { required: 'Current address is required' })}
                  rows="2"
                  className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                    errors.current_address ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.current_address && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span>
                    {errors.current_address.message}
                  </p>
                )}
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="current_state" className="block text-sm font-medium text-gray-700 mb-2">
                      State *
                    </label>
                  <select
                    {...register('current_state', { required: 'State is required' })}
                    className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors ${
                      errors.current_state ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select State</option>
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                  {errors.current_state && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <span className="mr-1">⚠️</span>
                      {errors.current_state.message}
                    </p>
                  )}
                  </div>
                  <div>
                    <label htmlFor="current_city" className="block text-sm font-medium text-gray-700 mb-2">
                      City *
                    </label>
                  <select
                    {...register('current_city', { required: 'City is required' })}
                    disabled={!currentState}
                    className={`mt-1 block w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors disabled:bg-gray-100 ${
                      errors.current_city ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select City</option>
                    {currentState && getCities(currentState).map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                  {errors.current_city && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <span className="mr-1">⚠️</span>
                      {errors.current_city.message}
                    </p>
                  )}
                </div>
              </div>
              </div>
            </div>

            {/* Additional Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-200 pb-2">Additional Information</h3>
              <div>
                  <label htmlFor="additional_details" className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Professional Details <span className="text-gray-400 text-xs">(Optional)</span>
                  </label>
                  <textarea
                    {...register('additional_details')}
                    rows="4"
                    placeholder="Any additional information about your services, certifications, or professional background..."
                    className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                  />
              </div>
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating account...
                    </span>
                  ) : (
                    'Create Provider Account'
                  )}
              </button>
              <Link
                to="/register"
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg font-semibold text-center transition-colors flex items-center justify-center"
              >
                Back
              </Link>
            </div>

            <div className="text-center pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                  Already have an account?{' '}
                  <Link to="/login" className="font-medium text-green-600 hover:text-green-500 transition-colors">
                    Sign in
                  </Link>
              </p>
              <p className="text-xs text-gray-500 mt-2">
                By registering, you agree to our{' '}
                <a href="#terms" className="text-green-600 hover:underline">Terms of Service</a>
                {' '}and{' '}
                <a href="#privacy" className="text-green-600 hover:underline">Privacy Policy</a>
              </p>
            </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterProvider;

