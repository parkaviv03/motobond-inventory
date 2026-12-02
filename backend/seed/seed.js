require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const Purchase = require('../models/Purchase');
const Roll = require('../models/Roll');
const Transaction = require('../models/Transaction');
const Counter = require('../models/Counter');
const Enquiry = require('../models/Enquiry');

const CATEGORIES = [
  {
    name: 'Acrylic Foam Bonding Tape',
    code: 'AFB',
    widths: [12, 19, 25, 38, 50],
    thicknesses: [0.8, 1.1, 1.5, 2.0],
    lengths: [33, 50, 66],
    basePrice: 1450,
  },
  {
    name: 'Automotive Masking & Paint Tape',
    code: 'AMP',
    widths: [18, 24, 36, 48, 72],
    thicknesses: [0.14, 0.16, 0.18],
    lengths: [50, 100],
    basePrice: 620,
  },
  {
    name: 'Wire Harness & Cloth Tape',
    code: 'WHC',
    widths: [15, 19, 25, 32],
    thicknesses: [0.22, 0.28, 0.35],
    lengths: [25, 50, 100],
    basePrice: 780,
  },
  {
    name: 'Die-Cut & Emblem Mounting Tape',
    code: 'DEM',
    widths: [10, 15, 20, 30, 50],
    thicknesses: [0.64, 0.8, 1.1, 1.2],
    lengths: [33, 50, 66],
    basePrice: 1680,
  },
  {
    name: 'Heat-Resistant Polyimide & Foil Tape',
    code: 'HPF',
    widths: [12, 25, 38, 50, 75],
    thicknesses: [0.07, 0.1, 0.15],
    lengths: [33, 50, 66],
    basePrice: 1890,
  },
  {
    name: 'Surface Protection & Transit Film',
    code: 'SPT',
    widths: [50, 75, 100, 150],
    thicknesses: [0.05, 0.08, 0.12],
    lengths: [100, 150, 200],
    basePrice: 1120,
  },
  {
    name: 'NVH Acoustic & Foam Dampening Tape',
    code: 'NVH',
    widths: [15, 20, 25, 40, 50],
    thicknesses: [1.0, 2.0, 3.0, 5.0],
    lengths: [25, 33, 50],
    basePrice: 1340,
  },
  {
    name: 'Reflective & Safety Marking Tape',
    code: 'RSM',
    widths: [25, 50, 75, 100],
    thicknesses: [0.25, 0.38, 0.45],
    lengths: [45, 50, 100],
    basePrice: 1520,
  },
];

const BRANDS = [
  'Motobond ProSeries',
  'Motobond DuraTack',
  'Motobond ShieldX',
  'Tesa OEM Grade',
  'Nitto Denko Auto',
  '3M Automotive Spec',
  'Scapa Industrial',
  'Avery Dennison Auto',
];

const ADHESIVE_SERIES = [
  'High-Shear',
  'VHB-Grade',
  'Low-VOC',
  'Thermal-Shield',
  'UV-Lock',
  'OEM-Trim',
  'Flex-Contour',
  'Ultra-Grip',
  'Clean-Peel',
  'EV-Insulate',
];

