import { useState, useCallback } from 'react';
import { useWakeLock } from '../hooks/useRecipes';
import { scaleText, groupIngredients } from '../lib/utils';
import { RecipeImage, StepTimer, Stat, styles as S } from './UI';

export default function RecipeDetail({ recipe, onBack, onEdit, onToggleFav, onDelete }) {
  const [cookMode, setCookMode] = useState(false);
  const [curStep, setCurStep] = useState(0);
  const { isLocked: wakeLock, toggle: toggleWL, request: requestWL, release: releaseWL } = useWakeLock();
  const [scale, setScale] = useState(1);
  const [checked, setChecked] = useState({});

  const enterCook = () => { setCookMode(true); setCurStep(0); if (!wakeLock) requestWL(); };
  const exitCook = () => { setCookMode(false); if (wakeLock) releaseWL(); };

  const steps = recipe.steps.filter((s) => s.text.trim());
  const grouped = groupIngredients(recipe.ingredients);

  // ─── COOK MODE ───
  if (cookMode) {
    const st = steps[curStep];
    return (
      <div style={{ minHeight: '100dvh', background: 'var(--bg)', color: 'var(--text)', padding: 20, fontFamily: 'var(--sans)' }} className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <button onClick={exitCook} style={{ ...S.btnG, color: 'var(--text2)' }}>← Exit</button>
          <div onClick={toggleWL} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '5px 14px', borderRadius: 20, background: wakeLock ? 'var(--accent-dim)' : 'var(--surface2)', border: `1px solid ${wakeLock ? 'var(--accent)' : 'var(--border)'}`, transition: 'all 0.2s' }}>
            <span style={{ fontSize: '0.85rem' }}>{wakeLock ? '☀️' : '🌙'}</span>
            <span style={{ fontSize: '0.68rem', fontFamily: 'var(--mono)', color: wakeLock ? 'var(--accent2)' : 'var(--text3)' }}>{wakeLock ? 'ON' : 'OFF'}</span>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <span style={{ fontSize: '0.68rem', color: 'var(--text3)', fontFamily: 'var(--mono)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
            Step {curStep + 1} / {steps.length}
          </span>
          <div style={{ height: 3, background: 'var(--surface3)', borderRadius: 2, marginTop: 10, overflow: 'hidden' }}>
            <div style={{ width: `${((curStep + 1) / steps.length) * 100}%`, height: '100%', background: 'var(--accent)', borderRadius: 2, transition: 'width 0.4s ease' }} />
          </div>
        </div>

        <div className="cook-step-enter" key={curStep}>
          {st?.parallel && (
            <div style={{ background: 'var(--accent-dim)', border: '1px solid var(--accent-dim2)', borderRadius: 'var(--radius-sm)', padding: '8px 14px', marginBottom: 16, fontSize: '0.8rem', color: 'var(--accent2)' }}>
              ⚡ {st.parallel}
            </div>
          )}
          <p style={{ fontSize: '1.45rem', lineHeight: 1.55, fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--text)', textAlign: 'center', padding: '20px 0' }}>{st?.text}</p>
          {st?.timer && <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}><StepTimer minutes={st.timer} /></div>}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 36, gap: 12 }}>
          <button onClick={() => setCurStep((s) => Math.max(0, s - 1))} disabled={curStep === 0} style={{ ...S.btnP, flex: 1, background: 'var(--surface3)', opacity: curStep === 0 ? 0.3 : 1 }}>← Prev</button>
          <button onClick={() => setCurStep((s) => Math.min(steps.length - 1, s + 1))} disabled={curStep === steps.length - 1} style={{ ...S.btnP, flex: 1, opacity: curStep === steps.length - 1 ? 0.3 : 1 }}>Next →</button>
        </div>

        <div style={{ marginTop: 30, borderTop: '1px solid var(--border)', paddingTop: 20 }}>
          {grouped.map((grp) => (
            <div key={grp.name || '__m'}>
              {grp.name && <div style={{ fontSize: '0.65rem', fontFamily: 'var(--mono)', color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 10, marginBottom: 4 }}>{grp.name}</div>}
              <div style={{ fontSize: '0.8rem', color: 'var(--text2)', lineHeight: 1.9 }}>
                {grp.items.map((i) => <div key={i.id}>{scaleText(i.text, scale)}</div>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─── DETAIL VIEW ───
  return (
    <div style={{ paddingBottom: 90 }} className="fade-in">
      <div style={{ position: 'relative' }}>
        <RecipeImage recipe={recipe} size="hero" />
        <div style={{ position: 'absolute', top: 12, left: 12, right: 12, display: 'flex', justifyContent: 'space-between' }}>
          <button onClick={onBack} style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', border: 'none', borderRadius: 10, padding: '8px 16px', cursor: 'pointer', fontSize: '0.82rem', fontFamily: 'var(--sans)', color: '#fff' }}>← Back</button>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => onToggleFav(recipe.id)} style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', fontSize: '1rem' }}>{recipe.isFavorite ? '❤️' : '🤍'}</button>
            <button onClick={() => onEdit(recipe)} style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', fontSize: '0.82rem', fontFamily: 'var(--sans)', color: '#fff' }}>✏️</button>
            <button onClick={() => { if (confirm('Delete this recipe?')) onDelete(recipe.id); }} style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', fontSize: '0.82rem', color: '#ff6b6b' }}>🗑</button>
          </div>
        </div>
      </div>

      <div style={{ padding: '20px 20px 0' }}>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: '2rem', color: 'var(--text)', fontStyle: 'italic', lineHeight: 1.15 }}>{recipe.title}</h1>
        <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
          {(recipe.categories || []).map((c) => <span key={c} style={S.tag}>{c}</span>)}
          {recipe.cuisine && <span style={{ ...S.tag, background: 'var(--gold-dim)', color: 'var(--gold)', borderColor: 'var(--gold-dim2)' }}>{recipe.cuisine}</span>}
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
          {recipe.prepTime > 0 && <Stat icon="🔪" label="Prep" val={`${recipe.prepTime}m`} />}
          {recipe.cookTime > 0 && <Stat icon="🔥" label="Cook" val={`${recipe.cookTime}m`} />}
          <Stat icon="🍽" label="Serves" val={recipe.servings} />
        </div>

        <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text3)', fontFamily: 'var(--mono)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Scale</span>
          {[0.5, 1, 2, 3].map((s) => (
            <button key={s} onClick={() => setScale(s)} style={{ padding: '3px 12px', borderRadius: 14, border: '1.5px solid', borderColor: scale === s ? 'var(--accent)' : 'var(--border)', background: scale === s ? 'var(--accent-dim)' : 'transparent', color: scale === s ? 'var(--accent2)' : 'var(--text3)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mono)' }}>
              {s}×
            </button>
          ))}
        </div>

        <h3 style={S.secH}>Ingredients</h3>
        {grouped.map((grp) => (
          <div key={grp.name || '__m'}>
            {grp.name && <div className="group-header"><span>{grp.name}</span></div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: grp.name ? 8 : 0 }}>
              {grp.items.map((ing) => (
                <div key={ing.id} onClick={() => setChecked((p) => ({ ...p, [ing.id]: !p[ing.id] }))} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', padding: '4px 0', transition: 'opacity 0.2s', opacity: checked[ing.id] ? 0.35 : 1 }}>
                  <div style={{ width: 18, height: 18, borderRadius: 4, border: checked[ing.id] ? '2px solid var(--accent)' : '2px solid var(--border)', background: checked[ing.id] ? 'var(--accent)' : 'transparent', flexShrink: 0, marginTop: 2, transition: 'all 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.65rem' }}>{checked[ing.id] && '✓'}</div>
                  <span style={{ fontSize: '0.88rem', color: 'var(--text)', lineHeight: 1.5, textDecoration: checked[ing.id] ? 'line-through' : 'none' }}>{scaleText(ing.text, scale)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        <h3 style={S.secH}>Directions</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {steps.map((stp, i) => (
            <div key={stp.id}>
              {stp.parallel && <div style={{ fontSize: '0.72rem', color: 'var(--accent2)', fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>⚡ {stp.parallel}</div>}
              <div style={{ display: 'flex', gap: 12 }}>
                <span style={{ background: 'var(--accent)', color: '#fff', width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, flexShrink: 0, marginTop: 1 }}>{i + 1}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text)', lineHeight: 1.6 }}>{stp.text}</p>
                  {stp.timer && <StepTimer minutes={stp.timer} />}
                </div>
              </div>
            </div>
          ))}
        </div>

        {recipe.notes && (
          <>
            <h3 style={S.secH}>Notes</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text2)', lineHeight: 1.65, fontStyle: 'italic' }}>{recipe.notes}</p>
          </>
        )}
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: 16, background: 'linear-gradient(transparent, var(--bg) 30%)', display: 'flex', justifyContent: 'center' }}>
        <button onClick={enterCook} style={{ ...S.btnP, width: '100%', maxWidth: 440, padding: '14px 24px', fontSize: '0.95rem', boxShadow: '0 4px 20px rgba(232,93,58,0.35)' }}>
          👨‍🍳 Start Cook Mode
        </button>
      </div>
    </div>
  );
}
