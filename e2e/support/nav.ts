import { Page, expect } from '@playwright/test';

const DESKTOP_WIDTH = 1024;
const MORE_NAME = /^(Más|More)$/;

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1280) < DESKTOP_WIDTH;

export const mainNav = (page: Page) => page.getByRole('navigation', { name: /^(Principal|Main)$/ });

export const moreTab = (page: Page) => mainNav(page).getByRole('button', { name: MORE_NAME });

export const morePanel = (page: Page) => page.getByRole('dialog', { name: MORE_NAME });

export const openMore = async (page: Page) => {
  const button = moreTab(page);
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(morePanel(page)).toBeVisible();
};

export const closeMore = async (page: Page) => {
  const button = moreTab(page);
  if ((await button.getAttribute('aria-expanded')) !== 'true') return;
  if (isMobile(page))
    await morePanel(page)
      .getByRole('button', { name: /^(Cerrar|Close)$/ })
      .click();
  else await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
};

export const navLink = async (page: Page, name: string | RegExp) => {
  const exact = typeof name === 'string';
  const inBar = mainNav(page).getByRole('link', { name, exact });
  if (await inBar.first().isVisible()) return inBar.first();
  await openMore(page);
  return morePanel(page).getByRole('link', { name, exact });
};

export const openTools = async (page: Page) => {
  await openMore(page);
  await morePanel(page)
    .getByRole('link', { name: /^(Herramientas|Tools)$/ })
    .click();
  await expect(page).toHaveURL(/\/tools$/);
};

export const openRates = async (page: Page) => {
  await expect(
    page.getByRole('heading', { level: 3, name: /^(Tipos de cambio|Exchange rates)/ }),
  ).toBeVisible();
};

const LANGUAGE_NAMES = { es: /^ES$/, en: /^EN$/ };
const LANGUAGES_NAME = /^(Idioma|Language)$/;

export const languageButton = (page: Page, language: 'es' | 'en') =>
  isMobile(page)
    ? page
        .locator('dialog')
        .getByRole('button', { name: LANGUAGE_NAMES[language], includeHidden: true })
    : languageGroup(page).getByRole('button', {
        name: LANGUAGE_NAMES[language],
        includeHidden: true,
      });

export const languageGroup = (page: Page) =>
  isMobile(page)
    ? page.locator('dialog').getByRole('group', { name: LANGUAGES_NAME, includeHidden: true })
    : page.getByRole('banner').getByRole('group', { name: LANGUAGES_NAME });

export const openLanguages = (page: Page) =>
  languageGroup(page).getByRole('button', { name: LANGUAGES_NAME }).click();

export const chooseLanguage = async (page: Page, language: 'es' | 'en') => {
  if (isMobile(page)) {
    await openMore(page);
    await openLanguages(page);
    await languageButton(page, language).click();
    await closeMore(page);
  } else {
    await openLanguages(page);
    await languageButton(page, language).click();
  }
};

export const themeButton = (page: Page) =>
  isMobile(page)
    ? page.locator('dialog').getByRole('button', { name: /^(Tema oscuro|Dark theme)$/ })
    : page.getByRole('banner').getByRole('button', { name: /^(Tema oscuro|Dark theme)$/ });

export const chooseTheme = async (page: Page) => {
  if (isMobile(page)) {
    await openMore(page);
    await themeButton(page).click();
    await closeMore(page);
  } else {
    await themeButton(page).click();
  }
};
