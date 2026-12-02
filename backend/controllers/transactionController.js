const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const getTransactions = async (req, res, next) => {
  try {
    const {
      search = '',
      type = 'all',
      productId = '',
      sort = 'newest',
      page = 1,
      limit = 25,
    } = req.query;

    const filter = {};
    if (type && type !== 'all') {
      filter.type = type;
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
      filter.$or = [
        { transactionId: regex },
        { rollId: regex },
        { remarks: regex },
      ];
      if (productIds.length > 0) {
        filter.$or.push({ product: { $in: productIds } });
      }
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      quantity_desc: { quantity: -1 },
      quantity_asc: { quantity: 1 },
    };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 25));

    const [total, transactions] = await Promise.all([
      Transaction.countDocuments(filter),
      Transaction.find(filter)
        .populate('product', 'name sku category')
        .populate('roll', 'rollId status originalLength remainingLength')
        .populate('vendor', 'vendorName companyName')
        .populate('purchase', 'purchaseNumber invoiceNumber')
        .sort(sortMap[sort] || { createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    res.json({
      success: true,
      data: transactions,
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

const getTransactionById = async (req, res, next) => {
  try {
    const param = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(param)
      ? { $or: [{ _id: param }, { transactionId: param.toUpperCase() }] }
      : { transactionId: param.toUpperCase() };

    const transaction = await Transaction.findOne(query)
      .populate('product', 'name sku category width thickness brand')
      .populate('roll', 'rollId status originalLength remainingLength')
      .populate('vendor', 'vendorName companyName')
      .populate('purchase', 'purchaseNumber invoiceNumber purchaseDate')
      .lean();

    if (!transaction) {
      return next(new AppError('Transaction not found', 404));
    }

    res.json({
      success: true,
      data: transaction,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTransactions,
  getTransactionById,
};
