const express = require('express');
const router = express.Router();
const {
  getAllMembers,
  createMember,
  updateMember,
  deleteMember,
  renewMembership,
  getMyDashboard
} = require('../controllers/memberController');
const { protect, adminOnly } = require('../middleware/auth');

// Member's own dashboard (must come before /:id routes)
router.get('/dashboard', protect, getMyDashboard);

// Renewal can be triggered by the member themself or by admin
router.post('/:id/renew', protect, renewMembership);

// Admin-only member management
router.get('/', protect, adminOnly, getAllMembers);
router.post('/', protect, adminOnly, createMember);
router.put('/:id', protect, adminOnly, updateMember);
router.delete('/:id', protect, adminOnly, deleteMember);

module.exports = router;
