import React from 'react';
import { Link } from 'react-router-dom';
import { APP_CONFIG } from '../config/app';

const AboutUs = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">About {APP_CONFIG.name}</h1>
          <p className="text-xl text-primary-100">
            Connecting customers with trusted service providers across India
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Our Story */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
          <div className="bg-white rounded-lg shadow-md p-8">
            <p className="text-gray-700 text-lg leading-relaxed mb-4">
              {APP_CONFIG.name} was founded with a simple yet powerful vision: to make finding and booking 
              quality services as easy as ordering food online. We recognized that in today's fast-paced world, 
              people need quick, reliable access to service providers in their local area.
            </p>
            <p className="text-gray-700 text-lg leading-relaxed mb-4">
              Starting as a small platform, we've grown into a comprehensive marketplace that connects thousands 
              of customers with verified service providers across various categories including plumbing, electrical, 
              cleaning, carpentry, painting, salon services, and more.
            </p>
            <p className="text-gray-700 text-lg leading-relaxed">
              Our mission is to bridge the gap between service seekers and providers, ensuring transparency, 
              quality, and convenience in every interaction. We believe that everyone deserves access to reliable, 
              professional services at their fingertips.
            </p>
          </div>
        </section>

        {/* Our Mission */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
          <div className="bg-white rounded-lg shadow-md p-8">
            <p className="text-gray-700 text-lg leading-relaxed mb-4">
              To revolutionize the service industry by creating a seamless, transparent, and trustworthy platform 
              that empowers both customers and service providers. We aim to:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 text-lg">
              <li>Provide customers with easy access to verified, quality service providers</li>
              <li>Enable service providers to grow their business and reach more customers</li>
              <li>Ensure transparency through reviews, ratings, and clear pricing</li>
              <li>Maintain the highest standards of service quality and customer satisfaction</li>
              <li>Support local businesses and contribute to the growth of the service economy</li>
            </ul>
          </div>
        </section>

        {/* Our Values */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Values</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-4xl mb-4">🤝</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Trust & Transparency</h3>
              <p className="text-gray-600">
                We believe in building trust through transparency. Every service provider is verified, 
                and every transaction is transparent.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-4xl mb-4">⭐</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Quality First</h3>
              <p className="text-gray-600">
                Quality is at the heart of everything we do. We ensure that only verified, 
                professional service providers join our platform.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-4xl mb-4">💡</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Innovation</h3>
              <p className="text-gray-600">
                We continuously innovate to improve user experience and make service booking 
                more convenient and efficient.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-4xl mb-4">❤️</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Customer Focus</h3>
              <p className="text-gray-600">
                Our customers are our priority. We listen, learn, and adapt to provide the 
                best possible experience.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">How It Works</h2>
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-xl mr-4">
                  1
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Browse Services</h3>
                  <p className="text-gray-600">
                    Search for services by category or location. Browse through verified service providers 
                    and read reviews from other customers.
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-xl mr-4">
                  2
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Book Your Service</h3>
                  <p className="text-gray-600">
                    Select your preferred service provider, choose a convenient time, and book your service 
                    with just a few clicks.
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-xl mr-4">
                  3
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Get Service Done</h3>
                  <p className="text-gray-600">
                    Our verified service provider will arrive at your location at the scheduled time 
                    and complete the service professionally.
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-xl mr-4">
                  4
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Rate & Review</h3>
                  <p className="text-gray-600">
                    After service completion, share your experience through ratings and reviews 
                    to help others make informed decisions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-lg shadow-lg p-8 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Join Us Today</h2>
          <p className="text-xl text-primary-100 mb-6">
            Whether you're looking for services or want to offer your expertise, we're here to help.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/register/customer"
              className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-all transform hover:scale-105"
            >
              Sign Up as Customer
            </Link>
            <Link
              to="/register/provider"
              className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-all transform hover:scale-105"
            >
              Become a Provider
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutUs;

