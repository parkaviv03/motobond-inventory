const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { MongoMemoryReplSet } = require('mongodb-memory-server');

const app = require('../app');
const { connectDB, disconnectDB, isTransactionSupported } = require('../config/db');
const { seedDatabase } = require('../seed/seed');

let replSet;

describe('Motobond Industries Inventory API - End-to-End Business Logic', () => {
  before(async () => {
    process.env.NODE_ENV = 'test';
    replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await connectDB(replSet.getUri());
  });

  after(async () => {
    await disconnectDB();
    if (replSet) {
      await replSet.stop();
    }
  });

  let createdProductId;
  let createdVendorId;
  let createdRollId;
  let createdRollMongoId;
  let secondRollMongoId;

  it('confirms MongoDB replica set transactions are enabled', () => {
    assert.equal(isTransactionSupported(), true);
  });

  it('health check returns operational connected state', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('Product CRUD: creates product, rejects duplicate SKU, edits, and deactivates', async () => {
    const createRes = await request(app).post('/api/products').send({
      name: 'Automotive Tape A',
      sku: 'MB-TEST-100',
      category: 'Acrylic Foam Bonding Tape',
      width: 25,
      thickness: 1.1,
      brand: 'Motobond ProSeries',
      standardRollLength: 100,
      purchasePrice: 1200,
      sellingPrice: 1550,
      minimumStock: 150,
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.sku, 'MB-TEST-100');
    createdProductId = createRes.body.data._id;

    // Duplicate SKU must be rejected with 409
    const dupRes = await request(app).post('/api/products').send({
      name: 'Duplicate Tape',
      sku: 'mb-test-100',
      category: 'Acrylic Foam Bonding Tape',
      width: 25,
      thickness: 1.1,
      brand: 'Motobond ProSeries',
      standardRollLength: 100,
      purchasePrice: 1200,
      sellingPrice: 1550,
      minimumStock: 150,
    });
    assert.equal(dupRes.status, 409);

    // Edit product
    const editRes = await request(app)
      .put(`/api/products/${createdProductId}`)
      .send({ minimumStock: 200 });
    assert.equal(editRes.status, 200);
    assert.equal(editRes.body.data.minimumStock, 200);

    // Deactivate and reactivate product
    const deactRes = await request(app).patch(`/api/products/${createdProductId}/deactivate`);
    assert.equal(deactRes.status, 200);
    assert.equal(deactRes.body.data.isActive, false);

    const reactRes = await request(app)
      .patch(`/api/products/${createdProductId}/deactivate`)
      .send({ isActive: true });
    assert.equal(reactRes.status, 200);
    assert.equal(reactRes.body.data.isActive, true);
  });

  it('Vendor CRUD: creates vendor and lists vendors', async () => {
    const vRes = await request(app).post('/api/vendors').send({
      vendorName: 'ABC Suppliers',
      companyName: 'ABC Automotive Adhesives Pvt. Ltd.',
      contactPerson: 'Arjun Mehta',
      email: 'arjun@abcsuppliers.example.com',
      phone: '+91-98765-43210',
      address: 'Plot 21, Chakan Industrial Area, Pune',
      gstNumber: '27AABCA9999K1Z1',
    });
    assert.equal(vRes.status, 201);
    createdVendorId = vRes.body.data._id;

    const listRes = await request(app).get('/api/vendors');
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.data.some((v) => v._id === createdVendorId));
  });

  it('Purchase: receives 5 rolls x 100m = 500m and creates 5 unique rolls & transactions', async () => {
    const purRes = await request(app).post('/api/purchases').send({
      productId: createdProductId,
      vendorId: createdVendorId,
      numberOfRolls: 5,
      lengthPerRoll: 100,
      purchasePrice: 1200,
      invoiceNumber: 'INV-TEST-001',
      remarks: 'Initial test batch',
    });
    assert.equal(purRes.status, 201);
    assert.equal(purRes.body.data.rolls.length, 5);
    assert.equal(purRes.body.data.summary.totalLength, 500);

    const uniqueIds = new Set(purRes.body.data.rolls.map((r) => r.rollId));
    assert.equal(uniqueIds.size, 5);

    createdRollMongoId = purRes.body.data.rolls[0]._id;
    createdRollId = purRes.body.data.rolls[0].rollId;
    secondRollMongoId = purRes.body.data.rolls[1]._id;

    // Product stock should now show 5 available rolls & 500m
    const prodRes = await request(app).get(`/api/products/${createdProductId}`);
    assert.equal(prodRes.status, 200);
    assert.equal(prodRes.body.data.availableRolls, 5);
    assert.equal(prodRes.body.data.totalAvailableLength, 500);
  });

  it('Cutting: cuts 35m from 100m roll -> leaves 65m on same roll & rejects invalid cuts', async () => {
    // Cut 35m from 100m roll
    const cutRes = await request(app).post('/api/rolls/cut').send({
      rollId: createdRollId,
      cutLength: 35,
      remarks: 'Bumper trim cut',
    });
    assert.equal(cutRes.status, 200);
    assert.equal(cutRes.body.data.previousLength, 100);
    assert.equal(cutRes.body.data.newLength, 65);
    assert.equal(cutRes.body.data.roll.rollId, createdRollId);
    assert.equal(cutRes.body.data.roll.status, 'available');

    // Inventory should show 5 available rolls & 465m total
    const prodRes = await request(app).get(`/api/products/${createdProductId}`);
    assert.equal(prodRes.body.data.availableRolls, 5);
    assert.equal(prodRes.body.data.totalAvailableLength, 465);

    // Reject over-cut (70m > 65m)
    const overCutRes = await request(app).post('/api/rolls/cut').send({
      rollId: createdRollId,
      cutLength: 70,
    });
    assert.equal(overCutRes.status, 400);

    // Reject zero or negative cut
    const zeroCutRes = await request(app).post('/api/rolls/cut').send({
      rollId: createdRollId,
      cutLength: 0,
    });
    assert.equal(zeroCutRes.status, 400);

    const negCutRes = await request(app).post('/api/rolls/cut').send({
      rollId: createdRollId,
      cutLength: -10,
    });
    assert.equal(negCutRes.status, 400);

    // Cut exact remaining 65m -> roll becomes depleted and excluded from available count
    const depleteRes = await request(app).post('/api/rolls/cut').send({
      rollId: createdRollId,
      cutLength: 65,
    });
    assert.equal(depleteRes.status, 200);
    assert.equal(depleteRes.body.data.roll.remainingLength, 0);
    assert.equal(depleteRes.body.data.roll.status, 'depleted');

    // Reject cutting depleted roll
    const cutDepletedRes = await request(app).post('/api/rolls/cut').send({
      rollId: createdRollId,
      cutLength: 5,
    });
    assert.equal(cutDepletedRes.status, 400);
  });

  it('Concurrency: prevents double deduction when two requests cut 60m concurrently from a 100m roll', async () => {
    const [resA, resB] = await Promise.all([
      request(app).post('/api/rolls/cut').send({ rollId: secondRollMongoId, cutLength: 60 }),
      request(app).post('/api/rolls/cut').send({ rollId: secondRollMongoId, cutLength: 60 }),
    ]);

    const statuses = [resA.status, resB.status].sort();
    assert.equal(statuses[0], 200);
    assert.ok(statuses[1] === 400 || statuses[1] === 409);

    const rollCheck = await request(app).get(`/api/rolls/${secondRollMongoId}`);
    assert.equal(rollCheck.body.data.remainingLength, 40);
  });

  it('Damage handling: marks roll damaged, excludes from available inventory, and logs damage transaction', async () => {
    const dmgRes = await request(app)
      .patch(`/api/rolls/${secondRollMongoId}/adjust`)
      .send({ action: 'damage', remarks: 'Edge crushed in transit' });

    assert.equal(dmgRes.status, 200);
    assert.equal(dmgRes.body.data.roll.status, 'damaged');
    assert.equal(dmgRes.body.data.transaction.type, 'damage');

    // Available count should drop from 4 to 3 (300m left across remaining 3 full rolls)
    const prodRes = await request(app).get(`/api/products/${createdProductId}`);
    assert.equal(prodRes.body.data.availableRolls, 3);
    assert.equal(prodRes.body.data.totalAvailableLength, 300);

    // Reject cutting damaged roll
    const cutDmgRes = await request(app).post('/api/rolls/cut').send({
      rollId: secondRollMongoId,
      cutLength: 10,
    });
    assert.equal(cutDmgRes.status, 400);
  });

  it('Seed & Dashboard: seeds >= 200 products and verifies dashboard KPIs & low-stock alerts', async () => {
    const summary = await seedDatabase({ silent: true });
    assert.ok(summary.products >= 200);

    const statsRes = await request(app).get('/api/dashboard/stats');
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.body.data.kpis.totalProducts >= 200);
    assert.ok(statsRes.body.data.kpis.totalAvailableRolls > 0);
    assert.ok(statsRes.body.data.kpis.totalInventoryMetres > 0);
    assert.ok(statsRes.body.data.kpis.totalInventoryValue > 0);
    assert.ok(statsRes.body.data.kpis.zeroStockCount >= 8);
    assert.ok(statsRes.body.data.kpis.lowStockCount >= 18);

    const lowRes = await request(app).get('/api/dashboard/low-stock');
    assert.equal(lowRes.status, 200);
    assert.ok(lowRes.body.summary.zeroStockCount >= 8);
    assert.ok(lowRes.body.summary.lowStockCount >= 18);

    const adminDashRes = await request(app).get('/api/admin/dashboard');
    assert.equal(adminDashRes.status, 200);
    assert.ok(adminDashRes.body.data.kpis.totalProducts >= 200);

    const empInvRes = await request(app).get('/api/employee/inventory');
    assert.equal(empInvRes.status, 200);
    assert.ok(empInvRes.body.pagination.total >= 200);
  });
});
