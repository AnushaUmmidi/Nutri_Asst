import React, { useCallback, useEffect, useState } from 'react';
import { Search, Plus, Info, Apple } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { getTodayDateString } from '../utils/dateUtils';
import Modal from '../components/ui/Modal';

const CATEGORIES = [
  'All',
  'Grains & Staples',
  'Legumes & Lentils',
  'Dairy & Alternatives',
  'Proteins & Eggs',
  'Vegetables',
  'Fruits',
  'Nuts & Seeds',
  'Indian Meals & Snacks',
  'Beverages',
];

const FoodDatabasePage = () => {
  const { showToast } = useToast();

  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cuisine, setCuisine] = useState('All');

  const [selectedFood, setSelectedFood] = useState(null);
  const [logQtyGrams, setLogQtyGrams] = useState(100);
  const [logMealType, setLogMealType] = useState('lunch');
  const [logDate, setLogDate] = useState(getTodayDateString());
  const [loggingMeal, setLoggingMeal] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [customFood, setCustomFood] = useState({
    name: '',
    category: 'Indian Meals & Snacks',
    cuisine: 'Indian',
    servingSizeGrams: 100,
    servingUnitLabel: '100g',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '0',
    sugar: '0',
  });
  const [savingFood, setSavingFood] = useState(false);

  const fetchFoods = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (cuisine !== 'All') params.set('cuisine', cuisine);
      const { data } = await api.get(`/foods?${params.toString()}`);
      setFoods(data.data.foods || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load food database.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, category, cuisine, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchFoods, 200);
    return () => clearTimeout(t);
  }, [fetchFoods]);

  const openFoodModal = (food) => {
    setSelectedFood(food);
    setLogQtyGrams(food.servingSizeGrams || 100);
  };

  const handleAddToMeal = async (e) => {
    e.preventDefault();
    if (!selectedFood) return;
    setLoggingMeal(true);
    try {
      await api.post('/meals', {
        foodId: selectedFood._id,
        mealType: logMealType,
        quantityGrams: Number(logQtyGrams),
        date: logDate,
      });
      showToast(`Added ${selectedFood.name} (${logQtyGrams}g) to ${logMealType}.`, 'success');
      setSelectedFood(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to add food to meal.'), 'error');
    } finally {
      setLoggingMeal(false);
    }
  };

  const handleCreateCustomFood = async (e) => {
    e.preventDefault();
    setSavingFood(true);
    try {
      await api.post('/foods', {
        ...customFood,
        servingSizeGrams: Number(customFood.servingSizeGrams),
        calories: Number(customFood.calories),
        protein: Number(customFood.protein),
        carbs: Number(customFood.carbs),
        fat: Number(customFood.fat),
        fiber: Number(customFood.fiber || 0),
        sugar: Number(customFood.sugar || 0),
      });
      showToast('Custom food item saved to database!', 'success');
      setAddModalOpen(false);
      setCustomFood({
        name: '',
        category: 'Indian Meals & Snacks',
        cuisine: 'Indian',
        servingSizeGrams: 100,
        servingUnitLabel: '100g',
        calories: '',
        protein: '',
        carbs: '',
        fat: '',
        fiber: '0',
        sugar: '0',
      });
      fetchFoods();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save custom food.'), 'error');
    } finally {
      setSavingFood(false);
    }
  };

  const ratio = selectedFood ? (Number(logQtyGrams) || 0) / (selectedFood.servingSizeGrams || 100) : 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Food Nutrition Database</h1>
          <p className="page-subtitle">
            Search Indian &amp; international everyday staples, inspect nutrients, and log servings.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAddModalOpen(true)}>
          <Plus size={16} /> Add Custom Food
        </button>
      </div>

      <div className="wellness-note" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Info size={17} style={{ flexShrink: 0 }} />
        <span>
          Sample foods provide approximate educational nutrition references—not laboratory measurements.
        </span>
      </div>

      {/* Filters */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search
            size={16}
            color="#718078"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: 38 }}
            placeholder="Search foods (e.g. Idli, Paneer, Oats, Chicken)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 190 }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 150 }}
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
          aria-label="Filter by cuisine"
        >
          <option value="All">All Cuisines</option>
          <option value="Indian">Indian</option>
          <option value="International">International</option>
          <option value="Universal">Universal</option>
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
          <span>Searching food database...</span>
        </div>
      ) : foods.length === 0 ? (
        <div className="empty-state">
          <Apple size={30} color="#718078" style={{ margin: '0 auto 10px' }} />
          <p>No foods matched your search or filter. Try clearing filters or add a custom food.</p>
        </div>
      ) : (
        <div className="grid grid-3">
          {foods.map((food) => (
            <div key={food._id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 18 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                {food.imageUrl ? (
                  <img
                    src={food.imageUrl}
                    alt={food.name}
                    style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
                  />
                ) : (
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 12,
                      backgroundColor: '#E8F0E5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#246B50',
                      flexShrink: 0,
                    }}
                  >
                    <Apple size={24} />
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ fontSize: '1rem', color: '#123D32', marginBottom: 4 }}>{food.name}</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    <span className="badge">{food.category}</span>
                    <span className={`badge ${food.isSample ? 'badge-gold' : ''}`}>
                      {food.isSample ? 'Sample Ref' : 'Custom'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '0.82rem', color: '#718078' }}>
                Serving: <strong style={{ color: '#26332C' }}>{food.servingUnitLabel}</strong> ({food.servingSizeGrams}g)
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, textAlign: 'center', background: '#F7F4E9', padding: '8px 6px', borderRadius: 10 }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#718078' }}>Kcal</div>
                  <div style={{ fontWeight: 700, color: '#246B50' }}>{food.calories}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#718078' }}>Prot</div>
                  <div style={{ fontWeight: 700, color: '#8B6BB1' }}>{food.protein}g</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#718078' }}>Carbs</div>
                  <div style={{ fontWeight: 700, color: '#A57B27' }}>{food.carbs}g</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#718078' }}>Fat</div>
                  <div style={{ fontWeight: 700, color: '#D98262' }}>{food.fat}g</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openFoodModal(food)}
                className="btn btn-outline btn-sm"
                style={{ marginTop: 'auto' }}
              >
                Inspect &amp; Add to Meal
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Inspect & Log Modal */}
      <Modal
        isOpen={Boolean(selectedFood)}
        onClose={() => setSelectedFood(null)}
        title={selectedFood?.name || ''}
        subtitle={
          selectedFood
            ? `${selectedFood.category} • Base serving: ${selectedFood.servingUnitLabel} (${selectedFood.servingSizeGrams}g)`
            : ''
        }
      >
        {selectedFood && (
          <form onSubmit={handleAddToMeal} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, background: '#F7F4E9', padding: 12, borderRadius: 12 }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#718078' }}>Calories</div>
                <strong style={{ color: '#246B50' }}>{Math.round(selectedFood.calories * ratio)} kcal</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#718078' }}>Protein</div>
                <strong style={{ color: '#8B6BB1' }}>{(selectedFood.protein * ratio).toFixed(1)} g</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#718078' }}>Carbs</div>
                <strong style={{ color: '#A57B27' }}>{(selectedFood.carbs * ratio).toFixed(1)} g</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#718078' }}>Fat</div>
                <strong style={{ color: '#D98262' }}>{(selectedFood.fat * ratio).toFixed(1)} g</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#718078' }}>Fiber</div>
                <strong>{((selectedFood.fiber || 0) * ratio).toFixed(1)} g</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#718078' }}>Sugar</div>
                <strong>{((selectedFood.sugar || 0) * ratio).toFixed(1)} g</strong>
              </div>
            </div>

            {selectedFood.micronutrients && (
              <div style={{ fontSize: '0.82rem', color: '#718078' }}>
                <strong>Approx. Micronutrients (per base serving):</strong> Iron{' '}
                {selectedFood.micronutrients.ironMg || 0}mg • Calcium{' '}
                {selectedFood.micronutrients.calciumMg || 0}mg • Potassium{' '}
                {selectedFood.micronutrients.potassiumMg || 0}mg • Vit C{' '}
                {selectedFood.micronutrients.vitaminCMg || 0}mg
              </div>
            )}

            <div className="grid grid-3" style={{ gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Quantity (grams)</label>
                <input
                  type="number"
                  min={1}
                  max={5000}
                  className="form-input"
                  value={logQtyGrams}
                  onChange={(e) => setLogQtyGrams(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Meal</label>
                <select
                  className="form-select"
                  value={logMealType}
                  onChange={(e) => setLogMealType(e.target.value)}
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snacks">Snacks</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setSelectedFood(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loggingMeal}>
                {loggingMeal ? 'Logging...' : 'Add to Meal'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Create Custom Food Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Custom Food Item"
        subtitle="Provide approximate nutritional values per serving."
      >
        <form onSubmit={handleCreateCustomFood} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Food Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Homemade Ragi Dosa"
              value={customFood.name}
              onChange={(e) => setCustomFood({ ...customFood, name: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={customFood.category}
                onChange={(e) => setCustomFood({ ...customFood, category: e.target.value })}
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Cuisine</label>
              <select
                className="form-select"
                value={customFood.cuisine}
                onChange={(e) => setCustomFood({ ...customFood, cuisine: e.target.value })}
              >
                <option value="Indian">Indian</option>
                <option value="International">International</option>
                <option value="Universal">Universal</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Serving Size (g)</label>
              <input
                type="number"
                min={1}
                className="form-input"
                value={customFood.servingSizeGrams}
                onChange={(e) => setCustomFood({ ...customFood, servingSizeGrams: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Serving Label</label>
              <input
                type="text"
                className="form-input"
                value={customFood.servingUnitLabel}
                onChange={(e) => setCustomFood({ ...customFood, servingUnitLabel: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Calories (kcal)</label>
              <input
                type="number"
                min={0}
                step="0.1"
                className="form-input"
                value={customFood.calories}
                onChange={(e) => setCustomFood({ ...customFood, calories: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Protein (g)</label>
              <input
                type="number"
                min={0}
                step="0.1"
                className="form-input"
                value={customFood.protein}
                onChange={(e) => setCustomFood({ ...customFood, protein: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Carbs (g)</label>
              <input
                type="number"
                min={0}
                step="0.1"
                className="form-input"
                value={customFood.carbs}
                onChange={(e) => setCustomFood({ ...customFood, carbs: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Fat (g)</label>
              <input
                type="number"
                min={0}
                step="0.1"
                className="form-input"
                value={customFood.fat}
                onChange={(e) => setCustomFood({ ...customFood, fat: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Fiber (g)</label>
              <input
                type="number"
                min={0}
                step="0.1"
                className="form-input"
                value={customFood.fiber}
                onChange={(e) => setCustomFood({ ...customFood, fiber: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Sugar (g)</label>
              <input
                type="number"
                min={0}
                step="0.1"
                className="form-input"
                value={customFood.sugar}
                onChange={(e) => setCustomFood({ ...customFood, sugar: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-outline" onClick={() => setAddModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingFood}>
              {savingFood ? 'Saving...' : 'Save Food'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FoodDatabasePage;
