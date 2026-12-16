import { Locator, Page, expect } from '@playwright/test';
import {
  breakStorage,
  button,
  dialog,
  heading,
  ownListTest,
  rows,
  seed,
  stored,
} from './support/own-list';

const KEY = 'boostermath.v2.calendar';
const FILE = '**/data/calendario.json';
const CATALOG = [
  { d: '2026-11-06', t: 'Dominio Delta', c: '#0f766e' },
  { d: '2026-11-06', t: 'Caja especial', c: '#b91c1c' },
  { d: '2027-01-15', t: 'Salida de enero' },
];
const OWN = { id: 'm1', date: '2026-11-09', title: 'Recoger reserva', color: '#7c3aed' };
const HIDDEN = 's|2026-11-06|Caja especial';

const test = ownListTest(FILE, CATALOG);
// Chromium orders the date input segments by the browser process language, not by `locale`:
// `--lang` sets it on Windows and `LANGUAGE` on Linux.
test.use({
  launchOptions: { args: ['--lang=es-ES'], env: { ...process.env, LANGUAGE: 'es_ES' } },
});

const open = async (page: Page, path = '/calendar') => {
  await page.clock.setFixedTime(new Date('2026-11-06T12:00:00'));
  await page.goto(path);
  await page.waitForLoadState('networkidle');
};
const month = (page: Page) => page.getByRole('table');
const day = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const dots = (cell: Locator) => cell.locator('[aria-hidden="true"] > *');
const listHeading = (page: Page) => page.getByRole('heading', { level: 2 }).first();
const dateField = (page: Page) => page.getByLabel('Fecha', { exact: true });
const titleField = (page: Page) => page.getByRole('textbox', { name: 'Título' });
const add = (page: Page) => button(page, 'Añadir');
const restore = (page: Page) => page.getByRole('button', { name: /^Restaurar entradas ocultas/ });

test('AC1 AC2 AC19 reaches the current month from the header', async ({ page }) => {
  await open(page, '/favorites');
  const header = page.getByRole('banner').getByRole('link', { name: 'Calendario' });
  await header.click();
  await expect(page).toHaveURL(/\/calendar$/);
  await expect(header).toHaveAttribute('aria-current', 'page');
  await expect(heading(page)).toHaveText('Calendario');
  await expect(page).toHaveTitle('Calendario | BoosterMath');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.getByText('se guarda solo en este navegador')).toBeVisible();
  await expect(month(page)).toHaveAccessibleName('noviembre de 2026');
  await expect(day(page, 'viernes, 6 de noviembre')).toHaveAttribute('aria-current', 'date');
  await expect(page.getByRole('columnheader').first()).toHaveAccessibleName('lunes');
  await expect(page.getByRole('columnheader').last()).toHaveAccessibleName('domingo');
});

test('AC3 moves between months and years and comes back to today', async ({ page }) => {
  await open(page);
  await button(page, 'Mes siguiente').click();
  await button(page, 'Mes siguiente').click();
  await expect(month(page)).toHaveAccessibleName('enero de 2027');
  await expect(rows(page)).toHaveText([/15 ene 2027.*Salida de enero.*Catálogo/]);
  await button(page, 'Hoy').click();
  await expect(month(page)).toHaveAccessibleName('noviembre de 2026');
  for (let step = 0; step < 11; step++) await button(page, 'Mes anterior').click();
  await expect(month(page)).toHaveAccessibleName('diciembre de 2025');
  await expect(page.getByText('No hay entradas este mes.')).toBeVisible();
});

