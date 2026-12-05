const express = require('express');
const mongoose = require('mongoose');
const Design = require('../models/Design');
const { isDbConnected } = require('../config/db');
const { designs: seedDesigns } = require('../data/seedData');
const {
  isValidObjectId,
  buildDesignMongoQuery,
  filterDesignsInMemory
} = require('../utils/queryHelpers');
const { validateDesignPayload, validateDesignUpdatePayload } = require('../utils/validators');

const router = express.Router();

/**
 * GET /api/designs
 * Return curated interior design concepts with optional ?category= and ?search= filters.
 */
router.get('/', async (req, res, next) => {
  try {
    const { category, search } = req.query;

    const results = isDbConnected()
      ? await Design.find(buildDesignMongoQuery({ category, search })).lean()
      : filterDesignsInMemory(seedDesigns, { category, search });

    return res.status(200).json({
      count: results.length,
      data: results
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/designs/:id
 * Return a single design concept with interactive room hotspot coordinates.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid design ID format' });
    }

    const design = isDbConnected()
      ? await Design.findById(id).lean()
      : seedDesigns.find((item) => item._id === id);

    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    return res.status(200).json({ data: design });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/designs
 * Create a new curated interior design concept.
 */
router.post('/', async (req, res, next) => {
  try {
    const { value, errors } = validateDesignPayload(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
    }

    let createdDesign;
    if (isDbConnected()) {
      const doc = await Design.create(value);
      createdDesign = doc.toObject();
    } else {
      createdDesign = {
        _id: new mongoose.Types.ObjectId().toString(),
        ...value,
        createdAt: new Date().toISOString()
      };
      seedDesigns.push(createdDesign);
    }

    return res.status(201).json({ data: createdDesign });
  } catch (err) {
    return next(err);
  }
});

/**
 * PUT /api/designs/:id
 * Update an existing interior design concept (full or partial update).
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid design ID format' });
    }

    const { value, errors } = validateDesignUpdatePayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
    }

    let updatedDesign;
    if (isDbConnected()) {
      updatedDesign = await Design.findByIdAndUpdate(
        id,
        { $set: value },
        { new: true, runValidators: true }
      ).lean();
    } else {
      const index = seedDesigns.findIndex((item) => item._id === id);
      if (index !== -1) {
        seedDesigns[index] = {
          ...seedDesigns[index],
          ...value,
          updatedAt: new Date().toISOString()
        };
        updatedDesign = seedDesigns[index];
      }
    }

    if (!updatedDesign) {
      return res.status(404).json({ error: 'Design not found' });
    }

    return res.status(200).json({ data: updatedDesign });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
