import React, { useState, useEffect } from 'react';
import { useLocation } from '../context/LocationContext';
import { getCitiesByState, POPULAR_CITIES } from '../data/indianCities';

const LocationSelector = () => {
  const {
    selectedLocation,
    locationState,
    isDetecting,
    detectionError,
    detectLocation,
    updateLocationByCityState,
    states,
    getCitiesByState: getCities,
  } = useLocation();

  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedState, setSelectedState] = useState(locationState?.state || '');
  const [selectedCity, setSelectedCity] = useState(locationState?.city || '');
  const [availableCities, setAvailableCities] = useState([]);

  useEffect(() => {
    if (selectedState) {
      const cities = getCities(selectedState);
      setAvailableCities(cities);
    } else {
      setAvailableCities([]);
    }
  }, [selectedState, getCities]);

  useEffect(() => {
    if (locationState?.state) {
      setSelectedState(locationState.state);
    }
    if (locationState?.city) {
      setSelectedCity(locationState.city);
    }
  }, [locationState]);

  const handleStateChange = (e) => {
    const state = e.target.value;
    setSelectedState(state);
    setSelectedCity(''); // Reset city when state changes
    if (state) {
      updateLocationByCityState('', state);
    }
  };

  const handleCityChange = (e) => {
    const city = e.target.value;
    setSelectedCity(city);
    if (city && selectedState) {
      updateLocationByCityState(city, selectedState);
      setShowDropdown(false);
    }
  };

  const handleQuickSelect = (city) => {
    setSelectedState(city.state);
    setSelectedCity(city.name);
    updateLocationByCityState(city.name, city.state);
    setShowDropdown(false);
  };

  const displayText = selectedLocation
    ? `${selectedLocation.city || 'Select City'}, ${selectedLocation.state || 'Select State'}`
    : 'Select Location';

  return (
    <div className="relative">
      <div className="flex items-center space-x-2">
        {/* GPS Detection Button */}
        <button
          onClick={detectLocation}
          disabled={isDetecting}
          className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Detect my location"
        >
          {isDetecting ? (
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
        </button>

        {/* Location Selector */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 min-w-[200px] text-left"
          >
            <span className="text-gray-500">📍</span>
            <span className="flex-1 truncate text-gray-700">
              {displayText}
            </span>
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showDropdown && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowDropdown(false)}
              ></div>
              <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-20 p-4">
                {/* Error Message */}
                {detectionError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-600">{detectionError}</p>
                  </div>
                )}

                {/* Quick Select Popular Cities */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Popular Cities</label>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_CITIES.slice(0, 6).map((city) => (
                      <button
                        key={`${city.state}-${city.name}`}
                        onClick={() => handleQuickSelect(city)}
                        className="px-3 py-1 text-xs bg-gray-100 hover:bg-primary-100 text-gray-700 hover:text-primary-700 rounded-full transition-colors"
                      >
                        {city.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* State Selection */}
                <div className="mb-3">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">State</label>
                  <select
                    value={selectedState}
                    onChange={handleStateChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">Select State</option>
                    {states.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>

                {/* City Selection */}
                {selectedState && (
                  <div className="mb-3">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                    <select
                      value={selectedCity}
                      onChange={handleCityChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="">Select City</option>
                      {availableCities.map((city) => (
                        <option key={city.value} value={city.value}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Current Location Display */}
                {selectedLocation && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">Current Location:</p>
                    <p className="text-sm font-medium text-gray-900">
                      {selectedLocation.city}, {selectedLocation.state}
                    </p>
                    {selectedLocation.fullAddress && (
                      <p className="text-xs text-gray-500 mt-1">{selectedLocation.fullAddress}</p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationSelector;

