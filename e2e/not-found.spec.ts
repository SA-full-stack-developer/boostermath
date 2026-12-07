import { expect, test } from '@playwright/test';

const SPANISH = { lang: 'es', heading: 'Página no encontrada', link: 'Ir a la portada' };
const ENGLISH = { lang: 'en', heading: 'Page not found', link: 'Go to the home page' };

for (const { path, lang, heading, link } of [
  { path: '/nope', ...SPANISH },
  { path: '/nope/deeper/', ...SPANISH },
  { path: '/en/', ...SPANISH },
  { path: '/nope', ...ENGLISH },
]) {
  test(`CA-10 warns at ${path} in ${lang} and links to the home`, async ({ page }) => {
    await page.goto('/');
    await page.locator(`button[lang="${lang}"]`).click();
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await page.getByRole('link', { name: link }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('BoosterMath');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
}
