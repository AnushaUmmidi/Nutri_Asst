const mongoose = require('mongoose');

const waterIntakeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    amountMl: {
      type: Number,
      required: [true, 'Water amount in ml is required'],
      min: [10, 'Amount must be at least 10 ml'],
      max: [5000, 'Single entry cannot exceed 5000 ml'],
    },
    date: {
      type: String,
      required: [true, 'Date (YYYY-MM-DD) is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
      index: true,
    },
    loggedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

waterIntakeSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model('WaterIntake', waterIntakeSchema);
