import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, ArrowRight, Info } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ALLERGY_OPTIONS = ['Dairy', 'Nuts', 'Peanuts', 'Gluten', 'Soy', 'Eggs', 'Fish'];

const OnboardingPage = () => {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    age: user?.age || 28,
    heightCm: user?.heightCm || 170,
    currentWeightKg: user?.currentWeightKg || 68,
    targetWeightKg: user?.targetWeightKg || '',
    gender: user?.gender || 'prefer_not_to_say',
    activityLevel: user?.activityLevel || 'moderately_active',
    fitnessGoal: user?.fitnessGoal || 'general_wellness',
    dietaryPreference: user?.dietaryPreference || 'vegetarian',
    foodAllergies: user?.foodAllergies || [],
    dietaryRestrictionsInput: (user?.dietaryRestrictions || []).join(', '),
  });
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        age: Number(form.age),
        heightCm: Number(form.heightCm),
        currentWeightKg: Number(form.currentWeightKg),
        targetWeightKg: form.targetWeightKg ? Number(form.targetWeightKg) : null,
        gender: form.gender,
        activityLevel: form.activityLevel,
        fitnessGoal: form.fitnessGoal,
        dietaryPreference: form.dietaryPreference,
        foodAllergies: form.foodAllergies,
        dietaryRestrictions: form.dietaryRestrictionsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const { data } = await api.put('/profile', payload);
      updateUserState(data.data.user);
      showToast('Wellness profile saved and daily estimates calculated!', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save profile.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#F7F4E9',
        padding: '36px 16px 56px',
      }}
    >
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: '#123D32',
              color: '#D5AD62',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Leaf size={20} />
          </div>
          <div>
            <h1 className="font-serif" style={{ fontSize: '1.65rem', color: '#123D32' }}>
              Personalize Your Nutrition Profile
            </h1>
            <p style={{ color: '#718078', fontSize: '0.9rem' }}>
              Tell us about your lifestyle so we can tailor educational targets and recommendations.
            </p>
          </div>
        </div>

        <div className="wellness-note" style={{ marginBottom: 20, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Nutritional targets are estimated using the Mifflin-St Jeor equation and standard activity
            multipliers for general educational wellness—not as medical diagnosis or prescriptions.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="onb-age">Age (years)</label>
              <input
                id="onb-age"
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
              <label className="form-label" htmlFor="onb-gender">Gender (optional)</label>
              <select
                id="onb-gender"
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
              <label className="form-label" htmlFor="onb-height">Height (cm)</label>
              <input
                id="onb-height"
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
              <label className="form-label" htmlFor="onb-weight">Current Weight (kg)</label>
              <input
                id="onb-weight"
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
              <label className="form-label" htmlFor="onb-target-weight">Target Weight (kg, optional)</label>
              <input
                id="onb-target-weight"
                type="number"
                min={20}
                max={350}
                step="0.1"
                placeholder="e.g. 64"
                className="form-input"
                value={form.targetWeightKg}
                onChange={(e) => setForm({ ...form, targetWeightKg: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="onb-activity">Activity Level</label>
              <select
                id="onb-activity"
                className="form-select"
                value={form.activityLevel}
                onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}
              >
                <option value="sedentary">Sedentary (desk job, minimal exercise)</option>
                <option value="lightly_active">Lightly active (1–3 days/week)</option>
                <option value="moderately_active">Moderately active (3–5 days/week)</option>
                <option value="very_active">Very active (6–7 days/week)</option>
                <option value="extra_active">Extra active (physical work / intense training)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="onb-goal">Fitness Goal</label>
              <select
                id="onb-goal"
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
              <label className="form-label" htmlFor="onb-diet">Dietary Preference</label>
              <select
                id="onb-diet"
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
            <label className="form-label">Food Allergies (used to filter meal plans &amp; recommendations)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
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
            <label className="form-label" htmlFor="onb-restrictions">
              Additional Dietary Restrictions (optional, comma-separated)
            </label>
            <input
              id="onb-restrictions"
              type="text"
              className="form-input"
              placeholder="e.g. Low sodium, Lactose-free, No refined sugar"
              value={form.dietaryRestrictionsInput}
              onChange={(e) => setForm({ ...form, dietaryRestrictionsInput: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 6 }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving Profile...' : 'Complete Setup & Go to Dashboard'}
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OnboardingPage;
