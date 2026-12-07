import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Leaf,
  LayoutDashboard,
  Apple,
  Utensils,
  CalendarDays,
  BookOpenCheck,
  ShoppingBasket,
  Droplets,
  LineChart,
  GraduationCap,
  UserCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/foods', label: 'Food Database', icon: Apple },
  { to: '/meals', label: 'Meal Tracker', icon: Utensils },
  { to: '/meal-planner', label: 'Meal Planner', icon: CalendarDays },
  { to: '/recipes', label: 'Recipes', icon: BookOpenCheck },
  { to: '/groceries', label: 'Grocery List', icon: ShoppingBasket },
  { to: '/water', label: 'Water Tracker', icon: Droplets },
  { to: '/analytics', label: 'Progress Analytics', icon: LineChart },
  { to: '/education', label: 'Nutrition Education', icon: GraduationCap },
  { to: '/profile', label: 'My Profile', icon: UserCircle },
];

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast('Signed out gracefully.', 'info');
    navigate('/');
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Leaf size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">Verdant</div>
            <div className="brand-subtitle">Nutrition Assistant</div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="btn btn-ghost btn-icon"
            style={{ color: '#fff', display: sidebarOpen ? 'inline-flex' : 'none' }}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div
              style={{
                padding: '8px 12px 12px',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                marginBottom: 8,
              }}
            >
              <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#fff' }}>
                {user.fullName}
              </div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'rgba(255,255,255,0.65)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user.email}
              </div>
            </div>
          )}
          <button type="button" className="nav-item" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark" style={{ width: 32, height: 32 }}>
              <Leaf size={17} />
            </div>
            <span className="brand-title" style={{ fontSize: '1.08rem' }}>
              Verdant
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff',
              borderRadius: 8,
              padding: '7px 10px',
              display: 'inline-flex',
              alignItems: 'center',
              cursor: 'pointer',
            }}
          >
            <Menu size={20} />
          </button>
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
