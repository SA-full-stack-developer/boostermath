import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

for (const language of ['es', 'en']) {
  test(`CA-08 has no accessibility issues in ${language}`, async ({ page }) => {
    await page.goto('/');
    await page.locator(`button[lang="${language}"]`).click();
    await expect(page.locator(`button[lang="${language}"]`)).toHaveAttribute(
      'aria-current',
      'true',
    );
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const { passes, violations } = await new AxeBuilder({ page }).withTags(RULES).analyze();
    expect(passes.length).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });
}
