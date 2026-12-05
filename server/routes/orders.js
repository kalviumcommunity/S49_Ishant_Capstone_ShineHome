const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const { isDbConnected } = require('../config/db');
const { orders: seedOrders } = require('../data/seedData');
const { validateOrderPayload } = require('../utils/validators');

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

module.exports = router;
