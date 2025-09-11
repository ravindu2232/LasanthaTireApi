const express = require('express');
const TireController = require('../controllers/tireController');

const router = express.Router();

// Middleware to log API requests
router.use((req, res, next) => {
  console.log(`🚀 ${req.method} ${req.originalUrl} - ${new Date().toISOString()}`);
  next();
});

// GET /api/tires - Get all tires
router.get('/', TireController.getAllTires);

// GET /api/tires/search - Search tires with query parameters
// Query params: query, size, brands (comma-separated)
// Example: /api/tires/search?query=michelin&size=195/65R15&brands=Michelin,Bridgestone
router.get('/search', TireController.searchTires);

// GET /api/tires/stats - Get tire statistics
router.get('/stats', TireController.getTireStats);

// GET /api/tires/brands - Get all unique brands
router.get('/brands', TireController.getBrands);

// GET /api/tires/low-stock - Get low stock tires
// Query params: threshold (default: 5)
// Example: /api/tires/low-stock?threshold=3
router.get('/low-stock', TireController.getLowStock);

// GET /api/tires/size/:size - Search tires by size
// Example: /api/tires/size/195/65R15
router.get('/size/:size', TireController.searchTiresBySize);

// GET /api/tires/brand/:brand - Search tires by brand
// Example: /api/tires/brand/Michelin
router.get('/brand/:brand', TireController.searchTiresByBrand);

// POST /api/tires/brands - Get tires by multiple brands
// Body: { brands: ["Michelin", "Bridgestone"] }
router.post('/brands', TireController.getTiresByBrands);

// GET /api/tires/:id - Get tire by ID
router.get('/:id', TireController.getTireById);

// POST /api/tires - Create new tire
// Body: { brand, size, model, description, condition, price, stock, image, ... }
router.post('/', TireController.createTire);

// PUT /api/tires/:id - Update tire by ID
// Body: { brand, size, model, description, condition, price, stock, image, ... }
router.put('/:id', TireController.updateTire);

// DELETE /api/tires/:id - Delete tire by ID
router.delete('/:id', TireController.deleteTire);

// Error handling middleware for this router
router.use((error, req, res, next) => {
  console.error('🚨 Route Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error in tire routes',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;