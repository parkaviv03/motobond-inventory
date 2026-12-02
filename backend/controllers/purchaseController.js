const mongoose = require('mongoose');
const Purchase = require('../models/Purchase');
const Roll = require('../models/Roll');
const AppError = require('../utils/AppError');
const { createPurchaseAndRolls } = require('../services/inventoryService');

const createPurchase = async (req, res, next) => {
  try {
    const result = await createPurchaseAndRolls({
      productId: req.body.productId,
      vendorId: req.body.vendorId,
      numberOfRolls: req.body.numberOfRolls,
      lengthPerRoll: req.body.lengthPerRoll,
      purchasePrice: req.body.purchasePrice,
      invoiceNumber: req.body.invoiceNumber,
      purchaseDate: req.body.purchaseDate,
      remarks: req.body.remarks,
    });

    res.status(201).json({
      success: true,
      message: `Stock received: ${result.summary.numberOfRolls} rolls (${result.summary.totalLength}m) added under ${result.summary.purchaseNumber}`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const getPurchases = async (req, res, next) => {
  try {
    const {
      search = '',
      vendorId = '',
      productId = '',
      page = 1,
      limit = 25,
    } = req.query;

    const filter = {};
    if (vendorId && mongoose.Types.ObjectId.isValid(vendorId)) {
      filter.vendor = vendorId;
    }
    if (productId && mongoose.Types.ObjectId.isValid(productId)) {
      filter.product = productId;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ purchaseNumber: regex }, { invoiceNumber: regex }, { remarks: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 25));

    const [total, purchases] = await Promise.all([
      Purchase.countDocuments(filter),
      Purchase.find(filter)
        .populate('vendor', 'vendorName companyName contactPerson phone')
        .populate('product', 'name sku category width thickness brand')
        .sort({ purchaseDate: -1, createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    res.json({
      success: true,
      data: purchases,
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

const getPurchaseById = async (req, res, next) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate('vendor', 'vendorName companyName contactPerson email phone address gstNumber')
      .populate('product', 'name sku category width thickness brand standardRollLength')
      .lean();

    if (!purchase) {
      return next(new AppError('Purchase record not found', 404));
    }

    const rolls = await Roll.find({ purchase: purchase._id })
      .sort({ rollId: 1 })
      .lean();

    res.json({
      success: true,
      data: {
        ...purchase,
        rolls,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPurchase,
  getPurchases,
  getPurchaseById,
};
