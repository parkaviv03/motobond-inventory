const mongoose = require('mongoose');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const Purchase = require('../models/Purchase');
const Roll = require('../models/Roll');
const Transaction = require('../models/Transaction');
const AppError = require('../utils/AppError');
const { runWithTransaction } = require('../config/db');
const {
  generateRollIds,
  generatePurchaseNumber,
  generateTransactionIds,
} = require('../utils/idGenerator');

function round2(num) {
  return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
}

/**
 * Receive stock from a vendor for a product:
 * Atomically creates Purchase, individual Roll documents with unique IDs,
 * and corresponding stock_in Transaction records.
 */
async function createPurchaseAndRolls({
  productId,
  vendorId,
  numberOfRolls,
  lengthPerRoll,
  purchasePrice,
  invoiceNumber,
  purchaseDate,
  remarks = '',
}) {
  const rollCount = Number(numberOfRolls);
  const rollLength = round2(lengthPerRoll);
  const unitPrice = round2(purchasePrice);

  if (!Number.isInteger(rollCount) || rollCount < 1 || rollCount > 500) {
    throw new AppError('Number of rolls must be an integer between 1 and 500', 400);
  }
  if (!Number.isFinite(rollLength) || rollLength <= 0) {
    throw new AppError('Length per roll must be greater than 0', 400);
  }
  if (!Number.isFinite(unitPrice) || unitPrice < 0) {
    throw new AppError('Purchase price cannot be negative', 400);
  }

  const [product, vendor] = await Promise.all([
    Product.findById(productId),
    Vendor.findById(vendorId),
  ]);

  if (!product) {
    throw new AppError('Selected product not found', 404);
  }
  if (!product.isActive) {
    throw new AppError('Cannot add stock to an inactive product', 400);
  }
  if (!vendor) {
    throw new AppError('Selected vendor not found', 404);
  }

  const totalLength = round2(rollCount * rollLength);
  const totalAmount = round2(rollCount * unitPrice);
  const effectiveDate = purchaseDate ? new Date(purchaseDate) : new Date();

  return runWithTransaction(async (session) => {
    const [purchaseNumber, rollIds, txnIds] = await Promise.all([
      generatePurchaseNumber(session),
      generateRollIds(rollCount, session),
      generateTransactionIds(rollCount, session),
    ]);

    const purchasePayload = {
      purchaseNumber,
      vendor: vendor._id,
      product: product._id,
      items: [
        {
          product: product._id,
          numberOfRolls: rollCount,
          lengthPerRoll: rollLength,
          totalLength,
          purchasePrice: unitPrice,
          totalAmount,
          rollIds,
        },
      ],
      numberOfRolls: rollCount,
      lengthPerRoll: rollLength,
      totalLength,
      purchasePrice: unitPrice,
      totalAmount,
      invoiceNumber: invoiceNumber.trim(),
      purchaseDate: effectiveDate,
      remarks: remarks.trim(),
    };

    const [purchase] = await Purchase.create([purchasePayload], session ? { session } : undefined);

    const rollDocs = rollIds.map((rollId) => ({
      rollId,
      product: product._id,
      vendor: vendor._id,
      purchase: purchase._id,
      originalLength: rollLength,
      remainingLength: rollLength,
      status: 'available',
      receivedDate: effectiveDate,
      remarks: remarks.trim(),
    }));

    const createdRolls = await Roll.insertMany(rollDocs, session ? { session } : undefined);

    const txnDocs = createdRolls.map((roll, idx) => ({
      transactionId: txnIds[idx],
      product: product._id,
      roll: roll._id,
      rollId: roll.rollId,
      vendor: vendor._id,
      purchase: purchase._id,
      type: 'stock_in',
      quantity: rollLength,
      previousLength: 0,
      newLength: rollLength,
      remarks: remarks.trim() || `Stock received via ${purchaseNumber} (Invoice: ${invoiceNumber.trim()})`,
    }));

    await Transaction.insertMany(txnDocs, session ? { session } : undefined);

    return {
      purchase,
      rolls: createdRolls,
      rollIds,
      summary: {
        purchaseNumber,
        productName: product.name,
        sku: product.sku,
        vendorName: vendor.companyName || vendor.vendorName,
        numberOfRolls: rollCount,
        lengthPerRoll: rollLength,
        totalLength,
        totalAmount,
      },
    };
  });
}

