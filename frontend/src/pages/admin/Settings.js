import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { APP_CONFIG } from '../../config/app';
import { toast } from 'react-toastify';

const Settings = () => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      appName: APP_CONFIG.name,
    }
  });

  const onSubmit = async (data) => {
    // In a real app, this would update settings via API
    toast.success('Settings saved successfully! (Note: This is a demo - settings are not persisted)');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Manage platform settings and configuration</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">General Settings</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Application Name
            </label>
            <input
              {...register('appName', { required: 'Application name is required' })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="AllinOne Services"
            />
            {errors.appName && (
              <p className="mt-1 text-sm text-red-600">{errors.appName.message}</p>
            )}
            <p className="mt-1 text-sm text-gray-500">
              This name will be displayed throughout the platform
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Support Email
            </label>
            <input
              {...register('supportEmail', {
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address'
                }
              })}
              type="email"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="support@allinone.com"
            />
            {errors.supportEmail && (
              <p className="mt-1 text-sm text-red-600">{errors.supportEmail.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maintenance Mode
            </label>
            <div className="flex items-center">
              <input
                {...register('maintenanceMode')}
                type="checkbox"
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-700">
                Enable maintenance mode (platform will be unavailable to users)
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <button
              type="submit"
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">System Information</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Platform Version:</span>
            <span className="font-medium text-gray-900">{APP_CONFIG.version}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">API URL:</span>
            <span className="font-medium text-gray-900">{APP_CONFIG.apiUrl}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

