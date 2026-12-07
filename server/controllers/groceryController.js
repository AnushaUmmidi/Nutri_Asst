const Grocery = require('../models/Grocery');

const getGroceries = async (req, res, next) => {
  try {
    const { category = '' } = req.query;
    const filter = { user: req.user._id };
    if (category && category !== 'All') {
      filter.category = category;
    }

    const items = await Grocery.find(filter).sort({ purchased: 1, category: 1, createdAt: -1 });
    res.status(200).json({
      success: true,
      count: items.length,
      data: { items },
    });
  } catch (error) {
    next(error);
  }
};

const createGrocery = async (req, res, next) => {
  try {
    if (Array.isArray(req.body.items)) {
      const docs = req.body.items.map((item) => ({
        user: req.user._id,
        name: String(item.name || '').trim(),
        quantity: String(item.quantity || '1').trim(),
        unit: String(item.unit || '').trim(),
        category: item.category || 'Produce',
        purchased: false,
        source: item.source || 'recipe',
        sourceTitle: item.sourceTitle || '',
      }));
      const created = await Grocery.insertMany(docs);
      return res.status(201).json({
        success: true,
        message: `Added ${created.length} items to your grocery list.`,
        data: { items: created },
      });
    }

    const { name, quantity = '1', unit = 'unit', category = 'Produce', source = 'manual', sourceTitle = '' } = req.body;
    const item = await Grocery.create({
      user: req.user._id,
      name,
      quantity,
      unit,
      category,
      purchased: false,
      source,
      sourceTitle,
    });

    res.status(201).json({
      success: true,
      message: 'Grocery item added.',
      data: { item },
    });
  } catch (error) {
    next(error);
  }
};

const updateGrocery = async (req, res, next) => {
  try {
    const item = await Grocery.findOne({ _id: req.params.id, user: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Grocery item not found.' });
    }

    const editable = ['name', 'quantity', 'unit', 'category', 'purchased'];
    for (const key of editable) {
      if (req.body[key] !== undefined) {
        item[key] = req.body[key];
      }
    }

    await item.save();
    res.status(200).json({
      success: true,
      message: 'Grocery item updated.',
      data: { item },
    });
  } catch (error) {
    next(error);
  }
};

const deleteGrocery = async (req, res, next) => {
  try {
    if (req.params.id === 'purchased') {
      const result = await Grocery.deleteMany({ user: req.user._id, purchased: true });
      return res.status(200).json({
        success: true,
        message: `Cleared ${result.deletedCount} purchased items.`,
      });
    }

    const item = await Grocery.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Grocery item not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Grocery item removed.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getGroceries,
  createGrocery,
  updateGrocery,
  deleteGrocery,
};
