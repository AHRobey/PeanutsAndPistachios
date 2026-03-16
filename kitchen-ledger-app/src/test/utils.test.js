import { describe, it, expect } from 'vitest';
import { scaleText, groupIngredients } from '../lib/utils';

describe('scaleText', () => {
  it('returns original text at 1x scale', () => {
    expect(scaleText('2 cups flour', 1)).toBe('2 cups flour');
  });

  it('doubles numeric values at 2x', () => {
    expect(scaleText('2 cups flour', 2)).toBe('4 cups flour');
  });

  it('halves numeric values at 0.5x', () => {
    expect(scaleText('2 cups flour', 0.5)).toBe('1 cups flour');
  });

  it('handles decimals', () => {
    expect(scaleText('1.5 tsp salt', 2)).toBe('3 tsp salt');
  });

  it('handles multiple numbers in one string', () => {
    expect(scaleText('2 cups flour and 1 tsp salt', 3)).toBe('6 cups flour and 3 tsp salt');
  });

  it('leaves text without numbers unchanged', () => {
    expect(scaleText('Salt to taste', 2)).toBe('Salt to taste');
  });

  it('shows one decimal place for non-integers', () => {
    expect(scaleText('1 cup milk', 0.5)).toBe('0.5 cup milk');
  });
});

describe('groupIngredients', () => {
  it('returns a single group for ungrouped ingredients', () => {
    const ings = [
      { id: 1, text: 'flour', group: '' },
      { id: 2, text: 'sugar', group: '' },
    ];
    const result = groupIngredients(ings);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('');
    expect(result[0].items).toHaveLength(2);
  });

  it('separates ingredients into named groups', () => {
    const ings = [
      { id: 1, text: 'pasta', group: '' },
      { id: 2, text: 'egg yolks', group: 'Sauce' },
      { id: 3, text: 'pecorino', group: 'Sauce' },
      { id: 4, text: 'scallions', group: 'Garnish' },
    ];
    const result = groupIngredients(ings);
    expect(result).toHaveLength(3);
    expect(result[0].name).toBe('');
    expect(result[0].items).toHaveLength(1);
    expect(result[1].name).toBe('Sauce');
    expect(result[1].items).toHaveLength(2);
    expect(result[2].name).toBe('Garnish');
    expect(result[2].items).toHaveLength(1);
  });

  it('preserves insertion order of groups', () => {
    const ings = [
      { id: 1, text: 'a', group: 'Filling' },
      { id: 2, text: 'b', group: 'Crust' },
      { id: 3, text: 'c', group: 'Filling' },
    ];
    const result = groupIngredients(ings);
    expect(result[0].name).toBe('Filling');
    expect(result[1].name).toBe('Crust');
    expect(result[0].items).toHaveLength(2);
  });

  it('handles empty array', () => {
    expect(groupIngredients([])).toEqual([]);
  });

  it('trims whitespace from group names', () => {
    const ings = [
      { id: 1, text: 'a', group: '  Sauce  ' },
      { id: 2, text: 'b', group: 'Sauce' },
    ];
    const result = groupIngredients(ings);
    expect(result).toHaveLength(1);
    expect(result[0].items).toHaveLength(2);
  });
});
