const Enquiry = require('../models/Enquiry');

const createEnquiry = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Thank you for contacting Motobond Industries. Our engineering sales team will respond shortly.',
      data: enquiry,
    });
  } catch (err) {
    next(err);
  }
};

const getEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ success: true, data: enquiries });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createEnquiry,
  getEnquiries,
};
