const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { isDbConnected } = require('../config/db');
const { products: seedProducts } = require('../data/seedData');
const {
  isValidObjectId,
  parseMaxPrice,
  buildProductMongoQuery,
  filterProductsInMemory
} = require('../utils/queryHelpers');
const { validateProductPayload } = require('../utils/validators');

const router = express.Router();

/**
 * GET /api/products
 * Return furniture and appliance products with optional department, category, style, and maxPrice filters.
 */
router.get('/', async (req, res, next) => {
  try {
    const { department, category, style, maxPrice } = req.query;
    const { value: parsedMaxPrice, error: priceError } = parseMaxPrice(maxPrice);

    if (priceError) {
      return res.status(400).json({ error: priceError });
    }

    const filterArgs = { department, category, style, maxPrice: parsedMaxPrice };
    const results = isDbConnected()
      ? await Product.find(buildProductMongoQuery(filterArgs)).lean()
      : filterProductsInMemory(seedProducts, filterArgs);

    return res.status(200).json({
      count: results.length,
      data: results
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/products/:id
 * Return a single product's details and technical specifications.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid product ID format' });
    }

    const product = isDbConnected()
      ? await Product.findById(id).lean()
      : seedProducts.find((item) => item._id === id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    return res.status(200).json({ data: product });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/products
 * Create a new home-decor product (furniture or appliance).
 */
router.post('/', async (req, res, next) => {
  try {
    const { value, errors } = validateProductPayload(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
    }

    let createdProduct;
    if (isDbConnected()) {
      const doc = await Product.create(value);
      createdProduct = doc.toObject();
    } else {
      createdProduct = {
        _id: new mongoose.Types.ObjectId().toString(),
        ...value,
        createdAt: new Date().toISOString()
      };
      seedProducts.push(createdProduct);
    }

    return res.status(201).json({ data: createdProduct });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
