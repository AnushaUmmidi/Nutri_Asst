import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  Save,
  ShoppingBasket,
  ShieldAlert,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatEnumLabel } from '../utils/dateUtils';
import Modal from '../components/ui/Modal';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_TYPES = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snacks', label: 'Snacks' },
];

const createBlankDays = () =>
  DAYS.map((dayOfWeek) => ({
    dayOfWeek,
    meals: { breakfast: [], lunch: [], dinner: [], snacks: [] },
  }));

const computeDayTotals = (day) => {
  const sum = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  for (const { key } of MEAL_TYPES) {
    for (const item of day?.meals?.[key] || []) {
      sum.calories += Number(item.calories) || 0;
      sum.protein += Number(item.protein) || 0;
      sum.carbs += Number(item.carbs) || 0;
      sum.fat += Number(item.fat) || 0;
      sum.fiber += Number(item.fiber) || 0;
    }
  }
  return {
    calories: Math.round(sum.calories),
    protein: Math.round(sum.protein * 10) / 10,
    carbs: Math.round(sum.carbs * 10) / 10,
    fat: Math.round(sum.fat * 10) / 10,
    fiber: Math.round(sum.fiber * 10) / 10,
  };
};

const MealPlannerPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [plan, setPlan] = useState(null);
  const [days, setDays] = useState(createBlankDays);
  const [title, setTitle] = useState('Weekly Nutrition Plan');
  const [weekStartDate, setWeekStartDate] = useState('');
  const [activeDay, setActiveDay] = useState('Monday');
  const [foods, setFoods] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMealType, setModalMealType] = useState('breakfast');
  const [editingIndex, setEditingIndex] = useState(null);
  const [selectedFoodId, setSelectedFoodId] = useState('');
  const [quantityGrams, setQuantityGrams] = useState(100);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [plansRes, foodsRes] = await Promise.all([api.get('/meal-plans'), api.get('/foods')]);
      const plans = plansRes.data.data.mealPlans || [];
      const defaultWeek = plansRes.data.data.defaultWeekStart;
      const foodList = foodsRes.data.data.foods || [];
      setFoods(foodList);
      if (foodList.length > 0) {
        setSelectedFoodId(foodList[0]._id);
        setQuantityGrams(foodList[0].servingSizeGrams || 100);
      }

      if (plans.length > 0) {
        const latest = plans[0];
        setPlan(latest);
        setTitle(latest.title || 'Weekly Nutrition Plan');
        setWeekStartDate(latest.weekStartDate);
        setDays(latest.days?.length ? latest.days : createBlankDays());
      } else {
        setPlan(null);
        setWeekStartDate(defaultWeek);
        setDays(createBlankDays());
      }
      setDirty(false);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not load meal plans.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGeneratePlan = async () => {
    setGenerating(true);
    try {
      const { data } = await api.post('/meal-plans/generate', { weekStartDate });
      const generated = data.data.mealPlan;
      setPlan(generated);
      setTitle(generated.title);
      setWeekStartDate(generated.weekStartDate);
      setDays(generated.days);
      setDirty(false);
      showToast(data.message || 'Weekly meal plan generated!', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to generate meal plan.'), 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSavePlan = async () => {
    setSaving(true);
    try {
      let res;
      if (plan?._id) {
        res = await api.put(`/meal-plans/${plan._id}`, { title, days });
      } else {
        res = await api.post('/meal-plans', { weekStartDate, title, days });
      }
      const saved = res.data.data.mealPlan;
      setPlan(saved);
      setDays(saved.days);
      setDirty(false);
      showToast('Weekly meal plan saved to your account.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save meal plan.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportToGroceries = async () => {
    if (!plan?._id) {
      showToast('Save or generate a meal plan first before exporting groceries.', 'info');
      return;
    }
    try {
      const { data } = await api.post(`/meal-plans/${plan._id}/groceries`);
      showToast(data.message || 'Meal plan items added to grocery list.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not export meal plan items.'), 'error');
    }
  };

  const openAddItemModal = (mealType) => {
    setModalMealType(mealType);
    setEditingIndex(null);
    if (foods.length > 0) {
      setSelectedFoodId(foods[0]._id);
      setQuantityGrams(foods[0].servingSizeGrams || 100);
    }
    setModalOpen(true);
  };

  const openEditItemModal = (mealType, idx, item) => {
    setModalMealType(mealType);
    setEditingIndex(idx);
    if (item.food) {
      setSelectedFoodId(item.food);
    } else if (foods.length > 0) {
      const match = foods.find((f) => f.name === item.name);
      setSelectedFoodId(match ? match._id : foods[0]._id);
    }
    setQuantityGrams(item.quantityGrams || 100);
    setModalOpen(true);
  };

  const handleSaveModalItem = (e) => {
    e.preventDefault();
    const food = foods.find((f) => f._id === selectedFoodId);
    if (!food) return;

    const qty = Math.max(1, Number(quantityGrams) || 100);
    const ratio = qty / (food.servingSizeGrams || 100);
    const newItem = {
      food: food._id,
      name: food.name,
      quantityGrams: qty,
      calories: Math.round((food.calories || 0) * ratio),
      protein: Math.round((food.protein || 0) * ratio * 10) / 10,
      carbs: Math.round((food.carbs || 0) * ratio * 10) / 10,
      fat: Math.round((food.fat || 0) * ratio * 10) / 10,
      fiber: Math.round((food.fiber || 0) * ratio * 10) / 10,
      allergens: food.allergens || [],
    };

    setDays((prev) =>
      prev.map((d) => {
        if (d.dayOfWeek !== activeDay) return d;
        const list = [...(d.meals[modalMealType] || [])];
        if (editingIndex !== null) {
          list[editingIndex] = newItem;
        } else {
          list.push(newItem);
        }
        return {
          ...d,
          meals: { ...d.meals, [modalMealType]: list },
        };
      })
    );
    setDirty(true);
    setModalOpen(false);
    showToast(
      editingIndex !== null ? 'Planned item updated. Remember to save plan.' : 'Item added to day plan.',
      'info'
    );
  };

  const handleDeleteItem = (mealType, idx) => {
    setDays((prev) =>
      prev.map((d) => {
        if (d.dayOfWeek !== activeDay) return d;
        const list = (d.meals[mealType] || []).filter((_, i) => i !== idx);
        return {
          ...d,
          meals: { ...d.meals, [mealType]: list },
        };
      })
    );
    setDirty(true);
  };

  if (loading) {
    return (
      <div className="loading-center">
        <div className="spinner" />
        <span>Loading your weekly meal planner...</span>
      </div>
    );
  }

  const currentDayObj = days.find((d) => d.dayOfWeek === activeDay) || days[0];
  const dayTotals = computeDayTotals(currentDayObj);
  const weeklyCalories = days.reduce((s, d) => s + computeDayTotals(d).calories, 0);
  const avgDailyCalories = Math.round(weeklyCalories / 7);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Weekly Meal Planner</h1>
          <p className="page-subtitle">
            Organize balanced meals across the week or generate an allergy-safe template.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className="btn btn-gold"
            onClick={handleGeneratePlan}
            disabled={generating}
          >
            <Sparkles size={16} /> {generating ? 'Generating...' : 'Generate Sample Plan'}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleExportToGroceries}
            disabled={!plan?._id}
          >
            <ShoppingBasket size={16} /> Add to Grocery List
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSavePlan}
            disabled={saving}
          >
            <Save size={16} /> {saving ? 'Saving...' : dirty ? 'Save Changes*' : 'Save Plan'}
          </button>
        </div>
      </div>

      {/* User preference & allergy summary */}
      <div className="wellness-note" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldAlert size={17} />
          <span>
            Diet: <strong>{formatEnumLabel(user?.dietaryPreference)}</strong> • Allergies excluded:{' '}
            <strong>
              {user?.foodAllergies?.length ? user.foodAllergies.join(', ') : 'None specified'}
            </strong>
          </span>
        </div>
        <span style={{ fontWeight: 600 }}>
          Weekly Avg: {avgDailyCalories} kcal/day (Target: {user?.calculatedTargets?.calories || 2000} kcal)
        </span>
      </div>

      {/* Plan Title + Day Selector */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 260px' }}>
            <CalendarDays size={18} color="#246B50" />
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
              aria-label="Meal plan title"
              style={{ maxWidth: 340, fontWeight: 600 }}
            />
          </div>
          <div style={{ fontSize: '0.86rem', color: '#718078' }}>
            Week starting: <strong>{weekStartDate}</strong>
          </div>
        </div>

        {/* 7-day calendar strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
          {days.map((d) => {
            const dTot = computeDayTotals(d);
            const isActive = d.dayOfWeek === activeDay;
            return (
              <button
                key={d.dayOfWeek}
                type="button"
                onClick={() => setActiveDay(d.dayOfWeek)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: isActive ? '2px solid #123D32' : '1px solid #E4E9E2',
                  backgroundColor: isActive ? '#123D32' : '#F7F4E9',
                  color: isActive ? '#FFFFFF' : '#26332C',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 160ms ease',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{d.dayOfWeek.slice(0, 3)}</div>
                <div style={{ fontSize: '0.76rem', opacity: isActive ? 0.85 : 0.75 }}>
                  {dTot.calories} kcal
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Totals */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
        <div>
          <h2 className="font-serif" style={{ fontSize: '1.35rem', color: '#123D32' }}>
            {activeDay}&apos;s Meal Plan
          </h2>
          <p style={{ fontSize: '0.84rem', color: '#718078' }}>
            Estimated nutrition for all planned meals on {activeDay}
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <span className="badge">{dayTotals.calories} kcal</span>
          <span className="badge badge-protein">{dayTotals.protein}g Protein</span>
          <span className="badge badge-carbs">{dayTotals.carbs}g Carbs</span>
          <span className="badge badge-fat">{dayTotals.fat}g Fat</span>
        </div>
      </div>

      {/* Meal Sections */}
      <div className="grid grid-2">
        {MEAL_TYPES.map(({ key, label }) => {
          const items = currentDayObj?.meals?.[key] || [];
          const mealCals = items.reduce((s, i) => s + (i.calories || 0), 0);

          return (
            <div key={key} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="card-header" style={{ marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h3 className="card-title">{label}</h3>
                  <span className="badge">{mealCals} kcal</span>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => openAddItemModal(key)}
                >
                  <Plus size={14} /> Add
                </button>
              </div>

              {items.length === 0 ? (
                <p style={{ fontSize: '0.86rem', color: '#718078' }}>
                  No items planned for {label.toLowerCase()}.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {items.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '10px 12px',
                        borderRadius: 10,
                        backgroundColor: '#F7F4E9',
                        border: '1px solid #E4E9E2',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, color: '#123D32', fontSize: '0.92rem' }}>
                          {item.name}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#718078' }}>
                          {item.quantityGrams}g • {item.calories} kcal • {item.protein}g P • {item.carbs}g C • {item.fat}g F
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          onClick={() => openEditItemModal(key, idx, item)}
                          aria-label="Edit planned item"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          style={{ color: '#C2594F' }}
                          onClick={() => handleDeleteItem(key, idx)}
                          aria-label="Delete planned item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add / Edit Planned Item Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingIndex !== null ? `Edit ${modalMealType} item` : `Add to ${activeDay} ${modalMealType}`}
      >
        <form onSubmit={handleSaveModalItem} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Select Food</label>
            <select
              className="form-select"
              value={selectedFoodId}
              onChange={(e) => {
                setSelectedFoodId(e.target.value);
                const f = foods.find((item) => item._id === e.target.value);
                if (f && editingIndex === null) setQuantityGrams(f.servingSizeGrams || 100);
              }}
              required
            >
              {foods.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name} ({f.calories} kcal / {f.servingSizeGrams}g)
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Quantity (grams)</label>
            <input
              type="number"
              min={1}
              max={5000}
              className="form-input"
              value={quantityGrams}
              onChange={(e) => setQuantityGrams(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingIndex !== null ? 'Update Item' : 'Add to Plan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MealPlannerPage;
