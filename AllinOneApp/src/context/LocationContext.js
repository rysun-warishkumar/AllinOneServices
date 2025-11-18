import React, { createContext, useState, useContext, useEffect } from 'react';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

// Indian cities data
const INDIAN_CITIES = [
  { city: 'Patna', state: 'Bihar' },
  { city: 'Samastipur', state: 'Bihar' },
  { city: 'Darbhanga', state: 'Bihar' },
  { city: 'Muzaffarpur', state: 'Bihar' },
  { city: 'Delhi', state: 'Delhi' },
  { city: 'Mumbai', state: 'Maharashtra' },
  { city: 'Bengaluru', state: 'Karnataka' },
  { city: 'Chennai', state: 'Tamil Nadu' },
  { city: 'Kolkata', state: 'West Bengal' },
  { city: 'Hyderabad', state: 'Telangana' },
  { city: 'Pune', state: 'Maharashtra' },
  { city: 'Ahmedabad', state: 'Gujarat' },
  { city: 'Jaipur', state: 'Rajasthan' },
  { city: 'Lucknow', state: 'Uttar Pradesh' },
];

export const LocationProvider = ({ children }) => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationState, setLocationState] = useState('idle'); // idle, detecting, success, error
  const [error, setError] = useState(null);

  useEffect(() => {
    loadSavedLocation();
  }, []);

  const loadSavedLocation = async () => {
    try {
      const saved = await AsyncStorage.getItem('selectedLocation');
      if (saved) {
        setSelectedLocation(JSON.parse(saved));
      } else {
        // Auto-detect location on first load
        detectLocation();
      }
    } catch (error) {
      console.error('Error loading saved location:', error);
    }
  };

  const detectLocation = async () => {
    try {
      setLocationState('detecting');
      setError(null);

      // Request permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied');
        setLocationState('error');
        return;
      }

      // Get current location
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // Reverse geocoding using OpenStreetMap Nominatim
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
      );
      const data = await response.json();

      const address = data.address || {};
      const city = address.city || address.town || address.village || 'Unknown';
      const state = address.state || 'Unknown';
      const country = address.country || 'India';

      const locationData = {
        city,
        state,
        country: 'India', // Force India
        latitude,
        longitude,
      };

      setSelectedLocation(locationData);
      await AsyncStorage.setItem('selectedLocation', JSON.stringify(locationData));
      setLocationState('success');
    } catch (error) {
      console.error('Error detecting location:', error);
      setError('Failed to detect location');
      setLocationState('error');
    }
  };

  const updateLocationByCityState = async (city, state) => {
    const locationData = {
      city,
      state,
      country: 'India',
      latitude: null,
      longitude: null,
    };

    setSelectedLocation(locationData);
    await AsyncStorage.setItem('selectedLocation', JSON.stringify(locationData));
    setLocationState('success');
  };

  const getCitySuggestions = (query) => {
    if (!query) return INDIAN_CITIES;
    const lowerQuery = query.toLowerCase();
    return INDIAN_CITIES.filter(
      (item) =>
        item.city.toLowerCase().includes(lowerQuery) ||
        item.state.toLowerCase().includes(lowerQuery)
    );
  };

  return (
    <LocationContext.Provider
      value={{
        selectedLocation,
        locationState,
        error,
        detectLocation,
        updateLocationByCityState,
        getCitySuggestions,
        setSelectedLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

