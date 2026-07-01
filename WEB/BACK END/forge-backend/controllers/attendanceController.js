const Attendance = require('../models/Attendance');
const Member = require('../models/Member');

const todayStr = () => new Date().toISOString().slice(0, 10);

// @route POST /api/attendance/checkin  (admin scans member QR, or member self check-in)
exports.checkIn = async (req, res) => {
  try {
    const { memberId } = req.body; // memberId = the FF-001 style ID encoded in the QR
    const member = await Member.findOne({ memberId });
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }

    const date = todayStr();
    let record = await Attendance.findOne({ member: member._id, date });

    if (record && !record.checkOut) {
      record.checkOut = new Date();
      await record.save();
      return res.json({ success: true, message: `${member.name} checked out.`, record, action: 'checkout' });
    }

    if (record && record.checkOut) {
      return res.status(400).json({ success: false, message: `${member.name} already completed attendance today.` });
    }

    record = await Attendance.create({
      member: member._id,
      date,
      checkIn: new Date(),
      method: 'QR'
    });

    res.json({ success: true, message: `${member.name} checked in.`, record, action: 'checkin' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/attendance/today  (admin only)
exports.getTodayAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({ date: todayStr() })
      .populate('member', 'name memberId')
      .sort({ checkIn: -1 });
    res.json({ success: true, count: records.length, records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/attendance/stats  (admin only)
exports.getAttendanceStats = async (req, res) => {
  try {
    const today = todayStr();
    const startOfMonth = new Date();
    startOfMonth.setDate(1);

    const todayCount = await Attendance.countDocuments({ date: today });
    const monthCount = await Attendance.countDocuments({ date: { $gte: startOfMonth.toISOString().slice(0, 10) } });

    res.json({ success: true, todayCount, monthCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
