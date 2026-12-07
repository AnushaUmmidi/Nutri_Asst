const WeightLog = require('../models/WeightLog');
const { getTodayDateString, round1 } = require('../utils/nutritionCalculator');

const getWeightLogs = async (req, res, next) => {
  try {
    const logs = await WeightLog.find({ user: req.user._id }).sort({ date: 1, createdAt: 1 });
    const startingKg = logs.length > 0 ? logs[0].weightKg : req.user.currentWeightKg || null;
    const latestKg = logs.length > 0 ? logs[logs.length - 1].weightKg : req.user.currentWeightKg || null;

    res.status(200).json({
      success: true,
      data: {
        logs,
        summary: {
          startingKg,
          latestKg,
          targetKg: req.user.targetWeightKg || null,
          changeKg:
            startingKg !== null && latestKg !== null ? round1(latestKg - startingKg) : 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const createWeightLog = async (req, res, next) => {
  try {
    const { weightKg, date, note = '' } = req.body;
    const log = await WeightLog.create({
      user: req.user._id,
      weightKg: Number(weightKg),
      date: date || getTodayDateString(),
      note,
    });

    res.status(201).json({
      success: true,
      message: 'Weight entry recorded.',
      data: { log },
    });
  } catch (error) {
    next(error);
  }
};

const updateWeightLog = async (req, res, next) => {
  try {
    const log = await WeightLog.findOne({ _id: req.params.id, user: req.user._id });
    if (!log) {
      return res.status(404).json({ success: false, message: 'Weight log not found.' });
    }

    if (req.body.weightKg !== undefined) log.weightKg = Number(req.body.weightKg);
    if (req.body.date !== undefined) log.date = req.body.date;
    if (req.body.note !== undefined) log.note = req.body.note;

    await log.save();
    res.status(200).json({
      success: true,
      message: 'Weight entry updated.',
      data: { log },
    });
  } catch (error) {
    next(error);
  }
};

const deleteWeightLog = async (req, res, next) => {
  try {
    const log = await WeightLog.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!log) {
      return res.status(404).json({ success: false, message: 'Weight log not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Weight entry deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWeightLogs,
  createWeightLog,
  updateWeightLog,
  deleteWeightLog,
};
