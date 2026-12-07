const Meal = require('../models/Meal');
const WaterIntake = require('../models/WaterIntake');
const WeightLog = require('../models/WeightLog');
const { computeMealTotals } = require('./mealController');
const { getLastNDates } = require('./dashboardController');
const { getTodayDateString, round1 } = require('../utils/nutritionCalculator');

const getAnalytics = async (req, res, next) => {
  try {
    const daysParam = Math.min(90, Math.max(7, Number(req.query.days) || 7));
    const endDate = req.query.endDate || getTodayDateString();
    const dates = getLastNDates(endDate, daysParam);

    const [meals, waterEntries, weightLogs] = await Promise.all([
      Meal.find({ user: req.user._id, date: { $in: dates } }),
      WaterIntake.find({ user: req.user._id, date: { $in: dates } }),
      WeightLog.find({ user: req.user._id }).sort({ date: 1, createdAt: 1 }),
    ]);

    const dailySeries = dates.map((d) => {
      const dayMeals = meals.filter((m) => m.date === d);
      const totals = computeMealTotals(dayMeals);
      const waterMl = waterEntries
        .filter((w) => w.date === d)
        .reduce((s, w) => s + (w.amountMl || 0), 0);

      const [yr, mo, dy] = d.split('-').map(Number);
      const shortDate = new Date(yr, mo - 1, dy).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });

      return {
        date: d,
        label: shortDate,
        calories: totals.calories,
        protein: totals.protein,
        carbs: totals.carbs,
        fat: totals.fat,
        fiber: totals.fiber,
        waterMl,
      };
    });

    const periodTotals = computeMealTotals(meals);
    const activeDays = dailySeries.filter((d) => d.calories > 0).length || 0;

    // Macronutrient distribution in grams and estimated calories
    const macroDistribution = [
      { name: 'Protein', grams: round1(periodTotals.protein), calories: Math.round(periodTotals.protein * 4), color: '#8B6BB1' },
      { name: 'Carbohydrates', grams: round1(periodTotals.carbs), calories: Math.round(periodTotals.carbs * 4), color: '#D5AD62' },
      { name: 'Fat', grams: round1(periodTotals.fat), calories: Math.round(periodTotals.fat * 9), color: '#D98262' },
    ];

    res.status(200).json({
      success: true,
      data: {
        days: daysParam,
        endDate,
        hasMealData: meals.length > 0,
        hasWaterData: waterEntries.length > 0,
        hasWeightData: weightLogs.length > 0,
        averages: {
          calories: activeDays ? Math.round(periodTotals.calories / activeDays) : 0,
          protein: activeDays ? round1(periodTotals.protein / activeDays) : 0,
          carbs: activeDays ? round1(periodTotals.carbs / activeDays) : 0,
          fat: activeDays ? round1(periodTotals.fat / activeDays) : 0,
        },
        dailySeries,
        macroDistribution,
        weightLogs: weightLogs.map((w) => ({
          _id: w._id,
          date: w.date,
          weightKg: w.weightKg,
          note: w.note,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnalytics,
};
