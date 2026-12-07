const Food = require('../models/Food');

const getFoods = async (req, res, next) => {
  try {
    const { search = '', category = '', cuisine = '', dietary = '' } = req.query;

    const filter = {};
    if (search.trim()) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (cuisine && cuisine !== 'All') {
      filter.cuisine = cuisine;
    }
    if (dietary && dietary !== 'All') {
      filter.dietaryTags = dietary;
    }

    const foods = await Food.find(filter).sort({ cuisine: 1, name: 1 });

    res.status(200).json({
      success: true,
      count: foods.length,
      data: { foods },
    });
  } catch (error) {
    next(error);
  }
};

const getFoodById = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: { food },
    });
  } catch (error) {
    next(error);
  }
};

const createFood = async (req, res, next) => {
  try {
    const {
      name,
      category,
      cuisine = 'Universal',
      dietaryTags = ['vegetarian'],
      allergens = [],
      servingSizeGrams,
      servingUnitLabel,
      calories,
      protein,
      carbs,
      fat,
      fiber = 0,
      sugar = 0,
      micronutrients = {},
      imageUrl = '',
    } = req.body;

    const food = await Food.create({
      name,
      category,
      cuisine,
      dietaryTags,
      allergens,
      servingSizeGrams,
      servingUnitLabel: servingUnitLabel || `${servingSizeGrams}g`,
      calories,
      protein,
      carbs,
      fat,
      fiber,
      sugar,
      micronutrients,
      imageUrl,
      dataSource: 'user_custom',
      isSample: false,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Custom food added to database.',
      data: { food },
    });
  } catch (error) {
    next(error);
  }
};

const updateFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ success: false, message: 'Food item not found.' });
    }

    const isOwner = food.createdBy && food.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Only administrators or the food creator can edit this food record.',
      });
    }

    const editable = [
      'name',
      'category',
      'cuisine',
      'dietaryTags',
      'allergens',
      'servingSizeGrams',
      'servingUnitLabel',
      'calories',
      'protein',
      'carbs',
      'fat',
      'fiber',
      'sugar',
      'micronutrients',
      'imageUrl',
    ];
    for (const key of editable) {
      if (req.body[key] !== undefined) {
        food[key] = req.body[key];
      }
    }

    await food.save();
    res.status(200).json({
      success: true,
      message: 'Food record updated.',
      data: { food },
    });
  } catch (error) {
    next(error);
  }
};

const deleteFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ success: false, message: 'Food item not found.' });
    }

    const isOwner = food.createdBy && food.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this food record.',
      });
    }

    await food.deleteOne();
    res.status(200).json({
      success: true,
      message: 'Food item deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
};
