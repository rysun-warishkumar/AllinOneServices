import React, { createContext, useContext, useState, useEffect } from 'react';
import { detectUserLocation } from '../services/locationService';
import { INDIAN_STATES, getCitiesByState } from '../data/indianCities';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

export const LocationProvider = ({ children }) => {
  const [selectedLocation, setSelectedLocation] = useState(() => {
    // Get from localStorage or default
    const saved = localStorage.getItem('selectedLocation');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [locationState, setLocationState] = useState({
    city: '',
    state: '',
    country: 'India',
    fullAddress: '',
    latitude: null,
    longitude: null,
  });

  const [isDetecting, setIsDetecting] = useState(false);
  const [detectionError, setDetectionError] = useState(null);

  // Load saved location on mount
  useEffect(() => {
    const saved = localStorage.getItem('selectedLocation');
    if (saved) {
      try {
        const location = JSON.parse(saved);
        setLocationState(location);
        setSelectedLocation(location);
      } catch (e) {
        // Invalid saved data
      }
    }
  }, []);

  // Save to localStorage when location changes
  useEffect(() => {
    if (selectedLocation) {
      localStorage.setItem('selectedLocation', JSON.stringify(selectedLocation));
      setLocationState(selectedLocation);
    } else {
      localStorage.removeItem('selectedLocation');
    }
  }, [selectedLocation]);

  /**
   * Detect user location using GPS
   */
  const detectLocation = async () => {
    setIsDetecting(true);
    setDetectionError(null);
    
    try {
      const location = await detectUserLocation();
      
      // Ensure country is India
      const locationData = {
        city: location.city,
        state: location.state,
        country: 'India',
        fullAddress: location.fullAddress,
        latitude: location.latitude,
        longitude: location.longitude,
      };
      
      setSelectedLocation(locationData);
      setLocationState(locationData);
    } catch (error) {
      setDetectionError(error.message);
      console.error('Location detection failed:', error);
    } finally {
      setIsDetecting(false);
    }
  };

  /**
   * Update location manually
   */
  const updateLocation = (locationData) => {
    const location = {
      city: locationData.city || '',
      state: locationData.state || '',
      country: 'India', // Always set to India
      fullAddress: locationData.fullAddress || `${locationData.city}, ${locationData.state}, India`,
      latitude: locationData.latitude || null,
      longitude: locationData.longitude || null,
    };
    
    setSelectedLocation(location);
    setLocationState(location);
  };

  /**
   * Update location by city and state
   */
  const updateLocationByCityState = (city, state) => {
    const location = {
      city: city || '',
      state: state || '',
      country: 'India',
      fullAddress: `${city}, ${state}, India`,
      latitude: null,
      longitude: null,
    };
    
    setSelectedLocation(location);
    setLocationState(location);
  };

  /**
   * Clear location
   */
  const clearLocation = () => {
    setSelectedLocation(null);
    setLocationState({
      city: '',
      state: '',
      country: 'India',
      fullAddress: '',
      latitude: null,
      longitude: null,
    });
    localStorage.removeItem('selectedLocation');
  };

  return (
    <LocationContext.Provider
      value={{
        selectedLocation,
        locationState,
        isDetecting,
        detectionError,
        detectLocation,
        updateLocation,
        updateLocationByCityState,
        clearLocation,
        states: INDIAN_STATES,
        getCitiesByState,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};
