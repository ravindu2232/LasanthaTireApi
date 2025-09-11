const { getPool, sql } = require('../config/database');

class Tire {
  constructor(data) {
    this.id = data.id;
    this.brand = data.brand;
    this.size = data.size;
    this.model = data.model;
    this.description = data.description;
    this.condition = data.condition;
    this.price = data.price;
    this.stock = data.stock;
    this.image = data.image;
    this.loadIndex = data.loadIndex;
    this.speedRating = data.speedRating;
    this.sidewallType = data.sidewallType;
    this.treadPattern = data.treadPattern;
    this.manufacturer = data.manufacturer;
    this.warranty = data.warranty;
    this.vehicleType = data.vehicleType;
    this.season = data.season;
    this.fuelEfficiency = data.fuelEfficiency;
    this.wetGrip = data.wetGrip;
    this.noiseLevel = data.noiseLevel;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  // Get all tires
  static async findAll() {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .query('SELECT * FROM Tires ORDER BY brand, model');
      
      return result.recordset.map(tire => new Tire(tire));
    } catch (error) {
      console.error('Error fetching all tires:', error);
      throw new Error('Failed to fetch tires');
    }
  }

  // Get tire by ID
  static async findById(id) {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .input('id', sql.Int, id)
        .query('SELECT * FROM Tires WHERE id = @id');
      
      if (result.recordset.length === 0) {
        return null;
      }
      
      return new Tire(result.recordset[0]);
    } catch (error) {
      console.error('Error fetching tire by ID:', error);
      throw new Error('Failed to fetch tire');
    }
  }

  // Search tires by size (exact match)
  static async findBySize(size) {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .input('size', sql.NVarChar, size)
        .query('SELECT * FROM Tires WHERE size = @size ORDER BY brand, model');
      
      return result.recordset.map(tire => new Tire(tire));
    } catch (error) {
      console.error('Error searching tires by size:', error);
      throw new Error('Failed to search tires by size');
    }
  }

  // Search tires by brand
  static async findByBrand(brand) {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .input('brand', sql.NVarChar, brand)
        .query('SELECT * FROM Tires WHERE brand = @brand ORDER BY model');
      
      return result.recordset.map(tire => new Tire(tire));
    } catch (error) {
      console.error('Error searching tires by brand:', error);
      throw new Error('Failed to search tires by brand');
    }
  }

  // Search tires by multiple brands
  static async findByBrands(brands) {
    try {
      if (!brands || brands.length === 0) {
        return await this.findAll();
      }

      const pool = await getPool();
      const request = pool.request();
      
      // Create placeholders for the brands array
      const placeholders = brands.map((_, index) => `@brand${index}`).join(',');
      
      // Add each brand as a parameter
      brands.forEach((brand, index) => {
        request.input(`brand${index}`, sql.NVarChar, brand);
      });
      
      const result = await request.query(`
        SELECT * FROM Tires 
        WHERE brand IN (${placeholders})
        ORDER BY brand, model
      `);

      return result.recordset.map(tire => new Tire(tire));
    } catch (error) {
      console.error('Error searching tires by brands:', error);
      throw new Error('Failed to search tires by brands');
    }
  }

  // General search (brand, model, size, description)
  static async search(query) {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .input('searchQuery', sql.NVarChar, `%${query}%`)
        .query(`
          SELECT TOP 50 * FROM Tires 
          WHERE brand LIKE @searchQuery 
             OR model LIKE @searchQuery 
             OR size LIKE @searchQuery 
             OR description LIKE @searchQuery
          ORDER BY brand, model
        `);
      
      return result.recordset.map(tire => new Tire(tire));
    } catch (error) {
      console.error('Error searching tires:', error);
      throw new Error('Failed to search tires');
    }
  }

  // Advanced search with size and brands
  static async advancedSearch(size, brands) {
    try {
      const pool = await getPool();
      let query = 'SELECT * FROM Tires WHERE 1=1';
      const request = pool.request();
      
      // Add size filter if provided
      if (size && size.trim()) {
        query += ' AND size LIKE @size';
        request.input('size', sql.NVarChar, `%${size.trim()}%`);
      }
      
      // Add brand filter if provided
      if (brands && brands.length > 0) {
        const placeholders = brands.map((_, index) => `@brand${index}`).join(',');
        query += ` AND brand IN (${placeholders})`;
        
        brands.forEach((brand, index) => {
          request.input(`brand${index}`, sql.NVarChar, brand);
        });
      }
      
      query += ' ORDER BY brand, model';
      
      const result = await request.query(query);
      return result.recordset.map(tire => new Tire(tire));
    } catch (error) {
      console.error('Error in advanced search:', error);
      throw new Error('Failed to perform advanced search');
    }
  }

  // Create new tire
  static async create(tireData) {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .input('brand', sql.NVarChar, tireData.brand)
        .input('size', sql.NVarChar, tireData.size)
        .input('model', sql.NVarChar, tireData.model)
        .input('description', sql.NVarChar, tireData.description || null)
        .input('condition', sql.NVarChar, tireData.condition || 'New')
        .input('price', sql.Decimal(10, 2), tireData.price)
        .input('stock', sql.Int, tireData.stock || 0)
        .input('image', sql.NVarChar, tireData.image || null)
        .query(`
          INSERT INTO Tires (brand, size, model, description, condition, price, stock, image)
          VALUES (@brand, @size, @model, @description, @condition, @price, @stock, @image);
          SELECT SCOPE_IDENTITY() as id;
        `);
      
      const newTireId = result.recordset[0].id;
      return await this.findById(newTireId);
    } catch (error) {
      console.error('Error creating tire:', error);
      throw new Error('Failed to create tire');
    }
  }

  // Update tire
  static async update(id, tireData) {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .input('id', sql.Int, id)
        .input('brand', sql.NVarChar, tireData.brand)
        .input('size', sql.NVarChar, tireData.size)
        .input('model', sql.NVarChar, tireData.model)
        .input('description', sql.NVarChar, tireData.description)
        .input('condition', sql.NVarChar, tireData.condition)
        .input('price', sql.Decimal(10, 2), tireData.price)
        .input('stock', sql.Int, tireData.stock)
        .input('image', sql.NVarChar, tireData.image)
        .query(`
          UPDATE Tires SET 
            brand = @brand,
            size = @size,
            model = @model,
            description = @description,
            condition = @condition,
            price = @price,
            stock = @stock,
            image = @image
          WHERE id = @id
        `);
      
      if (result.rowsAffected[0] === 0) {
        return null;
      }
      
      return await this.findById(id);
    } catch (error) {
      console.error('Error updating tire:', error);
      throw new Error('Failed to update tire');
    }
  }

  // Delete tire
  static async delete(id) {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .input('id', sql.Int, id)
        .query('DELETE FROM Tires WHERE id = @id');
      
      return result.rowsAffected[0] > 0;
    } catch (error) {
      console.error('Error deleting tire:', error);
      throw new Error('Failed to delete tire');
    }
  }

  // Get tire count
  static async getCount() {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .query('SELECT COUNT(*) as count FROM Tires');
      
      return result.recordset[0].count;
    } catch (error) {
      console.error('Error getting tire count:', error);
      throw new Error('Failed to get tire count');
    }
  }

  // Get unique brands
  static async getBrands() {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .query('SELECT DISTINCT brand FROM Tires ORDER BY brand');
      
      return result.recordset.map(row => row.brand);
    } catch (error) {
      console.error('Error getting brands:', error);
      throw new Error('Failed to get brands');
    }
  }

  // Get low stock tires
  static async getLowStock(threshold = 5) {
    try {
      const pool = await getPool();
      const result = await pool.request()
        .input('threshold', sql.Int, threshold)
        .query('SELECT * FROM Tires WHERE stock <= @threshold ORDER BY stock ASC');
      
      return result.recordset.map(tire => new Tire(tire));
    } catch (error) {
      console.error('Error getting low stock tires:', error);
      throw new Error('Failed to get low stock tires');
    }
  }
}

module.exports = Tire;