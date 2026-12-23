import { Locator, Page, expect } from '@playwright/test';
import { CATALOG_PAGE, ETB, open, test } from './support/backup';
import { cardDialog, openFindings } from './support/card';
import { NARROW_WIDTHS, boxOf, expectFits, expectTapTarget, useWideFont } from './support/fit';
import { WINDOWS, Language } from './support/form-windows';
import { chooseLanguage } from './support/nav';
import { button, dialog, field } from './support/own-list';
import { THEMES, useTheme } from './support/visual';

const PROPERTIES = [
  'backgroundColor',
  'borderTopWidth',
  'borderTopStyle',
  'borderTopColor',
  'borderTopLeftRadius',
  'color',
  'fontFamily',
  'fontSize',
  'outlineStyle',
  'outlineWidth',
  'outlineColor',
] as const;

const STATES = ['rest', 'focus', 'error'] as const;

const look = (page: Page, name: string, state: (typeof STATES)[number]) =>
  cardDialog(page, ETB)
    .getByRole('textbox', { name, exact: true })
    .evaluate(
      (element, [properties, wanted]) => {
        (document.activeElement as HTMLElement).blur();
        if (wanted === 'focus') element.focus();
        if (wanted === 'error') element.setAttribute('aria-invalid', 'true');
        const style = getComputedStyle(element);
        return Object.fromEntries(properties.map((property) => [property, style[property]]));
      },
      [PROPERTIES, state] as const,
    );

for (const theme of THEMES) {
  for (const state of STATES) {
    test(`5a-12 paints the notes box like the other fields (${theme}, ${state})`, async ({
      page,
    }) => {
      await useTheme(page, theme);
      await open(page, CATALOG_PAGE);
      await openFindings(page, ETB, 0);
      await cardDialog(page, ETB).getByRole('button', { name: 'Añadir hallazgo' }).click();
      const reference = await look(page, 'Tienda', state);
      const notes = await look(page, 'Observaciones (opcional)', state);
      const { fontFamily, fontSize } = reference;
      expect({ ...notes, fontFamily, fontSize }).toEqual(reference);
    });
  }
}

test('5a-12 keeps the lines of the notes box away from its borders', async ({ page }) => {
  await open(page, CATALOG_PAGE);
  await openFindings(page, ETB, 0);
  await cardDialog(page, ETB).getByRole('button', { name: 'Añadir hallazgo' }).click();
  const notes = cardDialog(page, ETB).getByRole('textbox', {
    name: 'Observaciones (opcional)',
    exact: true,
  });
  await notes.fill('WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW\nMMMMMMMMMMMMMMMMMMMMMM\nWWWW');
  const gaps = await notes.evaluate((element) => {
    const style = getComputedStyle(element);
    return [style.paddingTop, style.paddingBottom, style.paddingLeft].map(parseFloat);
  });
  expect(gaps[0]).toBeGreaterThanOrEqual(6);
  expect(gaps[1]).toBeGreaterThanOrEqual(6);
  expect(gaps[0]).toBeLessThanOrEqual(gaps[2]);
  await expectFits(page, 1280, [cardDialog(page, ETB).locator('textarea')]);
});

test.describe('with a modal shorter than the form', () => {
  test.use({ viewport: { width: 360, height: 320 } });

  test('5a-17 saving with an error out of the screen focuses it above the bar', async ({
    page,
  }) => {
    await open(page, CATALOG_PAGE);
    await page.getByRole('button', { name: 'Añadir producto' }).click();
    const modal = page.getByRole('dialog');
    await modal.getByRole('textbox', { name: 'Nombre', exact: true }).fill('Caja de prueba');
    await modal.getByRole('textbox', { name: 'Sobres', exact: true }).fill('10');
    const pvp = modal.getByRole('textbox', { name: 'PVP (opcional)', exact: true });
    await pvp.fill('0');
    await page.keyboard.press('Tab');
    const save = modal.getByRole('button', { name: 'Guardar', exact: true });
    await modal.evaluate((element) => element.scrollTo(0, 0));
    await save.click();
    await expect(pvp).toBeFocused();
    const field = await boxOf(pvp);
    const bar = await boxOf(save);
    const frame = await boxOf(modal);
    expect(field.y).toBeGreaterThanOrEqual(frame.y);
    expect(field.y + field.height).toBeLessThanOrEqual(bar.y);
  });
});

