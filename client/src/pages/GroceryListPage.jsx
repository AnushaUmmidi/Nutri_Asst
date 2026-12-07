import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Check,
  Pencil,
  Trash2,
  ShoppingBasket,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/ui/Modal';

const GROCERY_CATEGORIES = [
  'Produce',
  'Grains & Pulses',
  'Dairy & Alternatives',
  'Proteins',
  'Nuts & Spices',
  'Pantry & Other',
];

const GroceryListPage = () => {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('All');

  const [newItem, setNewItem] = useState({
    name: '',
    quantity: '1',
    unit: 'unit',
    category: 'Produce',
  });
  const [submitting, setSubmitting] = useState(false);

  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', quantity: '', unit: '', category: 'Produce' });

  const fetchGroceries = useCallback(async () => {
    setLoading(true);
    try {
      const params = filterCategory !== 'All' ? `?category=${encodeURIComponent(filterCategory)}` : '';
      const { data } = await api.get(`/groceries${params}`);
      setItems(data.data.items || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not load grocery list.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [filterCategory, showToast]);

  useEffect(() => {
    fetchGroceries();
  }, [fetchGroceries]);

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/groceries', newItem);
      showToast(`Added "${newItem.name}" to your grocery list.`, 'success');
      setNewItem({ name: '', quantity: '1', unit: 'unit', category: newItem.category });
      await fetchGroceries();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to add grocery item.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePurchased = async (item) => {
    try {
      await api.put(`/groceries/${item._id}`, { purchased: !item.purchased });
      setItems((prev) =>
        prev.map((i) => (i._id === item._id ? { ...i, purchased: !item.purchased } : i))
      );
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update item.'), 'error');
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditForm({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      category: item.category,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    setSubmitting(true);
    try {
      await api.put(`/groceries/${editingItem._id}`, editForm);
      showToast('Grocery item updated.', 'success');
      setEditingItem(null);
      await fetchGroceries();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update grocery item.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteItem = async (id) => {
    try {
      await api.delete(`/groceries/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
      showToast('Item removed.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete item.'), 'error');
    }
  };

  const handleClearPurchased = async () => {
    try {
      const { data } = await api.delete('/groceries/purchased');
      showToast(data.message || 'Cleared purchased items.', 'info');
      await fetchGroceries();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not clear purchased items.'), 'error');
    }
  };

  const purchasedCount = items.filter((i) => i.purchased).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Grocery List</h1>
          <p className="page-subtitle">
            Organize shopping items manually or import ingredients directly from recipes &amp; meal plans.
          </p>
        </div>

        {purchasedCount > 0 && (
          <button type="button" className="btn btn-outline" onClick={handleClearPurchased}>
            Clear Purchased ({purchasedCount})
          </button>
        )}
      </div>

      {/* Add Grocery Form */}
      <form onSubmit={handleAddItem} className="card">
        <h2 className="card-title" style={{ marginBottom: 14 }}>Add Grocery Item</h2>
        <div className="grid grid-4" style={{ gap: 12, alignItems: 'end' }}>
          <div className="form-group">
            <label className="form-label">Item Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Baby Spinach"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Quantity &amp; Unit</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="form-input"
                placeholder="250"
                value={newItem.quantity}
                onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                style={{ width: '48%' }}
              />
              <input
                type="text"
                className="form-input"
                placeholder="g / pcs"
                value={newItem.unit}
                onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                style={{ width: '52%' }}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={newItem.category}
              onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
            >
              {GROCERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Plus size={16} /> Add Item
          </button>
        </div>
      </form>

      {/* Filter pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {['All', ...GROCERY_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            className={`btn btn-sm ${filterCategory === cat ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilterCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grocery List */}
      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
          <span>Loading grocery items...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <ShoppingBasket size={30} color="#718078" style={{ margin: '0 auto 10px' }} />
          <p>Your grocery list is empty. Add items above or import ingredients from Recipes.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 52 }}>Done</th>
                  <th>Item</th>
                  <th>Quantity</th>
                  <th>Category</th>
                  <th>Source</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item._id}
                    style={{
                      opacity: item.purchased ? 0.62 : 1,
                      backgroundColor: item.purchased ? 'rgba(232, 240, 229, 0.35)' : 'transparent',
                    }}
                  >
                    <td>
                      <button
                        type="button"
                        onClick={() => handleTogglePurchased(item)}
                        aria-label={`Mark ${item.name} as ${item.purchased ? 'unpurchased' : 'purchased'}`}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          border: item.purchased ? 'none' : '2px solid #A8C99A',
                          backgroundColor: item.purchased ? '#246B50' : '#FFFFFF',
                          color: '#FFFFFF',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        {item.purchased && <Check size={14} />}
                      </button>
                    </td>
                    <td>
                      <span
                        style={{
                          fontWeight: 600,
                          color: '#123D32',
                          textDecoration: item.purchased ? 'line-through' : 'none',
                        }}
                      >
                        {item.name}
                      </span>
                    </td>
                    <td>{item.quantity} {item.unit}</td>
                    <td><span className="badge">{item.category}</span></td>
                    <td style={{ fontSize: '0.8rem', color: '#718078' }}>
                      {item.sourceTitle ? item.sourceTitle : item.source}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          onClick={() => openEditModal(item)}
                          aria-label="Edit grocery item"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          style={{ color: '#C2594F' }}
                          onClick={() => handleDeleteItem(item._id)}
                          aria-label="Delete grocery item"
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
        </div>
      )}

      {/* Edit Item Modal */}
      <Modal
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title="Edit Grocery Item"
      >
        <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Item Name</label>
            <input
              type="text"
              className="form-input"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input
                type="text"
                className="form-input"
                value={editForm.quantity}
                onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Unit</label>
              <input
                type="text"
                className="form-input"
                value={editForm.unit}
                onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={editForm.category}
              onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
            >
              {GROCERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setEditingItem(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default GroceryListPage;
