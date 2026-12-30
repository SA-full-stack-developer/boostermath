import { Page, expect } from '@playwright/test';

export const filtersToggle = (page: Page) =>
  page.getByRole('main').getByRole('button', { name: /^(Filtros|Filters)/ });

export const filtersDialog = (page: Page) => page.locator('#product-filter-dialog');

export const openFilters = async (page: Page) => {
  await filtersToggle(page).click();
  await expect(filtersDialog(page)).toBeVisible();
  const closed = filtersDialog(page).locator('details:not([open]) > summary');
  while (await closed.count()) await closed.first().click();
};

export const closeFilters = async (page: Page) => {
  await filtersDialog(page)
    .getByRole('button', { name: /^(Cerrar|Close)$/ })
    .click();
  await expect(filtersDialog(page)).toBeHidden();
};
