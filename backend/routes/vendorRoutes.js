const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const {
  createVendor,
  getVendors,
  getVendorById,
  updateVendor,
} = require('../controllers/vendorController');

const router = express.Router();

const vendorValidation = [
  body('vendorName').trim().notEmpty().withMessage('Vendor name is required'),
  body('companyName').trim().notEmpty().withMessage('Company name is required'),
  body('contactPerson').trim().notEmpty().withMessage('Contact person is required'),
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
];

router.get('/', getVendors);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid vendor ID'), validate], getVendorById);
router.post('/', [...vendorValidation, validate], createVendor);
router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid vendor ID'),
    body('email').optional().trim().isEmail().withMessage('Valid email is required'),
    validate,
  ],
  updateVendor
);

module.exports = router;
