import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

const TermsScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Terms & Conditions</Text>
        <Text style={styles.lastUpdated}>Last updated: {new Date().toLocaleDateString()}</Text>

        <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
        <Text style={styles.paragraph}>
          By accessing and using AllinOne Services, you accept and agree to be bound by the terms
          and provision of this agreement.
        </Text>

        <Text style={styles.sectionTitle}>2. Service Booking</Text>
        <Text style={styles.paragraph}>
          When you book a service through our platform, you agree to provide accurate information
          and to pay the service charges as specified.
        </Text>

        <Text style={styles.sectionTitle}>3. Cancellation Policy</Text>
        <Text style={styles.paragraph}>
          Services can be cancelled up to 24 hours before the scheduled time. Cancellation fees
          may apply as per our policy.
        </Text>

        <Text style={styles.sectionTitle}>4. Payment Terms</Text>
        <Text style={styles.paragraph}>
          Payment can be made through cash on service, online payment, or other methods as
          specified. All payments are final unless otherwise stated.
        </Text>

        <Text style={styles.sectionTitle}>5. Service Provider Responsibilities</Text>
        <Text style={styles.paragraph}>
          Service providers are responsible for delivering quality services as described. We act
          as an intermediary platform connecting customers with service providers.
        </Text>

        <Text style={styles.sectionTitle}>6. Limitation of Liability</Text>
        <Text style={styles.paragraph}>
          AllinOne Services shall not be liable for any indirect, incidental, special, or
          consequential damages arising from the use of our platform.
        </Text>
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
  lastUpdated: {
    fontSize: 12,
    color: '#999',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
    marginBottom: 16,
  },
});

export default TermsScreen;

