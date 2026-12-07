# Verdant — Nutrition Assistant (MERN Stack)

A comprehensive full-stack nutrition management and botanical wellness platform built with **MongoDB, Express.js, React.js (Vite), and Node.js**.

> **Wellness Disclaimer:** Verdant provides general wellness and educational nutrition guidance only. Nutritional targets and food values are educational estimates—not medical diagnosis, nutritional therapy, or prescriptions.

---

## Table of Contents

1. [Project Overview & Objectives](#project-overview--objectives)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [System Architecture & Folder Structure](#system-architecture--folder-structure)
5. [Database Models](#database-models)
6. [REST API Overview](#rest-api-overview)
7. [Installation & Environment Configuration](#installation--environment-configuration)
8. [Database Setup & Seeding](#database-setup--seeding)
9. [Running Locally](#running-locally)
10. [Testing Instructions](#testing-instructions)
11. [Future Enhancements](#future-enhancements)

---

## Project Overview & Objectives

Verdant helps individuals maintain sustainable, healthy eating habits through personalized nutritional guidance, meal tracking, Indian and international food database management, allergy-aware meal planning, recipe discovery, grocery organization, hydration tracking, weight logging, and progress analytics.

---

## Features

- **Public Landing Page**: Responsive showcase with hero, features, workflow, nutrition benefits, call-to-action, and educational disclaimer.
- **JWT Authentication & Onboarding**: Registration, login, bcryptjs password hashing, protected routes, persistent sessions, and a guided biometric/dietary onboarding flow.
- **Transparent Nutritional Estimates**: Calculates BMR, TDEE, daily calories, protein, carbohydrates, fat, and fiber via the Mifflin-St Jeor equation and documented activity multipliers.
- **Main Dashboard**: Personalized greeting, daily nutrition progress rings/bars, today's meals summary, quick-add water tracking, 7-day calorie chart, weight summary, and rule-based personalized recommendations.
- **Food Nutrition Database**: Searchable catalog seeded with Indian staples (idli, dosa, rice, chapati, roti, dal, paneer, curd, sprouts, poha, rajma, sambar) and international foods, plus custom food creation and gram-scaled nutrient calculations.
- **Meal Tracker**: Add, edit, and delete Breakfast, Lunch, Dinner, and Snacks entries with server-side nutrient calculation and historical date viewing.
- **Rule-Based Recommendation Engine**: Suggests protein-rich, fiber-rich, snack, and lighter food options tailored to fitness goals while strictly honoring dietary preferences and food allergies—without requiring external AI APIs.
- **Weekly Meal Planner**: 7-day calendar (Monday–Sunday) with add/edit/delete planned items, sample allergy-safe plan generation, nutritional estimates, and grocery export.
- **Healthy Recipes & Favorites**: Browse, search, and filter healthy recipes, save favorites, and send recipe ingredients directly to the grocery list.
- **Grocery List Manager**: Categorized shopping checklist with manual add/edit/delete, purchase toggles, and bulk import from recipes and meal plans.
- **Water Intake Tracker**: Daily target management in millilitres (ml), quick-add presets, custom logging, edit/delete entries, and 7-day hydration history chart.
- **Progress Analytics & Weight Tracking**: Interactive Recharts visualizations for daily calories, calorie trends, protein/carbs/fat intake, macronutrient distribution, water history, and full Weight Log CRUD.
- **Nutrition Education Library**: Seeded articles across 11 core wellness topics with topic filtering, search, and key takeaways.

---

## Technology Stack

- **Frontend**: React 18, Vite, React Router DOM, Axios, Recharts, Lucide React, React Context API, CSS3 (Royal Botanical Design System)
- **Backend**: Node.js, Express.js, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `dotenv`
- **Database**: MongoDB & Mongoose ODM

---

## System Architecture & Folder Structure

```text
Nutrition_Assistant/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/DashboardLayout.jsx
│   │   │   ├── routing/ProtectedRoute.jsx
│   │   │   └── ui/{CircularProgress,ConfirmDialog,Modal}.jsx
│   │   ├── context/{AuthContext,ToastContext}.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── OnboardingPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── FoodDatabasePage.jsx
│   │   │   ├── MealTrackerPage.jsx
│   │   │   ├── MealPlannerPage.jsx
│   │   │   ├── RecipesPage.jsx
│   │   │   ├── GroceryListPage.jsx
│   │   │   ├── WaterTrackerPage.jsx
│   │   │   ├── ProgressAnalyticsPage.jsx
│   │   │   ├── NutritionEducationPage.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── services/api.js
│   │   ├── styles/{variables,global}.css
│   │   ├── utils/dateUtils.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/{auth,errorHandler,validate}.js
│   ├── models/
│   ├── routes/
│   ├── seed/{articlesData,foodsData,recipesData,seedData}.js
│   ├── utils/{mealPlanGenerator,nutritionCalculator,recommendationEngine}.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Database Models

1. `User`: Account credentials (hashed password), biometrics, goals, dietary preference, allergies, restrictions, water target, and calculated nutritional targets.
2. `Food`: Nutritional values per serving, micronutrients, dietary tags, allergens, and source classification (`sample_educational` vs `user_custom`).
3. `Meal`: User-scoped daily meal entries with server-computed nutrients and food snapshot.
4. `MealPlan`: User-scoped 7-day weekly plans (`Monday`–`Sunday`).
5. `Recipe`: Curated healthy recipes with ingredients, instructions, and per-serving macros.
6. `FavoriteRecipe`: User-recipe favorite mapping.
7. `Grocery`: User-scoped categorized grocery items.
8. `WaterIntake`: User-scoped daily hydration entries stored in millilitres (`ml`).
9. `WeightLog`: User-scoped historical weight entries in kilograms (`kg`).
10. `EducationalArticle`: Seeded nutrition education articles.

---

## REST API Overview

| Domain | Endpoints |
| :--- | :--- |
| Health | `GET /api/health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Profile | `GET /api/profile`, `PUT /api/profile` |
| Foods | `GET /api/foods`, `GET /api/foods/:id`, `POST /api/foods`, `PUT /api/foods/:id`, `DELETE /api/foods/:id` |
| Meals | `GET /api/meals`, `POST /api/meals`, `PUT /api/meals/:id`, `DELETE /api/meals/:id` |
| Dashboard | `GET /api/dashboard` |
| Meal Plans | `GET /api/meal-plans`, `POST /api/meal-plans`, `POST /api/meal-plans/generate`, `PUT /api/meal-plans/:id`, `DELETE /api/meal-plans/:id`, `POST /api/meal-plans/:id/groceries` |
| Recipes | `GET /api/recipes`, `GET /api/recipes/:id`, `POST /api/recipes/:id/favorite`, `DELETE /api/recipes/:id/favorite` |
| Groceries | `GET /api/groceries`, `POST /api/groceries`, `PUT /api/groceries/:id`, `DELETE /api/groceries/:id` |
| Water | `GET /api/water`, `POST /api/water`, `PUT /api/water/:id`, `DELETE /api/water/:id` |
| Weight | `GET /api/weight`, `POST /api/weight`, `PUT /api/weight/:id`, `DELETE /api/weight/:id` |
| Analytics | `GET /api/analytics` |
| Education | `GET /api/education`, `GET /api/education/:id` |

---

## Installation & Environment Configuration

### 1. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure Environment Variables

Create `server/.env` based on `server/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/nutrition_assistant
JWT_SECRET=replace_with_a_strong_random_secret_key
CLIENT_URL=http://localhost:5173
```

Optional: Create `client/.env` based on `client/.env.example` (Vite proxies `/api` to `http://localhost:5000` automatically in development):

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Database Setup & Seeding

Ensure MongoDB is running locally (or provide a MongoDB Atlas connection string in `server/.env`), then run the idempotent seed script:

```bash
cd server
npm run seed
```

Running `npm run seed` multiple times safely upserts sample foods, recipes, and educational articles without creating duplicate records or insecure default user accounts.

---

## Running Locally

Start the backend API server and frontend development server in separate terminals:

```bash
# Terminal 1: Start Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2: Start Frontend (http://localhost:5173)
cd client
npm run dev
```

---

## Testing Instructions

- **Frontend Production Build**:
  ```bash
  cd client
  npm run build
  ```
- **API & Integration Checks**:
  With MongoDB running and `server/.env` configured, start the server and test `/api/health`, authentication (`/api/auth/register`, `/api/auth/login`), and CRUD endpoints.

---

## Future Enhancements

- Optional AI nutrition coaching adapter layered onto `server/utils/recommendationEngine.js`
- Barcode scanning & food photo uploads (`multer`)
- CSV/PDF nutrition report export
- Multi-language support and dark botanical theme toggle
