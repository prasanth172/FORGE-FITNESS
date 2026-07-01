const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD for easy querying
  checkIn: { type: Date, required: true },
  checkOut: { type: Date },
  method: { type: String, enum: ['QR', 'Manual'], default: 'QR' }
});

// Prevent duplicate check-ins for the same member on the same day
attendanceSchema.index({ member: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
