const WaterIntake = require('../models/WaterIntake');
const { getTodayDateString } = require('../utils/nutritionCalculator');
const { getLastNDates } = require('./dashboardController');

const getWaterIntakes = async (req, res, next) => {
  try {
    const date = req.query.date || getTodayDateString();
    const weekDates = getLastNDates(date, 7);

    const [entries, weekEntries] = await Promise.all([
      WaterIntake.find({ user: req.user._id, date }).sort({ createdAt: -1 }),
      WaterIntake.find({ user: req.user._id, date: { $in: weekDates } }),
    ]);

    const totalMl = entries.reduce((sum, e) => sum + (e.amountMl || 0), 0);
    const targetMl = req.user.dailyWaterTargetMl || 2500;

    const history = weekDates.map((d) => {
      const daySum = weekEntries
        .filter((e) => e.date === d)
        .reduce((s, e) => s + (e.amountMl || 0), 0);
      return { date: d, totalMl: daySum };
    });

    res.status(200).json({
      success: true,
      data: {
        date,
        entries,
        totalMl,
        targetMl,
        remainingMl: Math.max(0, targetMl - totalMl),
        history,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createWaterIntake = async (req, res, next) => {
  try {
    const { amountMl, date, note = '' } = req.body;
    const entry = await WaterIntake.create({
      user: req.user._id,
      amountMl: Number(amountMl),
      date: date || getTodayDateString(),
      note,
      loggedAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: `Added ${entry.amountMl} ml of water.`,
      data: { entry },
    });
  } catch (error) {
    next(error);
  }
};

const updateWaterIntake = async (req, res, next) => {
  try {
    const entry = await WaterIntake.findOne({ _id: req.params.id, user: req.user._id });
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Water entry not found.' });
    }

    if (req.body.amountMl !== undefined) entry.amountMl = Number(req.body.amountMl);
    if (req.body.date !== undefined) entry.date = req.body.date;
    if (req.body.note !== undefined) entry.note = req.body.note;

    await entry.save();
    res.status(200).json({
      success: true,
      message: 'Water entry updated.',
      data: { entry },
    });
  } catch (error) {
    next(error);
  }
};

const deleteWaterIntake = async (req, res, next) => {
  try {
    const entry = await WaterIntake.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Water entry not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Water entry deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWaterIntakes,
  createWaterIntake,
  updateWaterIntake,
  deleteWaterIntake,
};
