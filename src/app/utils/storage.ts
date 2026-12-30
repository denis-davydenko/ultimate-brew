import { RECIPE_KEY, SETTINGS_KEY, type Settings } from '../consts';

interface StoredValues {
  [SETTINGS_KEY]: Settings;
  [RECIPE_KEY]: number;
}

function read(key: keyof StoredValues): unknown {
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : null;
}

export function readRecipeId() {
  const id = read(RECIPE_KEY);
  return typeof id === 'number' ? id : null;
}

// Earlier versions persisted both input strings and numbers.
function quantity(value: unknown) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

export function readSettings(): Settings | null {
  const value = read(SETTINGS_KEY);
  if (
    !value ||
    typeof value !== 'object' ||
    !('coffee' in value) ||
    !('water' in value)
  )
    return null;
  const coffee = quantity(value.coffee);
  const water = quantity(value.water);
  return coffee === null || water === null ? null : { coffee, water };
}

export function saveToStorage<K extends keyof StoredValues>(
  key: K,
  item: StoredValues[K],
) {
  localStorage.setItem(key, JSON.stringify(item));
}
