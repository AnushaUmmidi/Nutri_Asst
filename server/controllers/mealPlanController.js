const MealPlan = require('../models/MealPlan');
const Food = require('../models/Food');
const Grocery = require('../models/Grocery');
const { DAYS_OF_WEEK, generateWeeklyMealPlan } = require('../utils/mealPlanGenerator');
const { calculateScaledNutrients } = require('../utils/nutritionCalculator');

const getMondayOfCurrentWeek = () => {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, '0');
  const d = String(monday.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const createEmptyDays = () =>
  DAYS_OF_WEEK.map((dayOfWeek) => ({
    dayOfWeek,
    meals: { breakfast: [], lunch: [], dinner: [], snacks: [] },
  }));

const sanitizePlannedDays = async (days = []) => {
  const result = [];
  for (const day of days) {
    if (!DAYS_OF_WEEK.includes(day.dayOfWeek)) continue;
    const sanitizedMeals = { breakfast: [], lunch: [], dinner: [], snacks: [] };
    for (const mealType of ['breakfast', 'lunch', 'dinner', 'snacks']) {
      const items = Array.isArray(day.meals?.[mealType]) ? day.meals[mealType] : [];
      for (const item of items) {
        const qty = Math.max(1, Number(item.quantityGrams) || 100);
        if (item.food) {
          const food = await Food.findById(item.food);
          if (food) {
            const nutrients = calculateScaledNutrients(food, qty);
            sanitizedMeals[mealType].push({
              food: food._id,
              name: food.name,
              quantityGrams: qty,
              calories: nutrients.calories,
              protein: nutrients.protein,
              carbs: nutrients.carbs,
              fat: nutrients.fat,
              fiber: nutrients.fiber,
              allergens: food.allergens || [],
            });
            continue;
          }
        }
        sanitizedMeals[mealType].push({
          food: null,
          name: String(item.name || 'Custom Item').trim(),
          quantityGrams: qty,
          calories: Math.max(0, Number(item.calories) || 0),
          protein: Math.max(0, Number(item.protein) || 0),
          carbs: Math.max(0, Number(item.carbs) || 0),
          fat: Math.max(0, Number(item.fat) || 0),
          fiber: Math.max(0, Number(item.fiber) || 0),
          allergens: Array.isArray(item.allergens) ? item.allergens : [],
        });
      }
    }
    result.push({ dayOfWeek: day.dayOfWeek, meals: sanitizedMeals });
  }
  return result.length > 0 ? result : createEmptyDays();
};

const getMealPlans = async (req, res, next) => {
  try {
    const weekStartDate = req.query.weekStartDate;
    const filter = { user: req.user._id };
    if (weekStartDate) filter.weekStartDate = weekStartDate;

    const plans = await MealPlan.find(filter).sort({ weekStartDate: -1 });
    res.status(200).json({
      success: true,
      data: {
        mealPlans: plans,
        defaultWeekStart: getMondayOfCurrentWeek(),
      },
    });
  } catch (error) {
    next(error);
  }
};

const createMealPlan = async (req, res, next) => {
  try {
    const weekStartDate = req.body.weekStartDate || getMondayOfCurrentWeek();
    const title = req.body.title || 'Weekly Nutrition Plan';
    const days = await sanitizePlannedDays(req.body.days);

    const existing = await MealPlan.findOne({ user: req.user._id, weekStartDate });
    if (existing) {
      existing.title = title;
      existing.days = days;
      existing.isGenerated = Boolean(req.body.isGenerated);
      await existing.save();
      return res.status(200).json({
        success: true,
        message: 'Weekly meal plan saved.',
        data: { mealPlan: existing },
      });
    }

    const plan = await MealPlan.create({
      user: req.user._id,
      weekStartDate,
      title,
      isGenerated: Boolean(req.body.isGenerated),
      days,
    });

    res.status(201).json({
      success: true,
      message: 'Weekly meal plan created.',
      data: { mealPlan: plan },
    });
  } catch (error) {
    next(error);
  }
};

const updateMealPlan = async (req, res, next) => {
  try {
    const plan = await MealPlan.findOne({ _id: req.params.id, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Meal plan not found.' });
    }

    if (req.body.title !== undefined) plan.title = req.body.title;
    if (Array.isArray(req.body.days)) {
      plan.days = await sanitizePlannedDays(req.body.days);
    }

    await plan.save();
    res.status(200).json({
      success: true,
      message: 'Meal plan updated.',
      data: { mealPlan: plan },
    });
  } catch (error) {
    next(error);
  }
};

const deleteMealPlan = async (req, res, next) => {
  try {
    const plan = await MealPlan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Meal plan not found.' });
    }
    res.status(200).json({
      success: true,
      message: 'Meal plan deleted.',
    });
  } catch (error) {
    next(error);
  }
};

const generateMealPlan = async (req, res, next) => {
  try {
    const weekStartDate = req.body.weekStartDate || getMondayOfCurrentWeek();
    const foods = await Food.find({});
    if (foods.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Food database is empty. Please seed the database first.',
      });
    }

    const days = generateWeeklyMealPlan({ user: req.user, foods });
    const title = `Personalized Plan (${req.user.dietaryPreference.replace(/_/g, ' ')})`;

    let plan = await MealPlan.findOne({ user: req.user._id, weekStartDate });
    if (plan) {
      plan.title = title;
      plan.days = days;
      plan.isGenerated = true;
      await plan.save();
    } else {
      plan = await MealPlan.create({
        user: req.user._id,
        weekStartDate,
        title,
        isGenerated: true,
        days,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Personalized weekly meal plan generated respecting your diet and allergies.',
      data: { mealPlan: plan },
    });
  } catch (error) {
    next(error);
  }
};

const addPlanToGroceryList = async (req, res, next) => {
  try {
    const plan = await MealPlan.findOne({ _id: req.params.id, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Meal plan not found.' });
    }

    const aggregated = new Map();
    for (const day of plan.days || []) {
      for (const mealType of ['breakfast', 'lunch', 'dinner', 'snacks']) {
        for (const item of day.meals?.[mealType] || []) {
          const key = item.name.toLowerCase();
          const prev = aggregated.get(key) || { name: item.name, totalGrams: 0 };
          prev.totalGrams += Number(item.quantityGrams) || 0;
          aggregated.set(key, prev);
        }
      }
    }

    const itemsToCreate = Array.from(aggregated.values()).map((entry) => ({
      user: req.user._id,
      name: entry.name,
      quantity: String(Math.round(entry.totalGrams)),
      unit: 'g',
      category: 'Pantry & Other',
      purchased: false,
      source: 'meal_plan',
      sourceTitle: plan.title,
    }));

    if (itemsToCreate.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'This meal plan has no items to add to the grocery list.',
      });
    }

    const created = await Grocery.insertMany(itemsToCreate);
    res.status(201).json({
      success: true,
      message: `Added ${created.length} meal plan items to your grocery list.`,
      data: { items: created },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMealPlans,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
  generateMealPlan,
  addPlanToGroceryList,
};
