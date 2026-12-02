const mongoose = require('mongoose');

let memoryServer = null;
let transactionsSupported = false;
let connectionMode = 'unconnected';

/**
 * Detect whether the connected MongoDB deployment supports multi-document transactions
 * (replica set or sharded cluster). Standalone servers do not support sessions/transactions.
 */
async function detectTransactionSupport() {
  try {
    const admin = mongoose.connection.db.admin();
    const hello = await admin.command({ hello: 1 });
    transactionsSupported = Boolean(hello.setName || hello.msg === 'isdbgrid');
  } catch {
    transactionsSupported = false;
  }
  return transactionsSupported;
}

function isTransactionSupported() {
  return transactionsSupported;
}

function getConnectionMode() {
  return connectionMode;
}

/**
 * Connect to MongoDB:
 * - When uriOverride is provided (e.g. integration tests), connects directly to it.
 * - When USE_IN_MEMORY_DB=true (development/demo only), ignores MONGODB_URI so it never
 *   attempts to connect to 127.0.0.1:27017 and starts an in-memory MongoDB replica set
 *   to preserve multi-document transaction support.
 * - Otherwise connects to the persistent MONGODB_URI (MongoDB Atlas or local MongoDB).
 */
async function connectDB(uriOverride) {
  const useInMemory = String(process.env.USE_IN_MEMORY_DB || '').toLowerCase() === 'true';
  let uri = uriOverride;

  if (!uri) {
    if (useInMemory) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error(
          'USE_IN_MEMORY_DB=true is not allowed in production. Set USE_IN_MEMORY_DB=false and configure a persistent MongoDB Atlas MONGODB_URI.'
        );
      }
      const { MongoMemoryReplSet } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
      uri = memoryServer.getUri();
      connectionMode = 'in-memory-replset';
      console.log('Started in-memory MongoDB replica set (USE_IN_MEMORY_DB=true)');
    } else {
      uri = process.env.MONGODB_URI;
      connectionMode = 'persistent';
    }
  } else {
    connectionMode = 'override';
  }

  if (!uri) {
    throw new Error(
      'MONGODB_URI is not configured. Provide MONGODB_URI in backend/.env or set USE_IN_MEMORY_DB=true for local development.'
    );
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
  await detectTransactionSupport();
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  connectionMode = 'unconnected';
}

/**
 * Run an operation inside a MongoDB transaction when supported (Atlas / Replica Set),
 * or execute directly without a session on standalone MongoDB while preserving
 * atomic conditional queries.
 */
async function runWithTransaction(work) {
  if (!transactionsSupported) {
    return work(null);
  }

  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

module.exports = {
  connectDB,
  disconnectDB,
  detectTransactionSupport,
  isTransactionSupported,
  getConnectionMode,
  runWithTransaction,
};
