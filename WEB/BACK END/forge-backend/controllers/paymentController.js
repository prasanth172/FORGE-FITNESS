const Payment = require('../models/Payment');
const Member = require('../models/Member');

// @route GET /api/payments  (admin only - all payments)
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('member', 'name memberId email')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: payments.length, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/payments/revenue  (admin only - revenue stats for charts)
exports.getRevenueStats = async (req, res) => {
  try {
    const now = new Date();
    const yearStart = new Date(now.getFullYear(), 0, 1);

    const payments = await Payment.find({
      status: 'Paid',
      createdAt: { $gte: yearStart }
    });

    const monthly = Array(12).fill(0);
    payments.forEach(p => {
      const m = new Date(p.createdAt).getMonth();
      monthly[m] += p.amount;
    });

    const thisMonth = new Date().getMonth();
    const monthlyRevenue = monthly[thisMonth];
    const yearlyRevenue = monthly.reduce((a, b) => a + b, 0);

    res.json({ success: true, monthlyBreakdown: monthly, monthlyRevenue, yearlyRevenue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route PUT /api/payments/:id  (admin only - mark pending payment as paid)
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const payment = await Payment.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found.' });
    }
    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
