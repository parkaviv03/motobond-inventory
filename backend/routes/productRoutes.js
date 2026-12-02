const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const {
  createProduct,
  getProducts,
  getCategories,
  getProductById,
  updateProduct,
  deactivateProduct,
} = require('../controllers/productController');

const router = express.Router();

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('sku').trim().notEmpty().withMessage('SKU is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('width').isFloat({ gt: 0 }).withMessage('Width must be greater than 0'),
  body('thickness').isFloat({ gt: 0 }).withMessage('Thickness must be greater than 0'),
  body('brand').trim().notEmpty().withMessage('Brand/manufacturer is required'),
  body('standardRollLength')
    .isFloat({ min: 1 })
    .withMessage('Standard roll length must be at least 1 metre'),
  body('purchasePrice').isFloat({ min: 0 }).withMessage('Purchase price cannot be negative'),
  body('sellingPrice').isFloat({ min: 0 }).withMessage('Selling price cannot be negative'),
  body('minimumStock').isFloat({ min: 0 }).withMessage('Minimum stock cannot be negative'),
];

router.get('/categories', getCategories);
router.get('/', getProducts);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid product ID'), validate], getProductById);
router.post('/', [...productValidation, validate], createProduct);
router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid product ID'),
    body('width').optional().isFloat({ gt: 0 }).withMessage('Width must be greater than 0'),
    body('thickness').optional().isFloat({ gt: 0 }).withMessage('Thickness must be greater than 0'),
    body('standardRollLength')
      .optional()
      .isFloat({ min: 1 })
      .withMessage('Standard roll length must be at least 1 metre'),
    body('purchasePrice').optional().isFloat({ min: 0 }).withMessage('Purchase price cannot be negative'),
    body('sellingPrice').optional().isFloat({ min: 0 }).withMessage('Selling price cannot be negative'),
    body('minimumStock').optional().isFloat({ min: 0 }).withMessage('Minimum stock cannot be negative'),
    validate,
  ],
  updateProduct
);
router.patch(
  '/:id/deactivate',
  [param('id').isMongoId().withMessage('Invalid product ID'), validate],
  deactivateProduct
);

module.exports = router;
