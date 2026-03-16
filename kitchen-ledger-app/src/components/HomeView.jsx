import { useMemo } from 'react';
import { RecipeImage, styles as S } from './UI';

export default function HomeView({ recipes, onNewRecipe, onSelectRecipe, onEditDraft, showDrafts, setShowDrafts, search, setSearch, filterCat, setFilterCat, filterCuisine, setFilterCuisine, filterFav, setFilterFav }) {
  const published = useMemo(() => recipes.filter((r) => !r.isDraft), [recipes]);
  const drafts = useMemo(() => recipes.filter((r) => r.isDraft), [recipes]);

  const usedCats = useMemo(() => {
    const s = new Set();
    published.forEach((r) => (r.categories || []).forEach((c) => s.add(c)));
    return ['All', ...[...s].sort()];
  }, [published]);

  const usedCuisines = useMemo(() => {
    const s = new Set();
    published.filter((r) => r.cuisine).forEach((r) => s.add(r.cuisine));
    return ['All', ...[...s].sort()];
  }, [published]);

  const filtered = useMemo(() => {
    let list = [...(showDrafts ? drafts : published)];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((r) =>
        r.title.toLowerCase().includes(q) ||
        (r.categories || []).some((c) => c.toLowerCase().includes(q)) ||
        (r.cuisine || '').toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.text.toLowerCase().includes(q))
      );
    }
    if (!showDrafts) {
      if (filterCat !== 'All') list = list.filter((r) => (r.categories || []).includes(filterCat));
      if (filterCuisine !== 'All') list = list.filter((r) => r.cuisine === filterCuisine);
      if (filterFav) list = list.filter((r) => r.isFavorite);
    }
    list.sort((a, b) => b.createdAt - a.createdAt);
    return list;
  }, [recipes, search, filterCat, filterCuisine, filterFav, showDrafts, published, drafts]);

  return (
    <>
      <div style={{ padding: '20px 20px 12px' }} className="fade-in">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: '2.2rem', color: 'var(--text)', fontStyle: 'italic', lineHeight: 1.1 }}>Kitchen<br />Ledger</h1>
            <p style={{ fontSize: '0.72rem', color: 'var(--text3)', marginTop: 6, fontFamily: 'var(--mono)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {published.length} recipe{published.length !== 1 ? 's' : ''} · {drafts.length} draft{drafts.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button onClick={onNewRecipe} style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--accent)', color: '#fff', border: 'none', fontSize: '1.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px rgba(232,93,58,0.4)', fontFamily: 'var(--sans)' }}>+</button>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginTop: 20 }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: '0.85rem', color: 'var(--text3)' }}>⌕</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search recipes, ingredients, cuisines..." style={{ ...S.input, paddingLeft: 38, background: 'var(--surface2)', borderColor: 'var(--border)' }} />
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 0, marginTop: 16, borderBottom: '1px solid var(--border)' }}>
          {[{ label: 'Recipes', draft: false }, { label: `Drafts (${drafts.length})`, draft: true }].map((t) => (
            <button key={t.label} onClick={() => setShowDrafts(t.draft)} style={{ padding: '10px 18px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--sans)', fontSize: '0.82rem', fontWeight: 600, color: showDrafts === t.draft ? 'var(--text)' : 'var(--text3)', borderBottom: showDrafts === t.draft ? '2px solid var(--accent)' : '2px solid transparent', transition: 'all 0.2s', marginBottom: -1 }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        {!showDrafts && (
          <div style={{ marginTop: 14 }}>
            <div className="scrollbar-hide" style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 6 }}>
              <FilterChip label="❤️ Favs" active={filterFav} onClick={() => setFilterFav(!filterFav)} />
              {usedCats.map((c) => <FilterChip key={c} label={c} active={filterCat === c} onClick={() => setFilterCat(c)} />)}
            </div>
            {usedCuisines.length > 1 && (
              <div className="scrollbar-hide" style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, marginTop: 6 }}>
                {usedCuisines.map((c) => <FilterChip key={c} label={c} active={filterCuisine === c} onClick={() => setFilterCuisine(c)} color="gold" />)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Recipe List */}
      <div className="stagger" style={{ padding: '8px 20px 40px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '50px 0' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12, opacity: 0.5 }}>{showDrafts ? '📝' : '🍽'}</div>
            <p style={{ color: 'var(--text3)', fontSize: '0.85rem' }}>
              {showDrafts ? 'No drafts yet' : search ? 'No recipes match' : 'No recipes yet — tap + to start!'}
            </p>
          </div>
        )}

        {filtered.map((recipe) => (
          <div key={recipe.id} onClick={() => recipe.isDraft ? onEditDraft(recipe) : onSelectRecipe(recipe.id)} className="card-hover" style={{ display: 'flex', gap: 14, padding: 12, background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', cursor: 'pointer', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: recipe.isDraft ? 'var(--gold)' : 'var(--accent)', opacity: 0.6 }} />
            <RecipeImage recipe={recipe} size="sm" style={{ marginLeft: 4 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1.05rem', color: 'var(--text)', fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {recipe.title || 'Untitled'}
                </h3>
                {recipe.isFavorite && <span style={{ fontSize: '0.65rem' }}>❤️</span>}
                {recipe.isDraft && <span style={{ fontSize: '0.58rem', color: 'var(--gold)', fontFamily: 'var(--mono)', background: 'var(--gold-dim)', padding: '1px 6px', borderRadius: 8, fontWeight: 600 }}>DRAFT</span>}
              </div>
              <div style={{ display: 'flex', gap: 5, marginTop: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                {(recipe.categories || []).slice(0, 2).map((c) => <span key={c} style={{ padding: '1px 8px', borderRadius: 10, background: 'var(--accent-dim)', color: 'var(--accent2)', fontSize: '0.62rem' }}>{c}</span>)}
                {recipe.cuisine && <span style={{ padding: '1px 8px', borderRadius: 10, background: 'var(--gold-dim)', color: 'var(--gold)', fontSize: '0.62rem' }}>{recipe.cuisine}</span>}
                {(recipe.prepTime > 0 || recipe.cookTime > 0) && <span style={{ fontSize: '0.68rem', color: 'var(--text3)', fontFamily: 'var(--mono)' }}>{recipe.prepTime + recipe.cookTime}m</span>}
              </div>
            </div>
            <span style={{ color: 'var(--text3)', fontSize: '0.9rem', flexShrink: 0 }}>›</span>
          </div>
        ))}
      </div>
    </>
  );
}

function FilterChip({ label, active, onClick, color = 'accent' }) {
  const isGold = color === 'gold';
  return (
    <button onClick={onClick} style={{
      padding: '4px 12px', borderRadius: 16, border: '1.5px solid', whiteSpace: 'nowrap',
      borderColor: active ? (isGold ? 'var(--gold)' : 'var(--accent)') : 'var(--border)',
      background: active ? (isGold ? 'var(--gold-dim)' : 'var(--accent-dim)') : 'transparent',
      color: active ? (isGold ? 'var(--gold)' : 'var(--accent2)') : 'var(--text3)',
      fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--sans)',
    }}>
      {label}
    </button>
  );
}