// Demonstration sample vendors (clearly labeled as sample data)
const SAMPLE_VENDORS = [
  {
    vendorName: 'Apex Polymer Tapes (Sample Vendor)',
    companyName: 'Apex Polymer & Adhesive Pvt. Ltd.',
    contactPerson: 'Rajesh Kulkarni',
    email: 'sales.demo@apexpolymer.example.com',
    phone: '+91-98201-44101',
    address: 'Plot 14, MIDC Industrial Estate, Chakan, Pune, Maharashtra 410501',
    gstNumber: '27AABCA1234D1Z5',
  },
  {
    vendorName: 'Deccan Industrial Films (Sample Vendor)',
    companyName: 'Deccan Industrial Coating & Films Ltd.',
    contactPerson: 'Meenakshi Iyer',
    email: 'orders.demo@deccanfilms.example.com',
    phone: '+91-98402-55202',
    address: 'No. 88, Sipcot Industrial Park, Sriperumbudur, Tamil Nadu 602105',
    gstNumber: '33AABCD2345E1Z8',
  },
  {
    vendorName: 'Vanguard Automotive Supplies (Sample Vendor)',
    companyName: 'Vanguard Technical Tapes India Pvt. Ltd.',
    contactPerson: 'Vikramaditya Singh',
    email: 'supply.demo@vanguardtapes.example.com',
    phone: '+91-98113-66303',
    address: 'Sector 8, IMT Manesar, Gurugram, Haryana 122051',
    gstNumber: '06AABCV3456F1Z2',
  },
  {
    vendorName: 'Saurashtra Bonding Co. (Sample Vendor)',
    companyName: 'Saurashtra Elastomers & Bonding LLP',
    contactPerson: 'Harshad Patel',
    email: 'dispatch.demo@saurashtrabond.example.com',
    phone: '+91-98250-77404',
    address: 'GIDC Phase III, Sanand Automotive Hub, Ahmedabad, Gujarat 382110',
    gstNumber: '24AABFS4567G1Z9',
  },
  {
    vendorName: 'Kaveri Precision Slitters (Sample Vendor)',
    companyName: 'Kaveri Precision Converting Works Pvt. Ltd.',
    contactPerson: 'Ananya Rao',
    email: 'b2b.demo@kaverislitters.example.com',
    phone: '+91-98450-88505',
    address: 'Peenya Industrial Area, Stage 2, Bengaluru, Karnataka 560058',
    gstNumber: '29AABCK5678H1Z1',
  },
  {
    vendorName: 'Nippon Auto Adhesives (Sample Vendor)',
    companyName: 'Nippon Specialty Adhesives Trading Pvt. Ltd.',
    contactPerson: 'Kenji Takahashi',
    email: 'trade.demo@nipponauto.example.com',
    phone: '+91-98180-99606',
    address: 'Plot C-42, Surajpur Industrial Area, Greater Noida, UP 201306',
    gstNumber: '09AABCN6789J1Z4',
  },
  {
    vendorName: 'Bharat Shield Polymers (Sample Vendor)',
    companyName: 'Bharat Shield Coated Materials Ltd.',
    contactPerson: 'Suresh Deshmukh',
    email: 'accounts.demo@bharatshield.example.com',
    phone: '+91-97654-11707',
    address: 'Waluj MIDC Sector K, Chhatrapati Sambhajinagar, Maharashtra 431136',
    gstNumber: '27AABCB7890K1Z7',
  },
  {
    vendorName: 'Zenith Acoustic Substrates (Sample Vendor)',
    companyName: 'Zenith NVH & Foam Substrates Pvt. Ltd.',
    contactPerson: 'Priya Menon',
    email: 'ops.demo@zenithnvh.example.com',
    phone: '+91-98950-22808',
    address: 'Kinfra Hi-Tech Park, Kalamassery, Kochi, Kerala 683503',
    gstNumber: '32AABCZ8901L1Z3',
  },
];

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function buildSampleProducts(targetCount = 210) {
  const products = [];
  let index = 0;

  while (products.length < targetCount) {
    const cat = CATEGORIES[index % CATEGORIES.length];
    const width = cat.widths[index % cat.widths.length];
    const thickness = cat.thicknesses[Math.floor(index / cat.widths.length) % cat.thicknesses.length];
    const stdLength = cat.lengths[Math.floor(index / 3) % cat.lengths.length];
    const brand = BRANDS[index % BRANDS.length];
    const series = ADHESIVE_SERIES[Math.floor(index / CATEGORIES.length) % ADHESIVE_SERIES.length];
    const variantNum = String(index + 1).padStart(3, '0');

    const priceFactor = 0.75 + ((index % 7) * 0.12) + (width / 100);
    const purchasePrice = round2(cat.basePrice * priceFactor * (stdLength / 50));
    const sellingPrice = round2(purchasePrice * 1.24);
    const minimumStock = stdLength * (index % 4 === 0 ? 3 : 2);

    const sku = `MB-${cat.code}-${width}X${stdLength}-${variantNum}`;
    const name = `${series} ${cat.name.split(' ')[0]} ${cat.name.split(' ')[1] || ''} ${width}mm x ${stdLength}m (#${variantNum})`.replace(
      /\s+/g,
      ' '
    );

    products.push({
      name,
      sku,
      category: cat.name,
      width,
      thickness,
      brand,
      standardRollLength: stdLength,
      purchasePrice,
      sellingPrice,
      minimumStock,
      description: `Demonstration sample SKU for Motobond Industries ${cat.name.toLowerCase()} applications (${width}mm width, ${thickness}mm thickness).`,
      isActive: true,
    });

    index += 1;
  }

  return products;
}

