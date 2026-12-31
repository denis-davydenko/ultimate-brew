import { expect, test } from '@playwright/test';

test('first step keeps its height when activated at 390x844', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready);
  const firstStep = page.locator('.step').first();
  const idleHeight = await firstStep.evaluate(
    (element) => element.getBoundingClientRect().height,
  );
  await page.getByRole('button', { name: 'Brew!' }).click();
  await expect(firstStep).toHaveClass(/\bstep--active\b/);
  await page.evaluate(() => document.fonts.ready);
  const activeHeight = await firstStep.evaluate(
    (element) => element.getBoundingClientRect().height,
  );
  expect(activeHeight).toBe(idleHeight);
});
