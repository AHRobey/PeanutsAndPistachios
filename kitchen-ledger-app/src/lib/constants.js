export const CATEGORIES = [
  'Breakfast', 'Lunch', 'Dinner', 'Appetizer', 'Dessert',
  'Snack', 'Soup', 'Salad', 'Side Dish', 'Beverage', 'Bread', 'Sauce',
];

export const CUISINES = [
  'American', 'Asian', 'Chinese', 'Ethiopian', 'French', 'Greek',
  'Indian', 'Italian', 'Japanese', 'Korean', 'Latin American',
  'Mediterranean', 'Mexican', 'Middle Eastern', 'Thai', 'Vietnamese', 'Other',
];

export const GRADIENTS = [
  'linear-gradient(145deg,#1a1a2e,#16213e,#0f3460)',
  'linear-gradient(145deg,#2d132c,#801336,#c72c41)',
  'linear-gradient(145deg,#1b2838,#2a4858,#3a7563)',
  'linear-gradient(145deg,#3c1642,#086375,#1dd3b0)',
  'linear-gradient(145deg,#283618,#606c38,#dda15e)',
  'linear-gradient(145deg,#0b0c10,#1f2833,#c5c6c7)',
  'linear-gradient(145deg,#4a0e0e,#9b2335,#e8985e)',
  'linear-gradient(145deg,#1d3557,#457b9d,#a8dadc)',
];

export const ICONS = ['🍳','🥗','🍲','🍰','🥘','🍜','🥧','🍔','🥪','🍝','🫕','🥮','🍤','🧆'];

export const SEED_RECIPES = [
  {
    id: 'seed-1', title: 'Classic Pasta Carbonara', categories: ['Dinner'],
    cuisine: 'Italian', servings: 4, prepTime: 10, cookTime: 20, image: null,
    colorIdx: 6, iconIdx: 9,
    ingredients: [
      { id: 1, text: '400g spaghetti', group: '' },
      { id: 2, text: '200g pancetta, diced', group: '' },
      { id: 3, text: '4 large egg yolks', group: 'Sauce' },
      { id: 4, text: '1 cup Pecorino Romano, grated', group: 'Sauce' },
      { id: 5, text: 'Freshly cracked black pepper', group: 'Sauce' },
      { id: 6, text: 'Salt for pasta water', group: '' },
    ],
    steps: [
      { id: 1, text: 'Bring a large pot of salted water to boil', parallel: null, timer: null },
      { id: 2, text: 'While water heats: dice pancetta and cook in a skillet over medium heat until crispy', parallel: 'While water heats', timer: 8 },
      { id: 3, text: 'While pancetta cooks: whisk egg yolks, Pecorino, and pepper', parallel: 'While pancetta cooks', timer: null },
      { id: 4, text: 'Cook pasta until al dente', parallel: null, timer: 10 },
      { id: 5, text: 'Reserve 1 cup pasta water, then drain', parallel: null, timer: null },
      { id: 6, text: 'Remove skillet from heat, add pasta to pancetta, toss', parallel: null, timer: null },
      { id: 7, text: 'Add egg mixture, toss vigorously — residual heat makes creamy sauce', parallel: null, timer: null },
      { id: 8, text: 'Serve with extra Pecorino and pepper', parallel: null, timer: null },
    ],
    notes: 'Work quickly off heat so eggs emulsify rather than scramble.',
    createdAt: Date.now() - 100000, isFavorite: true, isDraft: false,
  },
  {
    id: 'seed-2', title: 'Miso Glazed Salmon', categories: ['Dinner', 'Lunch'],
    cuisine: 'Japanese', servings: 2, prepTime: 5, cookTime: 12, image: null,
    colorIdx: 3, iconIdx: 12,
    ingredients: [
      { id: 1, text: '2 salmon fillets', group: '' },
      { id: 2, text: '3 tbsp white miso paste', group: 'Glaze' },
      { id: 3, text: '1 tbsp mirin', group: 'Glaze' },
      { id: 4, text: '1 tbsp sake', group: 'Glaze' },
      { id: 5, text: '1 tsp sesame oil', group: 'Glaze' },
      { id: 6, text: 'Steamed rice', group: 'Serving' },
      { id: 7, text: 'Scallions and sesame seeds', group: 'Serving' },
    ],
    steps: [
      { id: 1, text: 'Preheat broiler to high. Mix miso, mirin, sake, sesame oil', parallel: null, timer: null },
      { id: 2, text: 'While broiler preheats: pat salmon dry, coat with miso mixture', parallel: 'While broiler heats', timer: null },
      { id: 3, text: 'Broil 4–5 inches from heat until glaze caramelizes', parallel: null, timer: 5 },
      { id: 4, text: 'While salmon broils: prepare rice and slice scallions', parallel: 'While salmon broils', timer: null },
      { id: 5, text: 'Serve over rice, garnish with scallions and sesame seeds', parallel: null, timer: null },
    ],
    notes: 'Marinating overnight intensifies the flavor.',
    createdAt: Date.now() - 200000, isFavorite: false, isDraft: false,
  },
];

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function emptyRecipe() {
  return {
    id: generateId(),
    title: '',
    categories: [],
    cuisine: '',
    servings: 4,
    prepTime: 0,
    cookTime: 0,
    image: null,
    colorIdx: Math.floor(Math.random() * GRADIENTS.length),
    iconIdx: Math.floor(Math.random() * ICONS.length),
    ingredients: [{ id: 1, text: '', group: '' }],
    steps: [{ id: 1, text: '', parallel: null, timer: null }],
    notes: '',
    createdAt: Date.now(),
    isFavorite: false,
    isDraft: true,
  };
}
