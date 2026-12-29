import { expect, test, vi } from 'vitest';
import { get } from 'svelte/store';
import { settings } from '../src/app/store/settingsStore';
import { selectedRecipeId } from '../src/app/store/recipeStore';
import { steps } from '../src/app/store/stepsStore';

vi.mock('../src/app/utils/audio', () => ({ playSound: vi.fn() }));
vi.hoisted(() => {
  const data = new Map([['settings', '{"coffee":"15","water":"250.0"}']]);
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
});

test('legacy settings become numbers, including after changing recipe and editing either amount', () => {
  expect(get(settings)).toEqual({ coffee: 15, water: 250 });
  expect(localStorage.getItem('settings')).toBe(JSON.stringify(get(settings)));
  selectedRecipeId.set(2);
  expect(get(settings)).toEqual({ coffee: 15, water: 225 });
  settings.updateCoffee(15.5);
  expect(get(settings)).toEqual({ coffee: 15.5, water: 232.5 });
  settings.updateWater(250);
  expect(get(settings)).toEqual({ coffee: 16.7, water: 250 });
  expect(get(steps)[0].amount).toBe(50);
});
