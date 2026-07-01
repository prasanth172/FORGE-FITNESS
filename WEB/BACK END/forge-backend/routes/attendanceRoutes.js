const express = require('express');
const router = express.Router();
const { checkIn, getTodayAttendance, getAttendanceStats } = require('../controllers/attendanceController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/checkin', protect, adminOnly, checkIn);
router.get('/today', protect, adminOnly, getTodayAttendance);
router.get('/stats', protect, adminOnly, getAttendanceStats);

module.exports = router;
