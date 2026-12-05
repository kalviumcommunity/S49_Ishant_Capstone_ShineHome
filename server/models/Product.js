const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true
    },
    department: {
      type: String,
      required: [true, 'Product department is required'],
      enum: {
        values: ['Furniture', 'Appliances'],
        message: '{VALUE} must be either Furniture or Appliances'
      }
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true
    },
    style: {
      type: String,
      default: 'Modern',
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Product price cannot be negative']
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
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

productSchema.index({ department: 1, category: 1 });
productSchema.index({ price: 1 });

module.exports = mongoose.model('Product', productSchema);
