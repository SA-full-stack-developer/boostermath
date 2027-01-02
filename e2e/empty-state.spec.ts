import { Page, expect } from '@playwright/test';
import { openSeeded, test } from './support/backup';
import { NARROW_WIDTHS, expectFits, expectTapTarget, useWideFont } from './support/fit';
import { EMPTY_SCREENS } from './support/empty';
import { chooseLanguage } from './support/nav';
import { button, dialog } from './support/own-list';
import { library } from './support/packs';

const block = (page: Page, language: 'es' | 'en' = 'es') =>
  page
    .getByRole('main')
    .getByRole('region', { name: language === 'es' ? 'Sobre vacío' : 'Empty pack' });
const steps = (page: Page, language: 'es' | 'en' = 'es') =>
  block(page, language).getByRole('listitem');
const action = (page: Page, role: 'link' | 'button', name: string) =>
  block(page).getByRole(role, { name, exact: true });

for (const screen of EMPTY_SCREENS) {
  test(`4a-9 ${screen.name} shows the empty pack, three steps and its action`, async ({ page }) => {
    await screen.open(page);
    await expect(block(page)).toBeVisible();
    await expect(block(page).getByRole('heading', { level: 2 })).toHaveText('Sobre vacío');
    await expect(block(page)).toContainText(screen.message);
    await expect(block(page).getByRole('list')).toHaveCount(1);
    await expect(steps(page)).toHaveCount(3);
    await expect(steps(page).first()).toContainText(screen.firstStep);
    await expectTapTarget(action(page, screen.role, screen.action));
    await action(page, screen.role, screen.action).click();
    await screen.expectDone(page);
  });

  for (const language of ['es', 'en'] as const) {
    for (const width of NARROW_WIDTHS) {
      test(`${screen.name} fits a wide system font in ${language} at ${width} px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await screen.open(page);
        await expect(block(page)).toBeVisible();
        await chooseLanguage(page, language);
        await expect(page.locator('html')).toHaveAttribute('lang', language);
        await useWideFont(page);
        await expectFits(page, width, [block(page, language), steps(page, language)]);
      });
    }
  }
}

test('4a-9 the home without games has a single new game button', async ({ page }) => {
  await openSeeded(page, '/', library({ games: [], expansions: [], hiddenGames: ['pokemon'] }));
  await expect(button(page, 'Nuevo juego')).toHaveCount(1);
  await button(page, 'Nuevo juego').click();
  await expect(dialog(page)).toHaveAccessibleName('Nuevo juego');
});
