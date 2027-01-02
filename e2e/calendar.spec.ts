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
import {
  NARROW_WIDTHS,
  expectFits,
  expectNoTruncation,
  expectTapTarget,
  useWideFont,
} from './support/fit';
import { chooseLanguage, closeMore, navLink } from './support/nav';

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
const dots = (cell: Locator) => cell.locator('[aria-hidden="true"] > :not([data-count])');
const groupTitles = (page: Page) => page.getByRole('main').getByRole('heading', { level: 3 });
const listHeading = (page: Page) =>
  page.getByRole('main').getByRole('heading', { level: 2 }).first();
const dateField = (page: Page) => page.getByLabel('Fecha', { exact: true });
const titleField = (page: Page) => page.getByRole('textbox', { name: 'Título' });
const add = (page: Page) => button(page, 'Añadir');
const save = (page: Page) => button(page, 'Guardar');
const restore = (page: Page) => page.getByRole('button', { name: /^Restaurar entradas ocultas/ });

test('AC1 AC2 AC19 reaches the current month from the header', async ({ page }) => {
  await open(page, '/favorites');
  await (await navLink(page, 'Calendario')).click();
  await expect(page).toHaveURL(/\/calendar$/);
  await expect(heading(page)).toHaveText('Calendario');
  await expect(page).toHaveTitle('Calendario | BoosterMath');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.getByText('se guarda solo en este navegador')).toBeVisible();
  await expect(month(page)).toHaveAccessibleName('noviembre de 2026');
  await expect(day(page, 'viernes, 6 de noviembre')).toHaveAttribute('aria-current', 'date');
  await expect(page.getByRole('columnheader').first()).toHaveAccessibleName('lunes');
  await expect(page.getByRole('columnheader').last()).toHaveAccessibleName('domingo');
  await expect(await navLink(page, 'Calendario')).toHaveAttribute('aria-current', 'page');
});

