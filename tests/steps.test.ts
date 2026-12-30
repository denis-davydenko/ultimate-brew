import { expect, test, vi } from 'vitest';
import { get } from 'svelte/store';
import { selectedRecipeId } from '../src/app/store/recipeStore';
import { settings } from '../src/app/store/settingsStore';
import { steps } from '../src/app/store/stepsStore';

vi.mock('../src/app/utils/audio', () => ({ playSound: vi.fn() }));
vi.hoisted(() => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
});

test('real stores scale steps, accumulate pours and recalculate on recipe or water changes', () => {
  selectedRecipeId.set(1);
  settings.updateWater(500);

  let computed = get(steps);
  expect(computed).toHaveLength(8);
  expect(computed[0]).toMatchObject({
    amount: 60,
    amountAfter: 60,
    durationAfter: 5,
  });
  expect(computed[0].message).toContain('60.0');
  expect(computed[1]).toMatchObject({
    amount: 0,
    amountAfter: 60,
    durationAfter: 10,
  });
  expect(computed[3]).toMatchObject({
    amount: 240,
    amountAfter: 300,
    durationAfter: 75,
  });
  expect(computed[3].message).toContain('240.0');
  expect(computed.at(-1)?.amountAfter).toBeCloseTo(500);
  expect(computed.at(-1)?.durationAfter).toBe(130);

  selectedRecipeId.set(2);
  settings.updateWater(250);

  computed = get(steps);
  expect(computed).toHaveLength(10);
  expect(computed[0]).toMatchObject({
    amount: 50,
    amountAfter: 50,
    durationAfter: 5,
  });
  expect(computed[0].message).toContain('50.0');
  expect(computed.at(-1)?.amountAfter).toBeCloseTo(250);
});