async function seedDatabase({ silent = false, skipIfSeeded = false } = {}) {
  const log = (...args) => {
    if (!silent) console.log(...args);
  };

  if (skipIfSeeded) {
    const [existingProducts, existingVendors, existingPurchases, existingRolls, existingTransactions] =
      await Promise.all([
        Product.countDocuments(),
        Vendor.countDocuments(),
        Purchase.countDocuments(),
        Roll.countDocuments(),
        Transaction.countDocuments(),
      ]);

    if (existingProducts > 0 || existingVendors > 0) {
      log(
        `Database already contains records (products: ${existingProducts}, vendors: ${existingVendors}, purchases: ${existingPurchases}, rolls: ${existingRolls}, transactions: ${existingTransactions}). Skipping seed to avoid duplicating or overwriting existing data.`
      );
      return {
        skipped: true,
        vendors: existingVendors,
        products: existingProducts,
        purchases: existingPurchases,
        rolls: existingRolls,
        transactions: existingTransactions,
      };
    }
  }

  log('Clearing existing Motobond inventory collections...');
  await Promise.all([
    Transaction.deleteMany({}),
    Roll.deleteMany({}),
    Purchase.deleteMany({}),
    Product.deleteMany({}),
    Vendor.deleteMany({}),
    Counter.deleteMany({}),
    Enquiry.deleteMany({}),
  ]);

  const vendors = await Vendor.insertMany(SAMPLE_VENDORS);
  log(`Inserted ${vendors.length} demonstration vendors.`);

  const productSpecs = buildSampleProducts(210);
  const products = await Product.insertMany(productSpecs);
  log(`Inserted ${products.length} demonstration tape products.`);

  let rollSeq = 1;
  let purSeq = 1;
  let txnSeq = 1;

  const purchaseDocs = [];
  const rollDocs = [];
  const txnDocs = [];

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  for (let i = 0; i < products.length; i += 1) {
    const product = products[i];
    // Assign 1 or 2 purchases from different vendors to demonstrate multi-vendor sourcing
    const vendorA = vendors[i % vendors.length];
    const vendorB = vendors[(i + 3) % vendors.length];

    // Special inventory profiles so dashboard & low-stock alerts are rich and realistic:
    // Indices 0..7 => Zero-stock products (all rolls depleted or damaged)
    // Indices 8..25 => Low-stock products (available length < minimumStock)
    // Indices 26..209 => Healthy stock across 2-4 rolls, with partial cuts & realistic history
    const isZeroStock = i < 8;
    const isLowStock = i >= 8 && i < 26;

    const batches = [];
    if (isZeroStock) {
      batches.push({ vendor: vendorA, count: 2, daysAgo: 10 + (i % 4) });
    } else if (isLowStock) {
      batches.push({ vendor: vendorA, count: 1, daysAgo: 7 + (i % 5) });
    } else {
      batches.push({ vendor: vendorA, count: 2 + (i % 2), daysAgo: 11 - (i % 10) });
      if (i % 3 === 0) {
        batches.push({ vendor: vendorB, count: 2, daysAgo: 5 - (i % 5) });
      }
    }

    for (let b = 0; b < batches.length; b += 1) {
      const batch = batches[b];
      const purchaseDate = new Date(now - batch.daysAgo * dayMs);
      const purchaseNumber = `PUR-${String(purSeq++).padStart(5, '0')}`;
      const lengthPerRoll = product.standardRollLength;
      const totalLength = round2(batch.count * lengthPerRoll);
      const totalAmount = round2(batch.count * product.purchasePrice);
      const invoiceNumber = `DEMO-INV-${purchaseDate.getFullYear()}-${String(purSeq).padStart(4, '0')}`;

      const batchRollIds = [];
      for (let r = 0; r < batch.count; r += 1) {
        const rollId = `ROLL${String(rollSeq++).padStart(5, '0')}`;
        batchRollIds.push(rollId);
      }

      const purchaseObj = {
        _id: new (require('mongoose').Types.ObjectId)(),
        purchaseNumber,
        vendor: batch.vendor._id,
        product: product._id,
        items: [
          {
            product: product._id,
            numberOfRolls: batch.count,
            lengthPerRoll,
            totalLength,
            purchasePrice: product.purchasePrice,
            totalAmount,
            rollIds: batchRollIds,
          },
        ],
        numberOfRolls: batch.count,
        lengthPerRoll,
        totalLength,
        purchasePrice: product.purchasePrice,
        totalAmount,
        invoiceNumber,
        purchaseDate,
        remarks: 'Demonstration sample stock purchase',
        createdAt: purchaseDate,
        updatedAt: purchaseDate,
      };
      purchaseDocs.push(purchaseObj);

      for (let r = 0; r < batch.count; r += 1) {
        const rollId = batchRollIds[r];
        let remainingLength = lengthPerRoll;
        let status = 'available';
        let rollRemarks = 'Demonstration sample roll in shelf inventory';

        const stockInTxnId = `TXN-${String(txnSeq++).padStart(6, '0')}`;
        const rollObjectId = new (require('mongoose').Types.ObjectId)();

        txnDocs.push({
          transactionId: stockInTxnId,
          product: product._id,
          roll: rollObjectId,
          rollId,
          vendor: batch.vendor._id,
          purchase: purchaseObj._id,
          type: 'stock_in',
          quantity: lengthPerRoll,
          previousLength: 0,
          newLength: lengthPerRoll,
          remarks: `Demo stock received via ${purchaseNumber}`,
          createdAt: purchaseDate,
          updatedAt: purchaseDate,
        });

        // Apply cuts, depletions, or damage depending on profile
        if (isZeroStock) {
          if (i % 2 === 0 && r === 1) {
            status = 'damaged';
            remainingLength = round2(lengthPerRoll * 0.4);
            rollRemarks = 'Demo sample: adhesive edge damaged during handling';

            const cutAmount = round2(lengthPerRoll - remainingLength);
            const cutDate = new Date(purchaseDate.getTime() + 1 * dayMs);
            txnDocs.push({
              transactionId: `TXN-${String(txnSeq++).padStart(6, '0')}`,
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: batch.vendor._id,
              purchase: purchaseObj._id,
              type: 'cut',
              quantity: cutAmount,
              previousLength: lengthPerRoll,
              newLength: remainingLength,
              remarks: 'Demo cutting for automotive bumper trim line',
              createdAt: cutDate,
              updatedAt: cutDate,
            });

            const dmgDate = new Date(purchaseDate.getTime() + 2 * dayMs);
            txnDocs.push({
              transactionId: `TXN-${String(txnSeq++).padStart(6, '0')}`,
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: batch.vendor._id,
              purchase: purchaseObj._id,
              type: 'damage',
              quantity: remainingLength,
              previousLength: remainingLength,
              newLength: 0,
              remarks: rollRemarks,
              createdAt: dmgDate,
              updatedAt: dmgDate,
            });
          } else {
            status = 'depleted';
            remainingLength = 0;
            rollRemarks = 'Demo sample: fully consumed across production shifts';
            const cutDate = new Date(purchaseDate.getTime() + 2 * dayMs);
            txnDocs.push({
              transactionId: `TXN-${String(txnSeq++).padStart(6, '0')}`,
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: batch.vendor._id,
              purchase: purchaseObj._id,
              type: 'cut',
              quantity: lengthPerRoll,
              previousLength: lengthPerRoll,
              newLength: 0,
              remarks: 'Demo full-roll consumption for OEM stickering batch',
              createdAt: cutDate,
              updatedAt: cutDate,
            });
          }
        } else if (isLowStock) {
          const cutAmount = round2(lengthPerRoll * 0.65);
          remainingLength = round2(lengthPerRoll - cutAmount);
          const cutDate = new Date(now - ((i % 6) + 1) * dayMs);
          txnDocs.push({
            transactionId: `TXN-${String(txnSeq++).padStart(6, '0')}`,
            product: product._id,
            roll: rollObjectId,
            rollId,
            vendor: batch.vendor._id,
            purchase: purchaseObj._id,
            type: 'cut',
            quantity: cutAmount,
            previousLength: lengthPerRoll,
            newLength: remainingLength,
            remarks: 'Demo cut — remaining roll returned to rack (low stock)',
            createdAt: cutDate,
            updatedAt: cutDate,
          });
        } else {
          // Healthy products: cut first roll partially, mark occasional roll depleted/damaged
          if (r === 0) {
            const cutAmount = round2(lengthPerRoll * (0.25 + ((i % 4) * 0.1)));
            remainingLength = round2(lengthPerRoll - cutAmount);
            const cutDate = new Date(now - (i % 12) * dayMs);
            txnDocs.push({
              transactionId: `TXN-${String(txnSeq++).padStart(6, '0')}`,
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: batch.vendor._id,
              purchase: purchaseObj._id,
              type: 'cut',
              quantity: cutAmount,
              previousLength: lengthPerRoll,
              newLength: remainingLength,
              remarks: 'Demo cut for chassis & emblem bonding assembly',
              createdAt: cutDate,
              updatedAt: cutDate,
            });
          } else if (b === 0 && r === 2 && i % 10 === 0) {
            status = 'damaged';
            remainingLength = round2(lengthPerRoll * 0.5);
            rollRemarks = 'Demo sample: moisture contamination on outer wrap';
            const dmgDate = new Date(now - (i % 8) * dayMs);
            txnDocs.push({
              transactionId: `TXN-${String(txnSeq++).padStart(6, '0')}`,
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: batch.vendor._id,
              purchase: purchaseObj._id,
              type: 'damage',
              quantity: remainingLength,
              previousLength: remainingLength,
              newLength: 0,
              remarks: rollRemarks,
              createdAt: dmgDate,
              updatedAt: dmgDate,
            });
          } else if (b === 0 && r === 2 && i % 7 === 0) {
            status = 'depleted';
            remainingLength = 0;
            rollRemarks = 'Demo sample: depleted on assembly line';
            const depDate = new Date(now - (i % 9) * dayMs);
            txnDocs.push({
              transactionId: `TXN-${String(txnSeq++).padStart(6, '0')}`,
              product: product._id,
              roll: rollObjectId,
              rollId,
              vendor: batch.vendor._id,
              purchase: purchaseObj._id,
              type: 'cut',
              quantity: lengthPerRoll,
              previousLength: lengthPerRoll,
              newLength: 0,
              remarks: 'Demo shift completion cut',
              createdAt: depDate,
              updatedAt: depDate,
            });
          }
        }

        rollDocs.push({
          _id: rollObjectId,
          rollId,
          product: product._id,
          vendor: batch.vendor._id,
          purchase: purchaseObj._id,
          originalLength: lengthPerRoll,
          remainingLength,
          status,
          receivedDate: purchaseDate,
          remarks: rollRemarks,
          createdAt: purchaseDate,
          updatedAt: purchaseDate,
        });
      }
    }
  }

  await Purchase.insertMany(purchaseDocs);
  await Roll.insertMany(rollDocs);
  await Transaction.insertMany(txnDocs);

  await Counter.insertMany([
    { _id: 'roll', seq: rollSeq - 1 },
    { _id: 'purchase', seq: purSeq - 1 },
    { _id: 'transaction', seq: txnSeq - 1 },
  ]);

  log(`Inserted ${purchaseDocs.length} purchases, ${rollDocs.length} rolls, and ${txnDocs.length} transactions.`);
  log('Database seeding completed successfully for Motobond Industries!');

  return {
    vendors: vendors.length,
    products: products.length,
    purchases: purchaseDocs.length,
    rolls: rollDocs.length,
    transactions: txnDocs.length,
  };
}

if (require.main === module) {
  (async () => {
    try {
      if (String(process.env.USE_IN_MEMORY_DB || '').toLowerCase() === 'true') {
        console.warn(
          'Notice: USE_IN_MEMORY_DB=true is enabled. Standalone seed data will be discarded when this script exits. Set USE_IN_MEMORY_DB=false with a persistent MONGODB_URI (MongoDB Atlas) to persist seeded records.'
        );
      }
      const forceReset = process.argv.includes('--force');
      await connectDB();
      await seedDatabase({ silent: false, skipIfSeeded: !forceReset });
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('Seed error:', err);
      await disconnectDB();
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
