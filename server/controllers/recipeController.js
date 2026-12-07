const Recipe = require('../models/Recipe');
const FavoriteRecipe = require('../models/FavoriteRecipe');

const getRecipes = async (req, res, next) => {
  try {
    const { search = '', category = '', dietary = '', favoritesOnly = '' } = req.query;

    const filter = {};
    if (search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (dietary && dietary !== 'All') {
      filter.dietaryTags = dietary;
    }

    const [recipes, favDocs] = await Promise.all([
      Recipe.find(filter).sort({ title: 1 }),
      FavoriteRecipe.find({ user: req.user._id }),
    ]);

    const favSet = new Set(favDocs.map((f) => f.recipe.toString()));

    let enriched = recipes.map((r) => ({
      ...r.toObject(),
      isFavorite: favSet.has(r._id.toString()),
    }));

    if (favoritesOnly === 'true') {
      enriched = enriched.filter((r) => r.isFavorite);
    }

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: { recipes: enriched },
    });
  } catch (error) {
    next(error);
  }
};

const getRecipeById = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ success: false, message: 'Recipe not found.' });
    }

    const fav = await FavoriteRecipe.findOne({
      user: req.user._id,
      recipe: recipe._id,
    });

    res.status(200).json({
      success: true,
      data: {
        recipe: {
          ...recipe.toObject(),
          isFavorite: Boolean(fav),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const favoriteRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ success: false, message: 'Recipe not found.' });
    }

    await FavoriteRecipe.updateOne(
      { user: req.user._id, recipe: recipe._id },
      { $setOnInsert: { user: req.user._id, recipe: recipe._id } },
      { upsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'Recipe saved to favorites.',
      data: { recipeId: recipe._id, isFavorite: true },
    });
  } catch (error) {
    next(error);
  }
};

const unfavoriteRecipe = async (req, res, next) => {
  try {
    await FavoriteRecipe.findOneAndDelete({
      user: req.user._id,
      recipe: req.params.id,
    });

    res.status(200).json({
      success: true,
      message: 'Recipe removed from favorites.',
      data: { recipeId: req.params.id, isFavorite: false },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecipes,
  getRecipeById,
  favoriteRecipe,
  unfavoriteRecipe,
};
