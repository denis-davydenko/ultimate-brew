import { expect, test } from '@playwright/test';

test('selected recipe and amounts survive reload', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await page.locator('select').selectOption({ label: '4:6 by Tetsu Kasuya' });
  await page.locator('#coffee').fill('22');
  await expect(page.locator('#water')).toHaveValue('330');

  await page.reload({ waitUntil: 'domcontentloaded' });

  await expect(page.locator('select option:checked')).toHaveText(
    '4:6 by Tetsu Kasuya',
  );
  await expect(page.locator('#coffee')).toHaveValue('22');
  await expect(page.locator('#water')).toHaveValue('330');
});
