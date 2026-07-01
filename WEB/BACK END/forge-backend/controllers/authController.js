const jwt = require('jsonwebtoken');
const Member = require('../models/Member');
const Notification = require('../models/Notification');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
};

const planPrices = { Monthly: 1000, Quarterly: 2500, Yearly: 10000 };
const planDurationDays = { Monthly: 30, Quarterly: 90, Yearly: 365 };

const generateMemberId = async () => {
  const count = await Member.countDocuments();
  return 'FF-' + String(count + 1).padStart(3, '0');
};

// @route POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, plan, age, gender } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Please fill all required fields.' });
    }

    const existing = await Member.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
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
      password,
      age,
      gender,
      plan: selectedPlan,
      planPrice: planPrices[selectedPlan],
      membershipStartDate: startDate,
      membershipExpiryDate: expiryDate,
      membershipStatus: 'active'
    });

    await Notification.create({
      member: member._id,
      message: `Welcome to Forge Fitness, ${name}! Your ${selectedPlan} membership is now active.`,
      type: 'general'
    });

    const token = signToken(member._id);
    res.status(201).json({
      success: true,
      token,
      user: sanitizeMember(member)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const user = await Member.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    user.refreshStatus();
    await user.save();

    const token = signToken(user._id);
    res.json({ success: true, token, user: sanitizeMember(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/auth/me
exports.getMe = async (req, res) => {
  req.user.refreshStatus();
  await req.user.save();
  res.json({ success: true, user: sanitizeMember(req.user) });
};

function sanitizeMember(member) {
  const obj = member.toObject ? member.toObject() : member;
  delete obj.password;
  return obj;
}

exports.sanitizeMember = sanitizeMember;
