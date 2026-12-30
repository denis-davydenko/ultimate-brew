import { expect, test } from '@playwright/test';

const recipes = {
  'The Ultimate V60': [5, 5, 35, 30, 5, 30, 5, 15],
  '4:6 by Tetsu Kasuya': [5, 40, 5, 40, 5, 40, 5, 40, 5, 15],
};

for (const [name, durations] of Object.entries(recipes)) {
  test(`${name}: cancel, restart and complete brew`, async ({ page }) => {
    const start = new Date('2026-01-01T00:00:00Z');
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 1000));
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const brew = page.getByRole('button', { name: 'Brew!' });
    const active = page.locator('.step--active');

    await page.locator('select').selectOption({ label: name });
    await brew.click();
    await page.clock.fastForward(1000);
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(active).toHaveCount(0);
    await page.clock.fastForward(1000);

    await brew.click();
    await expect(page.locator('.step')).toHaveCount(durations.length);

    for (const [index, seconds] of durations.entries()) {
      await expect(page.locator('.step').nth(index)).toHaveClass(
        /\bstep--active\b/,
      );
      await page.clock.fastForward(seconds * 1000 - 20);
      const progress = await active.evaluate((element) =>
        Number(element.style.getPropertyValue('--step-progress')),
      );
      expect(progress).toBeGreaterThan(0.99);
      await page.clock.fastForward(40);
    }

    await expect(brew).toBeVisible();
    await expect(active).toHaveCount(0);
    await page.clock.fastForward(1000);
  });
}
