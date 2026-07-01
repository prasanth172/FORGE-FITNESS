const express = require('express');
const router = express.Router();
const { getAllPayments, getRevenueStats, updatePaymentStatus } = require('../controllers/paymentController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, adminOnly, getAllPayments);
router.get('/revenue', protect, adminOnly, getRevenueStats);
router.put('/:id', protect, adminOnly, updatePaymentStatus);

module.exports = router;
