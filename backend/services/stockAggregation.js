const Roll = require('../models/Roll');

function round2(num) {
  return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
}

/**
 * Aggregate roll counts and available metres per product from actual Roll records.
 * Damaged and depleted rolls are excluded from available roll count & usable length.
 */
async function getProductStockMap(productIds = null) {
  const matchStage = productIds
    ? { product: { $in: productIds } }
    : {};

  const rows = await Roll.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$product',
        availableRolls: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ['$status', 'available'] }, { $gt: ['$remainingLength', 0] }] },
              1,
              0,
            ],
          },
        },
        totalAvailableLength: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ['$status', 'available'] }, { $gt: ['$remainingLength', 0] }] },
              '$remainingLength',
              0,
            ],
          },
        },
        depletedRolls: {
          $sum: { $cond: [{ $eq: ['$status', 'depleted'] }, 1, 0] },
        },
        damagedRolls: {
          $sum: { $cond: [{ $eq: ['$status', 'damaged'] }, 1, 0] },
        },
        totalRolls: { $sum: 1 },
      },
    },
  ]);

  const map = new Map();
  for (const row of rows) {
    map.set(String(row._id), {
      availableRolls: row.availableRolls || 0,
      totalAvailableLength: round2(row.totalAvailableLength || 0),
      depletedRolls: row.depletedRolls || 0,
      damagedRolls: row.damagedRolls || 0,
      totalRolls: row.totalRolls || 0,
    });
  }
  return map;
}

function enrichProductWithStock(productDoc, stockMap) {
  const product = productDoc.toObject ? productDoc.toObject() : productDoc;
  const stats = stockMap.get(String(product._id)) || {
    availableRolls: 0,
    totalAvailableLength: 0,
    depletedRolls: 0,
    damagedRolls: 0,
    totalRolls: 0,
  };

  const pricePerMetre =
    product.standardRollLength > 0 ? product.purchasePrice / product.standardRollLength : 0;
  const inventoryValue = round2(stats.totalAvailableLength * pricePerMetre);

  let stockStatus = 'in_stock';
  if (stats.totalAvailableLength <= 0) {
    stockStatus = 'zero_stock';
  } else if (stats.totalAvailableLength < product.minimumStock) {
    stockStatus = 'low_stock';
  }

  return {
    ...product,
    availableRolls: stats.availableRolls,
    totalAvailableLength: stats.totalAvailableLength,
    depletedRolls: stats.depletedRolls,
    damagedRolls: stats.damagedRolls,
    totalRolls: stats.totalRolls,
    inventoryValue,
    stockStatus,
  };
}

module.exports = {
  getProductStockMap,
  enrichProductWithStock,
  round2,
};
