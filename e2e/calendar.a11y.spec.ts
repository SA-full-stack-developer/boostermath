import { Page, expect, test } from '@playwright/test';
import { audit, button, dialog, heading, seed } from './support/own-list';

const CATALOG = [
  { d: '2026-11-06', t: 'Dominio Delta', c: '#0f766e' },
  { d: '2026-11-06', t: 'Caja especial', c: '#b91c1c' },
];
const DATA = {
  mine: [{ id: 'm1', date: '2026-11-09', title: 'Recoger reserva', color: '#7c3aed' }],
  hidden: ['s|2026-11-06|Caja especial'],
};

const open = async (page: Page, width = 360) => {
  await page.clock.setFixedTime(new Date('2026-11-06T12:00:00'));
  await page.route('**/data/calendario.json', (route) => route.fulfill({ json: CATALOG }));
  await seed(page, 'boostermath.v2.calendar', DATA);
  await page.setViewportSize({ width, height: 740 });
  await page.goto('/calendar');
  await page.waitForLoadState('networkidle');
  await expect(button(page, 'Ocultar Dominio Delta')).toBeVisible();
};

for (const width of [360, 1280]) {
  test(`AC20 the calendar page passes the audit at ${width} px`, async ({ page }) => {
    await open(page, width);
    await audit(page, width);
  });
}

test('AC20 a chosen day, the form errors and the confirmation pass the audit', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: /^viernes, 6 de noviembre/ }).click();
  await button(page, 'Añadir').click();
  await button(page, 'Guardar').click();
  await expect(page.getByText('Este campo es obligatorio.')).toBeVisible();
  await audit(page);
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await button(page, 'Ocultar Dominio Delta').click();
  await expect(dialog(page)).toContainText('«Dominio Delta»');
  await audit(page);
});

test('AC20 moves, chooses, adds, hides and removes with the keyboard', async ({ page }) => {
  await open(page);
  const press = async (name: string | RegExp, key = 'Enter') => {
    await page.getByRole('button', { name, exact: true }).focus();
    await page.keyboard.press(key);
  };
  const tabTo = async (name: string, key = 'Tab') => {
    await page.keyboard.press(key);
    await expect(button(page, name)).toBeFocused();
  };
  await heading(page).focus();
  await tabTo('Mes anterior');
  await tabTo('Mes siguiente');
  await page.keyboard.press('Enter');
  await tabTo('Hoy');
  await page.keyboard.press('Enter');
  await press(/^viernes, 6 de noviembre/, 'Space');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: /^sábado, 7 de noviembre/ })).toBeFocused();
  await press('Ver todo el mes');
  await press('Añadir');
  await page.getByRole('textbox', { name: 'Título' }).focus();
  await page.keyboard.type('Teclado');
  await page.keyboard.press('Enter');
  await expect(button(page, 'Quitar Teclado')).toBeVisible();

  await press('Ocultar Dominio Delta');
  await dialog(page).getByRole('button', { name: 'Ocultar', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(button(page, 'Ocultar Dominio Delta')).toHaveCount(0);
  await expect(heading(page)).toBeFocused();

  await press('Quitar Recoger reserva');
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(button(page, 'Quitar Recoger reserva')).toBeFocused();

  await button(page, 'Quitar Recoger reserva').focus();
  await tabTo('Restaurar entradas ocultas (2)');
  await page.keyboard.press('Enter');
  await expect(button(page, 'Ocultar Caja especial')).toBeVisible();
});
