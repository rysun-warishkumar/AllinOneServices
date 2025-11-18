import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking } from 'react-native';

const ContactScreen = () => {
  const handleCall = (phone) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleEmail = (email) => {
    Linking.openURL(`mailto:${email}`);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Contact Us</Text>
        <Text style={styles.subtitle}>We're here to help!</Text>

        <View style={styles.contactCard}>
          <Text style={styles.contactIcon}>📞</Text>
          <Text style={styles.contactLabel}>Phone</Text>
          <TouchableOpacity onPress={() => handleCall('+91-1234567890')}>
            <Text style={styles.contactValue}>+91-1234567890</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.contactCard}>
          <Text style={styles.contactIcon}>📧</Text>
          <Text style={styles.contactLabel}>Email</Text>
          <TouchableOpacity onPress={() => handleEmail('support@allinoneservices.com')}>
            <Text style={styles.contactValue}>support@allinoneservices.com</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.contactCard}>
          <Text style={styles.contactIcon}>📍</Text>
          <Text style={styles.contactLabel}>Address</Text>
          <Text style={styles.contactValue}>
            123 Service Street{'\n'}
            City, State 123456{'\n'}
            India
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  contactCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
  },
  contactIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  contactLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  contactValue: {
    fontSize: 14,
    color: '#4F46E5',
    textAlign: 'center',
  },
});

export default ContactScreen;

