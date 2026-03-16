import { useState, useEffect, useRef } from 'react';
import { GRADIENTS, ICONS } from '../lib/constants';
import { useImageURL } from '../hooks/useRecipes';

// ─── Inline style tokens (shared across components) ───
export const styles = {
  input: {
    width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)',
    borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', fontFamily: 'var(--sans)',
    background: 'var(--surface2)', color: 'var(--text)', transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  },
  label: {
    fontSize: '0.7rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase',
    letterSpacing: '0.08em', marginBottom: 5, display: 'block', fontFamily: 'var(--sans)',
  },
  btnP: {
    padding: '12px 24px', background: 'var(--accent)', color: '#fff', border: 'none',
    borderRadius: 'var(--radius-sm)', fontSize: '0.88rem', fontWeight: 600,
    cursor: 'pointer', fontFamily: 'var(--sans)', transition: 'all 0.2s',
  },
  btnG: {
    padding: '8px 14px', background: 'none', border: 'none', fontSize: '0.85rem',
    cursor: 'pointer', fontFamily: 'var(--sans)', color: 'var(--text2)',
  },
  secH: {
    fontFamily: 'var(--serif)', fontSize: '1.3rem', color: 'var(--text)',
    marginTop: 28, marginBottom: 14, fontStyle: 'italic',
  },
  tag: {
    padding: '3px 11px', borderRadius: 14, background: 'var(--accent-dim)',
    color: 'var(--accent2)', fontSize: '0.7rem', fontWeight: 500,
    fontFamily: 'var(--sans)', border: '1px solid var(--accent-dim2)',
  },
};

// ─── RecipeImage ───
const PATTERN_BG = "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")";

const SIZE_MAP = {
  xs:   { w: 36,  h: 36,  icon: '1rem',   r: 6  },
  sm:   { w: 52,  h: 52,  icon: '1.4rem', r: 8  },
  md:   { w: 100, h: 100, icon: '2.2rem', r: 12 },
  lg:   { w: 200, h: 200, icon: '3.5rem', r: 14 },
  xl:   { w: 280, h: 280, icon: '4.5rem', r: 16 },
  hero: { w: '100%', h: 240, icon: '5rem', r: 0 },
};

export function RecipeImage({ recipe, size = 'md', style: extra = {} }) {
  const s = SIZE_MAP[size] || SIZE_MAP.md;
  const imageUrl = useImageURL(recipe.id, recipe.image);
  const displayUrl = recipe.image && recipe.image !== '__stored__' ? recipe.image : imageUrl;

  if (displayUrl) {
    return (
      <div style={{
        width: s.w, height: s.h, borderRadius: s.r,
        overflow: 'hidden', flexShrink: 0, ...extra,
      }}>
        <img src={displayUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    );
  }

  return (
    <div style={{
      width: s.w, height: s.h,
      background: GRADIENTS[recipe.colorIdx % GRADIENTS.length],
      borderRadius: s.r, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: s.icon, flexShrink: 0, position: 'relative', overflow: 'hidden', ...extra,
    }}>
      <div style={{ position: 'absolute', inset: 0, background: PATTERN_BG }} />
      {ICONS[recipe.iconIdx % ICONS.length]}
    </div>
  );
}

// ─── StepTimer ───
export function StepTimer({ minutes }) {
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const iRef = useRef(null);

  useEffect(() => {
    if (running && left > 0) {
      iRef.current = setInterval(() => setLeft((s) => s - 1), 1000);
    } else {
      clearInterval(iRef.current);
    }
    return () => clearInterval(iRef.current);
  }, [running, left]);

  useEffect(() => {
    if (left === 0 && running) setRunning(false);
  }, [left, running]);

  const total = minutes * 60;
  const pct = total > 0 ? (total - left) / total : 0;
  const m = Math.floor(left / 60);
  const s = left % 60;
  const r = 24;
  const circ = 2 * Math.PI * r;

  const handleClick = () => {
    if (left === 0) { setLeft(total); setRunning(true); }
    else setRunning(!running);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
      <svg width="58" height="58" onClick={handleClick} style={{ cursor: 'pointer' }}>
        <circle cx="29" cy="29" r={r} fill="none" stroke="var(--surface3)" strokeWidth="4" />
        <circle cx="29" cy="29" r={r} fill="none" stroke="var(--accent)" strokeWidth="4"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)}
          strokeLinecap="round" className="timer-ring" transform="rotate(-90 29 29)" />
        <text x="29" y="33" textAnchor="middle" fill="var(--text)"
          fontFamily="var(--mono)" fontSize="11" fontWeight="500">
          {left === 0 ? '✓' : `${m}:${s.toString().padStart(2, '0')}`}
        </text>
      </svg>
      <span style={{ fontSize: '0.72rem', color: 'var(--text3)', fontStyle: 'italic' }}>
        {left === 0 ? 'Done!' : running ? 'tap to pause' : 'tap to start'}
      </span>
    </div>
  );
}

