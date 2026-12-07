const mongoose = require('mongoose');

const plannedItemSchema = new mongoose.Schema(
  {
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Food',
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    quantityGrams: {
      type: Number,
      required: true,
      min: 1,
    },
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, required: true, min: 0 },
    carbs: { type: Number, required: true, min: 0 },
    fat: { type: Number, required: true, min: 0 },
    fiber: { type: Number, default: 0, min: 0 },
    allergens: { type: [String], default: [] },
  },
  { _id: true }
);

const dayPlanSchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: String,
      enum: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      required: true,
    },
    meals: {
      breakfast: { type: [plannedItemSchema], default: [] },
      lunch: { type: [plannedItemSchema], default: [] },
      dinner: { type: [plannedItemSchema], default: [] },
      snacks: { type: [plannedItemSchema], default: [] },
    },
  },
  { _id: false }
);

const mealPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    weekStartDate: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'weekStartDate must be YYYY-MM-DD'],
    },
    title: {
      type: String,
      default: 'Weekly Nutrition Plan',
      trim: true,
      maxlength: 100,
    },
    isGenerated: {
      type: Boolean,
      default: false,
    },
    days: {
      type: [dayPlanSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

mealPlanSchema.index({ user: 1, weekStartDate: 1 }, { unique: true });

module.exports = mongoose.model('MealPlan', mealPlanSchema);
