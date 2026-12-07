const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Breakfast',
        'Salads',
        'Soups',
        'Main Meals',
        'Smoothies & Bowls',
        'Snacks',
      ],
    },
    dietaryTags: {
      type: [String],
      default: ['vegetarian'],
    },
    allergens: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    prepTimeMinutes: {
      type: Number,
      default: 10,
      min: 0,
    },
    cookTimeMinutes: {
      type: Number,
      default: 15,
      min: 0,
    },
    servings: {
      type: Number,
      default: 1,
      min: 1,
    },
    servingSizeLabel: {
      type: String,
      default: '1 bowl',
    },
    nutritionPerServing: {
      calories: { type: Number, required: true, min: 0 },
      protein: { type: Number, required: true, min: 0 },
      carbs: { type: Number, required: true, min: 0 },
      fat: { type: Number, required: true, min: 0 },
      fiber: { type: Number, default: 0, min: 0 },
    },
    ingredients: [
      {
        name: { type: String, required: true },
        quantity: { type: String, required: true },
        unit: { type: String, default: '' },
        category: {
          type: String,
          enum: [
            'Produce',
            'Grains & Pulses',
            'Dairy & Alternatives',
            'Proteins',
            'Nuts & Spices',
            'Pantry & Other',
          ],
          default: 'Produce',
        },
      },
    ],
    instructions: {
      type: [String],
      default: [],
    },
    isSample: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Recipe', recipeSchema);
