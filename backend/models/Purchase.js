const mongoose = require('mongoose');

const purchaseItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    numberOfRolls: {
      type: Number,
      required: true,
      min: [1, 'Number of rolls must be at least 1'],
    },
    lengthPerRoll: {
      type: Number,
      required: true,
      min: [0.01, 'Length per roll must be greater than 0'],
    },
    totalLength: {
      type: Number,
      required: true,
      min: [0.01, 'Total length must be greater than 0'],
    },
    purchasePrice: {
      type: Number,
      required: true,
      min: [0, 'Purchase price cannot be negative'],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: [0, 'Total amount cannot be negative'],
    },
    rollIds: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  { _id: false }
);

const purchaseSchema = new mongoose.Schema(
  {
    purchaseNumber: {
      type: String,
      required: [true, 'Purchase number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'Vendor is required'],
      index: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product is required'],
      index: true,
    },
    items: {
      type: [purchaseItemSchema],
      default: [],
    },
    numberOfRolls: {
      type: Number,
      required: [true, 'Number of rolls is required'],
      min: [1, 'Number of rolls must be at least 1'],
    },
    lengthPerRoll: {
      type: Number,
      required: [true, 'Length per roll is required'],
      min: [0.01, 'Length per roll must be greater than 0'],
    },
    totalLength: {
      type: Number,
      required: [true, 'Total length is required'],
      min: [0.01, 'Total length must be greater than 0'],
    },
    purchasePrice: {
      type: Number,
      required: [true, 'Purchase price per roll is required'],
      min: [0, 'Purchase price cannot be negative'],
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total purchase amount is required'],
      min: [0, 'Total amount cannot be negative'],
    },
    invoiceNumber: {
      type: String,
      required: [true, 'Invoice / reference number is required'],
      trim: true,
    },
    purchaseDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

purchaseSchema.index({ purchaseDate: -1 });

module.exports = mongoose.model('Purchase', purchaseSchema);
