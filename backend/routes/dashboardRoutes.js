const express = require('express');
const {
  getDashboardStats,
  getLowStockProducts,
  getRecentTransactions,
} = require('../controllers/dashboardController');

const router = express.Router();

router.get('/stats', getDashboardStats);
router.get('/low-stock', getLowStockProducts);
router.get('/recent-transactions', getRecentTransactions);

module.exports = router;