test('AC4 AC5 AC6 tells which days have entries and lists the chosen one', async ({ page }) => {
  await seed(page, KEY, { mine: [OWN] });
  await open(page);
  const sixth = day(page, 'viernes, 6 de noviembre de 2026: 2 entradas');
  await expect(day(page, 'lunes, 9 de noviembre de 2026: 1 entrada')).toBeVisible();
  await expect(day(page, 'martes, 10 de noviembre de 2026: sin entradas')).toBeVisible();
  await expect(dots(sixth)).toHaveCount(2);
  await expect(dots(sixth).first()).toHaveCSS('background-color', 'rgb(15, 118, 110)');
  await expect(dots(sixth).last()).toHaveCSS('background-color', 'rgb(185, 28, 28)');
  await expect(dots(day(page, /^lunes, 9 de noviembre/))).toHaveCSS(
    'background-color',
    'rgb(124, 58, 237)',
  );
  await expect(dots(day(page, /^martes, 10 de noviembre/))).toHaveCount(0);
  await expect(listHeading(page)).toHaveText('noviembre');
  await expect(rows(page)).toHaveText([
    /6 nov 2026.*Dominio Delta.*Catálogo/,
    /Caja especial.*Catálogo/,
    /9 nov 2026.*Recoger reserva.*Tuya/,
  ]);
  await sixth.click();
  await expect(sixth).toHaveAttribute('aria-pressed', 'true');
  await expect(rows(page)).toHaveCount(2);
  await expect(listHeading(page)).toHaveText('viernes, 6 de noviembre de 2026');
  await button(page, 'Ver todo el mes').click();
  await expect(sixth).toHaveAttribute('aria-pressed', 'false');
  await expect(rows(page)).toHaveCount(3);
  await expect(listHeading(page)).toBeFocused();
  await day(page, 'martes, 10 de noviembre').click();
  await expect(page.getByText('No hay entradas este día.')).toBeVisible();
  await button(page, 'Mes siguiente').click();
  await expect(button(page, 'Ver todo el mes')).toHaveCount(0);
});

test('AC4 AC5 shows the dots and the chosen day without relying on backgrounds', async ({
  page,
}) => {
  await seed(page, KEY, { mine: [{ ...OWN, color: '#ffffff' }] });
  await page.emulateMedia({ forcedColors: 'active' });
  await open(page);
  const ninth = day(page, /^lunes, 9 de noviembre/);
  await expect(dots(ninth)).toHaveCSS('border-top-style', 'solid');
  await expect(dots(ninth)).toHaveCSS('border-top-width', '1px');
  await ninth.click();
  await expect(ninth).toHaveCSS('border-top-width', '2px');
  await expect(day(page, /^martes, 10 de noviembre/)).toHaveCSS('border-top-width', '0px');
});

test('AC7 adds an entry, shows its month and keeps it after reloading', async ({ page }) => {
  await open(page);
  await expect(dateField(page)).toHaveValue('2026-11-06');
  await titleField(page).fill('Torneo');
  await day(page, 'martes, 10 de noviembre').click();
  await expect(dateField(page)).toHaveValue('2026-11-10');
  await expect(titleField(page)).toHaveValue('Torneo');
  await dateField(page).fill('2026-12-03');
  await page.getByLabel('Color', { exact: true }).fill('#b91c1c');
  await add(page).click();
  await expect(month(page)).toHaveAccessibleName('diciembre de 2026');
  await expect(rows(page)).toHaveText([/3 dic 2026.*Torneo.*Tuya/]);
  await expect(titleField(page)).toHaveValue('');
  await expect(titleField(page)).not.toHaveAttribute('aria-invalid', 'true');
  await expect(dateField(page)).toHaveValue('2026-11-06');
  await expect(page.getByLabel('Color', { exact: true })).toHaveValue('#2563eb');
  await page.reload();
  await button(page, 'Mes siguiente').click();
  await expect(day(page, 'jueves, 3 de diciembre de 2026: 1 entrada')).toBeVisible();
  expect((await stored(page, KEY)).mine).toMatchObject([{ title: 'Torneo', color: '#b91c1c' }]);
});

test('AC7 keeps the month and year while a day with a leading zero is typed', async ({ page }) => {
  await open(page);
  await dateField(page).focus();
  await page.keyboard.type('05', { delay: 100 });
  await expect(dateField(page)).toHaveValue('2026-11-05');
  await titleField(page).fill('Torneo');
  await add(page).click();
  await expect(day(page, 'jueves, 5 de noviembre de 2026: 1 entrada')).toBeVisible();
});

test('AC4 counts every entry of a day even when they share the colour', async ({ page }) => {
  const twin = { ...OWN, id: 'm2', title: 'Pagar reserva' };
  await seed(page, KEY, { mine: [OWN, twin] });
  await open(page);
  const ninth = day(page, 'lunes, 9 de noviembre de 2026: 2 entradas');
  await expect(ninth).toBeVisible();
  await expect(dots(ninth)).toHaveCount(1);
});

test('AC3 goes to the new today when the date changes with the page open', async ({ page }) => {
  await open(page);
  await page.clock.setFixedTime(new Date('2026-12-01T00:10:00'));
  await button(page, 'Hoy').click();
  await expect(month(page)).toHaveAccessibleName('diciembre de 2026');
  await expect(day(page, /^martes, 1 de diciembre/)).toHaveAttribute('aria-current', 'date');
});

