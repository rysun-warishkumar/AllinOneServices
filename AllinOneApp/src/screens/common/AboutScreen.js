import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

const AboutScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>About AllinOne Services</Text>
        <Text style={styles.paragraph}>
          AllinOne Services is your one-stop solution for all home service needs.
          We connect customers with trusted service providers to make your life easier.
        </Text>
        <Text style={styles.paragraph}>
          Our platform offers a wide range of services including plumbing, electrical work,
          cleaning, carpentry, painting, appliance repair, and salon services.
        </Text>
        <Text style={styles.paragraph}>
          We are committed to providing quality services with convenience, reliability,
          and customer satisfaction at the heart of everything we do.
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
    marginBottom: 20,
  },
  paragraph: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 16,
  },
});

export default AboutScreen;

