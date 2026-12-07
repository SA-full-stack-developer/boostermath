import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

for (const path of ['/', '/en/']) {
  test(`CA-08 has no accessibility issues at ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const { passes, violations } = await new AxeBuilder({ page }).withTags(RULES).analyze();
    expect(passes.length).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });
}
