import React, { useCallback, useEffect, useState } from 'react';
import { Droplets, Plus, Pencil, Trash2, Calendar, Target } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { clampPercent, formatReadableDate, getTodayDateString } from '../utils/dateUtils';
import CircularProgress from '../components/ui/CircularProgress';
import Modal from '../components/ui/Modal';

const WaterTrackerPage = () => {
  const { updateUserState } = useAuth();
  const { showToast } = useToast();

  const [date, setDate] = useState(getTodayDateString());
  const [waterData, setWaterData] = useState({
    entries: [],
    totalMl: 0,
    targetMl: 2500,
    remainingMl: 2500,
    history: [],
  });
  const [loading, setLoading] = useState(true);
  const [customMl, setCustomMl] = useState(300);
  const [customNote, setCustomNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [targetModalOpen, setTargetModalOpen] = useState(false);
  const [newTargetMl, setNewTargetMl] = useState(2500);

  const [editingEntry, setEditingEntry] = useState(null);
  const [editAmountMl, setEditAmountMl] = useState(250);
  const [editNote, setEditNote] = useState('');

  const fetchWater = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/water?date=${date}`);
      setWaterData(data.data);
      setNewTargetMl(data.data.targetMl || 2500);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load water intake logs.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [date, showToast]);

  useEffect(() => {
    fetchWater();
  }, [fetchWater]);

  const handleLogWater = async (amountMl, note = '') => {
    setSubmitting(true);
    try {
      await api.post('/water', { amountMl: Number(amountMl), date, note });
      showToast(`Logged ${amountMl} ml of water.`, 'success');
      await fetchWater();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not log water intake.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    await handleLogWater(customMl, customNote);
    setCustomNote('');
  };

  const handleUpdateTarget = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.put('/profile', { dailyWaterTargetMl: Number(newTargetMl) });
      updateUserState(data.data.user);
      showToast(`Daily hydration target set to ${newTargetMl} ml.`, 'success');
      setTargetModalOpen(false);
      await fetchWater();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update water target.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateEntry = async (e) => {
    e.preventDefault();
    if (!editingEntry) return;
    setSubmitting(true);
    try {
      await api.put(`/water/${editingEntry._id}`, {
        amountMl: Number(editAmountMl),
        note: editNote,
      });
      showToast('Water entry updated.', 'success');
      setEditingEntry(null);
      await fetchWater();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update water entry.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async (id) => {
    try {
      await api.delete(`/water/${id}`);
      showToast('Water entry removed.', 'info');
      await fetchWater();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete water entry.'), 'error');
    }
  };

  const pct = clampPercent(waterData.totalMl, waterData.targetMl);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Water Intake Tracker</h1>
          <p className="page-subtitle">{formatReadableDate(date)}</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #E4E9E2', padding: '7px 12px', borderRadius: 8 }}>
            <Calendar size={16} color="#70AFC6" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Water log date"
              style={{ border: 'none', background: 'transparent' }}
            />
          </div>
          <button type="button" className="btn btn-outline" onClick={() => setTargetModalOpen(true)}>
            <Target size={16} /> Set Daily Target ({waterData.targetMl} ml)
          </button>
        </div>
      </div>

      <div className="grid grid-2">
        {/* Progress + Quick Add */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
            <CircularProgress
              value={waterData.totalMl}
              max={waterData.targetMl}
              size={128}
              strokeWidth={11}
              color="#70AFC6"
              label={`${pct}%`}
              sublabel={`${waterData.totalMl} ml`}
            />
            <div>
              <div className="badge badge-water" style={{ marginBottom: 8 }}>
                <Droplets size={13} /> Daily Hydration Status
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 700, color: '#123D32' }}>
                {waterData.totalMl} <span style={{ fontSize: '0.95rem', color: '#718078' }}>/ {waterData.targetMl} ml</span>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#718078', marginTop: 4 }}>
                {waterData.remainingMl > 0
                  ? `${waterData.remainingMl} ml remaining to reach your daily target.`
                  : 'Daily hydration target reached!'}
              </p>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#718078', marginBottom: 8 }}>
              QUICK ADD
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {[200, 250, 350, 500, 750].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleLogWater(amt, 'Quick add')}
                  className="btn btn-outline btn-sm"
                >
                  <Plus size={14} /> {amt} ml
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleCustomSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 8, borderTop: '1px solid #E4E9E2' }}>
            <input
              type="number"
              min={10}
              max={5000}
              className="form-input"
              style={{ width: 130 }}
              value={customMl}
              onChange={(e) => setCustomMl(e.target.value)}
              aria-label="Custom millilitres"
              required
            />
            <input
              type="text"
              className="form-input"
              style={{ flex: '1 1 160px' }}
              placeholder="Optional note (e.g. Morning bottle)"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              Add Custom
            </button>
          </form>
        </div>

        {/* Weekly Water History Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">7-Day Hydration History</h2>
              <p style={{ fontSize: '0.82rem', color: '#718078' }}>Daily totals in millilitres (ml)</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterData.history || []} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E9E2" vertical={false} />
                <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} stroke="#718078" fontSize={12} />
                <YAxis stroke="#718078" fontSize={12} />
                <Tooltip />
                <Bar dataKey="totalMl" name="Water (ml)" fill="#70AFC6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Today's Water Entries */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Logged Entries for {date}</h2>
          <span className="badge badge-water">{waterData.entries?.length || 0} entries</span>
        </div>

        {loading ? (
          <div className="loading-center">
            <div className="spinner" />
          </div>
        ) : (waterData.entries || []).length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: '#718078' }}>
            No water intake logged for this date yet. Use a quick-add button above to begin.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Amount</th>
                  <th>Note</th>
                  <th>Logged Time</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {waterData.entries.map((entry) => (
                  <tr key={entry._id}>
                    <td><strong style={{ color: '#36738B' }}>{entry.amountMl} ml</strong></td>
                    <td style={{ color: '#718078' }}>{entry.note || '—'}</td>
                    <td style={{ fontSize: '0.84rem', color: '#718078' }}>
                      {new Date(entry.loggedAt || entry.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          onClick={() => {
                            setEditingEntry(entry);
                            setEditAmountMl(entry.amountMl);
                            setEditNote(entry.note || '');
                          }}
                          aria-label="Edit water entry"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          style={{ color: '#C2594F' }}
                          onClick={() => handleDeleteEntry(entry._id)}
                          aria-label="Delete water entry"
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

      {/* Edit Target Modal */}
      <Modal isOpen={targetModalOpen} onClose={() => setTargetModalOpen(false)} title="Daily Hydration Target">
        <form onSubmit={handleUpdateTarget} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Daily Target (millilitres)</label>
            <input
              type="number"
              min={500}
              max={10000}
              step={50}
              className="form-input"
              value={newTargetMl}
              onChange={(e) => setNewTargetMl(e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setTargetModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              Save Target
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Entry Modal */}
      <Modal isOpen={Boolean(editingEntry)} onClose={() => setEditingEntry(null)} title="Edit Water Entry">
        <form onSubmit={handleUpdateEntry} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Amount (ml)</label>
            <input
              type="number"
              min={10}
              max={5000}
              className="form-input"
              value={editAmountMl}
              onChange={(e) => setEditAmountMl(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Note</label>
            <input
              type="text"
              className="form-input"
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setEditingEntry(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              Update Entry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default WaterTrackerPage;
