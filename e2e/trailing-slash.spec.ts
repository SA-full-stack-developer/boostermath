import { expect, test } from '@playwright/test';

test('CA-05 keeps /en/ on direct load, navigation and reload', async ({ page }) => {
  await page.goto('/en/');
  await expect(page).toHaveURL(/\/en\/$/);

  await page.goto('/');
  const link = page.getByRole('link', { name: 'English' });
  await expect(link).toHaveAttribute('href', '/en/');
  await page.evaluate(() => document.documentElement.setAttribute('data-kept', 'yes'));
  await link.click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-kept', 'yes');

  await page.reload();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).not.toHaveAttribute('data-kept');
});
