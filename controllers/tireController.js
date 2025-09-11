const Tire = require("../models/Tire");


// Response helper function
const sendResponse = (res, success, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success,
    message,
    data,
    timestamp: new Date().toISOString()
  });
};

// Error handler
const handleError = (res, error, customMessage = 'Internal server error') => {
  console.error('Controller Error:', error);
  return sendResponse(res, false, customMessage, null, 500);
};

class TireController {
  // Get all tires
  static async getAllTires(req, res) {
    try {
      const tires = await Tire.findAll();
      
      if (tires.length === 0) {
        return sendResponse(res, false, 'No tires found', [], 404);
      }
      
      return sendResponse(
        res, 
        true, 
        `Found ${tires.length} tire${tires.length !== 1 ? 's' : ''}`, 
        tires
      );
    } catch (error) {
      return handleError(res, error, 'Failed to fetch tires');
    }
  }

  // Get tire by ID
  static async getTireById(req, res) {
    try {
      const { id } = req.params;
      
      // Validate ID
      if (!id || isNaN(parseInt(id))) {
        return sendResponse(res, false, 'Invalid tire ID provided', null, 400);
      }
      
      const tire = await Tire.findById(parseInt(id));
      
      if (!tire) {
        return sendResponse(res, false, `No tire found with ID: ${id}`, null, 404);
      }
      
      return sendResponse(res, true, 'Tire found successfully', tire);
    } catch (error) {
      return handleError(res, error, 'Failed to fetch tire');
    }
  }

  // Search tires
  static async searchTires(req, res) {
    try {
      const { query, size, brands } = req.query;
      let tires = [];
      
      // If no search parameters provided, return all tires
      if (!query && !size && !brands) {
        tires = await Tire.findAll();
      }
      // Advanced search with size and brands
      else if (size || brands) {
        const brandArray = brands ? brands.split(',').map(b => b.trim()).filter(b => b) : [];
        tires = await Tire.advancedSearch(size, brandArray);
      }
      // General search
      else if (query) {
        tires = await Tire.search(query);
      }
      
      const message = tires.length === 0 
        ? 'No tires found matching search criteria' 
        : `Found ${tires.length} tire${tires.length !== 1 ? 's' : ''} matching search criteria`;
      
      return sendResponse(res, tires.length > 0, message, tires);
    } catch (error) {
      return handleError(res, error, 'Failed to search tires');
    }
  }

  // Search tires by size
  static async searchTiresBySize(req, res) {
    try {
      const { size } = req.params;
      
      if (!size || size.trim() === '') {
        return sendResponse(res, false, 'Tire size is required', null, 400);
      }
      
      const tires = await Tire.findBySize(size.trim());
      
      const message = tires.length === 0 
        ? `No tires found for size: ${size}` 
        : `Found ${tires.length} tire${tires.length !== 1 ? 's' : ''} for size: ${size}`;
      
      return sendResponse(res, tires.length > 0, message, tires);
    } catch (error) {
      return handleError(res, error, 'Failed to search tires by size');
    }
  }

  // Search tires by brand
  static async searchTiresByBrand(req, res) {
    try {
      const { brand } = req.params;
      
      if (!brand || brand.trim() === '') {
        return sendResponse(res, false, 'Brand name is required', null, 400);
      }
      
      const tires = await Tire.findByBrand(brand.trim());
      
      const message = tires.length === 0 
        ? `No tires found for brand: ${brand}` 
        : `Found ${tires.length} tire${tires.length !== 1 ? 's' : ''} for brand: ${brand}`;
      
      return sendResponse(res, tires.length > 0, message, tires);
    } catch (error) {
      return handleError(res, error, 'Failed to search tires by brand');
    }
  }

  // Get tires by multiple brands
  static async getTiresByBrands(req, res) {
    try {
      const { brands } = req.body;
      
      if (!brands || !Array.isArray(brands)) {
        return sendResponse(res, false, 'Brands array is required', null, 400);
      }
      
      const tires = await Tire.findByBrands(brands);
      
      const message = tires.length === 0 
        ? 'No tires found for selected brands' 
        : `Found ${tires.length} tire${tires.length !== 1 ? 's' : ''} for selected brands`;
      
      return sendResponse(res, tires.length > 0, message, tires);
    } catch (error) {
      return handleError(res, error, 'Failed to search tires by brands');
    }
  }

