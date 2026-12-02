const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [160, 'Product name cannot exceed 160 characters'],
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [64, 'SKU cannot exceed 64 characters'],
    },
    category: {
      type: String,
      required: [true, 'Tape category is required'],
      trim: true,
      index: true,
    },
    width: {
      type: Number,
      required: [true, 'Tape width (mm) is required'],
      min: [0.5, 'Width must be greater than 0'],
    },
    thickness: {
      type: Number,
      required: [true, 'Tape thickness (mm) is required'],
      min: [0.01, 'Thickness must be greater than 0'],
    },
    brand: {
      type: String,
      required: [true, 'Brand/manufacturer is required'],
      trim: true,
    },
    standardRollLength: {
      type: Number,
      required: [true, 'Standard roll length (metres) is required'],
      min: [1, 'Standard roll length must be at least 1 metre'],
    },
    purchasePrice: {
      type: Number,
      required: [true, 'Purchase price is required'],
      min: [0, 'Purchase price cannot be negative'],
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    minimumStock: {
      type: Number,
      required: [true, 'Minimum stock level (metres) is required'],
      min: [0, 'Minimum stock cannot be negative'],
      default: 100,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', sku: 'text', category: 'text', brand: 'text' });

module.exports = mongoose.model('Product', productSchema);
