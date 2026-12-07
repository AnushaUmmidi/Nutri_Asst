const EducationalArticle = require('../models/EducationalArticle');

const getArticles = async (req, res, next) => {
  try {
    const { topic = '', search = '' } = req.query;
    const filter = {};
    if (topic && topic !== 'All') {
      filter.topic = topic;
    }
    if (search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { summary: { $regex: search.trim(), $options: 'i' } },
        { topic: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const articles = await EducationalArticle.find(filter).sort({ createdAt: 1 });
    res.status(200).json({
      success: true,
      count: articles.length,
      data: { articles },
    });
  } catch (error) {
    next(error);
  }
};

const getArticleById = async (req, res, next) => {
  try {
    const article = await EducationalArticle.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Educational article not found.' });
    }
    res.status(200).json({
      success: true,
      data: { article },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getArticles,
  getArticleById,
};
