const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const memberSchema = new mongoose.Schema({
  memberId: {
    type: String,
    unique: true,
    required: true
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone is required'],
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 4,
    select: false
  },
  role: {
    type: String,
    enum: ['member', 'admin'],
    default: 'member'
  },
  age: { type: Number },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Male' },
  address: { type: String },
  emergencyContact: { type: String },

  // Membership info
  plan: {
    type: String,
    enum: ['Monthly', 'Quarterly', 'Yearly', 'None'],
    default: 'None'
  },
  planPrice: { type: Number, default: 0 },
  membershipStartDate: { type: Date },
  membershipExpiryDate: { type: Date },
  membershipStatus: {
    type: String,
    enum: ['active', 'expiring', 'expired', 'none'],
    default: 'none'
  },

  assignedTrainer: { type: mongoose.Schema.Types.ObjectId, ref: 'Trainer' },

  // Body stats
  weight: { type: Number },
  height: { type: Number },
  waterIntakeL: { type: Number, default: 0 },

  profilePhoto: { type: String, default: '' },

  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
memberSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare entered password with hashed password
memberSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Auto-update membership status based on expiry date
memberSchema.methods.refreshStatus = function () {
  if (!this.membershipExpiryDate) {
    this.membershipStatus = 'none';
    return;
  }
  const now = new Date();
  const daysLeft = Math.ceil((this.membershipExpiryDate - now) / (1000 * 60 * 60 * 24));
  if (daysLeft < 0) this.membershipStatus = 'expired';
  else if (daysLeft <= 10) this.membershipStatus = 'expiring';
  else this.membershipStatus = 'active';
};

module.exports = mongoose.model('Member', memberSchema);
