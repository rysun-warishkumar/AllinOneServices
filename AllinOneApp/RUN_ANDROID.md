# Running AllinOne Services App on Android Emulator

## Prerequisites

1. **Android Studio** installed with Android SDK
2. **Android Emulator** set up and running
3. **Node.js** (v14 or higher)
4. **Backend server** running on `localhost:5000`

## Step-by-Step Instructions

### Step 1: Ensure Backend Server is Running

Make sure your backend server is running on port 5000:
```bash
cd backend
npm start
```

The backend should be accessible at `http://localhost:5000`

### Step 2: Start Android Emulator

1. Open **Android Studio**
2. Click on **Device Manager** (or Tools > Device Manager)
3. Start an Android Virtual Device (AVD)
   - If you don't have one, create a new AVD:
     - Click "Create Device"
     - Select a device (e.g., Pixel 5)
     - Select a system image (e.g., Android 11 or higher)
     - Finish the setup
4. Click the **Play** button to start the emulator
5. Wait for the emulator to fully boot

### Step 3: Navigate to App Directory

```bash
cd "D:\Warish\Learning React\AllinOneServices\AllinOneApp"
```

### Step 4: Install Dependencies (First Time Only)

```bash
npm install
```

This will install all required packages including Expo and React Native dependencies.

### Step 5: Start Expo Development Server

```bash
npm start
```

Or directly run Android:

```bash
npm run android
```

This will:
- Start the Metro bundler
- Automatically detect the Android emulator
- Build and install the app on the emulator
- Launch the app

### Step 6: Wait for App to Load

- The first build may take a few minutes
- You'll see the Expo loading screen
- Then the app will launch automatically

## Troubleshooting

### Issue: "adb: command not found" or "Android SDK not found"

**Solution:**
1. Make sure Android Studio is installed
2. Add Android SDK to your PATH:
   - Windows: Add `%LOCALAPPDATA%\Android\Sdk\platform-tools` to PATH
   - Or set environment variable: `ANDROID_HOME` to your SDK path

### Issue: Emulator not detected

**Solution:**
1. Make sure the emulator is fully booted (wait for the home screen)
2. Check if adb can see the device:
   ```bash
   adb devices
   ```
3. If no devices shown, restart adb:
   ```bash
   adb kill-server
   adb start-server
   ```

### Issue: Cannot connect to backend API

**Solution:**
1. The API URL is automatically configured for Android emulator: `http://10.0.2.2:5000/api`
2. Make sure your backend server is running on `localhost:5000`
3. Check backend server logs to see if requests are coming through
4. If still not working, verify the backend is accessible:
   ```bash
   curl http://localhost:5000
   ```

### Issue: Metro bundler errors

**Solution:**
1. Clear cache and restart:
   ```bash
   npm start -- --clear
   ```
2. Or delete node_modules and reinstall:
   ```bash
   rm -rf node_modules
   npm install
   ```

### Issue: App crashes on startup

**Solution:**
1. Check the Metro bundler logs for errors
2. Check Android Studio Logcat for detailed error messages
3. Make sure all dependencies are installed:
   ```bash
   npm install
   ```

### Issue: "Unable to resolve module" errors

**Solution:**
1. Clear Metro bundler cache:
   ```bash
   npm start -- --clear
   ```
2. Restart the development server
3. If persists, reinstall dependencies

## Quick Commands Reference

```bash
# Navigate to app directory
cd "D:\Warish\Learning React\AllinOneServices\AllinOneApp"

# Install dependencies (first time)
npm install

# Start development server
npm start

# Start and run on Android emulator directly
npm run android

# Clear cache and start
npm start -- --clear

# Check if emulator is connected
adb devices
```

## Notes

- The app is configured to automatically use `http://10.0.2.2:5000/api` when running on Android emulator
- `10.0.2.2` is a special IP that Android emulator uses to access the host machine's localhost
- Make sure your backend server is running before starting the app
- The first build may take 3-5 minutes, subsequent builds are faster
- Hot reload is enabled - changes to code will automatically refresh the app

## Next Steps

Once the app is running:
1. Test login/registration
2. Browse services
3. Make a booking
4. Test provider features (if logged in as provider)

Enjoy developing! 🚀

