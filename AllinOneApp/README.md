# AllinOne Services - Mobile App

React Native mobile application for AllinOne Services marketplace, supporting both customer and provider functionalities.

## Features

### Customer Features
- User registration and login
- Browse services by category
- Search services
- View service details
- Book services
- View booking history
- Make payments (dummy payment gateway)
- Rate and review completed services
- Location-based service filtering
- Profile management

### Provider Features
- Provider registration and onboarding
- View assigned bookings
- Update booking status
- OTP verification for service start
- Mark services as completed
- View customer reviews and ratings
- Profile management
- Track earnings

## Tech Stack

- **React Native** with Expo
- **React Navigation** for navigation
- **Axios** for API calls
- **AsyncStorage** for local storage
- **Expo Location** for GPS/location services
- **Expo Image Picker** for image uploads
- **React Native Paper** for UI components

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

## Installation

1. **Navigate to the app directory:**
   ```bash
   cd AllinOneApp
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure API URL:**
   - Open `src/config/api.js`
   - Update `API_BASE_URL` to point to your backend server
   - For local development: `http://YOUR_LOCAL_IP:5000/api` (not localhost)
   - For Android emulator: `http://10.0.2.2:5000/api`
   - For iOS simulator: `http://localhost:5000/api`

4. **Start the development server:**
   ```bash
   npm start
   ```

5. **Run on device/emulator:**
   - Press `a` for Android
   - Press `i` for iOS
   - Scan QR code with Expo Go app on your phone

## Project Structure

```
AllinOneApp/
├── src/
│   ├── config/
│   │   └── api.js              # API configuration
│   ├── context/
│   │   ├── AuthContext.js      # Authentication context
│   │   └── LocationContext.js  # Location context
│   ├── services/
│   │   ├── authService.js
│   │   ├── serviceService.js
│   │   ├── bookingService.js
│   │   ├── categoryService.js
│   │   ├── reviewService.js
│   │   └── providerService.js
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.js
│   │   │   ├── RegisterTypeScreen.js
│   │   │   ├── RegisterCustomerScreen.js
│   │   │   └── RegisterProviderScreen.js
│   │   ├── customer/
│   │   │   ├── HomeScreen.js
│   │   │   ├── ServicesScreen.js
│   │   │   ├── ServiceDetailScreen.js
│   │   │   ├── MyBookingsScreen.js
│   │   │   ├── ProfileScreen.js
│   │   │   └── PaymentScreen.js
│   │   ├── provider/
│   │   │   ├── DashboardScreen.js
│   │   │   ├── BookingsScreen.js
│   │   │   └── ProfileScreen.js
│   │   └── common/
│   │       ├── AboutScreen.js
│   │       ├── ContactScreen.js
│   │       ├── TermsScreen.js
│   │       └── PrivacyScreen.js
│   └── components/
│       └── (shared components)
├── App.js                       # Main app component
├── app.json                     # Expo configuration
├── package.json
└── babel.config.js
```

## API Configuration

Make sure your backend server is running and accessible. Update the API URL in `src/config/api.js`:

```javascript
const API_BASE_URL = 'http://YOUR_IP_ADDRESS:5000/api';
```

**Important:** 
- Use your local IP address (not localhost) when testing on a physical device
- Find your IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
- For Android emulator, use `10.0.2.2` instead of `localhost`

## Building for Production

### Android APK
```bash
expo build:android
```

### iOS IPA
```bash
expo build:ios
```

## Notes

- The app uses the same backend API as the web application
- All authentication is handled via JWT tokens stored in AsyncStorage
- Location services require permissions on the device
- Image uploads use Expo Image Picker

