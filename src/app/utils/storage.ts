import { RECIPE_KEY, SETTINGS_KEY, type Settings } from '../consts';

interface StoredValues {
  [SETTINGS_KEY]: Settings;
  [RECIPE_KEY]: number;
}

export function getFromStorage<K extends keyof StoredValues>(
  key: K,
): StoredValues[K] | null {
  const item = localStorage.getItem(key);

  return item && item.length ? JSON.parse(item) : null;
}

export function saveToStorage<K extends keyof StoredValues>(
  key: K,
  item: StoredValues[K],
) {
  localStorage.setItem(key, JSON.stringify(item));
}
