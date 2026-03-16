/**
 * Scale numeric values in ingredient text by a multiplier.
 * "2 cups flour" × 2 → "4 cups flour"
 */
export function scaleText(text, scale) {
  if (scale === 1) return text;
  return text.replace(/(\d+\.?\d*)/g, (match) => {
    const n = parseFloat(match) * scale;
    return n % 1 === 0 ? n.toString() : n.toFixed(1);
  });
}

/**
 * Group ingredients by their `group` field, preserving insertion order.
 * Returns [{ name: string, items: ingredient[] }, ...]
 */
export function groupIngredients(ingredients) {
  const groups = [];
  const map = {};
  for (const ing of ingredients) {
    const g = (ing.group || '').trim();
    if (!map[g]) {
      map[g] = [];
      groups.push(g);
    }
    map[g].push(ing);
  }
  return groups.map((g) => ({ name: g, items: map[g] }));
}
