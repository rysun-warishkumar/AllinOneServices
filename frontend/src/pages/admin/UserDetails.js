import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

const serviceCategories = [
  'Cleaning',
  'Plumbing',
  'Electrical',
  'Salon',
  'Carpentry',
  'Painting',
  'Gardening',
  'Appliance Repair',
  'Moving & Packing',
  'Other'
];

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userData, setUserData] = useState(null);
  const [providerData, setProviderData] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm();

  useEffect(() => {
    loadUserDetails();
  }, [id]);

  const loadUserDetails = async () => {
    try {
      setLoading(true);
      const response = await adminService.getUserDetails(id);
      const { user, provider } = response.data;
      
      setUserData(user);
      setProviderData(provider);
      
      // Set form default values
      reset({
        name: user.name || '',
        email: user.email || '',
        mobile: user.mobile || '',
        date_of_birth: user.date_of_birth || '',
        years_of_experience: provider?.years_of_experience || '',
        status: provider?.status || 'pending'
      });

      // Set selected categories
      if (provider?.categories && provider.categories.length > 0) {
        setSelectedCategories(provider.categories);
      } else if (provider?.service_category) {
        setSelectedCategories([provider.service_category]);
      } else {
        setSelectedCategories([]);
      }
    } catch (error) {
      toast.error('Failed to load user details');
      navigate('/admin/users');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryToggle = (category) => {
    setSelectedCategories(prev => {
      if (prev.includes(category)) {
        return prev.filter(c => c !== category);
      } else {
        return [...prev, category];
      }
    });
  };

  const onSubmit = async (data) => {
    try {
      setSaving(true);
      
      const updateData = {
        name: data.name,
        email: data.email,
        mobile: data.mobile || null,
        date_of_birth: data.date_of_birth || null
      };

      // Add provider-specific data if user is a provider
      if (userData?.user_type === 'provider' && providerData) {
        updateData.years_of_experience = data.years_of_experience ? parseInt(data.years_of_experience) : null;
        updateData.status = data.status;
        updateData.categories = selectedCategories;
      }

      await adminService.updateUser(id, updateData);
      toast.success('User updated successfully');
      loadUserDetails(); // Reload to get updated data
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">User not found</p>
        <button
          onClick={() => navigate('/admin/users')}
          className="mt-4 text-primary-600 hover:text-primary-700"
        >
          Back to Users
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/admin/users')}
            className="text-gray-600 hover:text-gray-900 mb-2 flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Users
          </button>
          <h1 className="text-3xl font-bold text-gray-900">User Details</h1>
          <p className="text-gray-600 mt-1">View and edit user information</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* User Information */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">User Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                {...register('name', { required: 'Name is required' })}
                type="text"
                className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <input
                {...register('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                type="email"
                className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 ${
                  errors.email ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mobile Number
              </label>
              <input
                {...register('mobile')}
                type="tel"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date of Birth
              </label>
              <input
                {...register('date_of_birth')}
                type="date"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                User Type
              </label>
              <input
                type="text"
                value={userData.user_type}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Created At
              </label>
              <input
                type="text"
                value={new Date(userData.created_at).toLocaleString()}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Provider Information */}
        {userData.user_type === 'provider' && providerData && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Provider Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Years of Experience
                </label>
                <input
                  {...register('years_of_experience', {
                    min: { value: 0, message: 'Must be 0 or greater' },
                    max: { value: 50, message: 'Must be 50 or less' }
                  })}
                  type="number"
                  min="0"
                  max="50"
                  className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 ${
                    errors.years_of_experience ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.years_of_experience && (
                  <p className="mt-1 text-sm text-red-600">{errors.years_of_experience.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status *
                </label>
                <select
                  {...register('status', { required: 'Status is required' })}
                  className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 ${
                    errors.status ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                {errors.status && (
                  <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
                )}
              </div>
            </div>

            {/* Service Categories */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Service Categories * (Select multiple)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {serviceCategories.map((category) => (
                  <label
                    key={category}
                    className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                      selectedCategories.includes(category)
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category)}
                      onChange={() => handleCategoryToggle(category)}
                      className="mr-2 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">{category}</span>
                  </label>
                ))}
              </div>
              {selectedCategories.length === 0 && (
                <p className="mt-2 text-sm text-red-600">Please select at least one category</p>
              )}
            </div>

            {/* Display Address Information (Read-only) */}
            {providerData.residential_address && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Residential Address</h3>
                <div className="bg-gray-50 p-4 rounded-md">
                  <p className="text-sm text-gray-600">
                    {typeof providerData.residential_address === 'object'
                      ? `${providerData.residential_address.address || ''}, ${providerData.residential_address.city || ''}, ${providerData.residential_address.state || ''}, ${providerData.residential_address.country || ''}`
                      : providerData.residential_address}
                  </p>
                </div>
              </div>
            )}

            {providerData.current_address && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Current Address</h3>
                <div className="bg-gray-50 p-4 rounded-md">
                  <p className="text-sm text-gray-600">
                    {typeof providerData.current_address === 'object'
                      ? `${providerData.current_address.address || ''}, ${providerData.current_address.city || ''}, ${providerData.current_address.state || ''}, ${providerData.current_address.country || ''}`
                      : providerData.current_address}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/admin/users')}
            className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || (userData.user_type === 'provider' && selectedCategories.length === 0)}
            className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserDetails;

