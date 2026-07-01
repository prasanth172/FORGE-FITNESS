const Member = require('../models/Member');
const Payment = require('../models/Payment');
const Attendance = require('../models/Attendance');
const Notification = require('../models/Notification');
const { sanitizeMember } = require('./authController');

const planPrices = { Monthly: 1000, Quarterly: 2500, Yearly: 10000 };
const planDurationDays = { Monthly: 30, Quarterly: 90, Yearly: 365 };

const generateMemberId = async () => {
  const count = await Member.countDocuments();
  return 'FF-' + String(count + 1).padStart(3, '0');
};

const generateInvoiceNumber = async () => {
  const count = await Payment.countDocuments();
  return 'INV-' + String(count + 1001);
};

// @route GET /api/members  (admin only)
exports.getAllMembers = async (req, res) => {
  try {
    const members = await Member.find({ role: 'member' })
      .populate('assignedTrainer', 'name specialization')
      .sort({ createdAt: -1 });

    members.forEach(m => m.refreshStatus());
    await Promise.all(members.map(m => m.save()));

    res.json({ success: true, count: members.length, members: members.map(sanitizeMember) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route POST /api/members  (admin only - add member)
exports.createMember = async (req, res) => {
  try {
    const { name, email, phone, password, plan, age, gender, address, emergencyContact, assignedTrainer } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ success: false, message: 'Name, email and phone are required.' });
    }

    const existing = await Member.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A member with this email already exists.' });
    }

    const memberId = await generateMemberId();
    const selectedPlan = plan && planPrices[plan] ? plan : 'Monthly';
    const startDate = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + planDurationDays[selectedPlan]);

    const member = await Member.create({
      memberId,
      name,
      email: email.toLowerCase(),
      phone,
      password: password || '1234',
      age,
      gender,
      address,
      emergencyContact,
      assignedTrainer: assignedTrainer || undefined,
      plan: selectedPlan,
      planPrice: planPrices[selectedPlan],
      membershipStartDate: startDate,
      membershipExpiryDate: expiryDate,
      membershipStatus: 'active'
    });

    await Payment.create({
      member: member._id,
      plan: selectedPlan,
      amount: planPrices[selectedPlan],
      method: 'Cash',
      status: 'Paid',
      invoiceNumber: await generateInvoiceNumber()
    });

    res.status(201).json({ success: true, member: sanitizeMember(member) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route PUT /api/members/:id  (admin only - edit member)
exports.updateMember = async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.password; // password changes go through a separate flow
    delete updates.role;

    const member = await Member.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }

    res.json({ success: true, member: sanitizeMember(member) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route DELETE /api/members/:id  (admin only)
exports.deleteMember = async (req, res) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }
    res.json({ success: true, message: 'Member deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route POST /api/members/:id/renew  (renew membership - member or admin)
exports.renewMembership = async (req, res) => {
  try {
    const { plan, method } = req.body;
    if (!plan || !planPrices[plan]) {
      return res.status(400).json({ success: false, message: 'Valid plan is required.' });
    }

    const member = await Member.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }

    // If membership still active, extend from current expiry date; otherwise start fresh from today
    const base = member.membershipExpiryDate && member.membershipExpiryDate > new Date()
      ? new Date(member.membershipExpiryDate)
      : new Date();
    base.setDate(base.getDate() + planDurationDays[plan]);

    member.plan = plan;
    member.planPrice = planPrices[plan];
    member.membershipExpiryDate = base;
    member.membershipStatus = 'active';
    await member.save();

    await Payment.create({
      member: member._id,
      plan,
      amount: planPrices[plan],
      method: method || 'Cash',
      status: 'Paid',
      invoiceNumber: await generateInvoiceNumber()
    });

    await Notification.create({
      member: member._id,
      message: `Your ${plan} membership has been renewed successfully!`,
      type: 'payment'
    });

    res.json({ success: true, member: sanitizeMember(member) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/members/dashboard  (logged-in member's own dashboard data)
exports.getMyDashboard = async (req, res) => {
  try {
    const member = req.user;
    member.refreshStatus();
    await member.save();

    const daysRemaining = member.membershipExpiryDate
      ? Math.max(0, Math.ceil((member.membershipExpiryDate - new Date()) / (1000 * 60 * 60 * 24)))
      : 0;

    const payments = await Payment.find({ member: member._id }).sort({ createdAt: -1 }).limit(10);
    const notifications = await Notification.find({ member: member._id }).sort({ createdAt: -1 }).limit(10);

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    const attendance = await Attendance.find({
      member: member._id,
      date: { $gte: startOfMonth.toISOString().slice(0, 10) }
    }).sort({ date: 1 });

    res.json({
      success: true,
      member: sanitizeMember(member),
      daysRemaining,
      payments,
      notifications,
      attendance
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
