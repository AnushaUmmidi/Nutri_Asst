const express = require('express');
const { body } = require('express-validator');
const {
  getWeightLogs,
  createWeightLog,
  updateWeightLog,
  deleteWeightLog,
} = require('../controllers/weightController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/', getWeightLogs);

router.post(
  '/',
  [
    body('weightKg')
      .isFloat({ min: 20, max: 350 })
      .withMessage('Weight must be between 20 kg and 350 kg.'),
    body('date')
      .optional()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Date must be in YYYY-MM-DD format.'),
  ],
  validateRequest,
  createWeightLog
);

router.put(
  '/:id',
  [
    body('weightKg')
      .optional()
      .isFloat({ min: 20, max: 350 })
      .withMessage('Weight must be between 20 kg and 350 kg.'),
  ],
  validateRequest,
  updateWeightLog
);

router.delete('/:id', deleteWeightLog);

module.exports = router;