  // Create new tire
  static async createTire(req, res) {
    try {
      const { brand, size, model, price, stock } = req.body;
      
      // Validate required fields
      if (!brand || !size || !model || price === undefined || stock === undefined) {
        return sendResponse(
          res, 
          false, 
          'Required fields: brand, size, model, price, stock', 
          null, 
          400
        );
      }
      
      // Validate price and stock
      if (isNaN(parseFloat(price)) || parseFloat(price) < 0) {
        return sendResponse(res, false, 'Price must be a valid positive number', null, 400);
      }
      
      if (isNaN(parseInt(stock)) || parseInt(stock) < 0) {
        return sendResponse(res, false, 'Stock must be a valid non-negative integer', null, 400);
      }
      
      const tire = await Tire.create(req.body);
      
      return sendResponse(res, true, 'Tire created successfully', tire, 201);
    } catch (error) {
      return handleError(res, error, 'Failed to create tire');
    }
  }

  // Update tire
  static async updateTire(req, res) {
    try {
      const { id } = req.params;
      
      // Validate ID
      if (!id || isNaN(parseInt(id))) {
        return sendResponse(res, false, 'Invalid tire ID provided', null, 400);
      }
      
      const { brand, size, model, price, stock } = req.body;
      
      // Validate required fields
      if (!brand || !size || !model || price === undefined || stock === undefined) {
        return sendResponse(
          res, 
          false, 
          'Required fields: brand, size, model, price, stock', 
          null, 
          400
        );
      }
      
      // Validate price and stock
      if (isNaN(parseFloat(price)) || parseFloat(price) < 0) {
        return sendResponse(res, false, 'Price must be a valid positive number', null, 400);
      }
      
      if (isNaN(parseInt(stock)) || parseInt(stock) < 0) {
        return sendResponse(res, false, 'Stock must be a valid non-negative integer', null, 400);
      }
      
      const tire = await Tire.update(parseInt(id), req.body);
      
      if (!tire) {
        return sendResponse(res, false, `No tire found with ID: ${id}`, null, 404);
      }
      
      return sendResponse(res, true, 'Tire updated successfully', tire);
    } catch (error) {
      return handleError(res, error, 'Failed to update tire');
    }
  }

  // Delete tire
  static async deleteTire(req, res) {
    try {
      const { id } = req.params;
      
      // Validate ID
      if (!id || isNaN(parseInt(id))) {
        return sendResponse(res, false, 'Invalid tire ID provided', null, 400);
      }
      
      const deleted = await Tire.delete(parseInt(id));
      
      if (!deleted) {
        return sendResponse(res, false, `No tire found with ID: ${id}`, null, 404);
      }
      
      return sendResponse(res, true, 'Tire deleted successfully', null);
    } catch (error) {
      return handleError(res, error, 'Failed to delete tire');
    }
  }

  // Get tire statistics
  static async getTireStats(req, res) {
    try {
      const totalCount = await Tire.getCount();
      const brands = await Tire.getBrands();
      const lowStockTires = await Tire.getLowStock(5);
      
      const stats = {
        totalTires: totalCount,
        totalBrands: brands.length,
        brands: brands,
        lowStockCount: lowStockTires.length,
        lowStockTires: lowStockTires
      };
      
      return sendResponse(res, true, 'Statistics retrieved successfully', stats);
    } catch (error) {
      return handleError(res, error, 'Failed to get tire statistics');
    }
  }

  // Get all unique brands
  static async getBrands(req, res) {
    try {
      const brands = await Tire.getBrands();
      
      return sendResponse(res, true, 'Brands retrieved successfully', brands);
    } catch (error) {
      return handleError(res, error, 'Failed to get brands');
    }
  }

  // Get low stock tires
  static async getLowStock(req, res) {
    try {
      const { threshold = 5 } = req.query;
      
      // Validate threshold
      if (isNaN(parseInt(threshold)) || parseInt(threshold) < 0) {
        return sendResponse(res, false, 'Threshold must be a valid non-negative integer', null, 400);
      }
      
      const tires = await Tire.getLowStock(parseInt(threshold));
      
      const message = tires.length === 0 
        ? `No tires found with stock <= ${threshold}` 
        : `Found ${tires.length} tire${tires.length !== 1 ? 's' : ''} with low stock`;
      
      return sendResponse(res, true, message, tires);
    } catch (error) {
      return handleError(res, error, 'Failed to get low stock tires');
    }
  }
}

module.exports = TireController;