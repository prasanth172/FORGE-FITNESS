const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['expiry', 'payment', 'general', 'workout'], default: 'general' },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);
