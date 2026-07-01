const Contact = require('../models/Contact');

// @route POST /api/contact  (public - contact form submission)
exports.submitContact = async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email and message are required.' });
    }
    const contact = await Contact.create({ name, email, phone, message });
    res.status(201).json({ success: true, message: 'Message sent successfully! We will contact you within 24 hours.', contact });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/contact  (admin only)
exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, contacts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
