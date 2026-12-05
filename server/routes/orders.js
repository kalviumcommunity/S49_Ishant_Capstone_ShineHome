const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const { isDbConnected } = require('../config/db');
const { orders: seedOrders } = require('../data/seedData');
const { isValidObjectId } = require('../utils/queryHelpers');
const { validateOrderPayload, validateOrderUpdatePayload } = require('../utils/validators');

const router = express.Router();

/**
 * POST /api/orders
 * Create a new customer order with generated orderId and payment confirmation.
 */
router.post('/', async (req, res, next) => {
  try {
    const { value, errors } = validateOrderPayload(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
    }

    const orderId = `SH-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const orderPayload = { orderId, ...value };

    let createdOrder;
    if (isDbConnected()) {
      const doc = await Order.create(orderPayload);
      createdOrder = doc.toObject();
    } else {
      createdOrder = {
        _id: new mongoose.Types.ObjectId().toString(),
        ...orderPayload,
        createdAt: new Date().toISOString()
      };
      seedOrders.push(createdOrder);
    }

    return res.status(201).json({
      message: 'Order confirmed',
      orderId: createdOrder.orderId,
      data: createdOrder
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PUT /api/orders/:id
 * Update an existing customer order's status or payment details.
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid order ID format' });
    }

    const { value, errors } = validateOrderUpdatePayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
    }

    let updatedOrder;
    if (isDbConnected()) {
      updatedOrder = await Order.findByIdAndUpdate(
        id,
        { $set: value },
        { new: true, runValidators: true }
      ).lean();
    } else {
      const index = seedOrders.findIndex((item) => item._id === id);
      if (index !== -1) {
        seedOrders[index] = {
          ...seedOrders[index],
          ...value,
          updatedAt: new Date().toISOString()
        };
        updatedOrder = seedOrders[index];
      }
    }

    if (!updatedOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    return res.status(200).json({
      message: 'Order updated',
      data: updatedOrder
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
