import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';

// Hook to track customer visits (exclude admin/internal visits)
export const useVisitTracking = () => {
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    // Only track visits for customers or unauthenticated users (browsing)
    // Don't track admin or provider dashboard visits
    if (!isAuthenticated || (user && user.user_type === 'customer')) {
      const trackVisit = async () => {
        try {
          await adminService.trackVisit({
            user_type: user?.user_type || 'guest',
            timestamp: new Date().toISOString(),
            page: window.location.pathname
          });
        } catch (error) {
          // Silently fail - visit tracking shouldn't break the app
          console.error('Failed to track visit:', error);
        }
      };

      // Track visit after a short delay to avoid tracking on every render
      const timeoutId = setTimeout(trackVisit, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [isAuthenticated, user, window.location.pathname]);
};

