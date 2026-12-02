const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { createEnquiry, getEnquiries } = require('../controllers/enquiryController');

const router = express.Router();

router.get('/', getEnquiries);
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('company').trim().notEmpty().withMessage('Company name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required'),
    body('message').trim().notEmpty().withMessage('Message is required'),
    validate,
  ],
  createEnquiry
);

module.exports = router;
