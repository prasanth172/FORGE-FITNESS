const Trainer = require('../models/Trainer');

// @route GET /api/trainers  (public - shown on website)
exports.getAllTrainers = async (req, res) => {
  try {
    const trainers = await Trainer.find({ isActive: true });
    res.json({ success: true, trainers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route POST /api/trainers  (admin only)
exports.createTrainer = async (req, res) => {
  try {
    const trainer = await Trainer.create(req.body);
    res.status(201).json({ success: true, trainer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route PUT /api/trainers/:id  (admin only)
exports.updateTrainer = async (req, res) => {
  try {
    const trainer = await Trainer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!trainer) return res.status(404).json({ success: false, message: 'Trainer not found.' });
    res.json({ success: true, trainer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route DELETE /api/trainers/:id  (admin only)
exports.deleteTrainer = async (req, res) => {
  try {
    const trainer = await Trainer.findByIdAndDelete(req.params.id);
    if (!trainer) return res.status(404).json({ success: false, message: 'Trainer not found.' });
    res.json({ success: true, message: 'Trainer removed.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
