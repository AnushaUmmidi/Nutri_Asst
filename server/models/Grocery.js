const mongoose = require('mongoose');

const grocerySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      maxlength: 120,
    },
    quantity: {
      type: String,
      default: '1',
      trim: true,
    },
    unit: {
      type: String,
      default: 'unit',
      trim: true,
    },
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
    purchased: {
      type: Boolean,
      default: false,
    },
    source: {
      type: String,
      enum: ['manual', 'recipe', 'meal_plan'],
      default: 'manual',
    },
    sourceTitle: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

grocerySchema.index({ user: 1, category: 1, purchased: 1 });

module.exports = mongoose.model('Grocery', grocerySchema);
