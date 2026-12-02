const mongoose = require('mongoose');

const rollSchema = new mongoose.Schema(
  {
    rollId: {
      type: String,
      required: [true, 'Roll ID is required'],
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
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'Vendor reference is required'],
      index: true,
    },
    purchase: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Purchase',
      required: [true, 'Purchase reference is required'],
      index: true,
    },
    originalLength: {
      type: Number,
      required: [true, 'Original roll length is required'],
      min: [0.01, 'Original length must be greater than 0'],
    },
    remainingLength: {
      type: Number,
      required: [true, 'Remaining roll length is required'],
      min: [0, 'Remaining length cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['available', 'depleted', 'damaged'],
        message: 'Status must be available, depleted, or damaged',
      },
      default: 'available',
      index: true,
    },
    receivedDate: {
      type: Date,
      default: Date.now,
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

rollSchema.index({ product: 1, status: 1 });
rollSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Roll', rollSchema);
