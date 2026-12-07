const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { calculateDailyNutritionTargets } = require('../utils/nutritionCalculator');

const signToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    const err = new Error('JWT_SECRET is not configured on the server.');
    err.statusCode = 500;
    throw err;
  }
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  profileCompleted: user.profileCompleted,
  age: user.age,
  heightCm: user.heightCm,
  currentWeightKg: user.currentWeightKg,
  targetWeightKg: user.targetWeightKg,
  gender: user.gender,
  activityLevel: user.activityLevel,
  fitnessGoal: user.fitnessGoal,
  dietaryPreference: user.dietaryPreference,
  foodAllergies: user.foodAllergies,
  dietaryRestrictions: user.dietaryRestrictions,
  dailyWaterTargetMl: user.dailyWaterTargetMl,
  calculatedTargets: user.calculatedTargets,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const register = async (req, res, next) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const defaultTargets = calculateDailyNutritionTargets({});

    const user = await User.create({
      fullName,
      email,
      password,
      calculatedTargets: {
        bmr: defaultTargets.bmr,
        tdee: defaultTargets.tdee,
        calories: defaultTargets.calories,
        proteinGrams: defaultTargets.proteinGrams,
        carbsGrams: defaultTargets.carbsGrams,
        fatGrams: defaultTargets.fatGrams,
        fiberGrams: defaultTargets.fiberGrams,
        formulaUsed: defaultTargets.formulaUsed,
        assumptions: defaultTargets.assumptions,
      },
    });

    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  sanitizeUser,
};
