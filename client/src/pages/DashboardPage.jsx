import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Droplets,
  Plus,
  Sparkles,
  Scale,
  Utensils,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  clampPercent,
  formatEnumLabel,
  formatReadableDate,
  getGreeting,
  getTodayDateString,
} from '../utils/dateUtils';
import CircularProgress from '../components/ui/CircularProgress';

const MEAL_LABELS = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snacks', label: 'Snacks' },
];

const DashboardPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [waterLoading, setWaterLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/dashboard?date=${selectedDate}`);
      setData(res.data.data);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load dashboard summary.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleQuickWater = async (amountMl) => {
    setWaterLoading(true);
    try {
      await api.post('/water', { amountMl, date: selectedDate, note: 'Dashboard quick-add' });
      showToast(`Added ${amountMl} ml of water.`, 'success');
      await loadDashboard();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not add water intake.'), 'error');
    } finally {
      setWaterLoading(false);
    }
  };

  const handleQuickLogRecommended = async (food) => {
    try {
      await api.post('/meals', {
        foodId: food._id,
        mealType: 'snacks',
        quantityGrams: food.servingSizeGrams || 100,
        date: selectedDate,
      });
      showToast(`Logged ${food.name} to Snacks.`, 'success');
      await loadDashboard();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not log food.'), 'error');
    }
  };

  if (loading && !data) {
    return (
      <div className="loading-center">
        <div className="spinner" />
        <span>Gathering your daily nutrition insights...</span>
      </div>
    );
  }

  const targets = data?.targets || {
    calories: 2000,
    proteinGrams: 100,
    carbsGrams: 250,
    fatGrams: 65,
    fiberGrams: 28,
  };
  const totals = data?.dailyTotals || { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  const remaining = data?.remainingCalories ?? targets.calories - totals.calories;
  const water = data?.waterSummary || { consumedMl: 0, targetMl: 2500, remainingMl: 2500 };
  const weight = data?.weightSummary || { currentKg: null, targetKg: null, changeKg: 0 };
  const recommendations = data?.recommendations || [];
  const weeklyNutrition = data?.weeklyNutrition || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* A. Welcome Header */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #123D32 0%, #246B50 100%)',
          color: '#FFFFFF',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          border: 'none',
        }}
      >
        <div>
          <div style={{ fontSize: '0.84rem', color: '#D5AD62', fontWeight: 600, marginBottom: 4 }}>
            {formatReadableDate(selectedDate)}
          </div>
          <h1 className="font-serif" style={{ fontSize: '1.85rem', color: '#FFFFFF', marginBottom: 6 }}>
            {getGreeting()}, {user?.fullName?.split(' ')[0] || 'Friend'}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.94rem', maxWidth: 620 }}>
            Small, mindful choices compound every day. Stay nourished, hydrated, and balanced around
            your {formatEnumLabel(user?.fitnessGoal || 'general_wellness').toLowerCase()} goal.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.12)', padding: '6px 12px', borderRadius: 8 }}>
            <Calendar size={16} color="#D5AD62" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Select dashboard date"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#FFFFFF',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            />
          </div>
          <Link to="/meals" className="btn btn-gold btn-sm">
            <Plus size={15} /> Log Meal
          </Link>
        </div>
      </div>

      {/* B & C. Daily Nutrition Overview & Progress Cards */}
      <div className="grid grid-4">
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <CircularProgress
            value={totals.calories}
            max={targets.calories}
            size={92}
            color="#246B50"
            label={`${totals.calories}`}
            sublabel={`/ ${targets.calories}`}
          />
          <div>
            <div style={{ fontSize: '0.8rem', color: '#718078', fontWeight: 600 }}>CALORIES</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#123D32', marginTop: 2 }}>
              {remaining >= 0 ? `${remaining} kcal left` : `${Math.abs(remaining)} over`}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#718078', marginTop: 3 }}>
              Target: {targets.calories} kcal
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#8B6BB1' }}>PROTEIN</span>
            <span className="badge badge-protein">{clampPercent(totals.protein, targets.proteinGrams)}%</span>
          </div>
          <div>
            <span style={{ fontSize: '1.45rem', fontWeight: 700, color: '#123D32' }}>{totals.protein}g</span>
            <span style={{ fontSize: '0.85rem', color: '#718078' }}> / {targets.proteinGrams}g</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${clampPercent(totals.protein, targets.proteinGrams)}%`,
                backgroundColor: '#8B6BB1',
              }}
            />
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#B48832' }}>CARBOHYDRATES</span>
            <span className="badge badge-carbs">{clampPercent(totals.carbs, targets.carbsGrams)}%</span>
          </div>
          <div>
            <span style={{ fontSize: '1.45rem', fontWeight: 700, color: '#123D32' }}>{totals.carbs}g</span>
            <span style={{ fontSize: '0.85rem', color: '#718078' }}> / {targets.carbsGrams}g</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${clampPercent(totals.carbs, targets.carbsGrams)}%`,
                backgroundColor: '#D5AD62',
              }}
            />
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#D98262' }}>HEALTHY FATS</span>
            <span className="badge badge-fat">{clampPercent(totals.fat, targets.fatGrams)}%</span>
          </div>
          <div>
            <span style={{ fontSize: '1.45rem', fontWeight: 700, color: '#123D32' }}>{totals.fat}g</span>
            <span style={{ fontSize: '0.85rem', color: '#718078' }}> / {targets.fatGrams}g</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${clampPercent(totals.fat, targets.fatGrams)}%`,
                backgroundColor: '#D98262',
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Split: Weekly Chart + Today's Meals vs Water + Weight */}
      <div className="dashboard-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* F. Weekly Nutrition Chart */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Weekly Calorie Trend</h2>
                <p style={{ fontSize: '0.82rem', color: '#718078' }}>
                  7-day intake compared with your {targets.calories} kcal estimate
                </p>
              </div>
              <Link to="/analytics" className="btn btn-ghost btn-sm">
                Full Analytics <ArrowRight size={14} />
              </Link>
            </div>
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyNutrition} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E9E2" vertical={false} />
                  <XAxis dataKey="label" stroke="#718078" fontSize={12} />
                  <YAxis stroke="#718078" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E4E9E2',
                      borderRadius: 10,
                    }}
                  />
                  <Bar dataKey="calories" name="Calories (kcal)" fill="#246B50" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* D. Today's Meals */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Utensils size={18} color="#246B50" />
                <h2 className="card-title">Meals for {selectedDate}</h2>
              </div>
              <Link to="/meals" className="btn btn-outline btn-sm">
                Manage Meals
              </Link>
            </div>

            <div className="grid grid-2" style={{ gap: 14 }}>
              {MEAL_LABELS.map(({ key, label }) => {
                const items = data?.mealsByType?.[key] || [];
                const mealCals = items.reduce((s, i) => s + (i.nutrients?.calories || 0), 0);
                return (
                  <div
                    key={key}
                    style={{
                      border: '1px solid #E4E9E2',
                      borderRadius: 12,
                      padding: 14,
                      backgroundColor: '#F7F4E9',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <strong style={{ color: '#123D32', fontSize: '0.95rem' }}>{label}</strong>
                      <span className="badge">{mealCals} kcal</span>
                    </div>
                    {items.length === 0 ? (
                      <p style={{ fontSize: '0.82rem', color: '#718078' }}>No items logged yet.</p>
                    ) : (
                      <ul style={{ margin: 0, paddingLeft: 16, fontSize: '0.84rem', color: '#26332C' }}>
                        {items.slice(0, 4).map((item) => (
                          <li key={item._id} style={{ marginBottom: 3 }}>
                            {item.foodSnapshot?.name} ({item.quantityGrams}g)
                          </li>
                        ))}
                        {items.length > 4 && (
                          <li style={{ color: '#718078' }}>+{items.length - 4} more</li>
                        )}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Water + Weight + Recommendations */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* E. Water Intake Summary */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Droplets size={18} color="#70AFC6" />
                <h2 className="card-title">Hydration Summary</h2>
              </div>
              <Link to="/water" className="btn btn-ghost btn-sm">
                Details
              </Link>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 14 }}>
              <CircularProgress
                value={water.consumedMl}
                max={water.targetMl}
                size={88}
                color="#70AFC6"
                label={`${clampPercent(water.consumedMl, water.targetMl)}%`}
              />
              <div>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#123D32' }}>
                  {water.consumedMl} ml
                </div>
                <div style={{ fontSize: '0.84rem', color: '#718078' }}>
                  Goal: {water.targetMl} ml • {water.remainingMl} ml left
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[250, 500].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  disabled={waterLoading}
                  onClick={() => handleQuickWater(amt)}
                  className="btn btn-outline btn-sm"
                  style={{ flex: 1 }}
                >
                  <Plus size={14} /> {amt} ml
                </button>
              ))}
            </div>
          </div>

          {/* G. Weight Progress Summary */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Scale size={18} color="#D5AD62" />
                <h2 className="card-title">Weight Progress</h2>
              </div>
              <Link to="/analytics" className="btn btn-ghost btn-sm">
                Log / Trends
              </Link>
            </div>
            {weight.currentKg ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#123D32' }}>
                    {weight.currentKg} kg
                  </div>
                  <div style={{ fontSize: '0.83rem', color: '#718078' }}>
                    Change since start: {weight.changeKg > 0 ? `+${weight.changeKg}` : weight.changeKg} kg
                    {weight.targetKg ? ` • Target: ${weight.targetKg} kg` : ''}
                  </div>
                </div>
                <span className="badge badge-gold">{formatEnumLabel(user?.fitnessGoal)}</span>
              </div>
            ) : (
              <p style={{ fontSize: '0.88rem', color: '#718078' }}>
                No weight logs recorded yet. Visit Progress Analytics to record your baseline.
              </p>
            )}
          </div>

          {/* H. Personalized Recommendations */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={18} color="#D5AD62" />
                <h2 className="card-title">Personalized Guidance</h2>
              </div>
              <span className="badge">{formatEnumLabel(user?.dietaryPreference)}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  style={{
                    border: '1px solid #E4E9E2',
                    borderRadius: 12,
                    padding: 14,
                    backgroundColor: '#F7F4E9',
                  }}
                >
                  <div style={{ fontWeight: 600, color: '#123D32', fontSize: '0.94rem', marginBottom: 4 }}>
                    {rec.title}
                  </div>
                  <p style={{ fontSize: '0.83rem', color: '#718078', lineHeight: 1.5, marginBottom: rec.suggestedFoods?.length ? 10 : 0 }}>
                    {rec.reason}
                  </p>
                  {rec.suggestedFoods?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {rec.suggestedFoods.map((food) => (
                        <button
                          key={food._id}
                          type="button"
                          onClick={() => handleQuickLogRecommended(food)}
                          className="btn btn-outline btn-sm"
                          title={`Click to log ${food.servingSizeGrams}g (${food.calories} kcal) to Snacks`}
                          style={{ backgroundColor: '#FFFFFF', fontSize: '0.78rem', padding: '5px 10px' }}
                        >
                          <Plus size={12} /> {food.name} ({food.calories} kcal)
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.74rem', color: '#718078', marginTop: 12 }}>
              Educational suggestions tailored to your preferences and allergies—not medical advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
