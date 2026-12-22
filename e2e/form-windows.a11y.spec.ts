import { expect } from '@playwright/test';
import { test } from './support/backup';
import { Language, WINDOWS } from './support/form-windows';
import { audit, dialog } from './support/own-list';
import { LANGUAGE_KEY, THEMES, useTheme } from './support/visual';

const LANGUAGES: Language[] = ['es', 'en'];
const WIDTHS = [360, 1280];

for (const width of WIDTHS) {
  for (const theme of THEMES) {
    for (const language of LANGUAGES) {
      for (const [name, { open }] of Object.entries(WINDOWS)) {
        test(`5a-14 the ${name} window passes the audit at ${width} px, ${theme}, ${language}`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 800 });
          await useTheme(page, theme);
          await page.addInitScript(
            ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
            [LANGUAGE_KEY, language],
          );
          await open(page, language);
          await expect(dialog(page)).toBeVisible();
          await audit(page, width);
        });
      }
    }
  }
}
