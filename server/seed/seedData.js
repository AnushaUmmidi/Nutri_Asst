require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Food = require('../models/Food');
const Recipe = require('../models/Recipe');
const EducationalArticle = require('../models/EducationalArticle');
const foodsData = require('./foodsData');
const recipesData = require('./recipesData');
const articlesData = require('./articlesData');

/**
 * Safe, idempotent seed function.
 * Upserts sample foods, recipes, and educational articles by unique key
 * without creating duplicate records or insecure default user accounts.
 */
const seedDatabase = async () => {
  const foodOps = foodsData.map((food) => ({
    updateOne: {
      filter: { name: food.name },
      update: { $setOnInsert: food },
      upsert: true,
    },
  }));

  const recipeOps = recipesData.map((recipe) => ({
    updateOne: {
      filter: { slug: recipe.slug },
      update: { $setOnInsert: recipe },
      upsert: true,
    },
  }));

  const articleOps = articlesData.map((article) => ({
    updateOne: {
      filter: { slug: article.slug },
      update: { $setOnInsert: article },
      upsert: true,
    },
  }));

  const [foodResult, recipeResult, articleResult] = await Promise.all([
    Food.bulkWrite(foodOps),
    Recipe.bulkWrite(recipeOps),
    EducationalArticle.bulkWrite(articleOps),
  ]);

  return {
    foodsInserted: foodResult.upsertedCount || 0,
    foodsTotal: await Food.countDocuments(),
    recipesInserted: recipeResult.upsertedCount || 0,
    recipesTotal: await Recipe.countDocuments(),
    articlesInserted: articleResult.upsertedCount || 0,
    articlesTotal: await EducationalArticle.countDocuments(),
  };
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const summary = await seedDatabase();
      console.log('Database seeding completed successfully:', summary);
      await mongoose.connection.close();
      process.exit(0);
    } catch (error) {
      console.error('Database seeding failed:', error.message);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
