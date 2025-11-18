import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import { serviceService } from '../../services/serviceService';
import { bookingService } from '../../services/bookingService';
import DateTimePicker from '@react-native-community/datetimepicker';

const ServiceDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { selectedLocation } = useLocation();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingData, setBookingData] = useState({
    booking_time: new Date(),
    address: '',
    special_requirements: '',
    payment_method: 'cash',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadService();
  }, []);

  const loadService = async () => {
    try {
      setLoading(true);
      const response = await serviceService.getById(route.params.id);
      setService(response.data?.service);
    } catch (error) {
      Alert.alert('Error', 'Failed to load service details');
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to book a service', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => navigation.navigate('Login') },
      ]);
      return;
    }
    setShowBookingModal(true);
  };

  const handleBookingSubmit = async () => {
    if (!bookingData.address) {
      Alert.alert('Error', 'Please enter your address');
      return;
    }

    setSubmitting(true);
    try {
      const bookingPayload = {
        service_id: service.id,
        booking_time: bookingData.booking_time.toISOString(),
        address: bookingData.address,
        special_requirements: bookingData.special_requirements,
        payment_method: bookingData.payment_method,
      };

      const response = await bookingService.create(bookingPayload);
      
      if (response.success) {
        Alert.alert('Success', 'Booking created successfully!', [
          {
            text: 'OK',
            onPress: () => {
              setShowBookingModal(false);
              navigation.navigate('MyBookings');
            },
          },
        ]);
      } else {
        Alert.alert('Error', response.message || 'Failed to create booking');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create booking');
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryIcon = (categoryName) => {
    const icons = {
      "Women's Salon & Spa": '💇‍♀️',
      "Men's Salon & Spa": '💇‍♂️',
      'Cleaning': '🧹',
      'Electrician': '⚡',
      'Plumber': '🔧',
      'Carpenter': '🪚',
      'Home Painting': '🎨',
      'AC & Appliance Repair': '❄️',
    };
    return icons[categoryName] || '🔨';
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!service) {
    return (
      <View style={styles.centerContainer}>
        <Text>Service not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {service.image_url ? (
        <Image source={{ uri: service.image_url }} style={styles.headerImage} />
      ) : (
        <View style={styles.headerImagePlaceholder}>
          <Text style={styles.headerImageIcon}>
            {getCategoryIcon(service.service_category)}
          </Text>
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.serviceName}>{service.service_name}</Text>
        <Text style={styles.serviceCategory}>{service.service_category}</Text>
        <Text style={styles.price}>₹{service.price}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{service.description}</Text>
        </View>

        <TouchableOpacity style={styles.bookButton} onPress={handleBookNow}>
          <Text style={styles.bookButtonText}>Book Now</Text>
        </TouchableOpacity>
      </View>

      {/* Booking Modal */}
      <Modal
        visible={showBookingModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowBookingModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Book Service</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Date & Time</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text>{bookingData.booking_time.toLocaleString()}</Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={bookingData.booking_time}
                  mode="datetime"
                  display="default"
                  onChange={(event, date) => {
                    setShowDatePicker(false);
                    if (date) {
                      setBookingData({ ...bookingData, booking_time: date });
                    }
                  }}
                />
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Address *</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Enter your address"
                value={bookingData.address}
                onChangeText={(text) =>
                  setBookingData({ ...bookingData, address: text })
                }
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Special Requirements</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Any special requirements..."
                value={bookingData.special_requirements}
                onChangeText={(text) =>
                  setBookingData({ ...bookingData, special_requirements: text })
                }
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Payment Method</Text>
              <View style={styles.paymentOptions}>
                {['cash', 'dummy'].map((method) => (
                  <TouchableOpacity
                    key={method}
                    style={[
                      styles.paymentOption,
                      bookingData.payment_method === method &&
                        styles.paymentOptionActive,
                    ]}
                    onPress={() =>
                      setBookingData({ ...bookingData, payment_method: method })
                    }
                  >
                    <Text
                      style={[
                        styles.paymentOptionText,
                        bookingData.payment_method === method &&
                          styles.paymentOptionTextActive,
                      ]}
                    >
                      {method === 'cash' ? 'Cash on Service' : 'Dummy Payment'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowBookingModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={handleBookingSubmit}
                disabled={submitting}
              >
                <Text style={styles.submitButtonText}>
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerImage: {
    width: '100%',
    height: 250,
    backgroundColor: '#f0f0f0',
  },
  headerImagePlaceholder: {
    width: '100%',
    height: 250,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerImageIcon: {
    fontSize: 80,
    opacity: 0.5,
  },
  content: {
    padding: 20,
  },
  serviceName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  serviceCategory: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4F46E5',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  bookButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    textAlignVertical: 'top',
  },
  paymentOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentOption: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  paymentOptionActive: {
    borderColor: '#4F46E5',
    backgroundColor: '#eef2ff',
  },
  paymentOptionText: {
    fontSize: 14,
    color: '#666',
  },
  paymentOptionTextActive: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#4F46E5',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ServiceDetailScreen;

