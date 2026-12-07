import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/routing/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import FoodDatabasePage from './pages/FoodDatabasePage';
import MealTrackerPage from './pages/MealTrackerPage';
import MealPlannerPage from './pages/MealPlannerPage';
import RecipesPage from './pages/RecipesPage';
import GroceryListPage from './pages/GroceryListPage';
import WaterTrackerPage from './pages/WaterTrackerPage';
import ProgressAnalyticsPage from './pages/ProgressAnalyticsPage';
import NutritionEducationPage from './pages/NutritionEducationPage';
import ProfilePage from './pages/ProfilePage';

const App = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <RegisterPage />
                </PublicOnlyRoute>
              }
            />

            <Route element={<ProtectedRoute requireProfile={false} />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
            </Route>

            <Route element={<ProtectedRoute requireProfile={true} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/foods" element={<FoodDatabasePage />} />
                <Route path="/meals" element={<MealTrackerPage />} />
                <Route path="/meal-planner" element={<MealPlannerPage />} />
                <Route path="/recipes" element={<RecipesPage />} />
                <Route path="/groceries" element={<GroceryListPage />} />
                <Route path="/water" element={<WaterTrackerPage />} />
                <Route path="/analytics" element={<ProgressAnalyticsPage />} />
                <Route path="/education" element={<NutritionEducationPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
