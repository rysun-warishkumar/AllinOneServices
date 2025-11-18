import React from 'react';
import { APP_CONFIG } from '../config/app';

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Terms & Conditions</h1>
          <p className="text-xl text-primary-100">
            Please read these terms carefully before using our platform
          </p>
          <p className="text-sm text-primary-200 mt-2">Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-md p-8 md:p-12 space-y-8">
          {/* Introduction */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Introduction</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Welcome to {APP_CONFIG.name} ("we," "our," or "us"). These Terms and Conditions ("Terms") 
              govern your access to and use of our service marketplace platform, including our website, 
              mobile application, and related services (collectively, the "Platform").
            </p>
            <p className="text-gray-700 leading-relaxed">
              By accessing or using our Platform, you agree to be bound by these Terms. If you disagree 
              with any part of these Terms, you may not access or use our Platform.
            </p>
          </section>

          {/* Acceptance of Terms */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Acceptance of Terms</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              By creating an account, booking a service, or using any feature of our Platform, you 
              acknowledge that you have read, understood, and agree to be bound by these Terms and our 
              Privacy Policy.
            </p>
            <p className="text-gray-700 leading-relaxed">
              You must be at least 18 years old to use our Platform. By using our Platform, you represent 
              and warrant that you are at least 18 years of age and have the legal capacity to enter into 
              these Terms.
            </p>
          </section>

          {/* User Accounts */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. User Accounts</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              To access certain features of our Platform, you must create an account. You agree to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
              <li>Provide accurate, current, and complete information during registration</li>
              <li>Maintain and promptly update your account information</li>
              <li>Maintain the security of your account credentials</li>
              <li>Accept responsibility for all activities that occur under your account</li>
              <li>Notify us immediately of any unauthorized use of your account</li>
            </ul>
            <p className="text-gray-700 leading-relaxed">
              We reserve the right to suspend or terminate your account if you violate these Terms or 
              engage in any fraudulent, abusive, or illegal activity.
            </p>
          </section>

          {/* Service Bookings */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Service Bookings</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Our Platform connects customers with service providers. When you book a service:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
              <li>You enter into a direct contract with the service provider, not with us</li>
              <li>We act as an intermediary platform and are not a party to the service agreement</li>
              <li>Service providers are independent contractors, not our employees or agents</li>
              <li>We are not responsible for the quality, safety, or legality of services provided</li>
              <li>Pricing and service terms are set by individual service providers</li>
            </ul>
            <p className="text-gray-700 leading-relaxed">
              You agree to pay all fees associated with your bookings, including service fees and any 
              applicable taxes. Payment methods may include cash on delivery or online payment options.
            </p>
          </section>

          {/* Cancellation and Refunds */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Cancellation and Refunds</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Cancellation policies vary by service provider. General guidelines:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
              <li>Customers may cancel bookings subject to the provider's cancellation policy</li>
              <li>Refunds, if applicable, will be processed according to the provider's terms</li>
              <li>We may charge a cancellation fee as specified in our fee structure</li>
              <li>Service providers may cancel bookings with reasonable notice to customers</li>
            </ul>
            <p className="text-gray-700 leading-relaxed">
              For specific cancellation and refund policies, please refer to the service provider's 
              terms or contact our customer support.
            </p>
          </section>

          {/* Service Provider Terms */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Service Provider Terms</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              If you are a service provider using our Platform, you agree to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
              <li>Provide accurate information about your services, qualifications, and experience</li>
              <li>Maintain all necessary licenses, permits, and insurance required for your services</li>
              <li>Deliver services in a professional, timely, and satisfactory manner</li>
              <li>Comply with all applicable laws and regulations</li>
              <li>Pay all applicable fees and commissions to us</li>
              <li>Respond promptly to customer inquiries and booking requests</li>
            </ul>
            <p className="text-gray-700 leading-relaxed">
              We reserve the right to verify your credentials and may suspend or remove your account 
              if you fail to meet our standards or violate these Terms.
            </p>
          </section>

          {/* Reviews and Ratings */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Reviews and Ratings</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Users may submit reviews and ratings for services. You agree that:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
              <li>Reviews must be honest, accurate, and based on actual experience</li>
              <li>Reviews must not contain defamatory, offensive, or illegal content</li>
              <li>We reserve the right to remove reviews that violate our policies</li>
              <li>Reviews are the opinions of users and do not reflect our views</li>
            </ul>
          </section>

          {/* Intellectual Property */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Intellectual Property</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              All content on our Platform, including text, graphics, logos, images, and software, is 
              the property of {APP_CONFIG.name} or its licensors and is protected by copyright, trademark, 
              and other intellectual property laws.
            </p>
            <p className="text-gray-700 leading-relaxed">
              You may not reproduce, distribute, modify, or create derivative works from our Platform 
              content without our express written permission.
            </p>
          </section>

          {/* Limitation of Liability */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Limitation of Liability</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              To the maximum extent permitted by law:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
              <li>We provide the Platform "as is" without warranties of any kind</li>
              <li>We are not liable for any damages arising from your use of the Platform</li>
              <li>We are not responsible for disputes between customers and service providers</li>
              <li>Our total liability shall not exceed the amount you paid us in the past 12 months</li>
            </ul>
          </section>

          {/* Indemnification */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Indemnification</h2>
            <p className="text-gray-700 leading-relaxed">
              You agree to indemnify and hold harmless {APP_CONFIG.name}, its officers, directors, 
              employees, and agents from any claims, damages, losses, liabilities, and expenses 
              (including legal fees) arising from your use of the Platform, violation of these Terms, 
              or infringement of any rights of another party.
            </p>
          </section>

          {/* Modifications to Terms */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Modifications to Terms</h2>
            <p className="text-gray-700 leading-relaxed">
              We reserve the right to modify these Terms at any time. We will notify users of material 
              changes by posting the updated Terms on our Platform. Your continued use of the Platform 
              after such modifications constitutes acceptance of the updated Terms.
            </p>
          </section>

          {/* Governing Law */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Governing Law</h2>
            <p className="text-gray-700 leading-relaxed">
              These Terms shall be governed by and construed in accordance with the laws of India. 
              Any disputes arising from these Terms or your use of the Platform shall be subject to 
              the exclusive jurisdiction of the courts in Mumbai, Maharashtra, India.
            </p>
          </section>

          {/* Contact Information */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">13. Contact Us</h2>
            <p className="text-gray-700 leading-relaxed">
              If you have any questions about these Terms, please contact us at:
            </p>
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-gray-700"><strong>Email:</strong> legal@allinoneservices.com</p>
              <p className="text-gray-700"><strong>Phone:</strong> +91 1800-XXX-XXXX</p>
              <p className="text-gray-700"><strong>Address:</strong> 123 Service Street, Mumbai, Maharashtra 400001, India</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;

