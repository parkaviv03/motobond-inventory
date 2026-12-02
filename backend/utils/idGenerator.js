const Counter = require('../models/Counter');

/**
 * Atomically reserve `count` sequential numbers for a given counter key.
 * Safe under concurrent calls and optional MongoDB sessions.
 */
async function reserveSequenceRange(key, count = 1, session = null) {
  const options = { new: true, upsert: true };
  if (session) {
    options.session = session;
  }

  const counter = await Counter.findOneAndUpdate(
    { _id: key },
    { $inc: { seq: count } },
    options
  );

  const end = counter.seq;
  const start = end - count + 1;
  return { start, end };
}

function formatCode(prefix, num, padLength = 5) {
  return `${prefix}${String(num).padStart(padLength, '0')}`;
}

async function generateRollIds(count = 1, session = null) {
  const { start, end } = await reserveSequenceRange('roll', count, session);
  const ids = [];
  for (let i = start; i <= end; i += 1) {
    ids.push(formatCode('ROLL', i, 5));
  }
  return ids;
}

async function generatePurchaseNumber(session = null) {
  const { start } = await reserveSequenceRange('purchase', 1, session);
  return formatCode('PUR-', start, 5);
}

async function generateTransactionIds(count = 1, session = null) {
  const { start, end } = await reserveSequenceRange('transaction', count, session);
  const ids = [];
  for (let i = start; i <= end; i += 1) {
    ids.push(formatCode('TXN-', start === end ? start : i, 6));
  }
  return ids;
}

module.exports = {
  reserveSequenceRange,
  generateRollIds,
  generatePurchaseNumber,
  generateTransactionIds,
};
