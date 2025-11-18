import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider } from './src/context/AuthContext';
import { LocationProvider } from './src/context/LocationContext';

// Auth Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterTypeScreen from './src/screens/auth/RegisterTypeScreen';
import RegisterCustomerScreen from './src/screens/auth/RegisterCustomerScreen';
import RegisterProviderScreen from './src/screens/auth/RegisterProviderScreen';

// Customer Screens
import CustomerHomeScreen from './src/screens/customer/HomeScreen';
import ServicesScreen from './src/screens/customer/ServicesScreen';
import ServiceDetailScreen from './src/screens/customer/ServiceDetailScreen';
import MyBookingsScreen from './src/screens/customer/MyBookingsScreen';
import CustomerProfileScreen from './src/screens/customer/ProfileScreen';
import PaymentScreen from './src/screens/customer/PaymentScreen';

// Provider Screens
import ProviderDashboardScreen from './src/screens/provider/DashboardScreen';
import ProviderBookingsScreen from './src/screens/provider/BookingsScreen';
import ProviderProfileScreen from './src/screens/provider/ProfileScreen';

// Common Screens
import AboutScreen from './src/screens/common/AboutScreen';
import ContactScreen from './src/screens/common/ContactScreen';
import TermsScreen from './src/screens/common/TermsScreen';
import PrivacyScreen from './src/screens/common/PrivacyScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState('Login');

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userData = await AsyncStorage.getItem('user');
      
      if (token && userData) {
        const user = JSON.parse(userData);
        if (user.user_type === 'customer') {
          setInitialRoute('CustomerHome');
        } else if (user.user_type === 'provider') {
          setInitialRoute('ProviderDashboard');
        } else {
          setInitialRoute('Login');
        }
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return null; // You can add a loading screen here
  }

  return (
    <AuthProvider>
      <LocationProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <Stack.Navigator 
            initialRouteName={initialRoute}
            screenOptions={{
              headerStyle: {
                backgroundColor: '#4F46E5',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          >
            {/* Auth Screens */}
            <Stack.Screen 
              name="Login" 
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="RegisterType" 
              component={RegisterTypeScreen}
              options={{ title: 'Choose Registration Type' }}
            />
            <Stack.Screen 
              name="RegisterCustomer" 
              component={RegisterCustomerScreen}
              options={{ title: 'Register as Customer' }}
            />
            <Stack.Screen 
              name="RegisterProvider" 
              component={RegisterProviderScreen}
              options={{ title: 'Register as Provider' }}
            />

            {/* Customer Screens */}
            <Stack.Screen 
              name="CustomerHome" 
              component={CustomerHomeScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Services" 
              component={ServicesScreen}
              options={{ title: 'Services' }}
            />
            <Stack.Screen 
              name="ServiceDetail" 
              component={ServiceDetailScreen}
              options={{ title: 'Service Details' }}
            />
            <Stack.Screen 
              name="MyBookings" 
              component={MyBookingsScreen}
              options={{ title: 'My Bookings' }}
            />
            <Stack.Screen 
              name="CustomerProfile" 
              component={CustomerProfileScreen}
              options={{ title: 'My Profile' }}
            />
            <Stack.Screen 
              name="Payment" 
              component={PaymentScreen}
              options={{ title: 'Payment' }}
            />

            {/* Provider Screens */}
            <Stack.Screen 
              name="ProviderDashboard" 
              component={ProviderDashboardScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="ProviderBookings" 
              component={ProviderBookingsScreen}
              options={{ title: 'My Bookings' }}
            />
            <Stack.Screen 
              name="ProviderProfile" 
              component={ProviderProfileScreen}
              options={{ title: 'My Profile' }}
            />

            {/* Common Screens */}
            <Stack.Screen 
              name="About" 
              component={AboutScreen}
              options={{ title: 'About Us' }}
            />
            <Stack.Screen 
              name="Contact" 
              component={ContactScreen}
              options={{ title: 'Contact Us' }}
            />
            <Stack.Screen 
              name="Terms" 
              component={TermsScreen}
              options={{ title: 'Terms & Conditions' }}
            />
            <Stack.Screen 
              name="Privacy" 
              component={PrivacyScreen}
              options={{ title: 'Privacy Policy' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </LocationProvider>
    </AuthProvider>
  );
}

