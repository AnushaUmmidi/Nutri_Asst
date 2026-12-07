/**
 * Modular Rule-Based Nutrition Recommendation Engine
 *
 * Designed cleanly so an LLM/AI adapter can optionally augment or rank
 * recommendations in the future while working 100% locally without external APIs.
 * All guidance is educational and respects user dietary preferences & allergies.
 */

const DIETARY_COMPATIBILITY = {
  vegan: ['vegan'],
  vegetarian: ['vegan', 'vegetarian'],
  eggetarian: ['vegan', 'vegetarian', 'eggetarian'],
  pescatarian: ['vegan', 'vegetarian', 'eggetarian', 'pescatarian'],
  non_vegetarian: ['vegan', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian'],
};

const isFoodCompatible = (food, dietaryPreference = 'vegetarian', allergies = [], restrictions = []) => {
  const allowedTags = DIETARY_COMPATIBILITY[dietaryPreference] || DIETARY_COMPATIBILITY.vegetarian;
  const foodTags = Array.isArray(food.dietaryTags) ? food.dietaryTags : [];

  const matchesDiet = foodTags.some((tag) => allowedTags.includes(tag));
  if (!matchesDiet) return false;

  const normalizedAllergies = (allergies || []).map((a) => String(a).trim().toLowerCase()).filter(Boolean);
  const foodAllergens = (food.allergens || []).map((a) => String(a).trim().toLowerCase());
  const foodNameLower = (food.name || '').toLowerCase();

  for (const allergy of normalizedAllergies) {
    if (foodAllergens.includes(allergy) || foodNameLower.includes(allergy)) {
      return false;
    }
  }

  const normalizedRestrictions = (restrictions || [])
    .map((r) => String(r).trim().toLowerCase())
    .filter(Boolean);
  for (const restriction of normalizedRestrictions) {
    if (
      (restriction.includes('gluten') && foodAllergens.includes('gluten')) ||
      (restriction.includes('lactose') && foodAllergens.includes('dairy')) ||
      (restriction.includes('dairy') && foodAllergens.includes('dairy')) ||
      (restriction.includes('nut') && (foodAllergens.includes('nuts') || foodAllergens.includes('peanuts')))
    ) {
      return false;
    }
  }

  return true;
};

const generateRecommendations = ({
  user,
  dailyTotals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
  todayMeals = [],
  foods = [],
  waterTotalMl = 0,
}) => {
  const targets = user.calculatedTargets || {
    calories: 2000,
    proteinGrams: 100,
    carbsGrams: 250,
    fatGrams: 65,
    fiberGrams: 28,
  };

  const safeFoods = foods.filter((f) =>
    isFoodCompatible(f, user.dietaryPreference, user.foodAllergies, user.dietaryRestrictions)
  );

  const alreadyLoggedNames = new Set(
    todayMeals.map((m) => (m.foodSnapshot?.name || '').toLowerCase())
  );

  const pickFoods = (predicate, sortBy, limit = 3) => {
    return safeFoods
      .filter((f) => !alreadyLoggedNames.has(f.name.toLowerCase()) && predicate(f))
      .sort(sortBy)
      .slice(0, limit)
      .map((f) => ({
        _id: f._id,
        name: f.name,
        category: f.category,
        servingUnitLabel: f.servingUnitLabel,
        servingSizeGrams: f.servingSizeGrams,
        calories: f.calories,
        protein: f.protein,
        carbs: f.carbs,
        fat: f.fat,
        fiber: f.fiber,
      }));
  };

  const recommendations = [];

  const remainingCalories = targets.calories - (dailyTotals.calories || 0);
  const proteinRatio = targets.proteinGrams > 0 ? (dailyTotals.protein || 0) / targets.proteinGrams : 1;
  const fiberRatio = targets.fiberGrams > 0 ? (dailyTotals.fiber || 0) / targets.fiberGrams : 1;
  const fatRatio = targets.fatGrams > 0 ? (dailyTotals.fat || 0) / targets.fatGrams : 0;
  const carbsRatio = targets.carbsGrams > 0 ? (dailyTotals.carbs || 0) / targets.carbsGrams : 0;

  // 1. Protein balance check
  if (proteinRatio < 0.75) {
    const proteinShortfall = Math.max(0, Math.round(targets.proteinGrams - (dailyTotals.protein || 0)));
    recommendations.push({
      id: 'protein-boost',
      type: 'protein_rich',
      priority: 'high',
      title: 'Boost Your Daily Protein Intake',
      reason: `You have consumed ${Math.round(dailyTotals.protein || 0)}g of your ${targets.proteinGrams}g estimated protein goal (${proteinShortfall}g remaining). Adding a lean, ${user.dietaryPreference.replace(/_/g, '-')} protein source helps support satiety and muscle maintenance.`,
      suggestedFoods: pickFoods(
        (f) => f.protein >= 8,
        (a, b) => b.protein - a.protein,
        3
      ),
    });
  }

  // 2. Fiber check
  if (fiberRatio < 0.7) {
    recommendations.push({
      id: 'fiber-boost',
      type: 'fiber_rich',
      priority: 'medium',
      title: 'Add Fiber-Rich Whole Plant Foods',
      reason: `Current fiber intake is ${Math.round(dailyTotals.fiber || 0)}g against your ${targets.fiberGrams}g reference target. Whole grains, legumes, greens, and fruits support digestive wellness and steady energy.`,
      suggestedFoods: pickFoods(
        (f) => (f.fiber || 0) >= 3.5,
        (a, b) => (b.fiber || 0) - (a.fiber || 0),
        3
      ),
    });
  }

  // 3. Goal-tailored or remaining calorie meal/snack idea
  if (remainingCalories > 250 && remainingCalories <= 650) {
    recommendations.push({
      id: 'smart-snack',
      type: 'healthy_snack',
      priority: 'medium',
      title: 'Wholesome Snack Idea Within Remaining Budget',
      reason: `You have ~${Math.round(remainingCalories)} kcal remaining today. A nutrient-dense snack keeps energy stable without overshooting your daily target.`,
      suggestedFoods: pickFoods(
        (f) => f.calories >= 80 && f.calories <= 260,
        (a, b) => b.protein + (b.fiber || 0) - (a.protein + (a.fiber || 0)),
        3
      ),
    });
  } else if (remainingCalories > 650) {
    recommendations.push({
      id: 'balanced-meal',
      type: 'balanced_meal',
      priority: 'high',
      title: 'Build a Balanced Next Meal',
      reason: `With ~${Math.round(remainingCalories)} kcal left for the day, pairing complex carbohydrates with protein and vegetables can help balance your macronutrients.`,
      suggestedFoods: pickFoods(
        (f) => f.calories >= 120 && f.protein >= 5,
        (a, b) => b.protein - a.protein,
        3
      ),
    });
  } else if (remainingCalories < -150) {
    recommendations.push({
      id: 'light-swap',
      type: 'food_alternative',
      priority: 'medium',
      title: 'Lighter, Volume-Rich Options for Balance',
      reason: `Today's logged intake is ${Math.abs(Math.round(remainingCalories))} kcal above your daily estimate. If you still feel hungry, high-water, high-fiber vegetables or clear soups offer satisfying volume with minimal extra calories.`,
      suggestedFoods: pickFoods(
        (f) => f.calories <= 90 && (f.category === 'Vegetables' || f.category === 'Fruits'),
        (a, b) => a.calories - b.calories,
        3
      ),
    });
  }

  // 4. Macro balance insight (high fat or carbs relative to target)
  if (fatRatio > 1.1 && (dailyTotals.calories || 0) > 400) {
    recommendations.push({
      id: 'fat-balance',
      type: 'meal_balance',
      priority: 'low',
      title: 'Keep Remaining Choices Lower in Added Fats',
      reason: `Fat intake (${Math.round(dailyTotals.fat || 0)}g) is slightly above your ${targets.fatGrams}g target. Steamed, grilled, or sprouted preparations help keep later meals lighter.`,
      suggestedFoods: pickFoods(
        (f) => f.fat <= 4 && f.protein >= 5,
        (a, b) => a.fat - b.fat,
        3
      ),
    });
  } else if (carbsRatio < 0.5 && user.fitnessGoal === 'muscle_building') {
    recommendations.push({
      id: 'energy-carbs',
      type: 'meal_balance',
      priority: 'low',
      title: 'Fuel Recovery with Complex Carbohydrates',
      reason: `For your muscle-building focus, complex carbohydrates support training energy alongside protein (${Math.round(dailyTotals.carbs || 0)}g of ${targets.carbsGrams}g logged).`,
      suggestedFoods: pickFoods(
        (f) => f.carbs >= 20 && (f.fiber || 0) >= 2.5,
        (a, b) => (b.fiber || 0) - (a.fiber || 0),
        3
      ),
    });
  }

  // 5. Hydration check
  const waterTarget = user.dailyWaterTargetMl || 2500;
  if (waterTotalMl < waterTarget * 0.5) {
    recommendations.push({
      id: 'hydration-nudge',
      type: 'hydration',
      priority: 'low',
      title: 'Stay Consistent with Hydration',
      reason: `You have logged ${waterTotalMl} ml out of your ${waterTarget} ml daily water goal. Having a 250 ml glass of water before your next meal is an easy way to stay on track.`,
      suggestedFoods: [],
    });
  }

  // Fallback if user has logged nothing yet or everything is already optimal
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'steady-habit',
      type: 'balanced_meal',
      priority: 'low',
      title: 'Great Macro Alignment Today',
      reason: `Your intake aligns well with your ${user.fitnessGoal.replace(/_/g, ' ')} estimate while honoring your ${user.dietaryPreference.replace(/_/g, '-')} preference. Keep enjoying varied whole foods.`,
      suggestedFoods: pickFoods(
        (f) => f.protein >= 4,
        (a, b) => (b.fiber || 0) - (a.fiber || 0),
        3
      ),
    });
  }

  return recommendations;
};

module.exports = {
  isFoodCompatible,
  generateRecommendations,
  DIETARY_COMPATIBILITY,
};
