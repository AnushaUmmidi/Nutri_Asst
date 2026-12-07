const express = require('express');
const { body } = require('express-validator');
const {
  getMeals,
  createMeal,
  updateMeal,
  deleteMeal,
} = require('../controllers/mealController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/', getMeals);

router.post(
  '/',
  [
    body('foodId').notEmpty().withMessage('Food selection is required.'),
    body('mealType')
      .isIn(['breakfast', 'lunch', 'dinner', 'snacks'])
      .withMessage('Meal type must be breakfast, lunch, dinner, or snacks.'),
    body('quantityGrams')
      .isFloat({ min: 1, max: 5000 })
      .withMessage('Quantity must be between 1g and 5000g.'),
    body('date')
      .optional()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Date must be in YYYY-MM-DD format.'),
  ],
  validateRequest,
  createMeal
);

router.put(
  '/:id',
  [
    body('mealType')
      .optional()
      .isIn(['breakfast', 'lunch', 'dinner', 'snacks'])
      .withMessage('Invalid meal type.'),
    body('quantityGrams')
      .optional()
      .isFloat({ min: 1, max: 5000 })
      .withMessage('Quantity must be between 1g and 5000g.'),
    body('date')
      .optional()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Date must be in YYYY-MM-DD format.'),
  ],
  validateRequest,
  updateMeal
);

router.delete('/:id', deleteMeal);

module.exports = router;
