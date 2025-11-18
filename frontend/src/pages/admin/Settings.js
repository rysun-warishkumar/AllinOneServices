import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { APP_CONFIG } from '../../config/app';
import { adminService, uploadService } from '../../services/adminService';
import { toast } from 'react-toastify';

const Settings = () => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      appName: APP_CONFIG.name,
    }
  });

  const [galleryImages, setGalleryImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddImageModal, setShowAddImageModal] = useState(false);
  const [editingImage, setEditingImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [customText, setCustomText] = useState('');

  useEffect(() => {
    loadGalleryImages();
  }, []);

  const loadGalleryImages = async () => {
    try {
      setLoading(true);
      const response = await adminService.getAllHomeGalleryImages();
      setGalleryImages(response.data.images || []);
    } catch (error) {
      toast.error('Failed to load gallery images');
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = async () => {
    // For new images, require file selection
    if (!editingImage && !selectedImage) {
      toast.error('Please select an image');
      return;
    }

    try {
      setUploadingImage(true);
      let imageUrl = editingImage?.image_url; // Use existing image URL if editing
      
      // Upload new image if one is selected
      if (selectedImage) {
        const uploadResponse = await uploadService.uploadServiceImage(selectedImage);
        imageUrl = uploadResponse.data.imageUrl;
      }
      
      if (editingImage) {
        await adminService.updateHomeGalleryImage(editingImage.id, {
          image_url: imageUrl,
          custom_text: customText.trim() || null,
          display_order: editingImage.display_order,
          is_active: editingImage.is_active
        });
        toast.success('Gallery image updated successfully!');
      } else {
        await adminService.createHomeGalleryImage({
          image_url: imageUrl,
          custom_text: customText.trim() || null,
          display_order: galleryImages.length,
          is_active: true
        });
        toast.success('Gallery image added successfully!');
      }
      
      setSelectedImage(null);
      setImagePreview(null);
      setCustomText('');
      setShowAddImageModal(false);
      setEditingImage(null);
      loadGalleryImages();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteImage = async (id) => {
    if (!window.confirm('Are you sure you want to delete this image?')) {
      return;
    }

    try {
      await adminService.deleteHomeGalleryImage(id);
      toast.success('Image deleted successfully!');
      loadGalleryImages();
    } catch (error) {
      toast.error('Failed to delete image');
    }
  };

  const handleEditImage = (image) => {
    setEditingImage(image);
    setImagePreview(image.image_url);
    setCustomText(image.custom_text || '');
    setShowAddImageModal(true);
  };

  const onSubmit = async (data) => {
    // In a real app, this would update settings via API
    toast.success('Settings saved successfully! (Note: This is a demo - settings are not persisted)');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage platform settings and configuration</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">General Settings</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Application Name
            </label>
            <input
              {...register('appName', { required: 'Application name is required' })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 dark:focus:ring-primary-400/50 transition-all duration-200"
              placeholder="AllinOne Services"
            />
            {errors.appName && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.appName.message}</p>
            )}
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              This name will be displayed throughout the platform
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 dark:focus:ring-primary-400/50 transition-all duration-200"
              placeholder="support@allinone.com"
            />
            {errors.supportEmail && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.supportEmail.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Maintenance Mode
            </label>
            <div className="flex items-center">
              <input
                {...register('maintenanceMode')}
                type="checkbox"
                className="h-4 w-4 text-primary-600 dark:text-primary-400 focus:ring-primary-500 border-gray-300 dark:border-gray-600 rounded"
              />
              <label className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                Enable maintenance mode (platform will be unavailable to users)
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="submit"
              className="bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-6 py-2 rounded-lg font-medium shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>

      {/* Home Gallery Management */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Home Page Gallery Images</h2>
          <button
            onClick={() => {
              setEditingImage(null);
              setSelectedImage(null);
              setImagePreview(null);
              setShowAddImageModal(true);
            }}
            className="bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200"
          >
            + Add Image
          </button>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Manage images displayed in the home page gallery section. Upload up to 4 images for best display.
        </p>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : galleryImages.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No gallery images yet. Add your first image!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {galleryImages.map((image) => (
              <div key={image.id} className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                <img
                  src={image.image_url}
                  alt={`Gallery ${image.id}`}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                  }}
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleEditImage(image)}
                    className="bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteImage(image.id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
                <div className="p-2 bg-white dark:bg-gray-800">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Order: {image.display_order}</p>
                  <p className={`text-xs ${image.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                    {image.is_active ? 'Active' : 'Inactive'}
                  </p>
                  {image.custom_text && (
                    <p className="text-xs text-primary-600 dark:text-primary-400 mt-1 truncate" title={image.custom_text}>
                      Text: {image.custom_text}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Image Modal */}
      {showAddImageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              {editingImage ? 'Edit Gallery Image' : 'Add Gallery Image'}
            </h3>
            
            {imagePreview && (
              <div className="mb-4 rounded-lg overflow-hidden">
                <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Custom Text (Optional)
              </label>
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Enter custom text to display on hover (leave empty to hide text)"
                maxLength={255}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                This text will appear when users hover over the image. Leave empty to hide the text overlay.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleImageUpload}
                disabled={(!selectedImage && !editingImage) || uploadingImage}
                className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 text-white px-4 py-2 rounded-lg font-medium shadow-lg hover:shadow-xl hover:shadow-primary-500/25 dark:hover:shadow-primary-400/25 transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {uploadingImage ? 'Saving...' : editingImage ? 'Update' : 'Upload'}
              </button>
              <button
                onClick={() => {
                  setShowAddImageModal(false);
                  setEditingImage(null);
                  setSelectedImage(null);
                  setImagePreview(null);
                  setCustomText('');
                }}
                className="flex-1 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-200 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">System Information</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Platform Version:</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">{APP_CONFIG.version}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">API URL:</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">{APP_CONFIG.apiUrl}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

