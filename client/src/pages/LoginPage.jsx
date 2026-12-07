import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login({
        email: form.email.trim(),
        password: form.password,
      });
      showToast(`Welcome back, ${loggedInUser.fullName}!`, 'success');
      navigate(loggedInUser.profileCompleted ? '/dashboard' : '/onboarding');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Unable to sign in. Check your credentials.');
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#F7F4E9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '28px 16px',
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: 440, padding: '34px 30px' }}>
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 22,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: '#123D32',
              color: '#D5AD62',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Leaf size={18} />
          </div>
          <span className="font-serif" style={{ fontSize: '1.2rem', fontWeight: 700, color: '#123D32' }}>
            Verdant
          </span>
        </Link>

        <h1 className="font-serif" style={{ fontSize: '1.7rem', color: '#123D32', marginBottom: 6 }}>
          Welcome Back
        </h1>
        <p style={{ color: '#718078', fontSize: '0.92rem', marginBottom: 22 }}>
          Sign in to continue tracking your meals, hydration, and wellness goals.
        </p>

        {error && (
          <div
            style={{
              backgroundColor: '#FBECEB',
              border: '1px solid rgba(194, 89, 79, 0.3)',
              color: '#C2594F',
              padding: '10px 13px',
              borderRadius: 8,
              fontSize: '0.86rem',
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
                color="#718078"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="login-email"
                type="email"
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                color="#718078"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="login-password"
                type="password"
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 4 }}>
            {submitting ? 'Signing In...' : 'Sign In'} <ArrowRight size={16} />
          </button>
        </form>

        <p style={{ marginTop: 20, textAlign: 'center', fontSize: '0.88rem', color: '#718078' }}>
          New to Verdant?{' '}
          <Link to="/register" style={{ color: '#246B50', fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
