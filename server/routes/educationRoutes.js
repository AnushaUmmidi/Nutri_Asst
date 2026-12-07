const express = require('express');
const { getArticles, getArticleById } = require('../controllers/educationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getArticles);
router.get('/:id', getArticleById);

module.exports = router;
