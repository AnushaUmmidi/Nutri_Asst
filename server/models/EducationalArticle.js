const mongoose = require('mongoose');

const educationalArticleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    readTimeMinutes: {
      type: Number,
      default: 4,
    },
    summary: {
      type: String,
      required: true,
    },
    content: [
      {
        heading: { type: String, required: true },
        body: { type: String, required: true },
      },
    ],
    keyTakeaways: {
      type: [String],
      default: [],
    },
    imageUrl: {
      type: String,
      default: '',
    },
    disclaimer: {
      type: String,
      default:
        'Educational wellness information only. Not intended as medical diagnosis, nutrition therapy, or treatment.',
    },
    isSample: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('EducationalArticle', educationalArticleSchema);
