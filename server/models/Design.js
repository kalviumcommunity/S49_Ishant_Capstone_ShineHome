const mongoose = require('mongoose');

const hotspotSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    label: {
      type: String,
      required: true,
      trim: true
    },
    x: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    y: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    }
  },
  { _id: false }
);

const designSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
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
    designer: {
      name: { type: String, required: true, trim: true },
      studio: { type: String, default: 'Independent Studio', trim: true },
      email: { type: String, default: '', trim: true }
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    hotspots: {
      type: [hotspotSchema],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Design', designSchema);
