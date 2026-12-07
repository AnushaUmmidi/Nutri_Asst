import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Leaf,
  Utensils,
  CalendarDays,
  Database,
  LineChart,
  BookOpenCheck,
  Droplets,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  HeartHandshake,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Utensils,
    title: 'Smart Nutrition Tracking',
    description:
      'Log breakfast, lunch, dinner, and snacks with automatic gram-based calorie, protein, carb, fat, and fiber calculations.',
    color: '#246B50',
  },
  {
    icon: CalendarDays,
    title: 'Personalized Meal Planning',
    description:
      'Organize a full 7-day calendar or generate tailored weekly menus that respect your dietary preferences and allergies.',
    color: '#D5AD62',
  },
  {
    icon: Database,
    title: 'Food Nutrition Database',
    description:
      'Explore Indian and international everyday staples—from idli, dal, and paneer to oats, eggs, and fresh produce.',
    color: '#8B6BB1',
  },
  {
    icon: LineChart,
    title: 'Progress Analytics',
    description:
      'Visualize calorie trends, macronutrient distribution, hydration consistency, and weight progress over time.',
    color: '#D98262',
  },
  {
    icon: BookOpenCheck,
    title: 'Healthy Recipe Discovery',
    description:
      'Browse wholesome salads, soups, smoothies, and balanced bowls—and add recipe ingredients directly to your grocery list.',
    color: '#246B50',
  },
  {
    icon: Droplets,
    title: 'Daily Hydration Tracking',
    description:
      'Log millilitre water intakes with one-tap quick presets, monitor remaining targets, and review weekly hydration history.',
    color: '#70AFC6',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create Your Wellness Profile',
    detail:
      'Share your age, height, weight, activity level, fitness goal, dietary preference, and any food allergies.',
  },
  {
    step: '02',
    title: 'Receive Transparent Estimates',
    detail:
      'Get daily calorie and macronutrient reference targets calculated using documented Mifflin-St Jeor formulas.',
  },
  {
    step: '03',
    title: 'Track Meals, Water & Weight',
    detail:
      'Log everyday foods in seconds, plan weekly meals, build smart grocery lists, and review adaptive recommendations.',
  },
];

