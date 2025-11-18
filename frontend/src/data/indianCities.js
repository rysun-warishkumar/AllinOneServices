// Indian cities data organized by state
export const INDIAN_CITIES = {
  'Bihar': [
    { name: 'Patna', value: 'Patna' },
    { name: 'Samastipur', value: 'Samastipur' },
    { name: 'Darbhanga', value: 'Darbhanga' },
    { name: 'Muzaffarpur', value: 'Muzaffarpur' },
    { name: 'Gaya', value: 'Gaya' },
    { name: 'Bhagalpur', value: 'Bhagalpur' },
    { name: 'Purnia', value: 'Purnia' },
    { name: 'Katihar', value: 'Katihar' },
  ],
  'Delhi': [
    { name: 'New Delhi', value: 'New Delhi' },
    { name: 'Delhi', value: 'Delhi' },
  ],
  'Maharashtra': [
    { name: 'Mumbai', value: 'Mumbai' },
    { name: 'Pune', value: 'Pune' },
    { name: 'Nagpur', value: 'Nagpur' },
    { name: 'Nashik', value: 'Nashik' },
    { name: 'Aurangabad', value: 'Aurangabad' },
    { name: 'Solapur', value: 'Solapur' },
  ],
  'Karnataka': [
    { name: 'Bengaluru', value: 'Bengaluru' },
    { name: 'Mysuru', value: 'Mysuru' },
    { name: 'Hubli', value: 'Hubli' },
    { name: 'Mangalore', value: 'Mangalore' },
  ],
  'Tamil Nadu': [
    { name: 'Chennai', value: 'Chennai' },
    { name: 'Coimbatore', value: 'Coimbatore' },
    { name: 'Madurai', value: 'Madurai' },
    { name: 'Tiruchirappalli', value: 'Tiruchirappalli' },
  ],
  'West Bengal': [
    { name: 'Kolkata', value: 'Kolkata' },
    { name: 'Howrah', value: 'Howrah' },
    { name: 'Durgapur', value: 'Durgapur' },
    { name: 'Asansol', value: 'Asansol' },
  ],
  'Telangana': [
    { name: 'Hyderabad', value: 'Hyderabad' },
    { name: 'Warangal', value: 'Warangal' },
    { name: 'Nizamabad', value: 'Nizamabad' },
  ],
  'Gujarat': [
    { name: 'Ahmedabad', value: 'Ahmedabad' },
    { name: 'Surat', value: 'Surat' },
    { name: 'Vadodara', value: 'Vadodara' },
    { name: 'Rajkot', value: 'Rajkot' },
    { name: 'Gandhinagar', value: 'Gandhinagar' },
    { name: 'Bhavnagar', value: 'Bhavnagar' },
  ],
  'Rajasthan': [
    { name: 'Jaipur', value: 'Jaipur' },
    { name: 'Jodhpur', value: 'Jodhpur' },
    { name: 'Kota', value: 'Kota' },
    { name: 'Bikaner', value: 'Bikaner' },
  ],
  'Uttar Pradesh': [
    { name: 'Lucknow', value: 'Lucknow' },
    { name: 'Kanpur', value: 'Kanpur' },
    { name: 'Agra', value: 'Agra' },
    { name: 'Varanasi', value: 'Varanasi' },
    { name: 'Allahabad', value: 'Allahabad' },
  ],
  'Punjab': [
    { name: 'Chandigarh', value: 'Chandigarh' },
    { name: 'Ludhiana', value: 'Ludhiana' },
    { name: 'Amritsar', value: 'Amritsar' },
    { name: 'Jalandhar', value: 'Jalandhar' },
  ],
  'Haryana': [
    { name: 'Gurgaon', value: 'Gurgaon' },
    { name: 'Faridabad', value: 'Faridabad' },
    { name: 'Panipat', value: 'Panipat' },
  ],
  'Madhya Pradesh': [
    { name: 'Bhopal', value: 'Bhopal' },
    { name: 'Indore', value: 'Indore' },
    { name: 'Gwalior', value: 'Gwalior' },
    { name: 'Jabalpur', value: 'Jabalpur' },
  ],
  'Odisha': [
    { name: 'Bhubaneswar', value: 'Bhubaneswar' },
    { name: 'Cuttack', value: 'Cuttack' },
    { name: 'Rourkela', value: 'Rourkela' },
  ],
  'Kerala': [
    { name: 'Kochi', value: 'Kochi' },
    { name: 'Thiruvananthapuram', value: 'Thiruvananthapuram' },
    { name: 'Kozhikode', value: 'Kozhikode' },
  ],
  'Assam': [
    { name: 'Guwahati', value: 'Guwahati' },
    { name: 'Silchar', value: 'Silchar' },
    { name: 'Dibrugarh', value: 'Dibrugarh' },
  ],
  'Jharkhand': [
    { name: 'Ranchi', value: 'Ranchi' },
    { name: 'Jamshedpur', value: 'Jamshedpur' },
    { name: 'Dhanbad', value: 'Dhanbad' },
  ],
};

// All Indian states
export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

// Get cities for a specific state
export const getCitiesByState = (state) => {
  return INDIAN_CITIES[state] || [];
};

// Get all cities as a flat list
export const getAllCities = () => {
  const cities = [];
  Object.keys(INDIAN_CITIES).forEach(state => {
    INDIAN_CITIES[state].forEach(city => {
      cities.push({
        ...city,
        state,
        displayName: `${city.name}, ${state}`,
      });
    });
  });
  return cities;
};

// Popular cities for quick selection
export const POPULAR_CITIES = [
  { name: 'Patna', state: 'Bihar', value: 'Patna' },
  { name: 'Ahmedabad', state: 'Gujarat', value: 'Ahmedabad' },
  { name: 'Samastipur', state: 'Bihar', value: 'Samastipur' },
  { name: 'Darbhanga', state: 'Bihar', value: 'Darbhanga' },
  { name: 'Muzaffarpur', state: 'Bihar', value: 'Muzaffarpur' },
  { name: 'Delhi', state: 'Delhi', value: 'Delhi' },
  { name: 'Mumbai', state: 'Maharashtra', value: 'Mumbai' },
  { name: 'Bengaluru', state: 'Karnataka', value: 'Bengaluru' },
  { name: 'Chennai', state: 'Tamil Nadu', value: 'Chennai' },
  { name: 'Kolkata', state: 'West Bengal', value: 'Kolkata' },
  { name: 'Hyderabad', state: 'Telangana', value: 'Hyderabad' },
  { name: 'Pune', state: 'Maharashtra', value: 'Pune' },
  { name: 'Jaipur', state: 'Rajasthan', value: 'Jaipur' },
  { name: 'Lucknow', state: 'Uttar Pradesh', value: 'Lucknow' },
];