test('AC3 moves between months and years and comes back to today', async ({ page }) => {
  await open(page);
  await button(page, 'Mes siguiente').click();
  await button(page, 'Mes siguiente').click();
  await expect(month(page)).toHaveAccessibleName('enero de 2027');
  await expect(groupTitles(page)).toHaveText(['15 ene 2027: 1 entrada']);
  await expect(rows(page)).toHaveText([/Salida de enero.*Catálogo/]);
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
  await expect(groupTitles(page)).toHaveText(['6 nov 2026: 2 entradas', '9 nov 2026: 1 entrada']);
  await expect(rows(page)).toHaveText([
    /Dominio Delta.*Catálogo/,
    /Caja especial.*Catálogo/,
    /Recoger reserva.*Propia/,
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
  await day(page, 'martes, 10 de noviembre').click();
  await add(page).click();
  await expect(dateField(page)).toHaveValue('2026-11-10');
  await titleField(page).fill('Torneo');
  await dateField(page).fill('2026-12-03');
  await page.getByLabel('Otro color', { exact: true }).fill('#b91c1c');
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(month(page)).toHaveAccessibleName('diciembre de 2026');
  await expect(groupTitles(page)).toHaveText(['3 dic 2026: 1 entrada']);
  await expect(rows(page)).toHaveText([/Torneo.*Propia/]);
  await add(page).click();
  await expect(titleField(page)).toHaveValue('');
  await expect(titleField(page)).not.toHaveAttribute('aria-invalid', 'true');
  await expect(dateField(page)).toHaveValue('2026-11-06');
  await expect(page.getByLabel('Otro color', { exact: true })).toHaveValue('#2563eb');
  await page.reload();
  await button(page, 'Mes siguiente').click();
  await expect(day(page, 'jueves, 3 de diciembre de 2026: 1 entrada')).toBeVisible();
  expect((await stored(page, KEY)).mine).toMatchObject([{ title: 'Torneo', color: '#b91c1c' }]);
});

test('AC7 keeps the month and year while a day with a leading zero is typed', async ({ page }) => {
  await open(page);
  await add(page).click();
  await dateField(page).focus();
  await page.keyboard.type('05', { delay: 100 });
  await expect(dateField(page)).toHaveValue('2026-11-05');
  await titleField(page).fill('Torneo');
  await save(page).click();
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
  await add(page).click();
  await dateField(page).fill('');
  await save(page).click();
  await expect(page.getByText('Este campo es obligatorio.')).toHaveCount(2);
  await expect(dateField(page)).toBeFocused();
  await expect(dateField(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(titleField(page)).toHaveAttribute('aria-invalid', 'true');
  await dateField(page).fill('20260-11-20');
  await save(page).click();
  await expect(page.getByText('Escribe una fecha válida.')).toBeVisible();
  await dateField(page).fill('2026-11-20');
  await titleField(page).fill('a'.repeat(121));
  await save(page).click();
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
  await chooseLanguage(page, 'en');
  await expect(heading(page)).toHaveText('Calendar');
  await expect(await navLink(page, 'Calendar')).toBeVisible();
  await expect(await navLink(page, 'News')).toBeVisible();
  await closeMore(page);
  await expect(page).toHaveTitle('Calendar | BoosterMath');
  await expect(month(page)).toHaveAccessibleName('November 2026');
  await expect(listHeading(page)).toHaveText('November');
  await expect(page.getByRole('columnheader').first()).toHaveText('Mon');
  await expect(day(page, /^Monday,? 9 November 2026: 1 entry$/)).toBeVisible();
  await expect(groupTitles(page)).toHaveText(['6 Nov 2026: 1 entry', '9 Nov 2026: 1 entry']);
  await expect(rows(page)).toHaveText([/Dominio Delta.*Catalogue/, /Recoger reserva.*Yours/]);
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
  await add(page).click();
  await dateField(page).fill('2026-12-03');
  await titleField(page).fill('Torneo');
  await save(page).click();
  await expect(page.getByText('No se ha podido guardar.')).toBeVisible();
  await expect(titleField(page)).toHaveValue('Torneo');
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(month(page)).toHaveAccessibleName('noviembre de 2026');
});

const SEPTEMBER = [
  ...[3, 4, 16, 20].flatMap((date, index) =>
    Array.from({ length: [3, 4, 19, 1][index] }, (_, entry) => ({
      d: `2026-09-${String(date).padStart(2, '0')}`,
      t: `Evento ${date}-${entry + 1}`,
      c: '#0f766e',
    })),
  ),
];
const openSeptember = async (page: Page, path = '/calendar') => {
  await page.route(FILE, (route) => route.fulfill({ json: SEPTEMBER }));
  await page.clock.setFixedTime(new Date('2026-09-16T12:00:00'));
  await page.goto(path);
  await page.waitForLoadState('networkidle');
};
const septemberDay = (page: Page, date: number) =>
  day(page, new RegExp(`^[a-záéíóú]+, ${date} de septiembre`));
const summary = (page: Page) => page.locator('summary');
const visibleRows = (page: Page) => rows(page).filter({ visible: true });
const painted = (cell: Locator) =>
  cell.locator('[data-count]').evaluate((badge) => getComputedStyle(badge, '::after').content);

test('5b-9 paints the number of entries of each day and lowers it when one is hidden', async ({
  page,
}) => {
  await openSeptember(page);
  const cells = await page.getByRole('table').getByRole('button').all();
  let withEntries = 0;
  for (const cell of cells) {
    const name = (await cell.getAttribute('aria-label')) ?? '';
    const match = /sin entradas$|(\d+) entradas?$/.exec(name);
    expect(match, name).not.toBeNull();
    const count = Number(match?.[1] ?? 0);
    if (!count) {
      await expect(cell.locator('[data-count]')).toHaveCount(0);
      continue;
    }
    withEntries++;
    expect(await painted(cell)).toBe(`"${count}"`);
    await cell.click();
    if (count > 3) await summary(page).click();
    await expect(visibleRows(page)).toHaveCount(count);
  }
  expect(withEntries).toBe(4);
  const third = septemberDay(page, 3);
  await third.click();
  await button(page, 'Ocultar Evento 3-1').click();
  await dialog(page).getByRole('button', { name: 'Ocultar', exact: true }).click();
  await expect.poll(() => painted(third)).toBe('"2"');
});

test('5b-10 folds the entries after the third and opens them with click, Enter and Space', async ({
  page,
}) => {
  await openSeptember(page);
  await septemberDay(page, 3).click();
  await expect(visibleRows(page)).toHaveCount(3);
  await expect(summary(page)).toHaveCount(0);
  await septemberDay(page, 4).click();
  await expect(visibleRows(page)).toHaveCount(3);
  await expect(summary(page)).toHaveAccessibleName('Ver la restante');
  await septemberDay(page, 16).click();
  await expect(summary(page)).toHaveAccessibleName('Ver las 16 restantes');
  await expect(visibleRows(page)).toHaveCount(3);
  await summary(page).click();
  await expect(visibleRows(page)).toHaveCount(19);
  await expect(summary(page)).toHaveAccessibleName('Ver menos');
  await summary(page).click();
  await expect(visibleRows(page)).toHaveCount(3);
  for (const key of ['Enter', 'Space']) {
    await summary(page).focus();
    await page.keyboard.press(key);
    await expect(visibleRows(page)).toHaveCount(19);
    await expect(summary(page)).toBeFocused();
    await page.keyboard.press(key);
    await expect(visibleRows(page)).toHaveCount(3);
    await expect(summary(page)).toBeFocused();
  }
});

test('5b-11 groups the month by day, each group folded on its own and again on a new day', async ({
  page,
}) => {
  await openSeptember(page);
  await expect(groupTitles(page)).toHaveText([
    '3 sept 2026: 3 entradas',
    '4 sept 2026: 4 entradas',
    '16 sept 2026: 19 entradas',
    '20 sept 2026: 1 entrada',
  ]);
  await expect(summary(page)).toHaveCount(2);
  await summary(page).last().click();
  await expect(visibleRows(page)).toHaveCount(3 + 3 + 19 + 1);
  await expect(summary(page).first()).toHaveAccessibleName('Ver la restante');
  await septemberDay(page, 20).click();
  await expect(groupTitles(page)).toHaveCount(0);
  await button(page, 'Ver todo el mes').click();
  await expect(visibleRows(page)).toHaveCount(3 + 3 + 3 + 1);
  await expect(summary(page).last()).toHaveAccessibleName('Ver las 16 restantes');
});

test('5b-5 shows a new entry without unfolding and gives the focus back to Add', async ({
  page,
}) => {
  await openSeptember(page);
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await septemberDay(page, 3).click();
  await add(page).click();
  await expect(page.getByRole('textbox', { name: 'Título' })).toBeVisible();
  await titleField(page).fill('Mi quedada');
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(add(page)).toBeFocused();
  await septemberDay(page, 3).click();
  await expect(visibleRows(page).first()).toContainText('Mi quedada');
  await expect(visibleRows(page).first()).toContainText('Propia');
  await expect(summary(page)).toHaveAccessibleName('Ver la restante');
  for (const close of ['Cancelar', 'Cerrar', 'Escape']) {
    await add(page).click();
    await expect(dateField(page)).toBeFocused();
    if (close === 'Escape') await page.keyboard.press('Escape');
    else await dialog(page).getByRole('button', { name: close }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(add(page)).toBeFocused();
  }
});

test('5b-15 shows the new texts in English', async ({ page }) => {
  await seed(page, KEY, {
    mine: [{ id: 'm1', date: '2026-09-16', title: 'Mine', color: '#7c3aed' }],
  });
  await openSeptember(page);
  await chooseLanguage(page, 'en');
  await day(page, /^\w+,? 16 September 2026/).click();
  await expect(day(page, /^\w+,? 16 September 2026/)).toHaveAttribute('aria-pressed', 'true');
  await expect(summary(page)).toHaveAccessibleName('Show 17 more');
  await summary(page).click();
  await expect(summary(page)).toHaveAccessibleName('Show less');
  await expect(button(page, 'Remove Mine')).toBeVisible();
  await day(page, /^\w+,? 4 September 2026/).click();
  await expect(summary(page)).toHaveAccessibleName('Show one more');
});

test('5b-9 keeps the days at 44 px and without scrolling at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await openSeptember(page);
  const cells = page.getByRole('table').getByRole('button');
  await expectTapTarget(cells);
  await expect(button(page, 'Mes siguiente')).toBeVisible();
  await expectTapTarget(button(page, 'Mes siguiente'));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

const COLORS = ['#0f766e', '#b91c1c', '#7c3aed', '#1d4ed8', '#a16207'];
const LONG = 'Evento con un nombre larguísimo de verdad 1234';
const CROWDED = COLORS.map((c, index) => ({
  d: '2026-09-16',
  t: index ? `${LONG} ${index}` : 'Eventolargoquenotienenigunespacioenabsoluto',
  c,
}));

for (const width of NARROW_WIDTHS) {
  for (const language of ['es', 'en'] as const) {
    test(`5b-14 fits a crowded day at ${width} px with a wide font in ${language}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.route(FILE, (route) => route.fulfill({ json: CROWDED }));
      await page.clock.setFixedTime(new Date('2026-09-16T12:00:00'));
      await page.goto('/calendar');
      await page.waitForLoadState('networkidle');
      if (language === 'en') await chooseLanguage(page, 'en');
      await useWideFont(page);
      const main = page.getByRole('main');
      await day(page, /^\p{L}+,? 16 (de )?(septiembre|September)/u).click();
      await expect(summary(page)).toBeVisible();
      await expectFits(page, width, [main, summary(page)]);
      await expectNoTruncation(main);
      await expectTapTarget(main.getByRole('table').getByRole('button'));
      await expectTapTarget(page.getByRole('button', { name: /^(Mes siguiente|Next month)$/ }));
      await expectTapTarget(summary(page));
      await summary(page).click();
      await expectFits(page, width, [main]);
      await expectTapTarget(visibleRows(page).getByRole('button'));
      await expectNoTruncation(main);
    });
  }
}
