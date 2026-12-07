import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Utensils, Calendar } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatReadableDate, getTodayDateString } from '../utils/dateUtils';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';

const MEAL_SECTIONS = [
  { key: 'breakfast', title: 'Breakfast' },
  { key: 'lunch', title: 'Lunch' },
  { key: 'dinner', title: 'Dinner' },
  { key: 'snacks', title: 'Snacks' },
];

const MealTrackerPage = () => {
  const { showToast } = useToast();

  const [date, setDate] = useState(getTodayDateString());
  const [grouped, setGrouped] = useState({ breakfast: [], lunch: [], dinner: [], snacks: [] });
  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
  const [loading, setLoading] = useState(true);

  const [foods, setFoods] = useState([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [foodQuery, setFoodQuery] = useState('');
  const [selectedFoodId, setSelectedFoodId] = useState('');
  const [addMealType, setAddMealType] = useState('breakfast');
  const [addQty, setAddQty] = useState(100);
  const [addNotes, setAddNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editingMeal, setEditingMeal] = useState(null);
  const [editForm, setEditForm] = useState({ mealType: 'breakfast', quantityGrams: 100, notes: '' });

  const [deletingMeal, setDeletingMeal] = useState(null);

  const fetchMeals = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/meals?date=${date}`);
      setGrouped(data.data.grouped);
      setTotals(data.data.totals);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not fetch meals.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [date, showToast]);

  const fetchFoodOptions = useCallback(async () => {
    try {
      const { data } = await api.get('/foods');
      const list = data.data.foods || [];
      setFoods(list);
      if (list.length > 0 && !selectedFoodId) {
        setSelectedFoodId(list[0]._id);
        setAddQty(list[0].servingSizeGrams || 100);
      }
    } catch {
      // handled gracefully when modal opens
    }
  }, [selectedFoodId]);

  useEffect(() => {
    fetchMeals();
  }, [fetchMeals]);

  useEffect(() => {
    fetchFoodOptions();
  }, [fetchFoodOptions]);

  const openAddModal = (mealType = 'breakfast') => {
    setAddMealType(mealType);
    setAddNotes('');
    setAddModalOpen(true);
  };

  const filteredFoods = foods.filter((f) =>
    f.name.toLowerCase().includes(foodQuery.trim().toLowerCase())
  );

  const chosenFood = foods.find((f) => f._id === selectedFoodId) || filteredFoods[0] || null;

  const handleSelectFood = (foodId) => {
    setSelectedFoodId(foodId);
    const f = foods.find((item) => item._id === foodId);
    if (f) setAddQty(f.servingSizeGrams || 100);
  };

  const handleCreateMeal = async (e) => {
    e.preventDefault();
    if (!chosenFood) {
      showToast('Please select a food item first.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/meals', {
        foodId: chosenFood._id,
        mealType: addMealType,
        quantityGrams: Number(addQty),
        date,
        notes: addNotes,
      });
      showToast(`Logged ${chosenFood.name} to ${addMealType}.`, 'success');
      setAddModalOpen(false);
      await fetchMeals();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to add meal entry.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (meal) => {
    setEditingMeal(meal);
    setEditForm({
      mealType: meal.mealType,
      quantityGrams: meal.quantityGrams,
      notes: meal.notes || '',
    });
  };

  const handleUpdateMeal = async (e) => {
    e.preventDefault();
    if (!editingMeal) return;
    setSubmitting(true);
    try {
      await api.put(`/meals/${editingMeal._id}`, {
        mealType: editForm.mealType,
        quantityGrams: Number(editForm.quantityGrams),
        notes: editForm.notes,
      });
      showToast('Meal entry updated.', 'success');
      setEditingMeal(null);
      await fetchMeals();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update meal.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMeal = async () => {
    if (!deletingMeal) return;
    setSubmitting(true);
    try {
      await api.delete(`/meals/${deletingMeal._id}`);
      showToast('Meal entry deleted.', 'info');
      setDeletingMeal(null);
      await fetchMeals();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete meal.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const previewRatio = chosenFood ? (Number(addQty) || 0) / (chosenFood.servingSizeGrams || 100) : 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Meal Tracker</h1>
          <p className="page-subtitle">{formatReadableDate(date)}</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #E4E9E2', padding: '7px 12px', borderRadius: 8 }}>
            <Calendar size={16} color="#246B50" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Meal date"
              style={{ border: 'none', background: 'transparent', color: '#26332C' }}
            />
          </div>
          <button type="button" className="btn btn-primary" onClick={() => openAddModal('breakfast')}>
            <Plus size={16} /> Log Food
          </button>
        </div>
      </div>

      {/* Daily Totals Summary */}
      <div className="grid grid-4">
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: '#718078', fontWeight: 600 }}>TOTAL CALORIES</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#246B50', marginTop: 4 }}>
            {totals.calories} kcal
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: '#718078', fontWeight: 600 }}>PROTEIN</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#8B6BB1', marginTop: 4 }}>
            {totals.protein} g
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: '#718078', fontWeight: 600 }}>CARBOHYDRATES</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#B58932', marginTop: 4 }}>
            {totals.carbs} g
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: '#718078', fontWeight: 600 }}>FAT &amp; FIBER</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#D98262', marginTop: 4 }}>
            {totals.fat}g fat <span style={{ fontSize: '0.9rem', color: '#718078' }}>• {totals.fiber}g fiber</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
          <span>Loading meal entries...</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {MEAL_SECTIONS.map(({ key, title }) => {
            const entries = grouped[key] || [];
            const secCals = entries.reduce((s, e) => s + (e.nutrients?.calories || 0), 0);

            return (
              <div key={key} className="card">
                <div className="card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Utensils size={18} color="#246B50" />
                    <h2 className="card-title">{title}</h2>
                    <span className="badge">{secCals} kcal</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => openAddModal(key)}
                  >
                    <Plus size={14} /> Add to {title}
                  </button>
                </div>

                {entries.length === 0 ? (
                  <p style={{ fontSize: '0.88rem', color: '#718078' }}>
                    Nothing logged for {title.toLowerCase()} on this date.
                  </p>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Food</th>
                          <th>Quantity</th>
                          <th>Calories</th>
                          <th>Protein</th>
                          <th>Carbs</th>
                          <th>Fat</th>
                          <th>Fiber</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entries.map((entry) => (
                          <tr key={entry._id}>
                            <td>
                              <div style={{ fontWeight: 600, color: '#123D32' }}>
                                {entry.foodSnapshot?.name}
                              </div>
                              {entry.notes && (
                                <div style={{ fontSize: '0.78rem', color: '#718078' }}>{entry.notes}</div>
                              )}
                            </td>
                            <td>{entry.quantityGrams}g</td>
                            <td><strong>{entry.nutrients?.calories}</strong> kcal</td>
                            <td>{entry.nutrients?.protein}g</td>
                            <td>{entry.nutrients?.carbs}g</td>
                            <td>{entry.nutrients?.fat}g</td>
                            <td>{entry.nutrients?.fiber || 0}g</td>
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: 6 }}>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-icon"
                                  onClick={() => openEditModal(entry)}
                                  aria-label="Edit meal"
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-icon"
                                  style={{ color: '#C2594F' }}
                                  onClick={() => setDeletingMeal(entry)}
                                  aria-label="Delete meal"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Food Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Log Food to Meal"
        subtitle={`Recording for ${date}`}
      >
        <form onSubmit={handleCreateMeal} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Search Food</label>
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                color="#718078"
                style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: 34 }}
                placeholder="Filter food list..."
                value={foodQuery}
                onChange={(e) => setFoodQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Select Food</label>
            <select
              className="form-select"
              value={chosenFood?._id || ''}
              onChange={(e) => handleSelectFood(e.target.value)}
              required
            >
              {filteredFoods.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name} ({f.calories} kcal per {f.servingSizeGrams}g)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Meal Category</label>
              <select
                className="form-select"
                value={addMealType}
                onChange={(e) => setAddMealType(e.target.value)}
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snacks">Snacks</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Quantity (grams)</label>
              <input
                type="number"
                min={1}
                max={5000}
                className="form-input"
                value={addQty}
                onChange={(e) => setAddQty(e.target.value)}
                required
              />
            </div>
          </div>

          {chosenFood && (
            <div style={{ backgroundColor: '#F7F4E9', padding: 12, borderRadius: 10, fontSize: '0.86rem' }}>
              <strong>Calculated Nutrition:</strong>{' '}
              <span style={{ color: '#246B50' }}>{Math.round(chosenFood.calories * previewRatio)} kcal</span> •{' '}
              <span>{(chosenFood.protein * previewRatio).toFixed(1)}g P</span> •{' '}
              <span>{(chosenFood.carbs * previewRatio).toFixed(1)}g C</span> •{' '}
              <span>{(chosenFood.fat * previewRatio).toFixed(1)}g F</span> •{' '}
              <span>{((chosenFood.fiber || 0) * previewRatio).toFixed(1)}g Fiber</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Notes (optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Post-walk lunch"
              value={addNotes}
              onChange={(e) => setAddNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setAddModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Meal Entry'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Meal Modal */}
      <Modal
        isOpen={Boolean(editingMeal)}
        onClose={() => setEditingMeal(null)}
        title="Edit Meal Entry"
        subtitle={editingMeal?.foodSnapshot?.name}
      >
        <form onSubmit={handleUpdateMeal} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Meal Category</label>
            <select
              className="form-select"
              value={editForm.mealType}
              onChange={(e) => setEditForm({ ...editForm, mealType: e.target.value })}
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snacks">Snacks</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Quantity (grams)</label>
            <input
              type="number"
              min={1}
              max={5000}
              className="form-input"
              value={editForm.quantityGrams}
              onChange={(e) => setEditForm({ ...editForm, quantityGrams: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Notes</label>
            <input
              type="text"
              className="form-input"
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setEditingMeal(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Updating...' : 'Update Entry'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingMeal)}
        onClose={() => setDeletingMeal(null)}
        onConfirm={handleDeleteMeal}
        title="Delete Meal Entry"
        message={`Remove ${deletingMeal?.foodSnapshot?.name} (${deletingMeal?.quantityGrams}g) from your log?`}
        confirmText="Delete"
        loading={submitting}
      />
    </div>
  );
};

export default MealTrackerPage;