// ─── WizardProgress ───
export function WizardProgress({ current, labels }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, padding: '14px 0' }}>
      {labels.map((_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < labels.length - 1 ? 1 : 'none' }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: i < current ? 'var(--accent)' : i === current ? 'var(--surface3)' : 'var(--surface2)',
            border: i === current ? '2px solid var(--accent)' : '2px solid transparent',
            color: i <= current ? 'var(--text)' : 'var(--text3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.68rem', fontWeight: 600, fontFamily: 'var(--sans)',
            transition: 'all 0.3s', flexShrink: 0,
          }}>
            {i < current ? '✓' : i + 1}
          </div>
          {i < labels.length - 1 && (
            <div style={{
              flex: 1, height: 2, margin: '0 6px', borderRadius: 1,
              background: i < current ? 'var(--accent)' : 'var(--border)',
              transition: 'background 0.3s',
            }} />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── ChipSelect ───
export function ChipSelect({ options, selected, onToggle, multi = false, color = 'accent' }) {
  const palettes = {
    accent: { a: 'var(--accent2)', b: 'var(--accent-dim2)', d: 'var(--accent)' },
    gold: { a: 'var(--gold)', b: 'var(--gold-dim)', d: 'var(--gold)' },
  };
  const c = palettes[color] || palettes.accent;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {options.map((o) => {
        const sel = multi ? selected.includes(o) : selected === o;
        return (
          <button key={o} onClick={() => onToggle(o)} style={{
            padding: '5px 14px', borderRadius: 20, border: '1.5px solid',
            borderColor: sel ? c.d : 'var(--border)',
            background: sel ? c.b : 'transparent',
            color: sel ? c.a : 'var(--text3)',
            fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer',
            fontFamily: 'var(--sans)', transition: 'all 0.2s', whiteSpace: 'nowrap',
          }}>
            {o}
          </button>
        );
      })}
    </div>
  );
}

// ─── Stat ───
export function Stat({ icon, label, val }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ fontSize: '0.9rem' }}>{icon}</span>
      <div>
        <div style={{
          fontSize: '0.62rem', color: 'var(--text3)', fontFamily: 'var(--mono)',
          textTransform: 'uppercase', letterSpacing: '0.08em',
        }}>{label}</div>
        <div style={{
          fontSize: '0.9rem', color: 'var(--text)', fontWeight: 600, fontFamily: 'var(--sans)',
        }}>{val}</div>
      </div>
    </div>
  );
}

// ─── Shell ───
export function Shell({ children }) {
  return (
    <div style={{
      maxWidth: 500, margin: '0 auto', minHeight: '100vh', minHeight: '100dvh',
      background: 'var(--bg)', fontFamily: 'var(--sans)', position: 'relative', overflow: 'hidden',
    }}>
      {children}
    </div>
  );
}
