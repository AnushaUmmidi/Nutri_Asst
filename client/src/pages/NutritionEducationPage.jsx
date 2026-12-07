import React, { useCallback, useEffect, useState } from 'react';
import { Search, BookOpen, Clock, CheckCircle2, Info } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/ui/Modal';

const TOPICS = [
  'All',
  'Balanced Diets',
  'Macronutrients',
  'Micronutrients',
  'Protein',
  'Carbohydrates',
  'Healthy Fats',
  'Fiber',
  'Hydration',
  'Portion Control',
  'Healthy Habits',
  'Nutrition for Fitness',
];

const NutritionEducationPage = () => {
  const { showToast } = useToast();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('All');
  const [selectedArticle, setSelectedArticle] = useState(null);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (topic !== 'All') params.set('topic', topic);
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/education?${params.toString()}`);
      setArticles(data.data.articles || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not load educational articles.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [topic, search, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchArticles, 180);
    return () => clearTimeout(t);
  }, [fetchArticles]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Nutrition Education Library</h1>
          <p className="page-subtitle">
            Evidence-informed guides on macronutrients, hydration, portion control, and lasting habits.
          </p>
        </div>
      </div>

      <div className="wellness-note" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Info size={17} style={{ flexShrink: 0 }} />
        <span>
          Articles provide general wellness education and do not substitute for professional medical or clinical dietary advice.
        </span>
      </div>

      {/* Search & Topics */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ position: 'relative', maxWidth: 420 }}>
          <Search
            size={16}
            color="#718078"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: 38 }}
            placeholder="Search nutrition guides..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
          {TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              className={`btn btn-sm ${topic === t ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setTopic(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
          <span>Loading educational library...</span>
        </div>
      ) : articles.length === 0 ? (
        <div className="empty-state">
          <BookOpen size={30} color="#718078" style={{ margin: '0 auto 10px' }} />
          <p>No articles matched your search. Try selecting &ldquo;All&rdquo; topics.</p>
        </div>
      ) : (
        <div className="grid grid-3">
          {articles.map((article) => (
            <div
              key={article._id}
              className="card card-hover"
              style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}
              onClick={() => setSelectedArticle(article)}
            >
              {article.imageUrl && (
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  style={{ width: '100%', height: 165, objectFit: 'cover' }}
                />
              )}
              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-gold">{article.topic}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', color: '#718078' }}>
                    <Clock size={13} /> {article.readTimeMinutes} min read
                  </span>
                </div>
                <h3 style={{ fontSize: '1.05rem', color: '#123D32' }}>{article.title}</h3>
                <p style={{ fontSize: '0.86rem', color: '#718078', lineHeight: 1.55 }}>
                  {article.summary}
                </p>
                <span style={{ marginTop: 'auto', fontSize: '0.84rem', fontWeight: 600, color: '#246B50' }}>
                  Read Article &rarr;
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Article Detail Modal */}
      <Modal
        isOpen={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle?.title || ''}
        subtitle={
          selectedArticle
            ? `${selectedArticle.topic} • ${selectedArticle.readTimeMinutes} min read`
            : ''
        }
        large
      >
        {selectedArticle && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {selectedArticle.imageUrl && (
              <img
                src={selectedArticle.imageUrl}
                alt={selectedArticle.title}
                style={{ width: '100%', height: 210, objectFit: 'cover', borderRadius: 12 }}
              />
            )}

            <p style={{ fontWeight: 500, color: '#123D32', fontSize: '1rem', lineHeight: 1.6 }}>
              {selectedArticle.summary}
            </p>

            {selectedArticle.content.map((sec, idx) => (
              <div key={idx} style={{ background: '#F7F4E9', padding: 14, borderRadius: 10 }}>
                <h4 style={{ color: '#123D32', marginBottom: 6, fontSize: '1rem' }}>{sec.heading}</h4>
                <p style={{ color: '#26332C', fontSize: '0.92rem', lineHeight: 1.65 }}>{sec.body}</p>
              </div>
            ))}

            {selectedArticle.keyTakeaways?.length > 0 && (
              <div style={{ border: '1px solid #A8C99A', backgroundColor: '#E8F0E5', padding: 14, borderRadius: 10 }}>
                <strong style={{ color: '#123D32', display: 'block', marginBottom: 8 }}>Key Takeaways</strong>
                <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {selectedArticle.keyTakeaways.map((tip, idx) => (
                    <li key={idx} style={{ fontSize: '0.9rem', color: '#26332C' }}>
                      <CheckCircle2 size={14} color="#246B50" style={{ display: 'inline', marginRight: 6, verticalAlign: '-2px' }} />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p style={{ fontSize: '0.78rem', color: '#718078' }}>{selectedArticle.disclaimer}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default NutritionEducationPage;
