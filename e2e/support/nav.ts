import { Page, expect } from '@playwright/test';

const DESKTOP_WIDTH = 1024;
const MORE_NAME = /^(Más|More)$/;

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1280) < DESKTOP_WIDTH;

export const mainNav = (page: Page) => page.getByRole('navigation', { name: /^(Principal|Main)$/ });

export const tab = (page: Page, name: 'Juegos' | 'Más') =>
  name === 'Más'
    ? mainNav(page).getByRole('button', { name: MORE_NAME })
    : mainNav(page).locator('button[aria-controls="panel-games"]');

export const panel = (page: Page, name: 'Juegos' | 'Más') =>
  name === 'Más' ? page.getByRole('dialog', { name: MORE_NAME }) : page.locator('#panel-games');

export const openPanel = async (page: Page, name: 'Juegos' | 'Más') => {
  const button = tab(page, name);
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(panel(page, name)).toBeVisible();
};

export const closePanel = async (page: Page, name: 'Juegos' | 'Más') => {
  const button = tab(page, name);
  if ((await button.getAttribute('aria-expanded')) !== 'true') return;
  await panel(page, name)
    .getByRole('button', { name: /^(Cerrar|Close)$/ })
    .click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
};

export const navLink = async (page: Page, name: string | RegExp) => {
  const exact = typeof name === 'string';
  const inBar = mainNav(page).getByRole('link', { name, exact });
  if (await inBar.first().isVisible()) return inBar.first();
  await openPanel(page, 'Más');
  return panel(page, 'Más').getByRole('link', { name, exact });
};

export const openTools = async (page: Page) => {
  await openPanel(page, 'Más');
  await panel(page, 'Más')
    .getByRole('button', { name: /^(Herramientas|Tools)$/ })
    .click();
};

export const openRates = async (page: Page) => {
  const summary = page.locator('summary').filter({ hasText: /^(Tipos de cambio|Exchange rates)/ });
  const rates = page.locator('details').filter({ has: summary });
  if ((await rates.getAttribute('open')) === null) await summary.click();
  await expect(rates).toHaveAttribute('open');
};

const LANGUAGE_NAMES = { es: /^ES$/, en: /^EN$/ };
const LANGUAGES_NAME = /^(Idioma|Language)$/;

export const languageButton = (page: Page, language: 'es' | 'en') =>
  isMobile(page)
    ? page
        .locator('dialog')
        .getByRole('button', { name: LANGUAGE_NAMES[language], includeHidden: true })
    : page
        .getByRole('banner')
        .getByRole('button', { name: LANGUAGE_NAMES[language], includeHidden: true });

export const languageGroup = (page: Page) =>
  isMobile(page)
    ? page.locator('dialog').getByRole('group', { name: LANGUAGES_NAME, includeHidden: true })
    : page.getByRole('banner').getByRole('group', { name: LANGUAGES_NAME });

export const openLanguages = (page: Page) =>
  languageGroup(page).getByRole('button', { name: LANGUAGES_NAME }).click();

export const chooseLanguage = async (page: Page, language: 'es' | 'en') => {
  if (isMobile(page)) {
    await openPanel(page, 'Más');
    await openLanguages(page);
    await languageButton(page, language).click();
    await closePanel(page, 'Más');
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
    await openPanel(page, 'Más');
    await themeButton(page).click();
    await closePanel(page, 'Más');
  } else {
    await themeButton(page).click();
  }
};