/**
 * Cut a specified length from a single available roll atomically.
 * Prevents over-cutting, negative lengths, and concurrent double-deductions.
 */
async function cutRoll({ rollId, cutLength, remarks = '' }) {
  const numericCut = round2(cutLength);

  if (!Number.isFinite(numericCut) || numericCut <= 0) {
    throw new AppError('Cutting length must be greater than zero', 400);
  }

  const queryFilter = mongoose.Types.ObjectId.isValid(rollId)
    ? { $or: [{ _id: rollId }, { rollId: String(rollId).toUpperCase().trim() }] }
    : { rollId: String(rollId).toUpperCase().trim() };

  return runWithTransaction(async (session) => {
    const existingQuery = Roll.findOne(queryFilter);
    if (session) existingQuery.session(session);
    const existing = await existingQuery;

    if (!existing) {
      throw new AppError('Selected roll not found', 404);
    }
    if (existing.status === 'depleted') {
      throw new AppError(`Roll ${existing.rollId} is already depleted and cannot be cut`, 400);
    }
    if (existing.status === 'damaged') {
      throw new AppError(`Roll ${existing.rollId} is marked damaged and cannot be cut`, 400);
    }
    if (numericCut > existing.remainingLength) {
      throw new AppError(
        `Cutting length (${numericCut}m) exceeds remaining length (${existing.remainingLength}m) on roll ${existing.rollId}`,
        400
      );
    }

    // Atomic conditional update prevents race conditions & double-deductions
    const updatedRoll = await Roll.findOneAndUpdate(
      {
        _id: existing._id,
        status: 'available',
        remainingLength: { $gte: numericCut },
      },
      [
        {
          $set: {
            remainingLength: {
              $round: [{ $subtract: ['$remainingLength', numericCut] }, 2],
            },
            status: {
              $cond: [
                {
                  $lte: [
                    { $round: [{ $subtract: ['$remainingLength', numericCut] }, 2] },
                    0,
                  ],
                },
                'depleted',
                'available',
              ],
            },
          },
        },
      ],
      { new: true, ...(session ? { session } : {}) }
    );

    if (!updatedRoll) {
      throw new AppError(
        `Concurrent stock update detected on roll ${existing.rollId}. Please refresh and verify remaining length.`,
        409
      );
    }

    const previousLength = round2(updatedRoll.remainingLength + numericCut);
    const [transactionId] = await generateTransactionIds(1, session);

    const [transaction] = await Transaction.create(
      [
        {
          transactionId,
          product: updatedRoll.product,
          roll: updatedRoll._id,
          rollId: updatedRoll.rollId,
          vendor: updatedRoll.vendor,
          purchase: updatedRoll.purchase,
          type: 'cut',
          quantity: numericCut,
          previousLength,
          newLength: updatedRoll.remainingLength,
          remarks:
            remarks.trim() ||
            `Cut ${numericCut}m from ${updatedRoll.rollId} (${updatedRoll.remainingLength}m remaining)`,
        },
      ],
      session ? { session } : undefined
    );

    const populatedRoll = await Roll.findById(updatedRoll._id)
      .populate('product', 'name sku category width thickness brand standardRollLength purchasePrice')
      .populate('vendor', 'vendorName companyName')
      .session(session || null);

    return {
      roll: populatedRoll,
      transaction,
      previousLength,
      newLength: updatedRoll.remainingLength,
      cutLength: numericCut,
    };
  });
}

/**
 * Mark a roll as damaged or adjust its remaining length.
 * Damaged rolls are excluded from available inventory immediately and logged as a damage transaction.
 */
