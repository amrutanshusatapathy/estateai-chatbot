/**
 * Database Configuration
 * Manages connection to database and data access
 */

// Mock database mode - using in-memory data for demo
const properties = [
  {
    id: 'prop_001',
    title: 'Luxury 3 BHK Apartment',
    type: 'apartment',
    bedrooms: 3,
    bathrooms: 2,
    area: 1450,
    price: 7800000,
    rentalPrice: null,
    currency: 'INR',
    location: 'Sector 22, Chandigarh',
    city: 'Chandigarh',
    latitude: 30.7453,
    longitude: 76.7883,
    description: 'Beautiful modern apartment in a premium location with excellent amenities',
    amenities: ['Pool', 'Gym', 'Security', 'Parking', 'Garden'],
    images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80'],
    rating: 4.8,
    reraRegistered: true,
    reraNumber: 'RERA/CH/P-123/456',
    listingType: 'buy',
    status: 'active',
    agent: { name: 'Raj Kumar', phone: '+91-98765-43210', email: 'raj@estateai.com' },
    createdAt: new Date('2024-01-15')
  },
  {
    id: 'prop_002',
    title: 'Furnished 2 BHK Flat',
    type: 'flat',
    bedrooms: 2,
    bathrooms: 2,
    area: 1100,
    price: null,
    rentalPrice: 18000,
    currency: 'INR',
    location: 'Model Town, Ludhiana',
    city: 'Ludhiana',
    latitude: 30.9010,
    longitude: 75.8573,
    description: 'Fully furnished flat in Model Town with all modern utilities',
    amenities: ['Furnished', 'AC', 'WiFi', 'Parking', 'Water Supply'],
    images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80'],
    rating: 4.5,
    reraRegistered: true,
    reraNumber: 'RERA/LU/P-789/012',
    listingType: 'rent',
    status: 'active',
    agent: { name: 'Priya Singh', phone: '+91-98765-54321', email: 'priya@estateai.com' },
    createdAt: new Date('2024-01-20')
  },
  {
    id: 'prop_003',
    title: '4 BHK Premium Villa',
    type: 'villa',
    bedrooms: 4,
    bathrooms: 3,
    area: 2800,
    price: 120000000,
    rentalPrice: null,
    currency: 'INR',
    location: 'Aerocity, Mohali',
    city: 'Mohali',
    latitude: 30.6449,
    longitude: 76.8235,
    description: 'Luxury villa perfect for investment with high appreciation potential',
    amenities: ['Pool', 'Garden', 'Gym', 'Home Theater', 'Security', 'Smart Home'],
    images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80'],
    rating: 4.9,
    reraRegistered: true,
    reraNumber: 'RERA/MO/P-345/678',
    listingType: 'invest',
    status: 'active',
    agent: { name: 'Vikram Patel', phone: '+91-98765-65432', email: 'vikram@estateai.com' },
    createdAt: new Date('2024-01-25')
  }
];

// In-memory visits tracker
const visits = [];

// In-memory users tracker
const users = [];

module.exports = {
  // Properties
  getAllProperties: () => properties,
  getPropertyById: (id) => properties.find(p => p.id === id),
  searchProperties: (filters) => {
    let results = properties;
    
    if (filters.city) {
      results = results.filter(p => p.city.toLowerCase().includes(filters.city.toLowerCase()));
    }
    if (filters.bedrooms) {
      results = results.filter(p => p.bedrooms >= parseInt(filters.bedrooms));
    }
    if (filters.minPrice && filters.maxPrice) {
      results = results.filter(p => {
        const price = p.price || p.rentalPrice * 12; // Convert rental to annual
        return price >= filters.minPrice && price <= filters.maxPrice;
      });
    }
    if (filters.type) {
      results = results.filter(p => p.type === filters.type);
    }
    if (filters.listingType) {
      results = results.filter(p => p.listingType === filters.listingType);
    }
    
    return results;
  },
  addProperty: (property) => {
    const newProperty = { ...property, id: `prop_${Date.now()}`, createdAt: new Date() };
    properties.push(newProperty);
    return newProperty;
  },

  // Visits
  getAllVisits: () => visits,
  scheduleVisit: (visit) => {
    const newVisit = { ...visit, id: `visit_${Date.now()}`, createdAt: new Date(), status: 'scheduled' };
    visits.push(newVisit);
    return newVisit;
  },
  getVisitsByUser: (userId) => visits.filter(v => v.userId === userId),

  // Users
  getAllUsers: () => users,
  getUserById: (id) => users.find(u => u.id === id),
  getUserByEmail: (email) => users.find(u => u.email === email),
  createUser: (user) => {
    const newUser = { ...user, id: `user_${Date.now()}`, createdAt: new Date() };
    users.push(newUser);
    return newUser;
  }
};
