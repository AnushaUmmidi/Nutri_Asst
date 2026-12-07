const { isFoodCompatible } = require('./recommendationEngine');
const { calculateScaledNutrients } = require('./nutritionCalculator');

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const toPlannedItem = (food, quantityGrams) => {
  const nutrients = calculateScaledNutrients(food, quantityGrams);
  return {
    food: food._id,
    name: food.name,
    quantityGrams,
    calories: nutrients.calories,
    protein: nutrients.protein,
    carbs: nutrients.carbs,
    fat: nutrients.fat,
    fiber: nutrients.fiber,
    allergens: food.allergens || [],
  };
};

/**
 * Generates a realistic 7-day meal plan tailored to the user's dietary
 * preference, allergies, restrictions, and calorie target using available foods.
 */
const generateWeeklyMealPlan = ({ user, foods }) => {
  const compatible = foods.filter((f) =>
    isFoodCompatible(f, user.dietaryPreference, user.foodAllergies, user.dietaryRestrictions)
  );

  // Categorize foods into meal roles for realistic combinations
  const breakfastMains = compatible.filter((f) =>
    ['Idli', 'Dosa (Plain)', 'Oats (Rolled, Dry)', 'Poha', 'Moong Dal Chilla', 'Upma', 'Whole Wheat Bread', 'Boiled Eggs', 'Vegetable Omelette'].some((n) =>
      f.name.toLowerCase().includes(n.toLowerCase().split(' ')[0])
    ) || f.category === 'Grains & Staples'
  );

  const grains = compatible.filter((f) =>
    f.category === 'Grains & Staples' ||
    ['Chapati', 'Roti', 'Rice', 'Brown Rice', 'Quinoa', 'Idli', 'Dosa'].some((k) =>
      f.name.toLowerCase().includes(k.toLowerCase())
    )
  );

  const proteins = compatible.filter(
    (f) =>
      f.category === 'Legumes & Lentils' ||
      f.category === 'Proteins & Eggs' ||
      (f.category === 'Dairy & Alternatives' && f.protein >= 6) ||
      f.protein >= 8
  );

  const veggies = compatible.filter((f) => f.category === 'Vegetables');
  const fruitsAndNuts = compatible.filter(
    (f) => f.category === 'Fruits' || f.category === 'Nuts & Seeds'
  );
  const dairyOrBeverages = compatible.filter(
    (f) => f.category === 'Dairy & Alternatives' || f.category === 'Beverages'
  );

  const fallbackPool = compatible.length > 0 ? compatible : foods;
  const pickAt = (arr, idx) => {
    const pool = arr.length > 0 ? arr : fallbackPool;
    return pool[idx % pool.length];
  };

  // Scale portion multiplier roughly to user's calorie target vs 2000 kcal baseline
  const targetCals = user.calculatedTargets?.calories || 2000;
  const scale = Math.min(1.4, Math.max(0.75, targetCals / 2000));
  const roundPortion = (grams) => Math.max(20, Math.round((grams * scale) / 10) * 10);

  const days = DAYS_OF_WEEK.map((dayOfWeek, dayIdx) => {
    const bfMain = pickAt(breakfastMains, dayIdx);
    const bfSide = pickAt(dairyOrBeverages.length ? dairyOrBeverages : fruitsAndNuts, dayIdx + 1);

    const lunchGrain = pickAt(grains, dayIdx + 2);
    const lunchProtein = pickAt(proteins, dayIdx);
    const lunchVeg = pickAt(veggies, dayIdx + 1);

    const dinnerGrain = pickAt(grains, dayIdx + 4);
    const dinnerProtein = pickAt(proteins, dayIdx + 3);
    const dinnerVeg = pickAt(veggies, dayIdx + 4);

    const snackFruit = pickAt(fruitsAndNuts, dayIdx);
    const snackProtein = pickAt(
      compatible.filter((f) => f.calories <= 220 && (f.protein >= 5 || f.category === 'Nuts & Seeds')),
      dayIdx + 2
    );

    return {
      dayOfWeek,
      meals: {
        breakfast: [
          toPlannedItem(bfMain, roundPortion(bfMain.servingSizeGrams)),
          toPlannedItem(bfSide, roundPortion(Math.min(200, bfSide.servingSizeGrams))),
        ],
        lunch: [
          toPlannedItem(lunchGrain, roundPortion(lunchGrain.servingSizeGrams)),
          toPlannedItem(lunchProtein, roundPortion(lunchProtein.servingSizeGrams)),
          toPlannedItem(lunchVeg, roundPortion(lunchVeg.servingSizeGrams)),
        ],
        dinner: [
          toPlannedItem(dinnerGrain, roundPortion(dinnerGrain.servingSizeGrams)),
          toPlannedItem(dinnerProtein, roundPortion(dinnerProtein.servingSizeGrams)),
          toPlannedItem(dinnerVeg, roundPortion(dinnerVeg.servingSizeGrams)),
        ],
        snacks: [
          toPlannedItem(snackFruit, roundPortion(snackFruit.servingSizeGrams)),
          toPlannedItem(snackProtein, Math.min(40, roundPortion(snackProtein.servingSizeGrams))),
        ],
      },
    };
  });

  return days;
};

module.exports = {
  DAYS_OF_WEEK,
  generateWeeklyMealPlan,
};
