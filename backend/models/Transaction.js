const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: [true, 'Transaction ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
      index: true,
    },
    roll: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roll',
      required: [true, 'Roll reference is required'],
      index: true,
    },
    rollId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      default: null,
      index: true,
    },
    purchase: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Purchase',
      default: null,
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: ['stock_in', 'cut', 'adjustment', 'damage'],
        message: 'Transaction type must be stock_in, cut, adjustment, or damage',
      },
      required: [true, 'Transaction type is required'],
      index: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
    },
    previousLength: {
      type: Number,
      required: [true, 'Previous length is required'],
      min: [0, 'Previous length cannot be negative'],
    },
    newLength: {
      type: Number,
      required: [true, 'New length is required'],
      min: [0, 'New length cannot be negative'],
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

transactionSchema.index({ createdAt: -1 });
transactionSchema.index({ type: 1, createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
