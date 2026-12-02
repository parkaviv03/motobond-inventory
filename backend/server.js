require('dotenv').config();
const app = require('./app');
const { connectDB, disconnectDB, getConnectionMode, isTransactionSupported } = require('./config/db');
const Product = require('./models/Product');
const { seedDatabase } = require('./seed/seed');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    const mode = getConnectionMode();
    console.log(
      `MongoDB connected (${mode}, transactions: ${isTransactionSupported() ? 'enabled' : 'disabled'})`
    );

    // When running in local in-memory mode, automatically populate the 210-product demo dataset if empty
    if (mode === 'in-memory-replset') {
      const existingCount = await Product.countDocuments();
      if (existingCount === 0) {
        const summary = await seedDatabase({ silent: true });
        console.log(
          `Auto-seeded in-memory database: ${summary.products} products, ${summary.vendors} vendors, ${summary.rolls} rolls`
        );
      }
    }

    const server = app.listen(PORT, () => {
      console.log(`Motobond Industries API running on port ${PORT}`);
    });

    const shutdown = async () => {
      console.log('Shutting down gracefully...');
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
