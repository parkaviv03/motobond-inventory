const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const {
  createPurchase,
  getPurchases,
  getPurchaseById,
} = require('../controllers/purchaseController');

const router = express.Router();

router.get('/', getPurchases);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid purchase ID'), validate], getPurchaseById);
router.post(
  '/',
  [
    body('productId').isMongoId().withMessage('Valid product ID is required'),
    body('vendorId').isMongoId().withMessage('Valid vendor ID is required'),
    body('numberOfRolls')
      .isInt({ min: 1, max: 500 })
      .withMessage('Number of rolls must be an integer between 1 and 500'),
    body('lengthPerRoll')
      .isFloat({ gt: 0 })
      .withMessage('Length per roll must be greater than 0'),
    body('purchasePrice')
      .isFloat({ min: 0 })
      .withMessage('Purchase price cannot be negative'),
    body('invoiceNumber').trim().notEmpty().withMessage('Invoice / reference number is required'),
    validate,
  ],
  createPurchase
);

module.exports = router;
