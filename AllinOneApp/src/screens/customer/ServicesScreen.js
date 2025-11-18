import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Image,
  RefreshControl,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useLocation } from '../../context/LocationContext';
import { serviceService } from '../../services/serviceService';

const ServicesScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { selectedLocation } = useLocation();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState(route.params?.search || '');

  useEffect(() => {
    loadServices();
  }, [route.params?.category, selectedLocation]);

  const loadServices = async () => {
    try {
      setLoading(true);
      const params = {};
      
      if (route.params?.category) {
        params.service_category = route.params.category;
      }
      
      if (selectedLocation) {
        params.city = selectedLocation.city;
        params.state = selectedLocation.state;
      }
      
      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await serviceService.getAll(params);
      setServices(response.data?.services || []);
    } catch (error) {
      console.error('Error loading services:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadServices();
    setRefreshing(false);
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

  const renderService = ({ item }) => (
    <TouchableOpacity
      style={styles.serviceCard}
      onPress={() => navigation.navigate('ServiceDetail', { id: item.id })}
    >
      {item.image_url ? (
        <Image source={{ uri: item.image_url }} style={styles.serviceImage} />
      ) : (
        <View style={styles.serviceImagePlaceholder}>
          <Text style={styles.serviceImageIcon}>
            {getCategoryIcon(item.service_category)}
          </Text>
        </View>
      )}
      <View style={styles.serviceInfo}>
        <Text style={styles.serviceName}>{item.service_name}</Text>
        <Text style={styles.serviceDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.serviceFooter}>
          <Text style={styles.servicePrice}>₹{item.price}</Text>
          <TouchableOpacity
            style={styles.bookButton}
            onPress={() => navigation.navigate('ServiceDetail', { id: item.id })}
          >
            <Text style={styles.bookButtonText}>Book Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search services..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={loadServices}
        />
        <TouchableOpacity style={styles.searchButton} onPress={loadServices}>
          <Text style={styles.searchIcon}>🔍</Text>
        </TouchableOpacity>
      </View>

      {loading && services.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text>Loading services...</Text>
        </View>
      ) : services.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No services found</Text>
        </View>
      ) : (
        <FlatList
          data={services}
          renderItem={renderService}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  searchButton: {
    marginLeft: 8,
    padding: 12,
    backgroundColor: '#4F46E5',
    borderRadius: 8,
    justifyContent: 'center',
  },
  searchIcon: {
    fontSize: 20,
  },
  listContent: {
    padding: 16,
  },
  serviceCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  serviceImage: {
    width: 120,
    height: 120,
    backgroundColor: '#f0f0f0',
  },
  serviceImagePlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceImageIcon: {
    fontSize: 48,
    opacity: 0.5,
  },
  serviceInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  serviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  servicePrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4F46E5',
  },
  bookButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
});

export default ServicesScreen;