const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div style={{ backgroundColor: '#F7F4E9', color: '#26332C', minHeight: '100vh' }}>
      {/* Top Navbar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: 'rgba(247, 244, 233, 0.94)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid #E4E9E2',
        }}
      >
        <div
          style={{
            maxWidth: 1240,
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <a href="#home" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
              <span className="font-serif" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#123D32' }}>
                Verdant
              </span>
              <span style={{ display: 'block', fontSize: '0.7rem', color: '#718078', letterSpacing: '0.06em' }}>
                NUTRITION ASSISTANT
              </span>
            </div>
          </a>

          <nav
            className="landing-desktop-nav"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 26,
              fontSize: '0.94rem',
              fontWeight: 500,
              color: '#26332C',
            }}
          >
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="landing-desktop-actions" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary">
                Go to Dashboard <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="landing-mobile-toggle btn btn-outline btn-icon"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label="Toggle navigation"
          >
            {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileNavOpen && (
          <div
            style={{
              padding: '12px 24px 20px',
              borderTop: '1px solid #E4E9E2',
              backgroundColor: '#F7F4E9',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <a href="#home" onClick={() => setMobileNavOpen(false)}>Home</a>
            <a href="#features" onClick={() => setMobileNavOpen(false)}>Features</a>
            <a href="#about" onClick={() => setMobileNavOpen(false)}>About</a>
            <a href="#contact" onClick={() => setMobileNavOpen(false)}>Contact</a>
            <div style={{ display: 'flex', gap: 10, paddingTop: 6 }}>
              {isAuthenticated ? (
                <Link to="/dashboard" className="btn btn-primary" style={{ flex: 1 }}>
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn btn-outline" style={{ flex: 1 }}>
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-primary" style={{ flex: 1 }}>
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" style={{ maxWidth: 1240, margin: '0 auto', padding: '56px 24px 64px' }}>
        <div className="landing-hero-grid">
          <div>
            <span className="badge badge-gold" style={{ marginBottom: 18 }}>
              <Sparkles size={13} /> Botanical Wellness & Daily Nutrition
            </span>
            <h1
              className="font-serif"
              style={{
                fontSize: 'clamp(2.2rem, 4.4vw, 3.45rem)',
                color: '#123D32',
                fontWeight: 700,
                lineHeight: 1.12,
                marginBottom: 20,
              }}
            >
              Nourish Your Body. Transform Your Lifestyle.
            </h1>
            <p
              style={{
                fontSize: '1.08rem',
                color: '#718078',
                maxWidth: 560,
                marginBottom: 30,
                lineHeight: 1.7,
              }}
            >
              Build mindful, sustainable eating habits with personalized nutritional estimates, an
              authentic Indian &amp; international food database, weekly meal planning, hydration
              tracking, and clear progress analytics.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
              <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary" style={{ padding: '13px 24px', fontSize: '0.96rem' }}>
                Get Started Free <ArrowRight size={17} />
              </Link>
              <a href="#features" className="btn btn-outline" style={{ padding: '13px 22px', fontSize: '0.96rem' }}>
                Explore Features
              </a>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, fontSize: '0.86rem', color: '#718078' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} color="#246B50" /> Transparent Mifflin-St Jeor Estimates
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} color="#246B50" /> Allergy-Aware Meal Planning
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} color="#246B50" /> 100% Educational Wellness Focus
              </span>
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            <div
              style={{
                borderRadius: 24,
                overflow: 'hidden',
                border: '1px solid #E4E9E2',
                boxShadow: '0 20px 48px rgba(18, 61, 50, 0.14)',
                backgroundColor: '#FFFFFF',
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85"
                alt="Fresh colorful botanical salad bowl with greens and wholesome ingredients"
                style={{ width: '100%', height: 420, objectFit: 'cover' }}
              />
              <div
                style={{
                  padding: '18px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                  backgroundColor: '#FFFFFF',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#718078', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Balanced Daily Snapshot
                  </div>
                  <div style={{ fontWeight: 700, color: '#123D32', fontSize: '1.02rem' }}>
                    Whole Foods • Macros • Hydration
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span className="badge badge-protein">Protein</span>
                  <span className="badge badge-carbs">Carbs</span>
                  <span className="badge badge-water">Water</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid #E4E9E2', borderBottom: '1px solid #E4E9E2', padding: '72px 24px' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto 48px' }}>
            <span className="badge" style={{ marginBottom: 12 }}>Comprehensive Platform</span>
            <h2 className="font-serif" style={{ fontSize: '2.1rem', color: '#123D32', marginBottom: 12 }}>
              Everything You Need for Thoughtful Daily Nutrition
            </h2>
            <p style={{ color: '#718078' }}>
              Designed to replace guesswork with clarity—whether you are managing weight, supporting
              fitness training, or exploring balanced plant-forward eating.
            </p>
          </div>

          <div className="grid grid-3">
            {FEATURES.map(({ icon: Icon, title, description, color }) => (
              <div key={title} className="card card-hover" style={{ backgroundColor: '#F7F4E9' }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E4E9E2',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color,
                    marginBottom: 16,
                  }}
                >
                  <Icon size={22} />
                </div>
                <h3 style={{ fontSize: '1.12rem', color: '#123D32', marginBottom: 8 }}>{title}</h3>
                <p style={{ color: '#718078', fontSize: '0.92rem', lineHeight: 1.65 }}>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ maxWidth: 1240, margin: '0 auto', padding: '72px 24px' }}>
        <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 44px' }}>
          <span className="badge badge-gold" style={{ marginBottom: 12 }}>Simple Workflow</span>
          <h2 className="font-serif" style={{ fontSize: '2rem', color: '#123D32' }}>
            How Verdant Works
          </h2>
        </div>

        <div className="grid grid-3">
          {STEPS.map((item) => (
            <div key={item.step} className="card">
              <div
                className="font-serif"
                style={{
                  fontSize: '1.8rem',
                  fontWeight: 700,
                  color: '#D5AD62',
                  marginBottom: 10,
                }}
              >
                {item.step}
              </div>
              <h3 style={{ fontSize: '1.1rem', color: '#123D32', marginBottom: 8 }}>{item.title}</h3>
              <p style={{ color: '#718078', fontSize: '0.92rem', lineHeight: 1.65 }}>{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About / Nutrition Benefits Section */}
      <section id="about" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 24px 72px' }}>
        <div
          className="card"
          style={{
            backgroundColor: '#123D32',
            color: '#FFFFFF',
            padding: '44px 36px',
            borderRadius: 24,
          }}
        >
          <div className="landing-benefits-grid">
            <div>
              <span
                className="badge"
                style={{
                  backgroundColor: 'rgba(213, 173, 98, 0.2)',
                  color: '#D5AD62',
                  marginBottom: 14,
                }}
              >
                Why Mindful Nutrition Matters
              </span>
              <h2 className="font-serif" style={{ color: '#FFFFFF', fontSize: '1.95rem', marginBottom: 16 }}>
                Informed Choices Lead to Lasting Vitality
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.82)', lineHeight: 1.7, marginBottom: 22 }}>
                Verdant combines traditional staples and modern nutritional awareness in a calm,
                botanical workspace. Instead of restrictive crash diets, build steady habits around
                protein balance, fiber, hydration, and realistic weekly meal preparation.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ShieldCheck size={18} color="#D5AD62" />
                  <span>Privacy-first personal logs scoped securely to your account.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <HeartHandshake size={18} color="#A8C99A" />
                  <span>Supports vegetarian, vegan, eggetarian, pescatarian, and mixed diets.</span>
                </div>
              </div>
            </div>

            <div
              style={{
                borderRadius: 18,
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.16)',
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=80"
                alt="Balanced healthy meal preparation with fresh grains and vegetables"
                style={{ width: '100%', height: 290, objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ maxWidth: 920, margin: '0 auto', padding: '0 24px 72px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '42px 28px', backgroundColor: '#E8F0E5', borderColor: '#A8C99A' }}>
          <h2 className="font-serif" style={{ fontSize: '2rem', color: '#123D32', marginBottom: 12 }}>
            Ready to Cultivate Healthier Daily Habits?
          </h2>
          <p style={{ color: '#26332C', maxWidth: 560, margin: '0 auto 24px' }}>
            Create your free account in under a minute and start tracking meals, recipes, groceries,
            water intake, and progress analytics.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary" style={{ padding: '12px 26px' }}>
              Start Your Wellness Journey <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn btn-outline" style={{ padding: '12px 24px' }}>
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" style={{ backgroundColor: '#123D32', color: 'rgba(255,255,255,0.85)', padding: '44px 24px 28px' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 28,
              paddingBottom: 28,
              borderBottom: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <div style={{ maxWidth: 360 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <Leaf size={20} color="#D5AD62" />
                <span className="font-serif" style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFFFFF' }}>
                  Verdant Nutrition Assistant
                </span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.72)', lineHeight: 1.6 }}>
                A calm, modern MERN wellness companion for everyday food awareness, balanced meal
                planning, and hydration habits.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem' }}>
                <strong style={{ color: '#D5AD62', marginBottom: 4 }}>Navigation</strong>
                <a href="#home">Home</a>
                <a href="#features">Features</a>
                <a href="#about">About</a>
                <Link to="/login">Login</Link>
                <Link to="/register">Get Started</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem' }}>
                <strong style={{ color: '#D5AD62', marginBottom: 4 }}>Support &amp; Info</strong>
                <span>wellness@verdantnutrition.local</span>
                <span>Mon–Fri • Educational Guidance</span>
              </div>
            </div>
          </div>

          <div
            style={{
              paddingTop: 20,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 12,
              fontSize: '0.8rem',
              color: 'rgba(255,255,255,0.68)',
            }}
          >
            <span>
              Disclaimer: Verdant provides general wellness and educational nutrition information
              only. It does not provide medical diagnosis, nutritional therapy, or treatment.
            </span>
            <span>&copy; {new Date().getFullYear()} Verdant Nutrition Assistant</span>
          </div>
        </div>
      </footer>

      <style>{`
        .landing-hero-grid {
          display: grid;
          grid-template-columns: 1.08fr 0.92fr;
          gap: 44px;
          align-items: center;
        }
        .landing-benefits-grid {
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: 32px;
          align-items: center;
        }
        .landing-mobile-toggle {
          display: none;
        }
        @media (max-width: 900px) {
          .landing-hero-grid,
          .landing-benefits-grid {
            grid-template-columns: 1fr;
          }
          .landing-desktop-nav,
          .landing-desktop-actions {
            display: none !important;
          }
          .landing-mobile-toggle {
            display: inline-flex;
          }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
