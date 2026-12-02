const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const {
  getRolls,
  getRollById,
  getRollsByProduct,
  cutRollHandler,
  adjustRollHandler,
} = require('../controllers/rollController');

const router = express.Router();

router.get('/', getRolls);
router.get(
  '/product/:productId',
  [param('productId').isMongoId().withMessage('Invalid product ID'), validate],
  getRollsByProduct
);
router.get('/:id', getRollById);

router.post(
  '/cut',
  [
    body('rollId').notEmpty().withMessage('Roll ID is required'),
    body('cutLength')
      .isFloat({ gt: 0 })
      .withMessage('Cutting length must be greater than zero'),
    validate,
  ],
  cutRollHandler
);

router.patch(
  '/:id/adjust',
  [
    param('id').isMongoId().withMessage('Invalid roll ID'),
    body('action')
      .optional()
      .isIn(['damage', 'adjust'])
      .withMessage('Action must be damage or adjust'),
    body('newLength')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('New length must be 0 or greater'),
    validate,
  ],
  adjustRollHandler
);

module.exports = router;