const SMALL_SCREENS = [740, 320];
const STOPS = [0, 0.5, 1];
const FOCUSABLE = 'button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])';

const openGameForm = async (page: Page) => {
  await open(page, '/');
  await button(page, 'Nuevo juego').click();
  await expect(dialog(page)).toBeVisible();
  return dialog(page);
};

const barOf = (save: Locator) => save.locator('xpath=..');

const scrollTo = (modal: Locator, share: number) =>
  modal.evaluate(
    (element, at) => element.scrollTo(0, (element.scrollHeight - element.clientHeight) * at),
    share,
  );

for (const height of SMALL_SCREENS) {
  test.describe(`a form window on a 360 x ${height} screen`, () => {
    test.use({ viewport: { width: 360, height } });

    for (const share of STOPS) {
      test(`5a-2 keeps the save bar glued to the bottom edge, scrolled ${share * 100}%`, async ({
        page,
      }) => {
        const modal = await openGameForm(page);
        await scrollTo(modal, share);
        const save = button(page, 'Guardar');
        const frame = await boxOf(modal);
        const bar = await boxOf(barOf(save));
        expect(frame.y + frame.height - (bar.y + bar.height)).toBeLessThanOrEqual(2);
        await expectTapTarget(save);
        await expectTapTarget(button(page, 'Cancelar'));
        const saveBox = await boxOf(save);
        expect(saveBox.y).toBeGreaterThanOrEqual(frame.y);
        expect(saveBox.y + saveBox.height).toBeLessThanOrEqual(frame.y + frame.height);
        await save.click({ trial: true });
      });
    }

    test('5a-2 leaves no focused control under the save bar when tabbing', async ({ page }) => {
      const modal = await openGameForm(page);
      const bar = barOf(button(page, 'Guardar'));
      const controls = await modal.locator(FOCUSABLE).count();
      expect(controls).toBeGreaterThan(5);
      for (let step = 0; step < controls + 1; step++) {
        await page.keyboard.press('Tab');
        const covered = await bar.evaluate((element) => {
          const { activeElement } = document;
          const frame = element.closest('dialog');
          if (!activeElement || activeElement === frame || !frame?.contains(activeElement))
            return false;
          if (element.contains(activeElement)) return false;
          return activeElement.getBoundingClientRect().bottom > element.getBoundingClientRect().top;
        });
        expect(covered).toBe(false);
      }
    });
  });
}

test.describe('with the on-screen keyboard simulated', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  const resizeTo = (page: Page, visible: number, offset: number) =>
    page.evaluate(
      ([height, top]) => {
        const viewport = window.visualViewport as unknown as {
          height: number;
          offsetTop: number;
        } & EventTarget;
        viewport.height = height;
        viewport.offsetTop = top;
        viewport.dispatchEvent(new Event('resize'));
      },
      [visible, offset],
    );

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const fake = Object.assign(new EventTarget(), {
        height: innerHeight,
        offsetTop: 0,
        scale: 1,
      });
      Object.defineProperty(window, 'visualViewport', { value: fake, configurable: true });
    });
  });

  for (const [visible, offset] of [
    [400, 0],
    [400, 200],
  ]) {
    test(`5a-2 keeps the focused field and the bar in the ${visible} px visible area shifted ${offset} px`, async ({
      page,
    }) => {
      const modal = await openGameForm(page);
      const link = modal.getByRole('textbox', { name: /^Enlace de la imagen/ });
      await link.focus();
      const before = await boxOf(modal);
      await resizeTo(page, visible, offset);
      const field = async () => boxOf(link);
      const inside = async (locator: Locator) => {
        const box = await boxOf(locator);
        expect(box.y).toBeGreaterThanOrEqual(offset - 1);
        expect(box.y + box.height).toBeLessThanOrEqual(offset + visible + 1);
      };
      await expect.poll(async () => (await boxOf(modal)).height).toBeLessThanOrEqual(visible);
      await inside(link);
      await inside(button(page, 'Guardar'));
      expect((await field()).height).toBeGreaterThan(0);
      await resizeTo(page, 740, 0);
      await expect.poll(async () => boxOf(modal)).toEqual(before);
    });
  }
});

