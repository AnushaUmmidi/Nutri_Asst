const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    age: {
      type: Number,
      min: [13, 'Age must be at least 13'],
      max: [120, 'Age cannot exceed 120'],
    },
    heightCm: {
      type: Number,
      min: [50, 'Height must be at least 50 cm'],
      max: [260, 'Height cannot exceed 260 cm'],
    },
    currentWeightKg: {
      type: Number,
      min: [20, 'Weight must be at least 20 kg'],
      max: [350, 'Weight cannot exceed 350 kg'],
    },
    targetWeightKg: {
      type: Number,
      min: [20, 'Target weight must be at least 20 kg'],
      max: [350, 'Target weight cannot exceed 350 kg'],
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
      default: 'prefer_not_to_say',
    },
    activityLevel: {
      type: String,
      enum: [
        'sedentary',
        'lightly_active',
        'moderately_active',
        'very_active',
        'extra_active',
      ],
      default: 'moderately_active',
    },
    fitnessGoal: {
      type: String,
      enum: [
        'weight_loss',
        'weight_maintenance',
        'weight_gain',
        'muscle_building',
        'general_wellness',
      ],
      default: 'general_wellness',
    },
    dietaryPreference: {
      type: String,
      enum: ['vegetarian', 'vegan', 'eggetarian', 'non_vegetarian', 'pescatarian'],
      default: 'vegetarian',
    },
    foodAllergies: {
      type: [String],
      default: [],
    },
    dietaryRestrictions: {
      type: [String],
      default: [],
    },
    dailyWaterTargetMl: {
      type: Number,
      default: 2500,
      min: [500, 'Daily water target must be at least 500 ml'],
      max: [10000, 'Daily water target cannot exceed 10000 ml'],
    },
    calculatedTargets: {
      bmr: { type: Number, default: 1500 },
      tdee: { type: Number, default: 2000 },
      calories: { type: Number, default: 2000 },
      proteinGrams: { type: Number, default: 100 },
      carbsGrams: { type: Number, default: 250 },
      fatGrams: { type: Number, default: 65 },
      fiberGrams: { type: Number, default: 28 },
      formulaUsed: {
        type: String,
        default: 'Mifflin-St Jeor Equation (Estimated Wellness Reference)',
      },
      assumptions: {
        type: String,
        default:
          'General educational estimate based on age, height, weight, activity multiplier, and fitness goal. Not medical advice.',
      },
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
