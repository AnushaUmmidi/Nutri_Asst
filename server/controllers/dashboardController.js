const Meal = require('../models/Meal');
const Food = require('../models/Food');
const WaterIntake = require('../models/WaterIntake');
const WeightLog = require('../models/WeightLog');
const { computeMealTotals } = require('./mealController');
const { generateRecommendations } = require('../utils/recommendationEngine');
const { getTodayDateString, round1 } = require('../utils/nutritionCalculator');

const getLastNDates = (endDateStr, daysCount) => {
  const [y, m, d] = endDateStr.split('-').map(Number);
  const base = new Date(y, m - 1, d);
  const dates = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const dt = new Date(base);
    dt.setDate(base.getDate() - i);
    const yr = dt.getFullYear();
    const mo = String(dt.getMonth() + 1).padStart(2, '0');
    const dy = String(dt.getDate()).padStart(2, '0');
    dates.push(`${yr}-${mo}-${dy}`);
  }
  return dates;
};

const getDashboard = async (req, res, next) => {
  try {
    const date = req.query.date || getTodayDateString();
    const user = req.user;
    const weekDates = getLastNDates(date, 7);

    const [todayMeals, weekMeals, todayWater, weightLogs, foods] = await Promise.all([
      Meal.find({ user: user._id, date }).sort({ createdAt: 1 }),
      Meal.find({ user: user._id, date: { $in: weekDates } }),
      WaterIntake.find({ user: user._id, date }),
      WeightLog.find({ user: user._id }).sort({ date: 1, createdAt: 1 }).limit(30),
      Food.find({}).sort({ name: 1 }),
    ]);

    const dailyTotals = computeMealTotals(todayMeals);
    const targets = user.calculatedTargets || {
      calories: 2000,
      proteinGrams: 100,
      carbsGrams: 250,
      fatGrams: 65,
      fiberGrams: 28,
    };

    const waterTotalMl = todayWater.reduce((sum, w) => sum + (w.amountMl || 0), 0);
    const waterTargetMl = user.dailyWaterTargetMl || 2500;

    const mealsByType = {
      breakfast: todayMeals.filter((m) => m.mealType === 'breakfast'),
      lunch: todayMeals.filter((m) => m.mealType === 'lunch'),
      dinner: todayMeals.filter((m) => m.mealType === 'dinner'),
      snacks: todayMeals.filter((m) => m.mealType === 'snacks'),
    };

    const weeklyNutrition = weekDates.map((d) => {
      const dayMeals = weekMeals.filter((m) => m.date === d);
      const totals = computeMealTotals(dayMeals);
      const [yr, mo, dy] = d.split('-').map(Number);
      const label = new Date(yr, mo - 1, dy).toLocaleDateString('en-US', {
        weekday: 'short',
      });
      return {
        date: d,
        label,
        ...totals,
      };
    });

    const latestWeight =
      weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weightKg : user.currentWeightKg || null;
    const startingWeight = weightLogs.length > 0 ? weightLogs[0].weightKg : user.currentWeightKg || null;
    const weightChangeKg =
      latestWeight !== null && startingWeight !== null
        ? round1(latestWeight - startingWeight)
        : 0;

    const recommendations = generateRecommendations({
      user,
      dailyTotals,
      todayMeals,
      foods,
      waterTotalMl,
    });

    res.status(200).json({
      success: true,
      data: {
        date,
        targets,
        dailyTotals,
        remainingCalories: targets.calories - dailyTotals.calories,
        mealsByType,
        waterSummary: {
          consumedMl: waterTotalMl,
          targetMl: waterTargetMl,
          remainingMl: Math.max(0, waterTargetMl - waterTotalMl),
        },
        weeklyNutrition,
        weightSummary: {
          currentKg: latestWeight,
          startingKg: startingWeight,
          targetKg: user.targetWeightKg || null,
          changeKg: weightChangeKg,
          recentLogs: weightLogs.slice(-7),
        },
        recommendations,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  getLastNDates,
};
