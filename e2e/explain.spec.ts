import { expect, test } from '@playwright/test';

test('AC11 AC12 explains the price per booster and dates the home in English', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.getByRole('button', { name: 'English' }).click();

  const main = page.getByRole('main');
  await expect(main).toContainText('The price per booster is what each booster');
  await expect(main).toContainText('Updated on');
  await expect(main.locator('time[data-updated]')).toHaveAttribute(
    'datetime',
    /^\d{4}-\d{2}-\d{2}$/,
  );
  await expect(main.getByRole('heading', { level: 2 })).toHaveText([
    'What the verdict means',
    'Limits',
    'Choose a game',
  ]);
  await main.getByRole('link', { name: 'How it is calculated, in detail' }).click();
  await expect(page).toHaveURL('/metodologia');
});
