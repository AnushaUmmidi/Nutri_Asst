/**
 * Nutrition Target & Nutrient Scaling Utilities
 *
 * Uses the Mifflin-St Jeor equation for estimated Basal Metabolic Rate (BMR)
 * and standard physical activity multipliers for Total Daily Energy Expenditure (TDEE).
 * All calculations are general educational wellness estimates, not medical prescriptions.
 */

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extra_active: 1.9,
};

const GOAL_CALORIE_ADJUSTMENTS = {
  weight_loss: -400,
  weight_maintenance: 0,
  weight_gain: 350,
  muscle_building: 250,
  general_wellness: 0,
};

const GOAL_MACRO_RATIOS = {
  weight_loss: { protein: 0.3, carbs: 0.4, fat: 0.3 },
  weight_maintenance: { protein: 0.22, carbs: 0.5, fat: 0.28 },
  weight_gain: { protein: 0.22, carbs: 0.52, fat: 0.26 },
  muscle_building: { protein: 0.3, carbs: 0.45, fat: 0.25 },
  general_wellness: { protein: 0.22, carbs: 0.5, fat: 0.28 },
};

const round1 = (val) => Math.round((Number(val) || 0) * 10) / 10;

const calculateDailyNutritionTargets = ({
  age = 28,
  heightCm = 170,
  currentWeightKg = 70,
  gender = 'prefer_not_to_say',
  activityLevel = 'moderately_active',
  fitnessGoal = 'general_wellness',
}) => {
  const safeAge = Number(age) || 28;
  const safeHeight = Number(heightCm) || 170;
  const safeWeight = Number(currentWeightKg) || 70;

  // Mifflin-St Jeor equation:
  // Male: 10*weight + 6.25*height - 5*age + 5
  // Female: 10*weight + 6.25*height - 5*age - 161
  // Neutral / undisclosed: midpoint (-78)
  let genderOffset = -78;
  if (gender === 'male') genderOffset = 5;
  if (gender === 'female') genderOffset = -161;

  const bmr = Math.round(10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + genderOffset);
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.55;
  const tdee = Math.round(bmr * multiplier);

  const adjustment = GOAL_CALORIE_ADJUSTMENTS[fitnessGoal] ?? 0;
  // Ensure sensible educational floor
  const targetCalories = Math.max(1200, Math.round(tdee + adjustment));

  const ratios = GOAL_MACRO_RATIOS[fitnessGoal] || GOAL_MACRO_RATIOS.general_wellness;
  const proteinGrams = Math.round((targetCalories * ratios.protein) / 4);
  const carbsGrams = Math.round((targetCalories * ratios.carbs) / 4);
  const fatGrams = Math.round((targetCalories * ratios.fat) / 9);
  const fiberGrams = Math.max(25, Math.round((targetCalories / 1000) * 14));

  // General hydration reference: ~35 ml per kg body weight, clamped 2000-4000 ml
  const estimatedWaterMl = Math.min(4000, Math.max(2000, Math.round((safeWeight * 35) / 50) * 50));

  return {
    bmr,
    tdee,
    calories: targetCalories,
    proteinGrams,
    carbsGrams,
    fatGrams,
    fiberGrams,
    estimatedWaterMl,
    formulaUsed: 'Mifflin-St Jeor Equation with standard activity multipliers',
    assumptions: `BMR estimated using ${gender === 'prefer_not_to_say' || gender === 'other' ? 'gender-neutral midpoint (-78)' : `${gender} reference`} offset, multiplied by ${multiplier} (${activityLevel.replace(/_/g, ' ')}), adjusted by ${adjustment >= 0 ? `+${adjustment}` : adjustment} kcal for ${fitnessGoal.replace(/_/g, ' ')}. Educational estimate only; not medical advice.`,
  };
};

/**
 * Server-side nutrient scaling based on a trusted Food record.
 */
const calculateScaledNutrients = (food, quantityGrams) => {
  const baseGrams = Number(food.servingSizeGrams) || 100;
  const ratio = Number(quantityGrams) / baseGrams;

  return {
    calories: Math.round((food.calories || 0) * ratio),
    protein: round1((food.protein || 0) * ratio),
    carbs: round1((food.carbs || 0) * ratio),
    fat: round1((food.fat || 0) * ratio),
    fiber: round1((food.fiber || 0) * ratio),
  };
};

const getTodayDateString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

module.exports = {
  ACTIVITY_MULTIPLIERS,
  GOAL_CALORIE_ADJUSTMENTS,
  GOAL_MACRO_RATIOS,
  calculateDailyNutritionTargets,
  calculateScaledNutrients,
  getTodayDateString,
  round1,
};
