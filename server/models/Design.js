const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const designerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Designer name is required'],
      trim: true
    },
    studio: {
      type: String,
      default: 'Independent Studio',
      trim: true
    },
    email: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
      validate: {
        validator: (value) => value === '' || EMAIL_REGEX.test(value),
        message: 'Designer email must be a valid email address'
      }
    }
  },
  { _id: false }
);

const hotspotSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Hotspot productId reference is required']
    },
    label: {
      type: String,
      required: [true, 'Hotspot label is required'],
      trim: true
    },
    x: {
      type: Number,
      required: [true, 'Hotspot x coordinate is required'],
      min: [0, 'Hotspot x coordinate must be >= 0'],
      max: [100, 'Hotspot x coordinate must be <= 100']
    },
    y: {
      type: Number,
      required: [true, 'Hotspot y coordinate is required'],
      min: [0, 'Hotspot y coordinate must be >= 0'],
      max: [100, 'Hotspot y coordinate must be <= 100']
    }
  },
  { _id: false }
);

const designSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Design title is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Design category is required'],
      trim: true
    },
    style: {
      type: String,
      default: 'Modern',
      trim: true
    },
    designer: {
      type: designerSchema,
      required: [true, 'Designer details are required']
    },
    imageUrl: {
      type: String,
      required: [true, 'Design imageUrl is required'],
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

designSchema.index({ category: 1 });
designSchema.index({ style: 1 });

module.exports = mongoose.model('Design', designSchema);
