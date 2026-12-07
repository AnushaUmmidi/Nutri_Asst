const User = require('../models/User');
const WeightLog = require('../models/WeightLog');
const { sanitizeUser } = require('./authController');
const {
  calculateDailyNutritionTargets,
  getTodayDateString,
} = require('../utils/nutritionCalculator');

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.status(200).json({
      success: true,
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const allowedFields = [
      'fullName',
      'age',
      'heightCm',
      'currentWeightKg',
      'targetWeightKg',
      'gender',
      'activityLevel',
      'fitnessGoal',
      'dietaryPreference',
      'foodAllergies',
      'dietaryRestrictions',
      'dailyWaterTargetMl',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    }

    // Normalize array inputs
    if (Array.isArray(user.foodAllergies)) {
      user.foodAllergies = user.foodAllergies
        .map((s) => String(s).trim())
        .filter(Boolean);
    }
    if (Array.isArray(user.dietaryRestrictions)) {
      user.dietaryRestrictions = user.dietaryRestrictions
        .map((s) => String(s).trim())
        .filter(Boolean);
    }

    const hasCoreMetrics = Boolean(user.age && user.heightCm && user.currentWeightKg);
    if (hasCoreMetrics) {
      user.profileCompleted = true;
      const targets = calculateDailyNutritionTargets({
        age: user.age,
        heightCm: user.heightCm,
        currentWeightKg: user.currentWeightKg,
        gender: user.gender,
        activityLevel: user.activityLevel,
        fitnessGoal: user.fitnessGoal,
      });

      user.calculatedTargets = {
        bmr: targets.bmr,
        tdee: targets.tdee,
        calories: targets.calories,
        proteinGrams: targets.proteinGrams,
        carbsGrams: targets.carbsGrams,
        fatGrams: targets.fatGrams,
        fiberGrams: targets.fiberGrams,
        formulaUsed: targets.formulaUsed,
        assumptions: targets.assumptions,
      };

      if (!req.body.dailyWaterTargetMl && !user.dailyWaterTargetMl) {
        user.dailyWaterTargetMl = targets.estimatedWaterMl;
      }

      // Seed an initial WeightLog entry if the user has zero weight logs yet
      const existingLogsCount = await WeightLog.countDocuments({ user: user._id });
      if (existingLogsCount === 0) {
        await WeightLog.create({
          user: user._id,
          weightKg: user.currentWeightKg,
          date: getTodayDateString(),
          note: 'Starting weight from profile setup',
        });
      }
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile and nutritional estimates updated.',
      data: {
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
