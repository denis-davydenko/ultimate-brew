import { expect, test } from 'vitest';
import { RECIPES } from '../src/app/recipes';
import { AMOUNT_PLACEHOLDER } from '../src/app/consts';

test('recipe ids are unique', () => {
  expect(new Set(RECIPES.map((recipe) => recipe.id)).size).toBe(RECIPES.length);
});

for (const recipe of RECIPES) {
  test(`${recipe.name} has a valid ratio and steps`, () => {
    expect(Number.isFinite(recipe.ratio)).toBe(true);
    expect(recipe.ratio).toBeGreaterThan(0);

    let waterPercent = 0;
    for (const step of recipe.steps) {
      expect(Number.isFinite(step.duration)).toBe(true);
      expect(step.duration).toBeGreaterThan(0);
      expect(Number.isFinite(step.valuePercentOnStep)).toBe(true);
      expect(step.valuePercentOnStep).toBeGreaterThanOrEqual(0);
      if (step.valuePercentOnStep > 0) {
        expect(step.message).toContain(AMOUNT_PLACEHOLDER);
      }
      waterPercent += step.valuePercentOnStep;
    }

    expect(waterPercent).toBeCloseTo(100);
  });
}
