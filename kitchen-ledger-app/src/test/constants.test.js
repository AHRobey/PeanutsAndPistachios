import { describe, it, expect } from 'vitest';
import { generateId, emptyRecipe, CATEGORIES, CUISINES, SEED_RECIPES } from '../lib/constants';

describe('generateId', () => {
  it('returns a non-empty string', () => {
    const id = generateId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });
});

describe('emptyRecipe', () => {
  it('returns a valid recipe scaffold', () => {
    const r = emptyRecipe();
    expect(r.id).toBeTruthy();
    expect(r.title).toBe('');
    expect(r.categories).toEqual([]);
    expect(r.cuisine).toBe('');
    expect(r.servings).toBe(4);
    expect(r.isDraft).toBe(true);
    expect(r.isFavorite).toBe(false);
    expect(r.ingredients).toHaveLength(1);
    expect(r.steps).toHaveLength(1);
  });

  it('generates different IDs each time', () => {
    const a = emptyRecipe();
    const b = emptyRecipe();
    expect(a.id).not.toBe(b.id);
  });

  it('assigns valid colorIdx and iconIdx', () => {
    const r = emptyRecipe();
    expect(r.colorIdx).toBeGreaterThanOrEqual(0);
    expect(r.iconIdx).toBeGreaterThanOrEqual(0);
  });
});

describe('constants', () => {
  it('has categories defined', () => {
    expect(CATEGORIES.length).toBeGreaterThan(0);
    expect(CATEGORIES).toContain('Dinner');
    expect(CATEGORIES).toContain('Breakfast');
  });

  it('has cuisines defined', () => {
    expect(CUISINES.length).toBeGreaterThan(0);
    expect(CUISINES).toContain('Italian');
    expect(CUISINES).toContain('Japanese');
  });

  it('has seed recipes with required fields', () => {
    expect(SEED_RECIPES.length).toBeGreaterThanOrEqual(2);
    for (const r of SEED_RECIPES) {
      expect(r.id).toBeTruthy();
      expect(r.title).toBeTruthy();
      expect(r.ingredients.length).toBeGreaterThan(0);
      expect(r.steps.length).toBeGreaterThan(0);
      expect(r.isDraft).toBe(false);
    }
  });
});
