const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Import database and routes
const { testConnection, closeConnection } = require('./config/database');
const tireRoutes = require('./routes/tireRoutes');

// Create Express app
const app = express();

// Environment variables
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With']
};
app.use(cors(corsOptions));

// Logging middleware
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.url} - ${new Date().toISOString()}`);
  next();
});

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const dbStatus = await testConnection();
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      environment: NODE_ENV,
      database: dbStatus ? 'Connected' : 'Disconnected',
      service: 'Tire Store API',
      version: '1.0.0'
    });
  } catch (error) {
    res.status(503).json({
      status: 'Service Unavailable',
      timestamp: new Date().toISOString(),
      database: 'Error',
      error: error.message
    });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Tire Store API',
    version: '1.0.0',
    status: 'Running',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/health',
      tires: '/api/tires',
      docs: '/api/docs'
    }
  });
});

// API routes
app.use('/api/tires', tireRoutes);

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'Tire Store API Documentation',
    version: '1.0.0',
    baseUrl: `/api/tires`,
    endpoints: [
      {
        method: 'GET',
        path: '/',
        description: 'Get all tires',
        example: '/api/tires'
      },
      {
        method: 'GET',
        path: '/search',
        description: 'Search tires with query parameters',
        parameters: ['query', 'size', 'brands'],
        example: '/api/tires/search?query=michelin&size=195/65R15&brands=Michelin,Bridgestone'
      },
      {
        method: 'GET',
        path: '/stats',
        description: 'Get tire statistics',
        example: '/api/tires/stats'
      },
      {
        method: 'GET',
        path: '/brands',
        description: 'Get all unique brands',
        example: '/api/tires/brands'
      },
      {
        method: 'GET',
        path: '/low-stock',
        description: 'Get low stock tires',
        parameters: ['threshold'],
        example: '/api/tires/low-stock?threshold=3'
      },
      {
        method: 'GET',
        path: '/size/:size',
        description: 'Search tires by size',
        example: '/api/tires/size/195/65R15'
      },
      {
        method: 'GET',
        path: '/brand/:brand',
        description: 'Search tires by brand',
        example: '/api/tires/brand/Michelin'
      },
      {
        method: 'POST',
        path: '/brands',
        description: 'Get tires by multiple brands',
        body: { brands: ['Michelin', 'Bridgestone'] },
        example: '/api/tires/brands'
      },
      {
        method: 'GET',
        path: '/:id',
        description: 'Get tire by ID',
        example: '/api/tires/1'
      },
      {
        method: 'POST',
        path: '/',
        description: 'Create new tire',
        body: { brand: 'string', size: 'string', model: 'string', price: 'number', stock: 'number' },
        example: '/api/tires'
      },
      {
        method: 'PUT',
        path: '/:id',
        description: 'Update tire by ID',
        body: { brand: 'string', size: 'string', model: 'string', price: 'number', stock: 'number' },
        example: '/api/tires/1'
      },
      {
        method: 'DELETE',
        path: '/:id',
        description: 'Delete tire by ID',
        example: '/api/tires/1'
      }
    ]
  });
});

// 404 handler
// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString()
  });
});


// Global error handling middleware
app.use((error, req, res, next) => {
  console.error('Global Error Handler:', error);
  
  // Handle specific error types
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format',
      timestamp: new Date().toISOString()
    });
  }
  
  if (error.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request entity too large',
      timestamp: new Date().toISOString()
    });
  }
  
  // Generic error response
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: NODE_ENV === 'development' ? error.message : 'Something went wrong',
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown handling
const gracefulShutdown = async (signal) => {
  console.log(`Received ${signal}. Starting graceful shutdown...`);
  
  // Close database connections
  await closeConnection();
  
  // Close server
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
  
  // Force close after 10 seconds
  setTimeout(() => {
    console.error('Forcefully shutting down');
    process.exit(1);
  }, 10000);
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const server = app.listen(PORT, async () => {
  console.log(`
🚀 Tire Store API Server Started!
📋 Environment: ${NODE_ENV}
🌐 Server: http://localhost:${PORT}
🏥 Health Check: http://localhost:${PORT}/health
📚 API Docs: http://localhost:${PORT}/api/docs
🛞 Tires API: http://localhost:${PORT}/api/tires
📅 Started at: ${new Date().toISOString()}
  `);
  
  // Test database connection on startup
  try {
    const dbConnected = await testConnection();
    if (dbConnected) {
      console.log('✅ Database connection verified');
    } else {
      console.warn('⚠️  Database connection failed during startup');
    }
  } catch (error) {
    console.error('❌ Database connection error on startup:', error.message);
  }
});

// Handle server errors
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
  } else {
    console.error('❌ Server error:', error);
  }
  process.exit(1);
});

module.exports = app;