test('AC8 explains why an entry is not added', async ({ page }) => {
  await open(page);
  await dateField(page).fill('');
  await add(page).click();
  await expect(page.getByText('Este campo es obligatorio.')).toHaveCount(2);
  await expect(dateField(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(titleField(page)).toHaveAttribute('aria-invalid', 'true');
  await dateField(page).fill('20260-11-20');
  await add(page).click();
  await expect(page.getByText('Escribe una fecha válida.')).toBeVisible();
  await dateField(page).fill('2026-11-20');
  await titleField(page).fill('a'.repeat(121));
  await add(page).click();
  await expect(page.getByText('Máximo 120 caracteres.')).toBeVisible();
  expect(await stored(page, KEY)).toBeUndefined();
});

test('AC9 removes an own entry only after confirming', async ({ page }) => {
  await seed(page, KEY, { mine: [OWN] });
  await open(page);
  await button(page, 'Quitar Recoger reserva').click();
  await expect(dialog(page)).toContainText('«Recoger reserva»');
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(rows(page)).toHaveCount(3);
  await button(page, 'Quitar Recoger reserva').click();
  await dialog(page).getByRole('button', { name: 'Quitar', exact: true }).click();
  await expect(rows(page)).toHaveCount(2);
  await page.reload();
  await expect(rows(page)).toHaveCount(2);
});

test('AC10 hides a catalog entry until it is restored', async ({ page }) => {
  await open(page);
  await expect(restore(page)).toHaveCount(0);
  await button(page, 'Ocultar Caja especial').click();
  await dialog(page).getByRole('button', { name: 'Ocultar', exact: true }).click();
  await expect(rows(page)).toHaveCount(1);
  await expect(day(page, 'viernes, 6 de noviembre de 2026: 1 entrada')).toBeVisible();
  await page.reload();
  await expect(rows(page)).toHaveCount(1);
  await expect(restore(page)).toHaveText('Restaurar entradas ocultas (1)');
  await restore(page).click();
  await expect(rows(page)).toHaveCount(2);
  await expect(restore(page)).toHaveCount(0);
  await expect(heading(page)).toBeFocused();
});

test('AC17 follows the language without reloading and keeps the titles', async ({ page }) => {
  await seed(page, KEY, { mine: [OWN], hidden: [HIDDEN] });
  await open(page);
  await page.locator('button[lang="en"]').click();
  await expect(heading(page)).toHaveText('Calendar');
  const header = page.getByRole('banner');
  await expect(header.getByRole('link', { name: 'Calendar', exact: true })).toBeVisible();
  await expect(header.getByRole('link', { name: 'News', exact: true })).toBeVisible();
  await expect(page).toHaveTitle('Calendar | BoosterMath');
  await expect(month(page)).toHaveAccessibleName('November 2026');
  await expect(listHeading(page)).toHaveText('November');
  await expect(page.getByRole('columnheader').first()).toHaveText('Mon');
  await expect(day(page, /^Monday,? 9 November 2026: 1 entry$/)).toBeVisible();
  await expect(rows(page)).toHaveText([
    /6 Nov 2026.*Dominio Delta.*Catalogue/,
    /9 Nov 2026.*Recoger reserva.*Yours/,
  ]);
  await expect(button(page, 'Hide Dominio Delta')).toBeVisible();
  await expect(button(page, 'Restore hidden entries (1)')).toBeVisible();
});

test('AC18 keeps the own entries and retries when the catalog dates fail', async ({ page }) => {
  let isBroken = true;
  await page.route(FILE, (route) =>
    isBroken ? route.fulfill({ status: 500 }) : route.fulfill({ json: CATALOG }),
  );
  await seed(page, KEY, { mine: [OWN] });
  await open(page);
  const failure = page.getByText('No se han podido cargar las fechas del catálogo.');
  await expect(failure).toBeVisible();
  await expect(rows(page)).toHaveText([/Recoger reserva/]);
  isBroken = false;
  await page.getByRole('main').getByRole('button', { name: 'Reintentar' }).click();
  await expect(rows(page)).toHaveCount(3);
  await expect(failure).toHaveCount(0);
  await expect(heading(page)).toBeFocused();
});

test('says that it could not save and keeps what is written', async ({ page }) => {
  await open(page);
  await breakStorage(page);
  await dateField(page).fill('2026-12-03');
  await titleField(page).fill('Torneo');
  await add(page).click();
  await expect(page.getByText('No se ha podido guardar.')).toBeVisible();
  await expect(titleField(page)).toHaveValue('Torneo');
  await expect(month(page)).toHaveAccessibleName('noviembre de 2026');
});
