const express = require('express');
const { body } = require('express-validator');
const {
  getWaterIntakes,
  createWaterIntake,
  updateWaterIntake,
  deleteWaterIntake,
} = require('../controllers/waterController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/', getWaterIntakes);

router.post(
  '/',
  [
    body('amountMl')
      .isInt({ min: 10, max: 5000 })
      .withMessage('Water amount must be between 10 ml and 5000 ml.'),
    body('date')
      .optional()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Date must be in YYYY-MM-DD format.'),
  ],
  validateRequest,
  createWaterIntake
);

router.put(
  '/:id',
  [
    body('amountMl')
      .optional()
      .isInt({ min: 10, max: 5000 })
      .withMessage('Water amount must be between 10 ml and 5000 ml.'),
  ],
  validateRequest,
  updateWaterIntake
);

router.delete('/:id', deleteWaterIntake);

module.exports = router;
