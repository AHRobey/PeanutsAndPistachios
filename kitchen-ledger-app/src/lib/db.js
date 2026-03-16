/**
 * Kitchen Ledger — IndexedDB storage layer
 *
 * Two object stores:
 *   - recipes: JSON recipe objects (image field stores a key into the images store, not raw data)
 *   - images:  binary Blob objects keyed by recipe ID
 *
 * This separation means recipe list queries stay fast even with hundreds of
 * high-res photos, and image blobs are loaded on-demand only when viewing a recipe.
 */
import { openDB } from 'idb';

const DB_NAME = 'kitchen-ledger';
const DB_VERSION = 1;

let dbPromise = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('recipes')) {
          const store = db.createObjectStore('recipes', { keyPath: 'id' });
          store.createIndex('isDraft', 'isDraft');
          store.createIndex('createdAt', 'createdAt');
        }
        if (!db.objectStoreNames.contains('images')) {
          db.createObjectStore('images'); // key = recipe ID
        }
      },
    });
  }
  return dbPromise;
}

// ─── Recipes ───

export async function getAllRecipes() {
  const db = await getDB();
  return db.getAll('recipes');
}

export async function getRecipe(id) {
  const db = await getDB();
  return db.get('recipes', id);
}

export async function putRecipe(recipe) {
  const db = await getDB();
  // Strip image blob data from the recipe object before storing —
  // if recipe.image is a data URL or blob URL, store it separately
  const toStore = { ...recipe };

  if (recipe.image && typeof recipe.image === 'string' && recipe.image.startsWith('data:')) {
    // Convert data URL to Blob and store separately
    const blob = dataURLtoBlob(recipe.image);
    await db.put('images', blob, recipe.id);
    toStore.image = '__stored__'; // sentinel value
  }

  await db.put('recipes', toStore);
  return toStore;
}

export async function deleteRecipe(id) {
  const db = await getDB();
  const tx = db.transaction(['recipes', 'images'], 'readwrite');
  await tx.objectStore('recipes').delete(id);
  await tx.objectStore('images').delete(id);
  await tx.done;
}

// ─── Images ───

export async function getImage(recipeId) {
  const db = await getDB();
  const blob = await db.get('images', recipeId);
  if (!blob) return null;
  return URL.createObjectURL(blob);
}

export async function putImage(recipeId, blob) {
  const db = await getDB();
  await db.put('images', blob, recipeId);
}

export async function deleteImage(recipeId) {
  const db = await getDB();
  await db.delete('images', recipeId);
}

// ─── Bulk operations ───

export async function importRecipes(recipes) {
  const db = await getDB();
  const tx = db.transaction('recipes', 'readwrite');
  for (const r of recipes) {
    await tx.store.put(r);
  }
  await tx.done;
}

export async function getRecipeCount() {
  const db = await getDB();
  return db.count('recipes');
}

// ─── Helpers ───

function dataURLtoBlob(dataURL) {
  const [header, data] = dataURL.split(',');
  const mime = header.match(/:(.*?);/)[1];
  const binary = atob(data);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return new Blob([array], { type: mime });
}

/**
 * Migrate from localStorage (v3 format) to IndexedDB.
 * Call once on first load to preserve existing data.
 */
export async function migrateFromLocalStorage() {
  try {
    const raw = localStorage.getItem('kitchen-ledger-v3');
    if (!raw) return false;

    const recipes = JSON.parse(raw);
    if (!Array.isArray(recipes) || recipes.length === 0) return false;

    const count = await getRecipeCount();
    if (count > 0) return false; // already have data, don't overwrite

    for (const r of recipes) {
      await putRecipe(r);
    }

    // Clear old storage after successful migration
    localStorage.removeItem('kitchen-ledger-v3');
    return true;
  } catch (e) {
    console.warn('Migration from localStorage failed:', e);
    return false;
  }
}
