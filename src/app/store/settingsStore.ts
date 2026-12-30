import { writable } from 'svelte/store';
import { RATIO, DEFAULT_SETTINGS, SETTINGS_KEY } from '../consts';
import { selectedRecipe } from './recipeStore';
import { readSettings, saveToStorage } from '../utils';

function createSettings() {
  const initial = readSettings() ?? DEFAULT_SETTINGS;
  const { subscribe, set, update } = writable(initial);
  let ratio = RATIO;

  function fromCoffee(coffee: number) {
    return { coffee, water: Number((coffee / ratio).toFixed(1)) };
  }

  selectedRecipe.subscribe((recipe) => {
    if (!recipe) return;
    ratio = recipe.ratio;
    update(({ coffee }) => fromCoffee(coffee));
  });

  return {
    subscribe,
    updateCoffee(coffee: number) {
      set(fromCoffee(coffee));
    },
    updateWater(water: number) {
      set({ water, coffee: Number((water * ratio).toFixed(1)) });
    },
  };
}

export const settings = createSettings();

settings.subscribe((value) => saveToStorage(SETTINGS_KEY, value));
