const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Grains & Staples',
        'Legumes & Lentils',
        'Dairy & Alternatives',
        'Proteins & Eggs',
        'Vegetables',
        'Fruits',
        'Nuts & Seeds',
        'Indian Meals & Snacks',
        'Beverages',
      ],
      index: true,
    },
    cuisine: {
      type: String,
      enum: ['Indian', 'International', 'Universal'],
      default: 'Universal',
    },
    dietaryTags: {
      type: [String],
      default: ['vegetarian'],
    },
    allergens: {
      type: [String],
      default: [],
    },
    servingSizeGrams: {
      type: Number,
      required: [true, 'Serving size in grams is required'],
      min: [1, 'Serving size must be at least 1g'],
    },
    servingUnitLabel: {
      type: String,
      default: '100g',
      trim: true,
    },
    calories: {
      type: Number,
      required: [true, 'Calories per serving are required'],
      min: [0, 'Calories cannot be negative'],
    },
    protein: {
      type: Number,
      required: [true, 'Protein per serving is required'],
      min: [0, 'Protein cannot be negative'],
    },
    carbs: {
      type: Number,
      required: [true, 'Carbohydrates per serving are required'],
      min: [0, 'Carbohydrates cannot be negative'],
    },
    fat: {
      type: Number,
      required: [true, 'Fat per serving is required'],
      min: [0, 'Fat cannot be negative'],
    },
    fiber: {
      type: Number,
      default: 0,
      min: [0, 'Fiber cannot be negative'],
    },
    sugar: {
      type: Number,
      default: 0,
      min: [0, 'Sugar cannot be negative'],
    },
    micronutrients: {
      ironMg: { type: Number, default: 0 },
      calciumMg: { type: Number, default: 0 },
      vitaminCMg: { type: Number, default: 0 },
      potassiumMg: { type: Number, default: 0 },
      sodiumMg: { type: Number, default: 0 },
    },
    imageUrl: {
      type: String,
      default: '',
    },
    dataSource: {
      type: String,
      enum: ['sample_educational', 'user_custom', 'verified_reference'],
      default: 'sample_educational',
    },
    isSample: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

foodSchema.index({ name: 'text', category: 'text' });

module.exports = mongoose.model('Food', foodSchema);
