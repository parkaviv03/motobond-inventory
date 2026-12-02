const mongoose = require('mongoose');
const Roll = require('../models/Roll');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const AppError = require('../utils/AppError');
const { cutRoll, adjustRoll } = require('../services/inventoryService');

const getRolls = async (req, res, next) => {
  try {
    const {
      search = '',
      productId = '',
      status = 'all',
      page = 1,
      limit = 25,
    } = req.query;

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (productId && mongoose.Types.ObjectId.isValid(productId)) {
      filter.product = productId;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const matchedProducts = await Product.find({
        $or: [{ name: regex }, { sku: regex }],
      })
        .select('_id')
        .lean();

      const productIds = matchedProducts.map((p) => p._id);
      filter.$or = [{ rollId: regex }];
      if (productIds.length > 0) {
        filter.$or.push({ product: { $in: productIds } });
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 25));

    const [total, rolls] = await Promise.all([
      Roll.countDocuments(filter),
      Roll.find(filter)
        .populate('product', 'name sku category width thickness brand standardRollLength purchasePrice')
        .populate('vendor', 'vendorName companyName')
        .populate('purchase', 'purchaseNumber invoiceNumber purchaseDate')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    res.json({
      success: true,
      data: rolls,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
};

const getRollById = async (req, res, next) => {
  try {
    const param = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(param)
      ? { $or: [{ _id: param }, { rollId: param.toUpperCase() }] }
      : { rollId: param.toUpperCase() };

    const roll = await Roll.findOne(query)
      .populate('product', 'name sku category width thickness brand standardRollLength purchasePrice')
      .populate('vendor', 'vendorName companyName contactPerson phone')
      .populate('purchase', 'purchaseNumber invoiceNumber purchaseDate')
      .lean();

    if (!roll) {
      return next(new AppError('Roll not found', 404));
    }

    const transactions = await Transaction.find({ roll: roll._id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: {
        ...roll,
        transactions,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getRollsByProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { status = 'all' } = req.query;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return next(new AppError('Invalid product ID', 400));
    }

    const product = await Product.findById(productId).lean();
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    const filter = { product: productId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const rolls = await Roll.find(filter)
      .populate('vendor', 'vendorName companyName')
      .populate('purchase', 'purchaseNumber invoiceNumber purchaseDate')
      .sort({ status: 1, remainingLength: 1, createdAt: -1 })
      .lean();

    const availableRolls = rolls.filter((r) => r.status === 'available' && r.remainingLength > 0);
    const totalAvailableLength =
      Math.round(
        (availableRolls.reduce((sum, r) => sum + r.remainingLength, 0) + Number.EPSILON) * 100
      ) / 100;

    res.json({
      success: true,
      data: rolls,
      summary: {
        productId: product._id,
        productName: product.name,
        sku: product.sku,
        availableRollCount: availableRolls.length,
        totalAvailableLength,
        totalRollRecords: rolls.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

const cutRollHandler = async (req, res, next) => {
  try {
    const { rollId, cutLength, remarks } = req.body;
    const result = await cutRoll({ rollId, cutLength, remarks });

    res.json({
      success: true,
      message: `Cut ${result.cutLength}m from ${result.roll.rollId}. Remaining length: ${result.newLength}m`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const adjustRollHandler = async (req, res, next) => {
  try {
    const { action = 'damage', newLength, remarks } = req.body;
    const result = await adjustRoll(req.params.id, { action, newLength, remarks });

    res.json({
      success: true,
      message:
        action === 'damage'
          ? `Roll ${result.roll.rollId} marked as damaged and excluded from usable inventory`
          : `Roll ${result.roll.rollId} length adjusted to ${result.roll.remainingLength}m`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRolls,
  getRollById,
  getRollsByProduct,
  cutRollHandler,
  adjustRollHandler,
};
