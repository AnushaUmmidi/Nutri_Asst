const Meal = require('../models/Meal');
const Food = require('../models/Food');
const {
  calculateScaledNutrients,
  getTodayDateString,
  round1,
} = require('../utils/nutritionCalculator');

const computeMealTotals = (meals) => {
  return meals.reduce(
    (acc, m) => ({
      calories: Math.round(acc.calories + (m.nutrients?.calories || 0)),
      protein: round1(acc.protein + (m.nutrients?.protein || 0)),
      carbs: round1(acc.carbs + (m.nutrients?.carbs || 0)),
      fat: round1(acc.fat + (m.nutrients?.fat || 0)),
      fiber: round1(acc.fiber + (m.nutrients?.fiber || 0)),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );
};

const getMeals = async (req, res, next) => {
  try {
    const date = req.query.date || getTodayDateString();
    const mealType = req.query.mealType;

    const filter = { user: req.user._id, date };
    if (mealType && ['breakfast', 'lunch', 'dinner', 'snacks'].includes(mealType)) {
      filter.mealType = mealType;
    }

    const meals = await Meal.find(filter).sort({ createdAt: 1 });
    const totals = computeMealTotals(meals);

    const grouped = {
      breakfast: meals.filter((m) => m.mealType === 'breakfast'),
      lunch: meals.filter((m) => m.mealType === 'lunch'),
      dinner: meals.filter((m) => m.mealType === 'dinner'),
      snacks: meals.filter((m) => m.mealType === 'snacks'),
    };

    res.status(200).json({
      success: true,
      data: {
        date,
        meals,
        grouped,
        totals,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createMeal = async (req, res, next) => {
  try {
    const { foodId, mealType, quantityGrams, date, notes = '' } = req.body;

    const food = await Food.findById(foodId);
    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Selected food was not found in the database.',
      });
    }

    // Never trust client-submitted calories/macros; calculate server-side from trusted Food record
    const nutrients = calculateScaledNutrients(food, quantityGrams);

    const meal = await Meal.create({
      user: req.user._id,
      food: food._id,
      foodSnapshot: {
        name: food.name,
        category: food.category,
        baseServingGrams: food.servingSizeGrams,
        servingUnitLabel: food.servingUnitLabel,
        caloriesPerServing: food.calories,
        proteinPerServing: food.protein,
        carbsPerServing: food.carbs,
        fatPerServing: food.fat,
        fiberPerServing: food.fiber || 0,
      },
      mealType,
      quantityGrams: Number(quantityGrams),
      nutrients,
      date: date || getTodayDateString(),
      notes,
    });

    res.status(201).json({
      success: true,
      message: `${food.name} logged to ${mealType}.`,
      data: { meal },
    });
  } catch (error) {
    next(error);
  }
};

const updateMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findOne({ _id: req.params.id, user: req.user._id });
    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal entry not found.',
      });
    }

    const { mealType, quantityGrams, date, notes } = req.body;
    if (mealType) meal.mealType = mealType;
    if (date) meal.date = date;
    if (notes !== undefined) meal.notes = notes;

    if (quantityGrams !== undefined) {
      meal.quantityGrams = Number(quantityGrams);
      // Recalculate server-side from Food record (or snapshot fallback)
      const food = await Food.findById(meal.food);
      const source = food || {
        servingSizeGrams: meal.foodSnapshot.baseServingGrams,
        calories: meal.foodSnapshot.caloriesPerServing,
        protein: meal.foodSnapshot.proteinPerServing,
        carbs: meal.foodSnapshot.carbsPerServing,
        fat: meal.foodSnapshot.fatPerServing,
        fiber: meal.foodSnapshot.fiberPerServing,
      };
      meal.nutrients = calculateScaledNutrients(source, meal.quantityGrams);
    }

    await meal.save();

    res.status(200).json({
      success: true,
      message: 'Meal entry updated.',
      data: { meal },
    });
  } catch (error) {
    next(error);
  }
};

const deleteMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal entry not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Meal entry deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMeals,
  createMeal,
  updateMeal,
  deleteMeal,
  computeMealTotals,
};
