const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Food',
      required: true,
    },
    foodSnapshot: {
      name: { type: String, required: true },
      category: { type: String, default: '' },
      baseServingGrams: { type: Number, required: true },
      servingUnitLabel: { type: String, default: '100g' },
      caloriesPerServing: { type: Number, required: true },
      proteinPerServing: { type: Number, required: true },
      carbsPerServing: { type: Number, required: true },
      fatPerServing: { type: Number, required: true },
      fiberPerServing: { type: Number, default: 0 },
    },
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snacks'],
      required: [true, 'Meal type is required'],
    },
    quantityGrams: {
      type: Number,
      required: [true, 'Quantity in grams is required'],
      min: [1, 'Quantity must be at least 1g'],
      max: [5000, 'Quantity cannot exceed 5000g'],
    },
    nutrients: {
      calories: { type: Number, required: true, min: 0 },
      protein: { type: Number, required: true, min: 0 },
      carbs: { type: Number, required: true, min: 0 },
      fat: { type: Number, required: true, min: 0 },
      fiber: { type: Number, default: 0, min: 0 },
    },
    date: {
      type: String,
      required: [true, 'Date (YYYY-MM-DD) is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

mealSchema.index({ user: 1, date: 1, mealType: 1 });

module.exports = mongoose.model('Meal', mealSchema);
