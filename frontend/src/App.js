import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import ScrollToTop from './components/ScrollToTop';
import ThemeToggle from './components/ThemeToggle';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import RegisterType from './pages/RegisterType';
import RegisterCustomer from './pages/RegisterCustomer';
import RegisterProvider from './pages/RegisterProvider';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import MyBookings from './pages/MyBookings';
import CustomerDashboard from './pages/CustomerDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import AboutUs from './pages/AboutUs';
import ContactUs from './pages/ContactUs';
import TermsAndConditions from './pages/TermsAndConditions';
import PrivacyPolicy from './pages/PrivacyPolicy';
import PaymentPage from './pages/PaymentPage';
import Cart from './pages/Cart';
import MultiServiceBooking from './pages/MultiServiceBooking';

// Admin Pages
import DashboardHome from './pages/admin/DashboardHome';
import CategoriesManagement from './pages/admin/CategoriesManagement';
import ServicesManagement from './pages/admin/ServicesManagement';
import BookingsManagement from './pages/admin/BookingsManagement';
import UsersManagement from './pages/admin/UsersManagement';
import UserDetails from './pages/admin/UserDetails';
import WalletsManagement from './pages/admin/WalletsManagement';
import CouponsManagement from './pages/admin/CouponsManagement';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';

function App() {
  return (
      <ThemeProvider>
        <AuthProvider>
          <LocationProvider>
            <CartProvider>
        <Router>
        <ScrollToTop />
        <ThemeToggle />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<RegisterType />} />
          <Route path="/register/customer" element={<RegisterCustomer />} />
          <Route path="/register/provider" element={<RegisterProvider />} />
          
          {/* Payment Page - Standalone (no layout) */}
          <Route
            path="/payment"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <PaymentPage />
              </ProtectedRoute>
            }
          />
          
          {/* Cart Page */}
          <Route path="/cart" element={<Cart />} />
          
          {/* Multi-Service Booking Page */}
          <Route
            path="/book"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <MultiServiceBooking />
              </ProtectedRoute>
            }
          />

          {/* Routes with Main Layout */}
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:id" element={<ServiceDetail />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/terms" element={<TermsAndConditions />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            
            <Route
              path="/customer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <MyBookings />
                </ProtectedRoute>
              }
            />
            
            {/* Wallet route redirects to dashboard wallet tab */}
            <Route
              path="/customer/wallet"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <Navigate to="/customer/dashboard?tab=wallet" replace />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/provider/dashboard"
              element={
                <ProtectedRoute allowedRoles={['provider']}>
                  <ProviderDashboard />
                </ProtectedRoute>
              }
            />
          </Route>
          
          {/* Admin Routes with AdminLayout */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<DashboardHome />} />
            <Route path="categories" element={<CategoriesManagement />} />
            <Route path="services" element={<ServicesManagement />} />
            <Route path="bookings" element={<BookingsManagement />} />
            <Route path="users" element={<UsersManagement />} />
            <Route path="users/:id" element={<UserDetails />} />
            <Route path="wallets" element={<WalletsManagement />} />
            <Route path="coupons" element={<CouponsManagement />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
            <Route path="" element={<Navigate to="/admin/dashboard" replace />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
        </Router>
          </CartProvider>
        </LocationProvider>
      </AuthProvider>
      </ThemeProvider>
  );
}

export default App;