const LANGUAGES = {
  es: { save: 'Guardar', long: 'Caja con un nombre muy largo para comprobar que cabe' },
  en: { save: 'Save', long: 'A box with a very long name to check that it fits' },
} as const;

for (const language of Object.keys(LANGUAGES) as Language[]) {
  for (const [name, { open: show, groups }] of Object.entries(WINDOWS)) {
    test(`5a-1 5a-15 splits the ${name} window into its sections in ${language}`, async ({
      page,
    }) => {
      if (language === 'en') {
        await open(page, '/');
        await chooseLanguage(page, 'en');
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      }
      await show(page, language);
      const modal = dialog(page);
      await expect(modal).toBeVisible();
      for (const group of groups[language]) {
        await expect(modal.getByRole('group', { name: group, exact: true })).toBeVisible();
      }
      await expect(modal.getByRole('heading')).toHaveCount(1);
      const loose = await modal
        .locator('input:not([type="hidden"]), select, textarea')
        .evaluateAll((controls) =>
          controls.filter((control) => !control.closest('fieldset')).map((control) => control.id),
        );
      expect(loose).toEqual([]);
      await expect(
        modal.getByRole('button', { name: LANGUAGES[language].save, exact: true }),
      ).toBeVisible();
    });
  }
}

for (const width of [...NARROW_WIDTHS, 1280]) {
  test.describe(`the form windows at ${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const [name, { open: show }] of Object.entries(WINDOWS)) {
      test(`5a-3 fits the ${name} window with a wide font`, async ({ page }) => {
        await show(page, 'es');
        if (width < 1280) await useWideFont(page);
        if (name === 'product') await field(page, 'Nombre').fill(LANGUAGES.es.long);
        await expect(dialog(page)).toBeVisible();
        const measured = [dialog(page).locator('legend, label > span, button')];
        if (name === 'product')
          measured.push(
            dialog(page).getByRole('group', { name: 'Vista previa de la carta', exact: true }),
          );
        await expectFits(page, width, measured);
        await expectTapTarget(button(page, 'Guardar'));
        await expectTapTarget(button(page, 'Cancelar'));
      });
    }
  });
}

test.describe('the product window on a wide screen', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('5a-3 puts the PVP and its currency on one row', async ({ page }) => {
    await WINDOWS.product.open(page, 'es');
    const pvp = await boxOf(field(page, 'PVP (opcional)'));
    const currency = await boxOf(
      dialog(page).getByRole('combobox', { name: 'Moneda del PVP', exact: true }),
    );
    expect(Math.abs(pvp.y - currency.y)).toBeLessThanOrEqual(1);
    expect(currency.x).toBeGreaterThan(pvp.x + pvp.width - 1);
  });
});

test.describe('the product window on a short phone screen', () => {
  test.use({ viewport: { width: 360, height: 640 } });

  test('5a-1 shows the whole Name field above the bar as soon as it opens', async ({ page }) => {
    await WINDOWS.product.open(page, 'es');
    const name = field(page, 'Nombre');
    await expect(name).toBeFocused();
    const box = await boxOf(name);
    const bar = await boxOf(barOf(button(page, 'Guardar')));
    const frame = await boxOf(dialog(page));
    expect(box.y).toBeGreaterThanOrEqual(frame.y);
    expect(box.y + box.height).toBeLessThanOrEqual(bar.y);
  });
});
