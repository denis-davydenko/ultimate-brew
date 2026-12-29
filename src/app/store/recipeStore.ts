import { writable, derived } from 'svelte/store';
import { RECIPES } from '../recipes';
import { RECIPE_KEY } from '../consts';
import { readRecipeId, saveToStorage } from '../utils';

const recipeId = readRecipeId() || RECIPES[0].id;

const selectedRecipeId = writable(recipeId);

selectedRecipeId.subscribe((selected) => saveToStorage(RECIPE_KEY, selected));

const selectedRecipe = derived([selectedRecipeId], ([$selectedRecipeId]) => {
  return RECIPES.find((r) => r.id === $selectedRecipeId) || null;
});

export { selectedRecipeId, selectedRecipe };
