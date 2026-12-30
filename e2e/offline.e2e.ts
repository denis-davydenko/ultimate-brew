import { expect, test } from '@playwright/test';

test('loads and brews offline after the first visit', async ({
  page,
  context,
}) => {
  const start = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((resolve) => {
        navigator.serviceWorker.addEventListener(
          'controllerchange',
          () => resolve(),
          { once: true },
        );
      });
    }
  });

  await context.setOffline(true);
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response?.fromServiceWorker()).toBe(true);

  await page.getByRole('button', { name: 'Brew!' }).click();
  await expect(page.locator('.step')).toHaveCount(8);
  await expect(page.locator('.step').first()).toHaveClass(/step--active/);
  await page.clock.fastForward(5001);
  await expect(page.locator('.step').nth(1)).toHaveClass(/step--active/);
});
