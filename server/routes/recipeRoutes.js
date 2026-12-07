const express = require('express');
const {
  getRecipes,
  getRecipeById,
  favoriteRecipe,
  unfavoriteRecipe,
} = require('../controllers/recipeController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getRecipes);
router.get('/:id', getRecipeById);
router.post('/:id/favorite', favoriteRecipe);
router.delete('/:id/favorite', unfavoriteRecipe);

module.exports = router;
