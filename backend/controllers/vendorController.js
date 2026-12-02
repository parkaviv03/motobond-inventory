const Vendor = require('../models/Vendor');
const Purchase = require('../models/Purchase');
const AppError = require('../utils/AppError');

const createVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Vendor created successfully',
      data: vendor,
    });
  } catch (err) {
    next(err);
  }
};

const getVendors = async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 50 } = req.query;
    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { vendorName: regex },
        { companyName: regex },
        { contactPerson: regex },
        { email: regex },
        { phone: regex },
        { gstNumber: regex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));

    const [total, vendors, purchaseStats] = await Promise.all([
      Vendor.countDocuments(filter),
      Vendor.find(filter)
        .sort({ companyName: 1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Purchase.aggregate([
        {
          $group: {
            _id: '$vendor',
            totalOrders: { $sum: 1 },
            totalRollsSupplied: { $sum: '$numberOfRolls' },
            totalLengthSupplied: { $sum: '$totalLength' },
            totalSpend: { $sum: '$totalAmount' },
            lastPurchaseDate: { $max: '$purchaseDate' },
            products: { $addToSet: '$product' },
          },
        },
      ]),
    ]);

    const statsMap = new Map(purchaseStats.map((s) => [String(s._id), s]));
    const enriched = vendors.map((v) => {
      const st = statsMap.get(String(v._id));
      return {
        ...v,
        totalOrders: st ? st.totalOrders : 0,
        totalRollsSupplied: st ? st.totalRollsSupplied : 0,
        totalLengthSupplied: st ? Math.round((st.totalLengthSupplied + Number.EPSILON) * 100) / 100 : 0,
        totalSpend: st ? Math.round((st.totalSpend + Number.EPSILON) * 100) / 100 : 0,
        uniqueProductsCount: st ? st.products.length : 0,
        lastPurchaseDate: st ? st.lastPurchaseDate : null,
      };
    });

    res.json({
      success: true,
      data: enriched,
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

const getVendorById = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id).lean();
    if (!vendor) {
      return next(new AppError('Vendor not found', 404));
    }

    const purchases = await Purchase.find({ vendor: vendor._id })
      .populate('product', 'name sku category width thickness brand')
      .sort({ purchaseDate: -1 })
      .lean();

    const productSummaryMap = new Map();
    let totalOrders = 0;
    let totalRollsSupplied = 0;
    let totalLengthSupplied = 0;
    let totalSpend = 0;

    for (const p of purchases) {
      totalOrders += 1;
      totalRollsSupplied += p.numberOfRolls || 0;
      totalLengthSupplied += p.totalLength || 0;
      totalSpend += p.totalAmount || 0;

      if (p.product) {
        const key = String(p.product._id);
        const existing = productSummaryMap.get(key) || {
          product: p.product,
          ordersCount: 0,
          totalRolls: 0,
          totalLength: 0,
          totalAmount: 0,
          lastPurchasedAt: p.purchaseDate,
        };
        existing.ordersCount += 1;
        existing.totalRolls += p.numberOfRolls || 0;
        existing.totalLength += p.totalLength || 0;
        existing.totalAmount += p.totalAmount || 0;
        if (new Date(p.purchaseDate) > new Date(existing.lastPurchasedAt)) {
          existing.lastPurchasedAt = p.purchaseDate;
        }
        productSummaryMap.set(key, existing);
      }
    }

    res.json({
      success: true,
      data: {
        ...vendor,
        summary: {
          totalOrders,
          totalRollsSupplied,
          totalLengthSupplied: Math.round((totalLengthSupplied + Number.EPSILON) * 100) / 100,
          totalSpend: Math.round((totalSpend + Number.EPSILON) * 100) / 100,
          uniqueProductsCount: productSummaryMap.size,
        },
        productsSupplied: Array.from(productSummaryMap.values()),
        purchases,
      },
    });
  } catch (err) {
    next(err);
  }
};

const updateVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return next(new AppError('Vendor not found', 404));
    }

    const allowed = [
      'vendorName',
      'companyName',
      'contactPerson',
      'email',
      'phone',
      'address',
      'gstNumber',
      'isActive',
    ];
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        vendor[field] = req.body[field];
      }
    }

    await vendor.save();
    res.json({
      success: true,
      message: 'Vendor updated successfully',
      data: vendor,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createVendor,
  getVendors,
  getVendorById,
  updateVendor,
};