async function adjustRoll(id, { action, newLength, remarks = '' }) {
  return runWithTransaction(async (session) => {
    const existingQuery = Roll.findById(id);
    if (session) existingQuery.session(session);
    const existing = await existingQuery;

    if (!existing) {
      throw new AppError('Roll not found', 404);
    }

    if (action === 'damage') {
      if (existing.status === 'damaged') {
        throw new AppError(`Roll ${existing.rollId} is already marked as damaged`, 400);
      }
      if (existing.status === 'depleted') {
        throw new AppError(`Roll ${existing.rollId} is already depleted`, 400);
      }

      const damagedNote = remarks.trim() || 'Marked as damaged / unusable stock';
      const updatedRoll = await Roll.findOneAndUpdate(
        { _id: existing._id, status: 'available' },
        {
          $set: {
            status: 'damaged',
            remarks: damagedNote,
          },
        },
        { new: true, ...(session ? { session } : {}) }
      );

      if (!updatedRoll) {
        throw new AppError('Roll status changed concurrently; please refresh and retry', 409);
      }

      const [transactionId] = await generateTransactionIds(1, session);
      const [transaction] = await Transaction.create(
        [
          {
            transactionId,
            product: updatedRoll.product,
            roll: updatedRoll._id,
            rollId: updatedRoll.rollId,
            vendor: updatedRoll.vendor,
            purchase: updatedRoll.purchase,
            type: 'damage',
            quantity: existing.remainingLength,
            previousLength: existing.remainingLength,
            newLength: 0,
            remarks: damagedNote,
          },
        ],
        session ? { session } : undefined
      );

      const populatedRoll = await Roll.findById(updatedRoll._id)
        .populate('product', 'name sku category')
        .populate('vendor', 'vendorName companyName')
        .session(session || null);

      return { roll: populatedRoll, transaction };
    }

    if (action === 'adjust') {
      if (existing.status === 'damaged') {
        throw new AppError('Damaged rolls cannot be length-adjusted back into stock', 400);
      }
      const targetLength = round2(newLength);
      if (!Number.isFinite(targetLength) || targetLength < 0) {
        throw new AppError('Adjusted length must be 0 or greater', 400);
      }
      if (targetLength > existing.originalLength) {
        throw new AppError(
          `Adjusted length (${targetLength}m) cannot exceed original roll length (${existing.originalLength}m)`,
          400
        );
      }

      const targetStatus = targetLength === 0 ? 'depleted' : 'available';
      const adjustNote =
        remarks.trim() ||
        `Inventory audit adjustment from ${existing.remainingLength}m to ${targetLength}m`;

      const updatedRoll = await Roll.findOneAndUpdate(
        { _id: existing._id, status: { $ne: 'damaged' } },
        {
          $set: {
            remainingLength: targetLength,
            status: targetStatus,
            remarks: adjustNote,
          },
        },
        { new: true, ...(session ? { session } : {}) }
      );

      if (!updatedRoll) {
        throw new AppError('Unable to update roll concurrently', 409);
      }

      const [transactionId] = await generateTransactionIds(1, session);
      const [transaction] = await Transaction.create(
        [
          {
            transactionId,
            product: updatedRoll.product,
            roll: updatedRoll._id,
            rollId: updatedRoll.rollId,
            vendor: updatedRoll.vendor,
            purchase: updatedRoll.purchase,
            type: 'adjustment',
            quantity: round2(Math.abs(targetLength - existing.remainingLength)),
            previousLength: existing.remainingLength,
            newLength: targetLength,
            remarks: adjustNote,
          },
        ],
        session ? { session } : undefined
      );

      const populatedRoll = await Roll.findById(updatedRoll._id)
        .populate('product', 'name sku category')
        .populate('vendor', 'vendorName companyName')
        .session(session || null);

      return { roll: populatedRoll, transaction };
    }

    throw new AppError('Invalid adjustment action. Use "damage" or "adjust".', 400);
  });
}

module.exports = {
  createPurchaseAndRolls,
  cutRoll,
  adjustRoll,
  round2,
};
