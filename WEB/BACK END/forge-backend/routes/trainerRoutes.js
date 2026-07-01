const express = require('express');
const router = express.Router();
const { getAllTrainers, createTrainer, updateTrainer, deleteTrainer } = require('../controllers/trainerController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getAllTrainers); // public
router.post('/', protect, adminOnly, createTrainer);
router.put('/:id', protect, adminOnly, updateTrainer);
router.delete('/:id', protect, adminOnly, deleteTrainer);

module.exports = router;
