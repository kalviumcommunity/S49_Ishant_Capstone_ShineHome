const express = require('express');
const Design = require('../models/Design');
const { isDbConnected } = require('../config/db');
const { designs: seedDesigns } = require('../data/seedData');
const {
  isValidObjectId,
  buildDesignMongoQuery,
  filterDesignsInMemory
} = require('../utils/queryHelpers');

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

module.exports = router;
