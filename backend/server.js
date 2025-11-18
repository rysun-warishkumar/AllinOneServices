const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const { appName, port, frontendUrl } = require('./config/app');
const errorHandler = require('./middlewares/errorHandler');

// Import routes
const authRoutes = require('./routes/auth');
const serviceProviderRoutes = require('./routes/serviceProviders');
const serviceRoutes = require('./routes/services');
const bookingRoutes = require('./routes/bookings');
const reviewRoutes = require('./routes/reviews');
const categoryRoutes = require('./routes/categories');
const uploadRoutes = require('./routes/upload');

const app = express();

// Middleware
app.use(cors({
  origin: frontendUrl,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger configuration
const path = require('path');
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: `${appName} API Documentation`,
      version: '1.0.0',
      description: 'API documentation for AllinOne Services marketplace',
      contact: {
        name: 'API Support'
      }
    },
    servers: [
      {
        url: `http://localhost:${port}`,
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: [path.join(__dirname, './routes/*.js')]
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Routes
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: `Welcome to ${appName} API`,
    version: '1.0.0',
    documentation: '/api-docs'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/service-providers', serviceProviderRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/provider/services', require('./routes/providerServices'));
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wallet', require('./routes/wallet'));
app.use('/api/coupons', require('./routes/coupons'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/categories', categoryRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/notifications', require('./routes/notifications'));

// Serve uploaded files statically
app.use('/uploads', require('express').static(path.join(__dirname, 'uploads')));

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
app.listen(port, () => {
  console.log(`🚀 ${appName} server running on port ${port}`);
  console.log(`📚 API Documentation available at http://localhost:${port}/api-docs`);
});

module.exports = app;

