# Installation Guide for AllinOne Services Mobile App

## Prerequisites

1. **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
2. **npm** or **yarn** (comes with Node.js)
3. **Expo CLI** - Install globally: `npm install -g expo-cli`
4. **Expo Go App** - Download from [App Store](https://apps.apple.com/app/expo-go/id982107779) (iOS) or [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent) (Android)

## Setup Instructions

### 1. Navigate to the App Directory

```bash
cd AllinOneApp
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure API URL

**Important:** Update the API URL in `src/config/api.js` based on your setup:

#### For Android Emulator:
```javascript
const API_BASE_URL = 'http://10.0.2.2:5000/api';
```

#### For iOS Simulator:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

#### For Physical Device:
1. Find your computer's local IP address:
   - **Windows:** Run `ipconfig` in Command Prompt, look for IPv4 Address
   - **Mac/Linux:** Run `ifconfig` in Terminal, look for inet address
2. Update the API URL:
   ```javascript
   const API_BASE_URL = 'http://YOUR_LOCAL_IP:5000/api';
   ```
   Example: `http://192.168.1.100:5000/api`

### 4. Start the Development Server

```bash
npm start
```

This will:
- Start the Expo development server
- Open Expo DevTools in your browser
- Display a QR code in the terminal

### 5. Run on Device/Emulator

#### Option A: Using Expo Go App (Recommended for Development)
1. Install **Expo Go** app on your phone
2. Scan the QR code displayed in the terminal
3. The app will load on your device

#### Option B: Using Android Emulator
1. Start your Android emulator
2. Press `a` in the terminal or click "Run on Android device/emulator" in Expo DevTools

#### Option C: Using iOS Simulator (Mac only)
1. Start your iOS simulator
2. Press `i` in the terminal or click "Run on iOS simulator" in Expo DevTools

## Troubleshooting

### Issue: Cannot connect to backend API
- **Solution:** Make sure your backend server is running and accessible
- Check the API URL in `src/config/api.js`
- For physical devices, ensure your phone and computer are on the same network
- Check firewall settings

### Issue: Metro bundler errors
- **Solution:** Clear cache and restart:
  ```bash
  npm start -- --clear
  ```

### Issue: Module not found errors
- **Solution:** Reinstall dependencies:
  ```bash
  rm -rf node_modules
  npm install
  ```

### Issue: Location permissions not working
- **Solution:** 
  - For Android: Check app permissions in device settings
  - For iOS: Check location permissions in device settings
  - Make sure location services are enabled on your device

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
- Make sure your backend server is running before testing the app
- All authentication is handled via JWT tokens stored in AsyncStorage
- Location services require device permissions

