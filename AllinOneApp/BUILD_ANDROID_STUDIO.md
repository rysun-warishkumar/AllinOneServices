# Building and Running from Android Studio

Yes, you can build and run the app directly from Android Studio! This creates a development build that doesn't require Expo Go.

## Method 1: Using Expo Development Build (Recommended)

This creates a native Android build that you can run from Android Studio.

### Step 1: Generate Native Android Project

```bash
cd "D:\Warish\Learning React\AllinOneServices\AllinOneApp"
npx expo prebuild --platform android
```

This will create an `android` folder with the native Android project.

### Step 2: Open in Android Studio

1. Open **Android Studio**
2. Click **File > Open**
3. Navigate to: `D:\Warish\Learning React\AllinOneServices\AllinOneApp\android`
4. Click **OK**

### Step 3: Build and Run

1. Wait for Android Studio to sync and index the project
2. Make sure your Android emulator is running
3. Click the **Run** button (green play icon) or press `Shift + F10`
4. Select your emulator from the device list
5. The app will build and install automatically

## Method 2: Using Expo Run Command

This is simpler and handles everything automatically:

```bash
cd "D:\Warish\Learning React\AllinOneServices\AllinOneApp"
npx expo run:android
```

This will:
- Generate the native Android project (if needed)
- Build the app
- Install it on your emulator
- Launch the app

## Prerequisites

1. **Android Studio** installed
2. **Android SDK** configured
3. **Android Emulator** set up
4. **Backend server** running on `localhost:5000`

## Troubleshooting

### Issue: "SDK location not found"

**Solution:**
1. In Android Studio, go to **File > Project Structure**
2. Set the **Android SDK location**
3. Or set environment variable: `ANDROID_HOME`

### Issue: Build fails

**Solution:**
1. Clean the project: **Build > Clean Project**
2. Rebuild: **Build > Rebuild Project**
3. Invalidate caches: **File > Invalidate Caches / Restart**

### Issue: Gradle sync fails

**Solution:**
1. Check your internet connection (Gradle downloads dependencies)
2. Update Gradle wrapper if needed
3. Check `android/gradle/wrapper/gradle-wrapper.properties`

## Notes

- The first build may take 5-10 minutes
- Subsequent builds are faster
- You can edit native code in Android Studio if needed
- Hot reload still works when you run `npx expo start` in a separate terminal

