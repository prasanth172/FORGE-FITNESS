const Member = require('../models/Member');
const Payment = require('../models/Payment');
const Attendance = require('../models/Attendance');

// @route GET /api/dashboard/stats  (admin only - overview cards)
exports.getDashboardStats = async (req, res) => {
  try {
    const members = await Member.find({ role: 'member' });
    members.forEach(m => m.refreshStatus());
    await Promise.all(members.map(m => m.save()));

    const totalMembers = members.length;
    const activeMembers = members.filter(m => m.membershipStatus === 'active').length;
    const expiringMembers = members.filter(m => m.membershipStatus === 'expiring').length;
    const expiredMembers = members.filter(m => m.membershipStatus === 'expired').length;

    const today = new Date().toISOString().slice(0, 10);
    const todayAttendance = await Attendance.countDocuments({ date: today });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    const monthlyPayments = await Payment.find({ status: 'Paid', createdAt: { $gte: startOfMonth } });
    const monthlyRevenue = monthlyPayments.reduce((sum, p) => sum + p.amount, 0);

    const yearStart = new Date(new Date().getFullYear(), 0, 1);
    const yearlyPayments = await Payment.find({ status: 'Paid', createdAt: { $gte: yearStart } });
    const yearlyRevenue = yearlyPayments.reduce((sum, p) => sum + p.amount, 0);

    const planCounts = {
      Monthly: members.filter(m => m.plan === 'Monthly').length,
      Quarterly: members.filter(m => m.plan === 'Quarterly').length,
      Yearly: members.filter(m => m.plan === 'Yearly').length
    };

    const genderCounts = {
      Male: members.filter(m => m.gender === 'Male').length,
      Female: members.filter(m => m.gender === 'Female').length,
      Other: members.filter(m => m.gender === 'Other').length
    };

    const recentPayments = await Payment.find({})
      .populate('member', 'name memberId')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalMembers,
        activeMembers,
        expiringMembers,
        expiredMembers,
        todayAttendance,
        monthlyRevenue,
        yearlyRevenue,
        planCounts,
        genderCounts
      },
      recentPayments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
