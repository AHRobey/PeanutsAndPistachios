import { useState, useEffect, useRef, useCallback } from 'react';
import * as db from '../lib/db';
import { SEED_RECIPES } from '../lib/constants';

/**
 * useRecipes — loads all recipes from IndexedDB, provides CRUD helpers,
 * and handles first-run seeding + localStorage migration.
 */
export function useRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Initial load
  useEffect(() => {
    (async () => {
      // Try migrating from old localStorage format first
      await db.migrateFromLocalStorage();

      let all = await db.getAllRecipes();

      // Seed on first run
      if (all.length === 0) {
        await db.importRecipes(SEED_RECIPES);
        all = SEED_RECIPES;
      }

      setRecipes(all);
      setLoaded(true);
    })();
  }, []);

  // Refresh from DB (call after mutations)
  const refresh = useCallback(async () => {
    const all = await db.getAllRecipes();
    setRecipes(all);
  }, []);

  const upsertRecipe = useCallback(async (recipe) => {
    await db.putRecipe(recipe);
    await refresh();
    return recipe;
  }, [refresh]);

  const removeRecipe = useCallback(async (id) => {
    await db.deleteRecipe(id);
    await refresh();
  }, [refresh]);

  const toggleFavorite = useCallback(async (id) => {
    const r = recipes.find((x) => x.id === id);
    if (!r) return;
    await db.putRecipe({ ...r, isFavorite: !r.isFavorite });
    await refresh();
  }, [recipes, refresh]);

  return { recipes, loaded, upsertRecipe, removeRecipe, toggleFavorite, refresh };
}

/**
 * useWakeLock — manages the Screen Wake Lock API.
 * Keeps the screen on during cook mode.
 */
export function useWakeLock() {
  const [isLocked, setIsLocked] = useState(false);
  const wakeLockRef = useRef(null);

  const request = useCallback(async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
        setIsLocked(true);
        wakeLockRef.current.addEventListener('release', () => {
          setIsLocked(false);
          wakeLockRef.current = null;
        });
      }
    } catch (e) {
      console.warn('Wake Lock request failed:', e);
      setIsLocked(false);
    }
  }, []);

  const release = useCallback(async () => {
    if (wakeLockRef.current) {
      await wakeLockRef.current.release();
      wakeLockRef.current = null;
      setIsLocked(false);
    }
  }, []);

  const toggle = useCallback(() => {
    if (isLocked) release();
    else request();
  }, [isLocked, request, release]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release();
      }
    };
  }, []);

  return { isLocked, toggle, request, release };
}

/**
 * useImageURL — loads an image blob URL for a recipe from IndexedDB.
 * Returns null while loading or if no image exists.
 */
export function useImageURL(recipeId, hasImage) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!hasImage || hasImage !== '__stored__') {
      setUrl(null);
      return;
    }

    let revoked = false;
    (async () => {
      const blobUrl = await db.getImage(recipeId);
      if (!revoked) setUrl(blobUrl);
    })();

    return () => {
      revoked = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [recipeId, hasImage]);

  return url;
}
