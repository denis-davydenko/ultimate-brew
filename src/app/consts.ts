export type Quantity = string | number;
export interface Settings {
  water: Quantity;
  coffee: Quantity;
}

export const DEFAULT_SETTINGS: Settings = { coffee: 18, water: 305 };

export const SETTINGS_KEY = 'settings';

export const RECIPE_KEY = 'recipe';

export const RATIO = 1 / 16.666667;

export const ONE_SEC = 1000;

export const AMOUNT_PLACEHOLDER = '{amount}';
