import React from 'react';
import { Link } from 'react-router-dom';
import { APP_CONFIG } from '../config/app';
import { useAuth } from '../context/AuthContext';

const Footer = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-gray-300 dark:text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo Section */}
          <div>
            <Link to="/" className="flex items-center mb-4">
              <span className="text-2xl font-bold text-white">
                {APP_CONFIG.name}
              </span>
            </Link>
            <p className="text-sm text-gray-400">
              Your one-stop marketplace for all services. Connect with trusted service providers in your area.
            </p>
          </div>

          {/* Important Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  Browse Services
                </Link>
              </li>
              {/* Show "Become a Provider" only for logged-in customers */}
              {isAuthenticated && user?.user_type === 'customer' && (
                <li>
                  <Link to="/register/provider" className="hover:text-white transition-colors">
                    Become a Provider
                  </Link>
                </li>
              )}
              {/* Show "Sign Up as Customer" only for non-authenticated users */}
              {!isAuthenticated && (
                <li>
                  <Link to="/register/customer" className="hover:text-white transition-colors">
                    Sign Up as Customer
                  </Link>
                </li>
              )}
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start">
                <span className="mr-2">📧</span>
                <span>support@allinoneservices.com</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">📞</span>
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">📍</span>
                <span>123 Service Street, City, State 12345</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">🕒</span>
                <span>Mon - Fri: 9:00 AM - 6:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} {APP_CONFIG.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

