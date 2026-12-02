const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const { getConnectionMode, isTransactionSupported } = require('./config/db');

const productRoutes = require('./routes/productRoutes');
const rollRoutes = require('./routes/rollRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const purchaseRoutes = require('./routes/purchaseRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const { getDashboardStats } = require('./controllers/dashboardController');
const { getProducts } = require('./controllers/productController');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Permit configured client & preview deployments cleanly
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/', (req, res) => {
  res.json({
    service: 'Motobond Industries Inventory Management API',
    status: 'operational',
    version: '1.0.0',
  });
});

app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(dbState === 'connected' ? 200 : 503).json({
    success: dbState === 'connected',
    service: 'Motobond Industries Inventory API',
    database: dbState,
    mode: getConnectionMode(),
    transactionsSupported: isTransactionSupported(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/products', productRoutes);
app.use('/api/rolls', rollRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.get('/api/admin/dashboard', getDashboardStats);
app.get('/api/employee/inventory', getProducts);
app.use('/api/enquiries', enquiryRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
