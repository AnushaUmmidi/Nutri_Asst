const express = require('express');
const {
  getMealPlans,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
  generateMealPlan,
  addPlanToGroceryList,
} = require('../controllers/mealPlanController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getMealPlans);
router.post('/generate', generateMealPlan);
router.post('/', createMealPlan);
router.put('/:id', updateMealPlan);
router.delete('/:id', deleteMealPlan);
router.post('/:id/groceries', addPlanToGroceryList);

module.exports = router;
