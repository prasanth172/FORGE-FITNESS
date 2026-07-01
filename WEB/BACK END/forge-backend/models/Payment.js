const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  plan: { type: String, enum: ['Monthly', 'Quarterly', 'Yearly'], required: true },
  amount: { type: Number, required: true },
  method: { type: String, enum: ['UPI', 'Card', 'Cash', 'Net Banking', 'Other'], default: 'Cash' },
  status: { type: String, enum: ['Paid', 'Pending', 'Failed'], default: 'Paid' },
  invoiceNumber: { type: String, unique: true },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Payment', paymentSchema);
