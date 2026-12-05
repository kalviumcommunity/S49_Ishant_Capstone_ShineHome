const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    department: {
      type: String,
      required: true,
      enum: ['Furniture', 'Appliances']
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    style: {
      type: String,
      default: 'Modern',
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 0.01
    },
    currency: {
      type: String,
      default: 'USD',
      trim: true
    },
    inStock: {
      type: Boolean,
      default: true
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    specifications: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
