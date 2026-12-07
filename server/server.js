require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { seedDatabase } = require('./seed/seedData');
const Food = require('./models/Food');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    // Auto-seed sample catalog once if Food collection is empty
    const foodCount = await Food.countDocuments();
    if (foodCount === 0) {
      const seedSummary = await seedDatabase();
      console.log('Initial sample dataset seeded:', seedSummary);
    }

    app.listen(PORT, () => {
      console.log(`Nutrition Assistant API listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error.message);
    process.exit(1);
  }
};

startServer();
