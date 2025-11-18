// Script to check and fix version mismatches
const { execSync } = require('child_process');

console.log('Checking for version mismatches...\n');

try {
  // Use expo install to ensure compatible versions
  const packages = [
    '@react-navigation/native',
    '@react-navigation/native-stack',
    '@react-navigation/bottom-tabs',
    'react-native-screens',
    'react-native-safe-area-context',
    'react-native-gesture-handler',
    '@react-native-async-storage/async-storage',
    'expo-location',
    'expo-image-picker',
    '@expo/vector-icons',
    '@react-native-community/datetimepicker',
    '@react-native-picker/picker'
  ];

  console.log('Installing packages with Expo-compatible versions...\n');
  
  packages.forEach(pkg => {
    try {
      console.log(`Installing ${pkg}...`);
      execSync(`npx expo install ${pkg}`, { stdio: 'inherit' });
    } catch (error) {
      console.error(`Error installing ${pkg}:`, error.message);
    }
  });

  console.log('\n✅ Version check complete!');
} catch (error) {
  console.error('Error:', error.message);
}

