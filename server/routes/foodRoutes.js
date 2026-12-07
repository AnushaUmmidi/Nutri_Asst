const express = require('express');
const { body } = require('express-validator');
const {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
} = require('../controllers/foodController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/', getFoods);
router.get('/:id', getFoodById);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Food name is required.'),
    body('category').notEmpty().withMessage('Food category is required.'),
    body('servingSizeGrams')
      .isFloat({ min: 1 })
      .withMessage('Serving size must be at least 1g.'),
    body('calories').isFloat({ min: 0 }).withMessage('Calories must be 0 or higher.'),
    body('protein').isFloat({ min: 0 }).withMessage('Protein must be 0 or higher.'),
    body('carbs').isFloat({ min: 0 }).withMessage('Carbohydrates must be 0 or higher.'),
    body('fat').isFloat({ min: 0 }).withMessage('Fat must be 0 or higher.'),
  ],
  validateRequest,
  createFood
);

router.put('/:id', updateFood);
router.delete('/:id', deleteFood);

module.exports = router;
