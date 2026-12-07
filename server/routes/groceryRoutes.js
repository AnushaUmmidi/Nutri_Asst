const express = require('express');
const { body } = require('express-validator');
const {
  getGroceries,
  createGrocery,
  updateGrocery,
  deleteGrocery,
} = require('../controllers/groceryController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/', getGroceries);

router.post(
  '/',
  [
    body('items').optional().isArray(),
    body('name')
      .if(body('items').not().exists())
      .trim()
      .notEmpty()
      .withMessage('Grocery item name is required.'),
  ],
  validateRequest,
  createGrocery
);

router.put('/:id', updateGrocery);
router.delete('/:id', deleteGrocery);

module.exports = router;
