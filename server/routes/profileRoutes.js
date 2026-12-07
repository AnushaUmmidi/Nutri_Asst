const express = require('express');
const { body } = require('express-validator');
const { getProfile, updateProfile } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/', getProfile);

router.put(
  '/',
  [
    body('fullName').optional().trim().isLength({ min: 2, max: 80 }),
    body('age').optional().isInt({ min: 13, max: 120 }).withMessage('Age must be between 13 and 120.'),
    body('heightCm')
      .optional()
      .isFloat({ min: 50, max: 260 })
      .withMessage('Height must be between 50 and 260 cm.'),
    body('currentWeightKg')
      .optional()
      .isFloat({ min: 20, max: 350 })
      .withMessage('Weight must be between 20 and 350 kg.'),
    body('targetWeightKg')
      .optional({ nullable: true })
      .isFloat({ min: 20, max: 350 })
      .withMessage('Target weight must be between 20 and 350 kg.'),
    body('dailyWaterTargetMl')
      .optional()
      .isInt({ min: 500, max: 10000 })
      .withMessage('Water target must be between 500 and 10000 ml.'),
  ],
  validateRequest,
  updateProfile
);

module.exports = router;
