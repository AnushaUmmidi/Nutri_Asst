import React, { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Scale, Plus, Pencil, Trash2, LineChart as LineIcon } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getTodayDateString } from '../utils/dateUtils';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';

const ProgressAnalyticsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [days, setDays] = useState(7);
  const [endDate, setEndDate] = useState(getTodayDateString());
  const [analytics, setAnalytics] = useState(null);
  const [weightSummary, setWeightSummary] = useState({ startingKg: null, latestKg: null, targetKg: null, changeKg: 0 });
  const [loading, setLoading] = useState(true);

  // Weight logging state
  const [weightForm, setWeightForm] = useState({
    weightKg: user?.currentWeightKg || '',
    date: getTodayDateString(),
    note: '',
  });
  const [savingWeight, setSavingWeight] = useState(false);

  const [editingWeight, setEditingWeight] = useState(null);
  const [editWeightForm, setEditWeightForm] = useState({ weightKg: '', date: '', note: '' });
  const [deletingWeight, setDeletingWeight] = useState(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsRes, weightRes] = await Promise.all([
        api.get(`/analytics?days=${days}&endDate=${endDate}`),
        api.get('/weight'),
      ]);
      setAnalytics(analyticsRes.data.data);
      setWeightSummary(weightRes.data.data.summary || {});
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not load analytics data.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [days, endDate, showToast]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleAddWeight = async (e) => {
    e.preventDefault();
    setSavingWeight(true);
    try {
      await api.post('/weight', {
        weightKg: Number(weightForm.weightKg),
        date: weightForm.date,
        note: weightForm.note,
      });
      showToast('Weight entry recorded.', 'success');
      setWeightForm((prev) => ({ ...prev, note: '' }));
      await loadAnalytics();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not record weight.'), 'error');
    } finally {
      setSavingWeight(false);
    }
  };

  const handleUpdateWeight = async (e) => {
    e.preventDefault();
    if (!editingWeight) return;
    setSavingWeight(true);
    try {
      await api.put(`/weight/${editingWeight._id}`, {
        weightKg: Number(editWeightForm.weightKg),
        date: editWeightForm.date,
        note: editWeightForm.note,
      });
      showToast('Weight entry updated.', 'success');
      setEditingWeight(null);
      await loadAnalytics();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update weight entry.'), 'error');
    } finally {
      setSavingWeight(false);
    }
  };

  const handleDeleteWeight = async () => {
    if (!deletingWeight) return;
    setSavingWeight(true);
    try {
      await api.delete(`/weight/${deletingWeight._id}`);
      showToast('Weight entry deleted.', 'info');
      setDeletingWeight(null);
      await loadAnalytics();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete weight entry.'), 'error');
    } finally {
      setSavingWeight(false);
    }
  };

  if (loading && !analytics) {
    return (
      <div className="loading-center">
        <div className="spinner" />
        <span>Compiling your nutrition &amp; weight analytics...</span>
      </div>
    );
  }

  const dailySeries = analytics?.dailySeries || [];
  const macroDistribution = analytics?.macroDistribution || [];
  const weightLogs = analytics?.weightLogs || [];
  const hasMacroCalories = macroDistribution.some((m) => m.calories > 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Progress Analytics &amp; Weight Tracking</h1>
          <p className="page-subtitle">
            Historical insights across calories, macronutrients, hydration, and body weight.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            aria-label="Analytics range"
          >
            <option value={7}>Last 7 Days</option>
            <option value={14}>Last 14 Days</option>
            <option value={30}>Last 30 Days</option>
          </select>
          <input
            type="date"
            className="form-input"
            style={{ width: 'auto' }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            aria-label="End date"
          />
        </div>
      </div>

      {/* Averages Summary */}
      <div className="grid grid-4">
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: '#718078', fontWeight: 600 }}>AVG DAILY CALORIES</div>
          <div style={{ fontSize: '1.55rem', fontWeight: 700, color: '#246B50', marginTop: 4 }}>
            {analytics?.averages?.calories || 0} kcal
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: '#718078', fontWeight: 600 }}>AVG PROTEIN</div>
          <div style={{ fontSize: '1.55rem', fontWeight: 700, color: '#8B6BB1', marginTop: 4 }}>
            {analytics?.averages?.protein || 0} g
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: '#718078', fontWeight: 600 }}>AVG CARBS</div>
          <div style={{ fontSize: '1.55rem', fontWeight: 700, color: '#B58932', marginTop: 4 }}>
            {analytics?.averages?.carbs || 0} g
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: '#718078', fontWeight: 600 }}>AVG FAT</div>
          <div style={{ fontSize: '1.55rem', fontWeight: 700, color: '#D98262', marginTop: 4 }}>
            {analytics?.averages?.fat || 0} g
          </div>
        </div>
      </div>

      {/* Nutrition Charts */}
      {!analytics?.hasMealData ? (
        <div className="empty-state">
          <LineIcon size={32} color="#718078" style={{ margin: '0 auto 10px' }} />
          <p>
            No meal logs found in this {days}-day window. Log meals in the Meal Tracker to populate
            your calorie and macronutrient charts.
          </p>
        </div>
      ) : (
        <div className="grid grid-2">
          {/* 1. Daily Calorie Intake */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 14 }}>Daily Calorie Intake (kcal)</h2>
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E9E2" vertical={false} />
                  <XAxis dataKey="label" stroke="#718078" fontSize={12} />
                  <YAxis stroke="#718078" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="calories" name="Calories" fill="#246B50" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 2. Calorie Trend */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 14 }}>Calorie Intake Trend</h2>
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E9E2" vertical={false} />
                  <XAxis dataKey="label" stroke="#718078" fontSize={12} />
                  <YAxis stroke="#718078" fontSize={12} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="calories"
                    name="Calories (kcal)"
                    stroke="#123D32"
                    fill="#A8C99A"
                    fillOpacity={0.45}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3. Protein Consumption */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 14 }}>Protein Consumption (g)</h2>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E9E2" vertical={false} />
                  <XAxis dataKey="label" stroke="#718078" fontSize={12} />
                  <YAxis stroke="#718078" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="protein" name="Protein (g)" fill="#8B6BB1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 4. Carbohydrate Consumption */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 14 }}>Carbohydrate Consumption (g)</h2>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E9E2" vertical={false} />
                  <XAxis dataKey="label" stroke="#718078" fontSize={12} />
                  <YAxis stroke="#718078" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="carbs" name="Carbs (g)" fill="#D5AD62" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 5. Fat Consumption */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 14 }}>Fat Consumption (g)</h2>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E9E2" vertical={false} />
                  <XAxis dataKey="label" stroke="#718078" fontSize={12} />
                  <YAxis stroke="#718078" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="fat" name="Fat (g)" fill="#D98262" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 6. Macronutrient Distribution */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 14 }}>Macronutrient Calorie Share</h2>
            {!hasMacroCalories ? (
              <p style={{ color: '#718078' }}>No macro calories logged in this range.</p>
            ) : (
              <div style={{ width: '100%', height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={macroDistribution}
                      dataKey="calories"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {macroDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val, name, props) => [`${val} kcal (${props.payload.grams}g)`, name]} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 8. Water Intake History */}
      <div className="card">
        <h2 className="card-title" style={{ marginBottom: 14 }}>Water Intake History (ml)</h2>
        {!analytics?.hasWaterData ? (
          <p style={{ fontSize: '0.88rem', color: '#718078' }}>
            No water intake entries recorded in this window yet.
          </p>
        ) : (
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E9E2" vertical={false} />
                <XAxis dataKey="label" stroke="#718078" fontSize={12} />
                <YAxis stroke="#718078" fontSize={12} />
                <Tooltip />
                <Bar dataKey="waterMl" name="Water (ml)" fill="#70AFC6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 7. Weight Tracking Section */}
      <div className="grid grid-2">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Scale size={18} color="#246B50" />
              <h2 className="card-title">Weight Progress Chart (kg)</h2>
            </div>
            {weightSummary.latestKg && (
              <span className="badge badge-gold">
                Latest: {weightSummary.latestKg} kg ({weightSummary.changeKg > 0 ? `+${weightSummary.changeKg}` : weightSummary.changeKg} kg)
              </span>
            )}
          </div>

          {weightLogs.length === 0 ? (
            <div className="empty-state">
              <p>No weight records yet. Record your first weight entry to start tracking trends.</p>
            </div>
          ) : (
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightLogs}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E9E2" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} stroke="#718078" fontSize={12} />
                  <YAxis domain={['auto', 'auto']} stroke="#718078" fontSize={12} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="weightKg"
                    name="Weight (kg)"
                    stroke="#123D32"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#D5AD62', stroke: '#123D32' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Record & Manage Weight Entries */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 className="card-title">Record Weight Entry</h2>
          <form onSubmit={handleAddWeight} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="grid grid-2" style={{ gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input
                  type="number"
                  min={20}
                  max={350}
                  step="0.1"
                  className="form-input"
                  value={weightForm.weightKg}
                  onChange={(e) => setWeightForm({ ...weightForm, weightKg: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={weightForm.date}
                  onChange={(e) => setWeightForm({ ...weightForm, date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Optional note (e.g. Morning weigh-in)"
                value={weightForm.note}
                onChange={(e) => setWeightForm({ ...weightForm, note: e.target.value })}
              />
              <button type="submit" className="btn btn-primary" disabled={savingWeight}>
                <Plus size={16} /> Record
              </button>
            </div>
          </form>

          {weightLogs.length > 0 && (
            <div className="table-wrap" style={{ maxHeight: 210, overflowY: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Weight</th>
                    <th>Note</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {[...weightLogs].reverse().map((log) => (
                    <tr key={log._id}>
                      <td>{log.date}</td>
                      <td><strong>{log.weightKg} kg</strong></td>
                      <td style={{ color: '#718078', fontSize: '0.82rem' }}>{log.note || '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 4 }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            onClick={() => {
                              setEditingWeight(log);
                              setEditWeightForm({
                                weightKg: log.weightKg,
                                date: log.date,
                                note: log.note || '',
                              });
                            }}
                            aria-label="Edit weight entry"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            style={{ color: '#C2594F' }}
                            onClick={() => setDeletingWeight(log)}
                            aria-label="Delete weight entry"
                          >
                            <Trash2 size={14} />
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
      </div>

      {/* Edit Weight Modal */}
      <Modal
        isOpen={Boolean(editingWeight)}
        onClose={() => setEditingWeight(null)}
        title="Edit Weight Entry"
      >
        <form onSubmit={handleUpdateWeight} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Weight (kg)</label>
            <input
              type="number"
              min={20}
              max={350}
              step="0.1"
              className="form-input"
              value={editWeightForm.weightKg}
              onChange={(e) => setEditWeightForm({ ...editWeightForm, weightKg: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input"
              value={editWeightForm.date}
              onChange={(e) => setEditWeightForm({ ...editWeightForm, date: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Note</label>
            <input
              type="text"
              className="form-input"
              value={editWeightForm.note}
              onChange={(e) => setEditWeightForm({ ...editWeightForm, note: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setEditingWeight(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingWeight}>
              Update Entry
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingWeight)}
        onClose={() => setDeletingWeight(null)}
        onConfirm={handleDeleteWeight}
        title="Delete Weight Entry"
        message={`Delete weight record (${deletingWeight?.weightKg} kg on ${deletingWeight?.date})?`}
        confirmText="Delete"
        loading={savingWeight}
      />
    </div>
  );
};

export default ProgressAnalyticsPage;
