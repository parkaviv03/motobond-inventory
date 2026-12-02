const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Transaction = require('../models/Transaction');
const AppError = require('../utils/AppError');
const { getProductStockMap, enrichProductWithStock } = require('../services/stockAggregation');

const createProduct = async (req, res, next) => {
  try {
    const sku = String(req.body.sku || '').toUpperCase().trim();
    const existing = await Product.findOne({ sku });
    if (existing) {
      return next(new AppError(`A product with SKU "${sku}" already exists`, 409));
    }

    const product = await Product.create({
      ...req.body,
      sku,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: {
        ...product.toObject(),
        availableRolls: 0,
        totalAvailableLength: 0,
        depletedRolls: 0,
        damagedRolls: 0,
        totalRolls: 0,
        inventoryValue: 0,
        stockStatus: 'zero_stock',
      },
    });
  } catch (err) {
    next(err);
  }
};

const getProducts = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      status = 'active',
      stockStatus = '',
      page = 1,
      limit = 25,
      sort = 'name_asc',
    } = req.query;

    const filter = {};
    if (status === 'active') filter.isActive = true;
    else if (status === 'inactive') filter.isActive = false;

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { sku: regex },
        { brand: regex },
        { category: regex },
      ];
    }

    const sortMap = {
      name_asc: { name: 1 },
      name_desc: { name: -1 },
      newest: { createdAt: -1 },
      sku_asc: { sku: 1 },
      price_asc: { purchasePrice: 1 },
      price_desc: { purchasePrice: -1 },
    };

    const allMatched = await Product.find(filter).sort(sortMap[sort] || { name: 1 }).lean();
    const productIds = allMatched.map((p) => p._id);
    const stockMap = await getProductStockMap(productIds);

    let enriched = allMatched.map((p) => enrichProductWithStock(p, stockMap));

    if (stockStatus && stockStatus !== 'all') {
      if (stockStatus === 'available') {
        enriched = enriched.filter((p) => p.totalAvailableLength > 0);
      } else if (stockStatus === 'low_or_zero') {
        enriched = enriched.filter((p) => p.stockStatus === 'low_stock' || p.stockStatus === 'zero_stock');
      } else {
        enriched = enriched.filter((p) => p.stockStatus === stockStatus);
      }
    }

    const total = enriched.length;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(1000, Math.max(1, parseInt(limit, 10) || 25));
    const startIndex = (pageNum - 1) * limitNum;
    const paginated = enriched.slice(startIndex, startIndex + limitNum);

    res.json({
      success: true,
      data: paginated,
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

const getCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });
    categories.sort((a, b) => a.localeCompare(b));
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    const [stockMap, rolls, recentTransactions] = await Promise.all([
      getProductStockMap([product._id]),
      Roll.find({ product: product._id })
        .populate('vendor', 'vendorName companyName')
        .populate('purchase', 'purchaseNumber invoiceNumber purchaseDate')
        .sort({ status: 1, remainingLength: 1, createdAt: -1 })
        .lean(),
      Transaction.find({ product: product._id })
        .populate('vendor', 'vendorName companyName')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
    ]);

    const enriched = enrichProductWithStock(product, stockMap);

    res.json({
      success: true,
      data: {
        ...enriched,
        rolls,
        recentTransactions,
      },
    });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    if (req.body.sku) {
      const normalizedSku = String(req.body.sku).toUpperCase().trim();
      const duplicate = await Product.findOne({
        sku: normalizedSku,
        _id: { $ne: product._id },
      });
      if (duplicate) {
        return next(new AppError(`Another product already uses SKU "${normalizedSku}"`, 409));
      }
      req.body.sku = normalizedSku;
    }

    const allowedFields = [
      'name',
      'sku',
      'category',
      'width',
      'thickness',
      'brand',
      'standardRollLength',
      'purchasePrice',
      'sellingPrice',
      'minimumStock',
      'description',
      'isActive',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    await product.save();
    const stockMap = await getProductStockMap([product._id]);
    const enriched = enrichProductWithStock(product, stockMap);

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: enriched,
    });
  } catch (err) {
    next(err);
  }
};

const deactivateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    const nextActiveState =
      typeof req.body?.isActive === 'boolean' ? req.body.isActive : !product.isActive;

    product.isActive = nextActiveState;
    await product.save();

    const stockMap = await getProductStockMap([product._id]);
    const enriched = enrichProductWithStock(product, stockMap);

    res.json({
      success: true,
      message: nextActiveState
        ? 'Product reactivated successfully'
        : 'Product deactivated successfully (historical rolls and transactions preserved)',
      data: enriched,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createProduct,
  getProducts,
  getCategories,
  getProductById,
  updateProduct,
  deactivateProduct,
};
