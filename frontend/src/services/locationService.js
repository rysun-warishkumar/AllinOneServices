// Location service for GPS detection and reverse geocoding
// Using OpenStreetMap Nominatim API (free, no API key required)
// Alternative: Can use Google Maps Geocoding API if API key is available

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org/reverse';

/**
 * Get user's current location using browser Geolocation API
 * @returns {Promise<{latitude: number, longitude: number}>}
 */
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location permission denied. Please enable location access.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        reject(new Error(errorMessage));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
};

/**
 * Reverse geocode coordinates to get address details
 * @param {number} latitude 
 * @param {number} longitude 
 * @returns {Promise<{city: string, state: string, country: string, fullAddress: string}>}
 */
export const reverseGeocode = async (latitude, longitude) => {
  try {
    const url = `${NOMINATIM_BASE_URL}?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1&accept-language=en`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'AllinOneServices/1.0', // Required by Nominatim
      },
    });

    if (!response.ok) {
      throw new Error('Geocoding request failed');
    }

    const data = await response.json();
    const address = data.address || {};

    // Extract city, state, and country from Nominatim response
    // Nominatim uses different keys for different regions
    const city = 
      address.city || 
      address.town || 
      address.village || 
      address.municipality ||
      address.county ||
      '';
    
    const state = 
      address.state || 
      address.region || 
      '';
    
    const country = address.country || 'India';

    // Build full address string
    const addressParts = [];
    if (address.road) addressParts.push(address.road);
    if (city) addressParts.push(city);
    if (state) addressParts.push(state);
    if (country) addressParts.push(country);

    return {
      city: city || 'Unknown',
      state: state || 'Unknown',
      country: country || 'India',
      fullAddress: addressParts.join(', ') || 'Location detected',
      latitude,
      longitude,
    };
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    throw new Error('Failed to get address details. Please select location manually.');
  }
};

/**
 * Detect user location using GPS and reverse geocoding
 * @returns {Promise<{city: string, state: string, country: string, fullAddress: string, latitude: number, longitude: number}>}
 */
export const detectUserLocation = async () => {
  try {
    // Get GPS coordinates
    const { latitude, longitude } = await getCurrentLocation();
    
    // Reverse geocode to get address
    const address = await reverseGeocode(latitude, longitude);
    
    return {
      ...address,
      latitude,
      longitude,
    };
  } catch (error) {
    console.error('Location detection error:', error);
    throw error;
  }
};

/**
 * Search for cities (for autocomplete/suggestions)
 * @param {string} query 
 * @returns {Promise<Array<{city: string, state: string}>>}
 */
export const searchCities = async (query) => {
  // This would typically call a backend API or use a geocoding service
  // For now, we'll filter from our predefined list
  // In production, you might want to use a geocoding API with autocomplete
  return [];
};

