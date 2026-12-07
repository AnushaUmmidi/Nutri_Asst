import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Heart,
  Clock,
  ShoppingBasket,
  BookOpenCheck,
  ChefHat,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/ui/Modal';

const CATEGORIES = ['All', 'Breakfast', 'Salads', 'Soups', 'Main Meals', 'Smoothies & Bowls', 'Snacks'];

const RecipesPage = () => {
  const { showToast } = useToast();

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [dietary, setDietary] = useState('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [addingGrocery, setAddingGrocery] = useState(false);

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (dietary !== 'All') params.set('dietary', dietary);
      if (favoritesOnly) params.set('favoritesOnly', 'true');

      const { data } = await api.get(`/recipes?${params.toString()}`);
      setRecipes(data.data.recipes || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load recipes.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, category, dietary, favoritesOnly, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchRecipes, 200);
    return () => clearTimeout(t);
  }, [fetchRecipes]);

  const toggleFavorite = async (recipe, e) => {
    if (e) e.stopPropagation();
    try {
      if (recipe.isFavorite) {
        await api.delete(`/recipes/${recipe._id}/favorite`);
        showToast('Removed from favorite recipes.', 'info');
      } else {
        await api.post(`/recipes/${recipe._id}/favorite`);
        showToast('Saved to favorite recipes!', 'success');
      }
      setRecipes((prev) =>
        prev.map((r) => (r._id === recipe._id ? { ...r, isFavorite: !recipe.isFavorite } : r))
      );
      if (selectedRecipe?._id === recipe._id) {
        setSelectedRecipe((prev) => ({ ...prev, isFavorite: !recipe.isFavorite }));
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update favorite status.'), 'error');
    }
  };

  const handleAddIngredientsToGrocery = async (recipe) => {
    setAddingGrocery(true);
    try {
      const items = recipe.ingredients.map((ing) => ({
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit,
        category: ing.category || 'Produce',
        source: 'recipe',
        sourceTitle: recipe.title,
      }));
      await api.post('/groceries', { items });
      showToast(`Added ${items.length} ingredients from "${recipe.title}" to your grocery list.`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not add ingredients to grocery list.'), 'error');
    } finally {
      setAddingGrocery(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Healthy Recipes</h1>
          <p className="page-subtitle">
            Discover wholesome, chef-crafted botanical bowls, salads, soups, and protein-rich meals.
          </p>
        </div>
        <button
          type="button"
          className={`btn ${favoritesOnly ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setFavoritesOnly((prev) => !prev)}
        >
          <Heart size={16} fill={favoritesOnly ? '#D5AD62' : 'none'} color={favoritesOnly ? '#D5AD62' : 'currentColor'} />
          {favoritesOnly ? 'Showing Favorites' : 'Favorites Filter'}
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 250px' }}>
          <Search
            size={16}
            color="#718078"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: 38 }}
            placeholder="Search recipes (e.g. Oats, Paneer, Dal, Smoothie)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 170 }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter recipe category"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 165 }}
          value={dietary}
          onChange={(e) => setDietary(e.target.value)}
          aria-label="Filter dietary preference"
        >
          <option value="All">All Diets</option>
          <option value="vegan">Vegan</option>
          <option value="vegetarian">Vegetarian</option>
          <option value="eggetarian">Eggetarian</option>
          <option value="non_vegetarian">Non-vegetarian</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
          <span>Loading healthy recipes...</span>
        </div>
      ) : recipes.length === 0 ? (
        <div className="empty-state">
          <BookOpenCheck size={30} color="#718078" style={{ margin: '0 auto 10px' }} />
          <p>No recipes matched your filters. Try adjusting your search or dietary selection.</p>
        </div>
      ) : (
        <div className="grid grid-3">
          {recipes.map((recipe) => (
            <div
              key={recipe._id}
              className="card card-hover"
              style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}
              onClick={() => setSelectedRecipe(recipe)}
            >
              <div style={{ position: 'relative' }}>
                <img
                  src={recipe.imageUrl}
                  alt={recipe.title}
                  style={{ width: '100%', height: 185, objectFit: 'cover' }}
                />
                <button
                  type="button"
                  onClick={(e) => toggleFavorite(recipe, e)}
                  aria-label="Toggle favorite recipe"
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    border: '1px solid #E4E9E2',
                    backgroundColor: 'rgba(255,255,255,0.92)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Heart
                    size={17}
                    color={recipe.isFavorite ? '#C2594F' : '#26332C'}
                    fill={recipe.isFavorite ? '#C2594F' : 'none'}
                  />
                </button>
              </div>

              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge">{recipe.category}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: '#718078' }}>
                    <Clock size={14} /> {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min
                  </span>
                </div>

                <h3 style={{ fontSize: '1.08rem', color: '#123D32' }}>{recipe.title}</h3>
                <p style={{ fontSize: '0.86rem', color: '#718078', lineHeight: 1.5 }}>
                  {recipe.description}
                </p>

                <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid #E4E9E2', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                  <strong style={{ color: '#246B50' }}>{recipe.nutritionPerServing?.calories} kcal</strong>
                  <span style={{ color: '#718078' }}>
                    {recipe.nutritionPerServing?.protein}g P • {recipe.nutritionPerServing?.carbs}g C • {recipe.nutritionPerServing?.fat}g F
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recipe Detail Modal */}
      <Modal
        isOpen={Boolean(selectedRecipe)}
        onClose={() => setSelectedRecipe(null)}
        title={selectedRecipe?.title || ''}
        subtitle={
          selectedRecipe
            ? `${selectedRecipe.category} • ${selectedRecipe.servingSizeLabel} • Prep ${selectedRecipe.prepTimeMinutes}m + Cook ${selectedRecipe.cookTimeMinutes}m`
            : ''
        }
        large
      >
        {selectedRecipe && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <img
              src={selectedRecipe.imageUrl}
              alt={selectedRecipe.title}
              style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 12 }}
            />

            <p style={{ color: '#26332C', lineHeight: 1.6 }}>{selectedRecipe.description}</p>

            {/* Macro bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))', gap: 8, background: '#F7F4E9', padding: 12, borderRadius: 12 }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#718078' }}>Calories</div>
                <strong style={{ color: '#246B50' }}>{selectedRecipe.nutritionPerServing?.calories} kcal</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#718078' }}>Protein</div>
                <strong style={{ color: '#8B6BB1' }}>{selectedRecipe.nutritionPerServing?.protein} g</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#718078' }}>Carbs</div>
                <strong style={{ color: '#A57B27' }}>{selectedRecipe.nutritionPerServing?.carbs} g</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#718078' }}>Fat</div>
                <strong style={{ color: '#D98262' }}>{selectedRecipe.nutritionPerServing?.fat} g</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#718078' }}>Fiber</div>
                <strong>{selectedRecipe.nutritionPerServing?.fiber || 0} g</strong>
              </div>
            </div>

            <div className="grid grid-2" style={{ gap: 18 }}>
              <div>
                <h4 style={{ color: '#123D32', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ShoppingBasket size={16} color="#246B50" /> Ingredients
                </h4>
                <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.9rem' }}>
                  {selectedRecipe.ingredients.map((ing, i) => (
                    <li key={i}>
                      <strong>{ing.quantity} {ing.unit}</strong> {ing.name}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 style={{ color: '#123D32', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ChefHat size={16} color="#246B50" /> Preparation Steps
                </h4>
                <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
                  {selectedRecipe.instructions.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, paddingTop: 10, borderTop: '1px solid #E4E9E2' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => toggleFavorite(selectedRecipe)}
              >
                <Heart
                  size={16}
                  color={selectedRecipe.isFavorite ? '#C2594F' : '#26332C'}
                  fill={selectedRecipe.isFavorite ? '#C2594F' : 'none'}
                />
                {selectedRecipe.isFavorite ? 'Saved in Favorites' : 'Save to Favorites'}
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleAddIngredientsToGrocery(selectedRecipe)}
                disabled={addingGrocery}
              >
                <ShoppingBasket size={16} />
                {addingGrocery ? 'Adding...' : 'Add Ingredients to Grocery List'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default RecipesPage;
