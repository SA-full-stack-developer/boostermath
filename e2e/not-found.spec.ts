import { expect, test } from '@playwright/test';

const CASES = [
  {
    path: '/nope',
    lang: 'es',
    heading: 'Página no encontrada',
    link: 'Ir a la portada',
    home: '/',
  },
  {
    path: '/nope/deeper/',
    lang: 'es',
    heading: 'Página no encontrada',
    link: 'Ir a la portada',
    home: '/',
  },
  {
    path: '/en/nope',
    lang: 'en',
    heading: 'Page not found',
    link: 'Go to the home page',
    home: '/en/',
  },
];

for (const { path, lang, heading, link, home } of CASES) {
  test(`CA-10 warns at ${path} and links to the home`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await page.getByRole('link', { name: link }).click();
    await expect(page).toHaveURL(new RegExp(`:\\d+${home}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('BoosterMath');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
}
