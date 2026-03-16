# 🍳 Kitchen Ledger

A personal recipe organizer built with React + Vite. Features cook mode with step timers, critical-path directions, ingredient groups, serving scaler, and full offline support as a PWA.

## Architecture

```
src/
├── main.jsx                  # Entry point
├── App.jsx                   # Root component, view routing
├── components/
│   ├── UI.jsx                # Shared components (RecipeImage, StepTimer, ChipSelect, etc.)
│   ├── HomeView.jsx          # Recipe list, search, filters, tabs
│   ├── RecipeEditor.jsx      # 4-step wizard with ingredient groups
│   └── RecipeDetail.jsx      # Recipe view + Cook Mode
├── hooks/
│   └── useRecipes.js         # IndexedDB CRUD hook, Wake Lock hook, image URL hook
├── lib/
│   ├── db.js                 # IndexedDB layer (idb wrapper) — recipes + image blobs
│   ├── constants.js          # Categories, cuisines, seed data, helpers
│   └── utils.js              # scaleText, groupIngredients
└── styles/
    └── index.css             # Global CSS, design tokens, animations
```

### Storage: IndexedDB (via `idb`)

Recipes and images are stored in two separate IndexedDB object stores:

- **`recipes`** — JSON objects with all recipe data. Image field stores a sentinel `"__stored__"` value.
- **`images`** — Binary `Blob` objects keyed by recipe ID.

This separation means listing 500 recipes is instant (no image data in the query), and photos are loaded on-demand only when viewing a specific recipe. IndexedDB has no practical size limit on most browsers (~hundreds of MB to GB), so even with high-res photos for every recipe, you won't run into storage issues.

The app also auto-migrates from the old `localStorage` format if you used the previous single-file version.

### Offline: Service Worker (via `vite-plugin-pwa`)

The Vite PWA plugin generates a Workbox service worker that:
- Pre-caches all app assets (JS, CSS, HTML, icons)
- Caches Google Fonts with a CacheFirst strategy
- Enables full offline functionality after the first visit
- Auto-updates when you deploy a new version

---

## Deploy to GitHub Pages

### Option A: Automatic (recommended)

The included GitHub Actions workflow builds and deploys automatically on every push to `main`.

1. **Create a GitHub repo**
   - Go to [github.com/new](https://github.com/new)
   - Name it `kitchen-ledger`, set to **Public**, click Create

2. **Push the code**
   ```bash
   cd kitchen-ledger-app
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/kitchen-ledger.git
   git push -u origin main
   ```

3. **Enable Pages**
   - Go to repo **Settings → Pages**
   - Under "Source", select **GitHub Actions**
   - The workflow will run automatically and deploy to:
     ```
     https://YOUR-USERNAME.github.io/kitchen-ledger/
     ```

### Option B: Manual deploy

```bash
npm install
npm run build
# Upload the contents of the `dist/` folder to any static host
```

---

## Add to iPhone Home Screen

1. Open your GitHub Pages URL in **Safari** on your iPhone
2. Tap the **Share** button (□↑)
3. Tap **"Add to Home Screen"**
4. Name it and tap **Add**

It launches full-screen like a native app. All data stays on your device in IndexedDB, and the service worker means it works even without an internet connection.

---

## Local Development

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`. Hot module replacement is enabled — changes appear instantly.

---

## Features

- **Guided recipe creation** — 4-step wizard with auto-saving drafts
- **Ingredient groups** — organize by part (Sauce, Filling, Topping, etc.)
- **Multi-category tagging** — a recipe can be Dinner + Appetizer, etc.
- **Cuisine classification** — Italian, Japanese, Mexican, and more
- **Critical path directions** — mark parallel steps to minimize total cook time
- **Cook Mode** — distraction-free step-by-step view with large text
- **Step timers** — built-in countdown timers on any timed step
- **Screen wake lock** — keeps your phone screen on while cooking
- **Serving scaler** — 0.5×, 1×, 2×, 3× ingredient scaling
- **Ingredient checklist** — tap to cross off as you go
- **Search** — find recipes by name, ingredient, category, or cuisine
- **Favorites** — heart your best recipes for quick filtering
- **IndexedDB storage** — handles 500+ recipes with photos, no size issues
- **Full offline support** — works without internet after first load
- **PWA** — installable on iOS, Android, and desktop
- **Auto-migration** — preserves data from the old localStorage version

## Tech Stack

- **React 18** — UI
- **Vite 6** — build tooling, HMR
- **idb** — IndexedDB wrapper (async, promise-based)
- **vite-plugin-pwa** — service worker generation via Workbox
- **Google Fonts** — Instrument Serif, Outfit, JetBrains Mono

---

## Future: Productization Path

If you wanted to turn this into a multi-user product, the natural next steps would be:

1. **Supabase or Firebase** — cloud database + auth for cross-device sync and sharing
2. **Image CDN** — move photos from IndexedDB to S3/Cloudflare R2 with signed URLs
3. **Recipe import** — paste a URL and auto-extract ingredients/steps
4. **Meal planning** — weekly calendar view pulling from your recipe library
5. **Shopping list** — auto-generate from selected recipes, merged and deduped
