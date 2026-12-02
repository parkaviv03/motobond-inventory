const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Vendor = require('../models/Vendor');
const Transaction = require('../models/Transaction');
const { getProductStockMap, enrichProductWithStock, round2 } = require('../services/stockAggregation');

const getDashboardStats = async (req, res, next) => {
  try {
    const activeProducts = await Product.find({ isActive: true }).lean();
    const productIds = activeProducts.map((p) => p._id);
    const stockMap = await getProductStockMap(productIds);
    const enrichedProducts = activeProducts.map((p) => enrichProductWithStock(p, stockMap));

    let totalAvailableRolls = 0;
    let totalInventoryMetres = 0;
    let totalInventoryValue = 0;
    let lowStockCount = 0;
    let zeroStockCount = 0;
    let inStockCount = 0;

    const categoryMap = new Map();

    for (const item of enrichedProducts) {
      totalAvailableRolls += item.availableRolls;
      totalInventoryMetres += item.totalAvailableLength;
      totalInventoryValue += item.inventoryValue;

      if (item.stockStatus === 'zero_stock') zeroStockCount += 1;
      else if (item.stockStatus === 'low_stock') lowStockCount += 1;
      else inStockCount += 1;

      const catEntry = categoryMap.get(item.category) || {
        category: item.category,
        productCount: 0,
        availableRolls: 0,
        totalMetres: 0,
        inventoryValue: 0,
      };
      catEntry.productCount += 1;
      catEntry.availableRolls += item.availableRolls;
      catEntry.totalMetres = round2(catEntry.totalMetres + item.totalAvailableLength);
      catEntry.inventoryValue = round2(catEntry.inventoryValue + item.inventoryValue);
      categoryMap.set(item.category, catEntry);
    }

    const since14Days = new Date();
    since14Days.setDate(since14Days.getDate() - 13);
    since14Days.setHours(0, 0, 0, 0);

    const since7Days = new Date();
    since7Days.setDate(since7Days.getDate() - 7);

    const [
      rollStatusAgg,
      recentMovementsCount,
      totalVendors,
      movementRows,
      recentTransactions,
    ] = await Promise.all([
      Roll.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            metres: { $sum: '$remainingLength' },
          },
        },
      ]),
      Transaction.countDocuments({ createdAt: { $gte: since7Days } }),
      Vendor.countDocuments({ isActive: true }),
      Transaction.aggregate([
        { $match: { createdAt: { $gte: since14Days } } },
        {
          $group: {
            _id: {
              day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              type: '$type',
            },
            totalMetres: { $sum: '$quantity' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.day': 1 } },
      ]),
      Transaction.find()
        .populate('product', 'name sku category')
        .populate('vendor', 'vendorName companyName')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const rollStatusMap = new Map(rollStatusAgg.map((r) => [r._id, r]));
    const rollDistribution = [
      {
        name: 'Available',
        status: 'available',
        count: rollStatusMap.get('available')?.count || 0,
        metres: round2(rollStatusMap.get('available')?.metres || 0),
      },
      {
        name: 'Depleted',
        status: 'depleted',
        count: rollStatusMap.get('depleted')?.count || 0,
        metres: 0,
      },
      {
        name: 'Damaged',
        status: 'damaged',
        count: rollStatusMap.get('damaged')?.count || 0,
        metres: round2(rollStatusMap.get('damaged')?.metres || 0),
      },
    ];

    // Build contiguous 14-day movement series
    const movementDayMap = new Map();
    for (let i = 0; i < 14; i += 1) {
      const d = new Date(since14Days);
      d.setDate(since14Days.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      movementDayMap.set(key, {
        date: key,
        label: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        stockIn: 0,
        cut: 0,
        damage: 0,
      });
    }
    for (const row of movementRows) {
      const bucket = movementDayMap.get(row._id.day);
      if (!bucket) continue;
      if (row._id.type === 'stock_in') bucket.stockIn = round2(bucket.stockIn + row.totalMetres);
      else if (row._id.type === 'cut') bucket.cut = round2(bucket.cut + row.totalMetres);
      else if (row._id.type === 'damage') bucket.damage = round2(bucket.damage + row.totalMetres);
    }

    const categoryBreakdown = Array.from(categoryMap.values()).sort(
      (a, b) => b.totalMetres - a.totalMetres
    );

    res.json({
      success: true,
      data: {
        kpis: {
          totalProducts: activeProducts.length,
          totalAvailableRolls,
          totalInventoryMetres: round2(totalInventoryMetres),
          totalInventoryValue: round2(totalInventoryValue),
          lowStockProducts: lowStockCount + zeroStockCount,
          lowStockCount,
          zeroStockCount,
          inStockCount,
          recentStockMovements: recentMovementsCount,
          totalVendors,
          damagedRolls: rollStatusMap.get('damaged')?.count || 0,
          depletedRolls: rollStatusMap.get('depleted')?.count || 0,
        },
        charts: {
          inventoryDistribution: [
            { name: 'Healthy Stock', value: inStockCount, key: 'in_stock' },
            { name: 'Low Stock', value: lowStockCount, key: 'low_stock' },
            { name: 'Zero Stock', value: zeroStockCount, key: 'zero_stock' },
          ],
          rollDistribution,
          stockMovementTrend: Array.from(movementDayMap.values()),
          categoryBreakdown,
        },
        recentTransactions,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getLowStockProducts = async (req, res, next) => {
  try {
    const activeProducts = await Product.find({ isActive: true }).lean();
    const productIds = activeProducts.map((p) => p._id);
    const stockMap = await getProductStockMap(productIds);

    const lowStockItems = activeProducts
      .map((p) => enrichProductWithStock(p, stockMap))
      .filter((p) => p.stockStatus === 'zero_stock' || p.stockStatus === 'low_stock')
      .sort((a, b) => {
        if (a.stockStatus === 'zero_stock' && b.stockStatus !== 'zero_stock') return -1;
        if (a.stockStatus !== 'zero_stock' && b.stockStatus === 'zero_stock') return 1;
        const ratioA = a.minimumStock > 0 ? a.totalAvailableLength / a.minimumStock : 0;
        const ratioB = b.minimumStock > 0 ? b.totalAvailableLength / b.minimumStock : 0;
        return ratioA - ratioB;
      });

    res.json({
      success: true,
      data: lowStockItems,
      summary: {
        totalAlerts: lowStockItems.length,
        zeroStockCount: lowStockItems.filter((i) => i.stockStatus === 'zero_stock').length,
        lowStockCount: lowStockItems.filter((i) => i.stockStatus === 'low_stock').length,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getRecentTransactions = async (req, res, next) => {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const transactions = await Transaction.find()
      .populate('product', 'name sku category')
      .populate('roll', 'rollId status remainingLength')
      .populate('vendor', 'vendorName companyName')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.json({
      success: true,
      data: transactions,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardStats,
  getLowStockProducts,
  getRecentTransactions,
};
