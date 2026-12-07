import React, { useState } from 'react';
import { Save, Info, Calculator } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ALLERGY_OPTIONS = ['Dairy', 'Nuts', 'Peanuts', 'Gluten', 'Soy', 'Eggs', 'Fish'];

const ProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    age: user?.age || 28,
    heightCm: user?.heightCm || 170,
    currentWeightKg: user?.currentWeightKg || 68,
    targetWeightKg: user?.targetWeightKg || '',
    gender: user?.gender || 'prefer_not_to_say',
    activityLevel: user?.activityLevel || 'moderately_active',
    fitnessGoal: user?.fitnessGoal || 'general_wellness',
    dietaryPreference: user?.dietaryPreference || 'vegetarian',
    dailyWaterTargetMl: user?.dailyWaterTargetMl || 2500,
    foodAllergies: user?.foodAllergies || [],
    dietaryRestrictionsInput: (user?.dietaryRestrictions || []).join(', '),
  });
  const [saving, setSaving] = useState(false);

  const toggleAllergy = (item) => {
    const lower = item.toLowerCase();
    setForm((prev) => {
      const exists = prev.foodAllergies.map((a) => a.toLowerCase()).includes(lower);
      return {
        ...prev,
        foodAllergies: exists
          ? prev.foodAllergies.filter((a) => a.toLowerCase() !== lower)
          : [...prev.foodAllergies, lower],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        age: Number(form.age),
        heightCm: Number(form.heightCm),
        currentWeightKg: Number(form.currentWeightKg),
        targetWeightKg: form.targetWeightKg ? Number(form.targetWeightKg) : null,
        gender: form.gender,
        activityLevel: form.activityLevel,
        fitnessGoal: form.fitnessGoal,
        dietaryPreference: form.dietaryPreference,
        dailyWaterTargetMl: Number(form.dailyWaterTargetMl),
        foodAllergies: form.foodAllergies,
        dietaryRestrictions: form.dietaryRestrictionsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const { data } = await api.put('/profile', payload);
      updateUserState(data.data.user);
      showToast('Profile and nutritional targets updated!', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const targets = user?.calculatedTargets || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Wellness Profile</h1>
          <p className="page-subtitle">
            Keep your biometrics, goals, and dietary preferences current to refresh daily estimates.
          </p>
        </div>
      </div>

      <div className="dashboard-split">
        {/* Editable Profile Form */}
        <form onSubmit={handleSave} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 className="card-title">Personal Details &amp; Preferences</h2>

          <div className="grid grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email (read-only)</label>
              <input type="email" className="form-input" value={user?.email || ''} disabled />
            </div>

            <div className="form-group">
              <label className="form-label">Age (years)</label>
              <input
                type="number"
                min={13}
                max={120}
                className="form-input"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Gender</label>
              <select
                className="form-select"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="prefer_not_to_say">Prefer not to say</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Height (cm)</label>
              <input
                type="number"
                min={50}
                max={260}
                step="0.5"
                className="form-input"
                value={form.heightCm}
                onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Current Weight (kg)</label>
              <input
                type="number"
                min={20}
                max={350}
                step="0.1"
                className="form-input"
                value={form.currentWeightKg}
                onChange={(e) => setForm({ ...form, currentWeightKg: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Target Weight (kg)</label>
              <input
                type="number"
                min={20}
                max={350}
                step="0.1"
                className="form-input"
                value={form.targetWeightKg}
                onChange={(e) => setForm({ ...form, targetWeightKg: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Daily Water Target (ml)</label>
              <input
                type="number"
                min={500}
                max={10000}
                step={50}
                className="form-input"
                value={form.dailyWaterTargetMl}
                onChange={(e) => setForm({ ...form, dailyWaterTargetMl: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Activity Level</label>
              <select
                className="form-select"
                value={form.activityLevel}
                onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}
              >
                <option value="sedentary">Sedentary</option>
                <option value="lightly_active">Lightly active</option>
                <option value="moderately_active">Moderately active</option>
                <option value="very_active">Very active</option>
                <option value="extra_active">Extra active</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Fitness Goal</label>
              <select
                className="form-select"
                value={form.fitnessGoal}
                onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}
              >
                <option value="weight_loss">Weight loss</option>
                <option value="weight_maintenance">Weight maintenance</option>
                <option value="weight_gain">Weight gain</option>
                <option value="muscle_building">Muscle building</option>
                <option value="general_wellness">General wellness</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Dietary Preference</label>
              <select
                className="form-select"
                value={form.dietaryPreference}
                onChange={(e) => setForm({ ...form, dietaryPreference: e.target.value })}
              >
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="non_vegetarian">Non-vegetarian</option>
                <option value="pescatarian">Pescatarian</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Food Allergies</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {ALLERGY_OPTIONS.map((item) => {
                const active = form.foodAllergies.map((a) => a.toLowerCase()).includes(item.toLowerCase());
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAllergy(item)}
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline'}`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Dietary Restrictions (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Low sodium, Lactose-free"
              value={form.dietaryRestrictionsInput}
              onChange={(e) => setForm({ ...form, dietaryRestrictionsInput: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save Profile & Recalculate'}
            </button>
          </div>
        </form>

        {/* Estimated Nutritional Targets Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calculator size={18} color="#246B50" />
              <h2 className="card-title">Estimated Daily Reference Targets</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div style={{ background: '#F7F4E9', padding: 12, borderRadius: 10 }}>
                <div style={{ fontSize: '0.76rem', color: '#718078' }}>Estimated BMR</div>
                <strong style={{ fontSize: '1.15rem', color: '#123D32' }}>{targets.bmr || 1500} kcal</strong>
              </div>
              <div style={{ background: '#F7F4E9', padding: 12, borderRadius: 10 }}>
                <div style={{ fontSize: '0.76rem', color: '#718078' }}>Estimated TDEE</div>
                <strong style={{ fontSize: '1.15rem', color: '#123D32' }}>{targets.tdee || 2000} kcal</strong>
              </div>
              <div style={{ background: '#E8F0E5', padding: 12, borderRadius: 10, gridColumn: 'span 2' }}>
                <div style={{ fontSize: '0.76rem', color: '#246B50', fontWeight: 600 }}>DAILY CALORIE TARGET</div>
                <strong style={{ fontSize: '1.5rem', color: '#123D32' }}>{targets.calories || 2000} kcal</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Protein Target</span>
                <strong style={{ color: '#8B6BB1' }}>{targets.proteinGrams || 100} g</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Carbohydrate Target</span>
                <strong style={{ color: '#A57B27' }}>{targets.carbsGrams || 250} g</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Healthy Fat Target</span>
                <strong style={{ color: '#D98262' }}>{targets.fatGrams || 65} g</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Daily Fiber Reference</span>
                <strong style={{ color: '#246B50' }}>{targets.fiberGrams || 28} g</strong>
              </div>
            </div>

            <div className="wellness-note" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: '0.8rem', lineHeight: 1.5 }}>
                <strong>Formula:</strong> {targets.formulaUsed}
                <br />
                {targets.assumptions}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
