import { useState, useMemo } from 'react';
import { useRecipes } from './hooks/useRecipes';
import { emptyRecipe } from './lib/constants';
import { Shell } from './components/UI';
import HomeView from './components/HomeView';
import RecipeEditor from './components/RecipeEditor';
import RecipeDetail from './components/RecipeDetail';

export default function App() {
  const { recipes, loaded, upsertRecipe, removeRecipe, toggleFavorite } = useRecipes();

  const [view, setView] = useState('home');
  const [selId, setSelId] = useState(null);
  const [editData, setEditData] = useState(null);

  // Home view filters
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [filterCuisine, setFilterCuisine] = useState('All');
  const [filterFav, setFilterFav] = useState(false);
  const [showDrafts, setShowDrafts] = useState(false);

  // Derive selected recipe from current state (always fresh)
  const selRecipe = useMemo(() => recipes.find((r) => r.id === selId) || null, [recipes, selId]);

  // ─── Actions ───
  const handleSave = async (r) => {
    await upsertRecipe(r);
    setSelId(r.id);
    setView('detail');
  };

  const handleSaveDraft = async (r) => {
    await upsertRecipe(r);
  };

  const handleDelete = async (id) => {
    await removeRecipe(id);
    setView('home');
  };

  const handleNewRecipe = () => {
    setEditData(emptyRecipe());
    setSelId(null);
    setView('edit');
  };

  const handleEditDraft = (recipe) => {
    setEditData(JSON.parse(JSON.stringify(recipe)));
    setSelId(null);
    setView('edit');
  };

  const handleSelectRecipe = (id) => {
    setSelId(id);
    setView('detail');
  };

  const handleEditFromDetail = (recipe) => {
    setEditData(JSON.parse(JSON.stringify(recipe)));
    setView('edit');
  };

  // ─── Loading ───
  if (!loaded) {
    return (
      <Shell>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text3)' }}>
          Loading...
        </div>
      </Shell>
    );
  }

  // ─── Edit View ───
  if (view === 'edit' && editData) {
    return (
      <Shell>
        <RecipeEditor
          recipe={editData}
          onSave={handleSave}
          onSaveDraft={handleSaveDraft}
          onCancel={() => { if (selId) setView('detail'); else setView('home'); }}
        />
      </Shell>
    );
  }

  // ─── Detail View ───
  if (view === 'detail' && selRecipe) {
    return (
      <Shell>
        <RecipeDetail
          recipe={selRecipe}
          onBack={() => setView('home')}
          onEdit={handleEditFromDetail}
          onToggleFav={toggleFavorite}
          onDelete={handleDelete}
        />
      </Shell>
    );
  }

  // ─── Home View ───
  return (
    <Shell>
      <HomeView
        recipes={recipes}
        onNewRecipe={handleNewRecipe}
        onSelectRecipe={handleSelectRecipe}
        onEditDraft={handleEditDraft}
        showDrafts={showDrafts}
        setShowDrafts={setShowDrafts}
        search={search}
        setSearch={setSearch}
        filterCat={filterCat}
        setFilterCat={setFilterCat}
        filterCuisine={filterCuisine}
        setFilterCuisine={setFilterCuisine}
        filterFav={filterFav}
        setFilterFav={setFilterFav}
      />
    </Shell>
  );
}
