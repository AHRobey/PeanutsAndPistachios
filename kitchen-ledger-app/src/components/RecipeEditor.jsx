import { useState, useRef, useMemo } from 'react';
import { CATEGORIES, CUISINES } from '../lib/constants';
import { groupIngredients } from '../lib/utils';
import { RecipeImage, WizardProgress, ChipSelect, styles as S } from './UI';

export default function RecipeEditor({ recipe, onSave, onSaveDraft, onCancel }) {
  const [r, setR] = useState(JSON.parse(JSON.stringify(recipe)));
  const [step, setStep] = useState(0);
  const fileRef = useRef(null);
  const [activeGroup, setActiveGroup] = useState('');
  const [showGI, setShowGI] = useState(false);
  const [newGN, setNewGN] = useState('');
  const labels = ['Basics', 'Ingredients', 'Directions', 'Finish'];

  const up = (k, v) => setR((p) => ({ ...p, [k]: v }));

  const existingGroups = useMemo(() => {
    const gs = new Set();
    r.ingredients.forEach((i) => { if (i.group?.trim()) gs.add(i.group.trim()); });
    return [...gs];
  }, [r.ingredients]);

  const goStep = (s) => { onSaveDraft({ ...r, isDraft: true }); setStep(s); };

  // Ingredient helpers
  const addIng = (group = activeGroup) => {
    const nid = Math.max(0, ...r.ingredients.map((x) => x.id)) + 1;
    up('ingredients', [...r.ingredients, { id: nid, text: '', group }]);
  };
  const upIng = (id, f) => up('ingredients', r.ingredients.map((x) => (x.id === id ? { ...x, ...f } : x)));
  const rmIng = (id) => { if (r.ingredients.length > 1) up('ingredients', r.ingredients.filter((x) => x.id !== id)); };
  const addGroup = () => {
    if (!newGN.trim()) return;
    setActiveGroup(newGN.trim());
    const nid = Math.max(0, ...r.ingredients.map((x) => x.id)) + 1;
    up('ingredients', [...r.ingredients, { id: nid, text: '', group: newGN.trim() }]);
    setNewGN(''); setShowGI(false);
  };

  // Step helpers
  const addStp = () => {
    const nid = Math.max(0, ...r.steps.map((x) => x.id)) + 1;
    up('steps', [...r.steps, { id: nid, text: '', parallel: null, timer: null }]);
  };
  const upStp = (id, f) => up('steps', r.steps.map((x) => (x.id === id ? { ...x, ...f } : x)));
  const rmStp = (id) => { if (r.steps.length > 1) up('steps', r.steps.filter((x) => x.id !== id)); };

  const handleImg = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = (ev) => up('image', ev.target.result);
    rd.readAsDataURL(f);
  };

  const toggleCat = (c) => up('categories', r.categories.includes(c) ? r.categories.filter((x) => x !== c) : [...r.categories, c]);
  const canNext = () => {
    if (step === 0) return r.title.trim().length > 0;
    if (step === 1) return r.ingredients.some((x) => x.text.trim());
    if (step === 2) return r.steps.some((x) => x.text.trim());
    return true;
  };

  const grouped = groupIngredients(r.ingredients);

  return (
    <div style={{ padding: '0 20px 100px' }} className="fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8 }}>
        <button onClick={onCancel} style={S.btnG}>← Back</button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {r.isDraft && <span style={{ fontSize: '0.65rem', color: 'var(--gold)', fontFamily: 'var(--mono)', background: 'var(--gold-dim)', padding: '2px 8px', borderRadius: 10 }}>DRAFT</span>}
          <span style={{ fontSize: '0.78rem', color: 'var(--text3)' }}>{recipe.title ? 'Edit' : 'New Recipe'}</span>
        </div>
      </div>

      <WizardProgress current={step} labels={labels} />

      {/* Step 0: Basics */}
      {step === 0 && (
        <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ textAlign: 'center' }}>
            <div onClick={() => fileRef.current?.click()} style={{ cursor: 'pointer', display: 'inline-block', position: 'relative' }}>
              <RecipeImage recipe={r} size="lg" />
              <div style={{ position: 'absolute', bottom: 8, right: 8, background: 'var(--accent)', color: '#fff', width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>📷</div>
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImg} style={{ display: 'none' }} />
            <p style={{ fontSize: '0.72rem', color: 'var(--text3)', marginTop: 8 }}>Tap to add a photo</p>
          </div>
          <div>
            <label style={S.label}>Recipe Name *</label>
            <input style={S.input} value={r.title} onChange={(e) => up('title', e.target.value)} placeholder="e.g. Grandma's Famous Chili" autoFocus />
          </div>
          <div>
            <label style={S.label}>Categories <span style={{ opacity: 0.5 }}>(pick all that apply)</span></label>
            <ChipSelect options={CATEGORIES} selected={r.categories} onToggle={toggleCat} multi color="accent" />
          </div>
          <div>
            <label style={S.label}>Cuisine</label>
            <ChipSelect options={CUISINES} selected={r.cuisine} onToggle={(c) => up('cuisine', r.cuisine === c ? '' : c)} color="gold" />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}><label style={S.label}>Prep (min)</label><input style={S.input} type="number" min={0} value={r.prepTime || ''} onChange={(e) => up('prepTime', parseInt(e.target.value) || 0)} placeholder="15" /></div>
            <div style={{ flex: 1 }}><label style={S.label}>Cook (min)</label><input style={S.input} type="number" min={0} value={r.cookTime || ''} onChange={(e) => up('cookTime', parseInt(e.target.value) || 0)} placeholder="30" /></div>
            <div style={{ flex: 1 }}><label style={S.label}>Servings</label><input style={S.input} type="number" min={1} value={r.servings || ''} onChange={(e) => up('servings', parseInt(e.target.value) || 1)} placeholder="4" /></div>
          </div>
        </div>
      )}

      {/* Step 1: Ingredients */}
      {step === 1 && (
        <div className="fade-in">
          <p style={{ fontSize: '0.8rem', color: 'var(--text3)', marginBottom: 8, lineHeight: 1.5 }}>
            Add ingredients below. Use <strong style={{ color: 'var(--gold)' }}>groups</strong> to organize by part — "Sauce", "Filling", etc.
          </p>
          <div className="scrollbar-hide" style={{ display: 'flex', gap: 6, marginBottom: 14, overflowX: 'auto', paddingBottom: 4 }}>
            <button onClick={() => setActiveGroup('')} style={{ padding: '5px 14px', borderRadius: 16, border: '1.5px solid', borderColor: activeGroup === '' ? 'var(--accent)' : 'var(--border)', background: activeGroup === '' ? 'var(--accent-dim)' : 'transparent', color: activeGroup === '' ? 'var(--accent2)' : 'var(--text3)', fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--sans)', whiteSpace: 'nowrap' }}>Main</button>
            {existingGroups.map((g) => (
              <button key={g} onClick={() => setActiveGroup(g)} style={{ padding: '5px 14px', borderRadius: 16, border: '1.5px solid', borderColor: activeGroup === g ? 'var(--gold)' : 'var(--border)', background: activeGroup === g ? 'var(--gold-dim)' : 'transparent', color: activeGroup === g ? 'var(--gold)' : 'var(--text3)', fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--sans)', whiteSpace: 'nowrap' }}>{g}</button>
            ))}
            <button onClick={() => setShowGI(!showGI)} style={{ padding: '5px 14px', borderRadius: 16, border: '1.5px dashed var(--border)', background: 'transparent', color: 'var(--gold)', fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--sans)', whiteSpace: 'nowrap' }}>+ Group</button>
          </div>

          {showGI && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <input style={{ ...S.input, flex: 1, padding: '8px 12px', fontSize: '0.85rem' }} value={newGN} onChange={(e) => setNewGN(e.target.value)} placeholder="e.g. Sauce, Filling, Dressing..." onKeyDown={(e) => { if (e.key === 'Enter') addGroup(); }} autoFocus />
              <button onClick={addGroup} style={{ ...S.btnP, padding: '8px 16px', fontSize: '0.82rem', background: 'var(--gold)' }}>Add</button>
              <button onClick={() => { setShowGI(false); setNewGN(''); }} style={{ ...S.btnG, padding: '8px 10px', color: 'var(--text3)', fontSize: '0.85rem' }}>✕</button>
            </div>
          )}

          {grouped.map((grp) => (
            <div key={grp.name || '__main__'}>
              {grp.name && <div className="group-header"><span>{grp.name}</span></div>}
              {!grp.name && existingGroups.length > 0 && <div className="group-header"><span style={{ color: 'var(--text3)' }}>Main</span></div>}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {grp.items.map((ing, i) => (
                  <div key={ing.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ color: 'var(--text3)', fontSize: '0.7rem', fontFamily: 'var(--mono)', width: 20, textAlign: 'right', flexShrink: 0 }}>
                      {r.ingredients.indexOf(ing) + 1}
                    </span>
                    <input style={{ ...S.input, padding: '9px 12px' }} value={ing.text}
                      onChange={(e) => upIng(ing.id, { text: e.target.value })}
                      placeholder={i === 0 && !grp.name ? 'e.g. 2 cups flour' : i === 0 ? `e.g. 1 cup ${grp.name.toLowerCase()}` : 'Next ingredient...'}
                      onKeyDown={(e) => { if (e.key === 'Enter' && ing.text.trim()) addIng(ing.group); }} />
                    {ing.group && <span style={{ fontSize: '0.58rem', color: 'var(--gold)', fontFamily: 'var(--mono)', background: 'var(--gold-dim)', padding: '1px 6px', borderRadius: 8, flexShrink: 0, whiteSpace: 'nowrap' }}>{ing.group}</span>}
                    {r.ingredients.length > 1 && <button onClick={() => rmIng(ing.id)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: '1.1rem', padding: 4, flexShrink: 0, opacity: 0.5 }}>×</button>}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button onClick={() => addIng(activeGroup)} style={{ ...S.btnG, marginTop: 10, color: 'var(--accent)', fontSize: '0.8rem' }}>
            + Add ingredient {activeGroup ? `to "${activeGroup}"` : ''}
          </button>
        </div>
      )}

      {/* Step 2: Directions */}
      {step === 2 && (
        <div className="fade-in">
          <div style={{ background: 'var(--accent-dim)', border: '1px solid var(--accent-dim2)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: 16, fontSize: '0.76rem', color: 'var(--accent2)', lineHeight: 1.6 }}>
            <strong>⚡ Critical Path Tip:</strong> Use "Parallel" to mark steps that happen simultaneously.
          </div>
          <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {r.steps.map((stp, i) => (
              <div key={stp.id} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 14 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <span style={{ background: 'var(--accent)', color: '#fff', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.68rem', fontWeight: 700, flexShrink: 0, marginTop: 2 }}>{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <textarea style={{ ...S.input, minHeight: 44, resize: 'vertical', fontFamily: 'var(--sans)', padding: '9px 12px' }} value={stp.text} onChange={(e) => upStp(stp.id, { text: e.target.value })} placeholder={i === 0 ? 'e.g. Preheat oven to 375°F' : i === 1 ? 'e.g. Mix dry ingredients' : 'Next step...'} rows={2} />
                    <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                      <div style={{ flex: '1 1 140px' }}>
                        <label style={{ ...S.label, fontSize: '0.64rem', marginBottom: 3 }}>⚡ Parallel with</label>
                        <input style={{ ...S.input, padding: '6px 10px', fontSize: '0.8rem' }} value={stp.parallel || ''} onChange={(e) => upStp(stp.id, { parallel: e.target.value || null })} placeholder="e.g. While oven preheats" />
                      </div>
                      <div style={{ flex: '0 0 85px' }}>
                        <label style={{ ...S.label, fontSize: '0.64rem', marginBottom: 3 }}>⏱ Timer (min)</label>
                        <input style={{ ...S.input, padding: '6px 10px', fontSize: '0.8rem' }} type="number" min={0} value={stp.timer || ''} onChange={(e) => upStp(stp.id, { timer: parseInt(e.target.value) || null })} placeholder="—" />
                      </div>
                    </div>
                  </div>
                  {r.steps.length > 1 && <button onClick={() => rmStp(stp.id)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: '1.1rem', padding: 4, flexShrink: 0, opacity: 0.5 }}>×</button>}
                </div>
              </div>
            ))}
          </div>
          <button onClick={addStp} style={{ ...S.btnG, marginTop: 10, color: 'var(--accent)', fontSize: '0.8rem' }}>+ Add step</button>
        </div>
      )}

      {/* Step 3: Finish */}
      {step === 3 && (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ textAlign: 'center' }}>
            <RecipeImage recipe={r} size="lg" />
            <h2 style={{ fontFamily: 'var(--serif)', color: 'var(--text)', margin: '14px 0 4px', fontSize: '1.5rem', fontStyle: 'italic' }}>{r.title || 'Untitled'}</h2>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {r.categories.map((c) => <span key={c} style={S.tag}>{c}</span>)}
              {r.cuisine && <span style={{ ...S.tag, background: 'var(--gold-dim)', color: 'var(--gold)', borderColor: 'var(--gold-dim2)' }}>{r.cuisine}</span>}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text3)', marginTop: 6 }}>
              {r.ingredients.filter((x) => x.text.trim()).length} ingredients
              {existingGroups.length > 0 && ` across ${existingGroups.length + 1} groups`}
              {' · '}{r.steps.filter((x) => x.text.trim()).length} steps
            </p>
          </div>
          <div>
            <label style={S.label}>Notes / Tips (optional)</label>
            <textarea style={{ ...S.input, minHeight: 80, resize: 'vertical', fontFamily: 'var(--sans)' }} value={r.notes} onChange={(e) => up('notes', e.target.value)} placeholder="Tips, substitutions, stories..." />
          </div>
          <button onClick={() => {
            const cleaned = { ...r, isDraft: false, ingredients: r.ingredients.filter((x) => x.text.trim()), steps: r.steps.filter((x) => x.text.trim()) };
            onSave(cleaned);
          }} style={{ ...S.btnP, width: '100%', padding: '14px 24px', fontSize: '0.95rem' }}>
            Publish Recipe ✓
          </button>
          <button onClick={() => { onSaveDraft({ ...r, isDraft: true }); onCancel(); }} style={{ ...S.btnG, textAlign: 'center', color: 'var(--text3)', fontSize: '0.8rem' }}>
            Save as Draft
          </button>
        </div>
      )}

      {/* Nav buttons */}
      {step < 3 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28 }}>
          <button onClick={() => goStep(step - 1)} style={{ ...S.btnG, visibility: step > 0 ? 'visible' : 'hidden' }}>← Previous</button>
          <button onClick={() => goStep(step + 1)} disabled={!canNext()} style={{ ...S.btnP, opacity: canNext() ? 1 : 0.35, padding: '10px 28px' }}>Next →</button>
        </div>
      )}
    </div>
  );
}
