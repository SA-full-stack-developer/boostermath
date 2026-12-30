import { Locator, Page, expect } from '@playwright/test';
import {
  CATALOG_PAGE,
  ETB,
  FINDING,
  OWN_PAGE,
  expansionKey,
  openSeeded,
  test,
} from './support/backup';
import {
  cardDialog,
  findingsButton,
  flipCard,
  openFindings,
  productCard,
  showFrontButton,
  unflipCard,
} from './support/card';
import { useWideFont } from './support/fit';
import { openMore, morePanel } from './support/nav';
import { stored } from './support/own-list';
import { DATA, LANGUAGE_KEY, VERDICTS } from './support/visual';

type Language = 'es' | 'en';

const LANGUAGES: Language[] = ['es', 'en'];
const EMPTY = { seedRevision: 1, seedKeys: [], findings: [], products: {}, rates: {} };
const OWN_NAME = VERDICTS[0].product;
const OWN_EXPANSION = 'Expansión propia';
const LONG_SHOP = 'Tienda con un nombre larguísimo de verdad';
const TAP = 44;
const COMPACT_TAP = 24;
const TEXT = {
  es: {
    close: 'Cerrar',
    euroPack: '€/sobre',
    buyUpTo: 'Compra hasta',
    maximum: 'Máximo',
    verdicts: ['Compra', 'Aceptable', 'Caro'],
    unknownPvp: 'PVP desconocido',
    price: (name: string) => `Precio en tienda (€) ${name}`,
    marks: ['Favorito', 'Wishlist', 'Obtenido'],
    findings: 'Hallazgos',
    add: 'Añadir hallazgo',
    edit: 'Editar',
    save: 'Guardar',
    cancel: 'Cancelar',
    more: (count: number) => `+ ${count} más…`,
    ago: /hace/,
    pvp: /PVP/,
    packs: /^\d+ sobres$/,
    noExtras: 'No trae extras.',
    showExtras: 'Ver extras',
    useExtras: 'Descontar los extras del precio',
    newTab: '(se abre en una pestaña nueva)',
    invalidUrl: 'Escribe un enlace http o https válido, o déjalo vacío.',
    actions: {
      edit: 'Editar producto',
      photo: 'Cambiar foto',
      notes: 'Editar observaciones',
      copy: 'Copiar a…',
      move: 'Mover a…',
      remove: 'Borrar producto',
    },
    removeFinding: 'Borrar hallazgo',
    confirmDelete: 'Borrar',
    tools: 'Herramientas',
  },
  en: {
    close: 'Close',
    euroPack: '€/booster',
    buyUpTo: 'Buy up to',
    maximum: 'Maximum',
    verdicts: ['Buy', 'Acceptable', 'Expensive'],
    unknownPvp: 'Unknown RRP',
    price: (name: string) => `Shop price (€) ${name}`,
    marks: ['Favorite', 'Wishlist', 'Obtained'],
    findings: 'Findings',
    add: 'Add finding',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    more: (count: number) => `+ ${count} more…`,
    ago: /ago/,
    pvp: /RRP/,
    packs: /^\d+ boosters$/,
    noExtras: 'It has no extras.',
    showExtras: 'Show extras',
    useExtras: 'Subtract the extras from the price',
    newTab: '(opens in a new tab)',
    invalidUrl: 'Enter a valid http or https link, or leave it empty.',
    actions: {
      edit: 'Edit product',
      photo: 'Change photo',
      notes: 'Edit notes',
      copy: 'Copy to…',
      move: 'Move to…',
      remove: 'Delete product',
    },
    removeFinding: 'Delete finding',
    confirmDelete: 'Delete',
    tools: 'Tools',
  },
};

const finding = (shop: string, price: number, change: Record<string, unknown> = {}) => ({
  ...FINDING,
  shop,
  price,
  url: '',
  updatedAt: 1_700_000_000_000,
  ...change,
});
const THREE = [finding('Tienda A', 20), finding(LONG_SHOP, 25), finding('Tienda C', 30)];
const SIX = [...THREE, finding('Tienda D', 35), finding('Tienda E', 40), finding('Tienda F', 45)];

const visit = async (
  page: Page,
  { findings = [] as object[], language = 'es', path = CATALOG_PAGE, data = {} } = {},
) => {
  await openSeeded(page, path, {
    [expansionKey('30-aniversario')]: { ...EMPTY, findings },
    [LANGUAGE_KEY]: language,
    ...data,
  });
};
const visitOwn = (page: Page, language: Language = 'es') =>
  visit(page, { path: OWN_PAGE, language, data: DATA });

const front = (page: Page, name = ETB) => productCard(page, name, 'front');
const back = (page: Page, name = ETB) => productCard(page, name, 'back');
const box = async (target: Locator) => {
  const found = await target.boundingBox();
  if (!found) throw new Error('The control has no box');
  return found;
};
const edge = (face: Locator) =>
  face.evaluate((element) => {
    const style = getComputedStyle(element);
    return `${style.borderTopColor} ${style.borderTopWidth}`;
  });
const token = (face: Locator, name: string) =>
  face.evaluate((element, property) => {
    const probe = document.createElement('i');
    probe.style.color = `var(${property})`;
    element.append(probe);
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, name);
const sealFilter = (face: Locator) =>
  face
    .locator('img[src="/brand-ghost.webp"]')
    .first()
    .evaluate((element) => getComputedStyle(element).filter);
const dialogs = (page: Page) => page.getByRole('dialog');
const dialog = (page: Page, name = ETB) => cardDialog(page, name);
const rows = (page: Page, name = ETB) =>
  dialog(page, name)
    .getByRole('listitem')
    .filter({ has: page.getByRole('button', { name: /^(Borrar hallazgo|Delete finding) / }) });
const field = (page: Page, name: RegExp | string) =>
  dialog(page).getByRole('textbox', { name, exact: typeof name === 'string' });

const clipped = (page: Page) =>
  page.locator('app-product-item').evaluateAll((cards) =>
    cards.flatMap((card) => {
      const folds = [...card.querySelectorAll<HTMLElement>('[data-testid="card-turn"]')];
      for (const fold of folds) fold.style.display = 'none';
      const found = [...card.querySelectorAll('*')]
        .filter((element) => element.clientWidth > 1 && element.scrollWidth > element.clientWidth)
        .filter(
          (element) =>
            !(
              getComputedStyle(element).textOverflow === 'ellipsis' &&
              (element.closest('app-finding-summary') ||
                (window.innerWidth >= 1280 &&
                  element.getAttribute('title') === element.textContent?.trim()))
            ),
        )
        .map((element) => `${element.className} ${element.textContent?.trim().slice(0, 40)}`);
      for (const fold of folds) fold.style.display = '';
      return found;
    }),
  );

const GRID = [
  { width: 320, columns: 1 },
  { width: 360, columns: 2 },
  { width: 375, columns: 2 },
  { width: 768, columns: 4 },
  { width: 1280, columns: 4 },
];

for (const language of LANGUAGES) {
  test.describe(`grid in ${language}`, () => {
    for (const { width, columns } of GRID) {
      test(`AC1 AC2 AC18 shows ${columns} cards per row at ${width} px without clipping`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await visit(page, { findings: THREE, language });
        const cards = page.locator('app-product-item');
        await expect(cards.first()).toBeVisible();
        const boxes = await cards.evaluateAll((items) =>
          items.slice(0, 9).map((item) => {
            const { left, top, right, width: wide } = item.getBoundingClientRect();
            return { left, top, right, wide };
          }),
        );
        expect(boxes.filter(({ top }) => top === boxes[0].top)).toHaveLength(columns);
        const overflow = await page.evaluate(() => ({
          page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        }));
        expect(overflow.page).toBeLessThanOrEqual(0);
        expect(await clipped(page)).toEqual([]);
        await flipCard(page, ETB);
        expect(await clipped(page)).toEqual([]);
      });
    }

    test('keeps the name of both faces on one line where the card is wide', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await visit(page);
      const names = page.locator(`app-product-item [title="${ETB}"]`);
      await expect(names).toHaveCount(2);
      const lines = await names.evaluateAll((elements) =>
        elements.map((element) => {
          element.textContent = 'Caja de sobres '.repeat(6);
          const { lineHeight } = getComputedStyle(element);
          return Math.round(element.getBoundingClientRect().height / parseFloat(lineHeight));
        }),
      );
      expect(lines).toEqual([1, 1]);
    });

    test('AC2 centers a frame of exactly four cards at 1280 px', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await visit(page, { language });
      const frame = await page.locator('app-product-item').evaluateAll((items) => {
        const list = items[0].closest('ul');
        const listBox = list?.getBoundingClientRect();
        const row = items.slice(0, 4).map((item) => item.getBoundingClientRect());
        return {
          left: listBox?.left ?? 0,
          right: listBox?.right ?? 0,
          width: listBox?.width ?? 0,
          cards: row.map(({ left, right }) => ({ left, right })),
          view: document.body.getBoundingClientRect().width / 2,
        };
      });
      expect(Math.abs((frame.left + frame.right) / 2 - frame.view)).toBeLessThanOrEqual(1);
      expect(Math.abs(frame.cards[3].right - frame.right)).toBeLessThanOrEqual(1);
      expect(Math.abs(frame.cards[0].left - frame.left)).toBeLessThanOrEqual(1);
      const gaps = frame.cards.slice(1).map(({ left }, index) => left - frame.cards[index].right);
      expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1);
    });
  });
}

for (const language of LANGUAGES) {
  const text = TEXT[language];
  test.describe(`the front in ${language}`, () => {
    test('AC3 AC6 AC7 reads the whole front without touching anything', async ({ page }) => {
      await visit(page, { language });
      const card = front(page);
      await expect(card.getByRole('heading', { level: 2, name: ETB, exact: true })).toBeVisible();
      await expect(card.getByRole('status')).toContainText(text.verdicts[0]);
      await expect(card.getByRole('status')).toContainText(text.euroPack);
      await expect(card).toContainText(new RegExp(`${text.buyUpTo}\\s*[\\d.,]+ €`));
      await expect(card).toContainText(new RegExp(`${text.maximum}\\s*[\\d.,]+ €`));
      await expect(card).toContainText(new RegExp(`\\S+ ·\\s+${text.pvp.source} [\\d.,]+ €`));
      await expect(card).toContainText(/30\.º Aniversario|30th Anniversary/);
      await expect(card.getByRole('img')).toHaveCount(0);
      await expect(card.getByText(/^\d{1,2} \S+ \d{4}$/)).toBeVisible();
    });

    test('AC6 says the PVP is unknown when it is missing', async ({ page }) => {
      await visitOwn(page, language);
      await expect(front(page, OWN_NAME)).toContainText(text.unknownPvp);
      await expect(front(page, OWN_NAME)).toContainText(OWN_EXPANSION);
    });

    test('AC4 tints with the PVP verdict before any price is written', async ({ page }) => {
      await visit(page, { language });
      const card = front(page);
      await expect(card.getByRole('status')).toContainText(text.verdicts[0]);
      const withPvp = await edge(card);
      const input = card.getByRole('textbox', { name: text.price(ETB), exact: true });
      await input.fill('abc');
      await expect(input).toHaveValue('');
      await expect(card.getByRole('status')).toContainText(text.verdicts[0]);
      await input.fill('0');
      await expect(card.getByRole('status')).not.toContainText(text.verdicts[0]);
      const neutral = await edge(card);
      expect(neutral).not.toEqual(withPvp);
      await input.fill('');
      await expect(card.getByRole('status')).toContainText(text.verdicts[0]);
      expect(await edge(card)).toEqual(withPvp);
    });

    test('AC4 gives each price band its own word and tone', async ({ page }) => {
      await visit(page, { language });
      const card = front(page);
      const input = card.getByRole('textbox', { name: text.price(ETB), exact: true });
      const seen: string[] = [];
      for (const [index, price] of ['60', '80', '120'].entries()) {
        await input.fill(price);
        await expect(card.getByRole('status')).toContainText(text.verdicts[index]);
        for (const [other, word] of text.verdicts.entries()) {
          if (other !== index) await expect(card.getByRole('status')).not.toContainText(word);
        }
        seen.push(await edge(card));
      }
      expect(new Set(seen).size).toBe(3);
    });
  });
}

test('AC4 tells the three verdicts apart on own products without a PVP', async ({ page }) => {
  await visitOwn(page);
  const neutral = await edge(front(page, OWN_NAME));
  const tones = [neutral];
  for (const { product, price, text } of VERDICTS) {
    const card = front(page, product);
    await card.getByRole('textbox', { name: `Precio en tienda (€) ${product}` }).fill(price);
    await expect(card.getByRole('status')).toContainText(text);
    tones.push(await edge(card));
  }
  expect(new Set(tones).size).toBe(4);
});

test('AC4 ties each verdict to its own edge color and seal tint', async ({ page }) => {
  await visit(page);
  const card = front(page);
  const input = card.getByRole('textbox', { name: TEXT.es.price(ETB), exact: true });
  const seals: string[] = [];
  for (const [price, word, color] of [
    ['60', TEXT.es.verdicts[0], '--color-ok'],
    ['80', TEXT.es.verdicts[1], '--color-wa'],
    ['120', TEXT.es.verdicts[2], '--color-ko'],
  ]) {
    await input.fill(price);
    await expect(card.getByRole('status')).toContainText(word);
    await expect(card).toHaveCSS('border-top-color', await token(card, color));
    seals.push(await sealFilter(card));
  }
  expect(seals[0]).toBe('none');
  expect(seals[1]).toContain('hue-rotate(-78deg)');
  expect(seals[2]).toContain('hue-rotate(-235deg)');
});

test('AC5 stamps the card with the logo ghost and not with the verdict icons', async ({ page }) => {
  const response = await page.request.get('/brand-ghost.webp');
  expect(response.ok()).toBe(true);
  expect((await response.body()).length).toBeLessThan(20 * 1024);
  await visit(page);
  const card = front(page);
  await expect(card.locator('img[src="/brand-ghost.webp"]')).toHaveCount(2);
  const stray = await card.evaluate((face) =>
    [...face.querySelectorAll('app-icon')]
      .filter((icon) => !icon.closest('app-status-tag'))
      .map((icon) => icon.getAttribute('name'))
      .filter((name) => ['check', 'x', 'equal-approximately'].includes(name ?? '')),
  );
  expect(stray).toEqual([]);
  await expect(page.locator('app-product-item app-icon[name="triangle-alert"]')).toHaveCount(0);
});

for (const language of LANGUAGES) {
  const text = TEXT[language];
  test(`AC8 AC18 keeps every control large enough to tap in ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await visit(page, { findings: THREE, language });
    const names = [
      ...text.marks.map((mark) => `${mark} ${ETB}`),
      language === 'es' ? `Ver el reverso de ${ETB}` : `Show the back of ${ETB}`,
    ];
    for (const name of names) {
      const control = front(page).getByRole('button', { name, exact: true });
      const found = await box(control);
      const least = name.endsWith(ETB) && text.marks.some((mark) => name.startsWith(mark));
      expect(found.width, name).toBeGreaterThanOrEqual(least ? COMPACT_TAP : TAP);
      expect(found.height, name).toBeGreaterThanOrEqual(least ? COMPACT_TAP : TAP);
    }
    const extras = await box(
      front(page).getByRole('button', { name: `${text.useExtras} ${ETB}`, exact: true }),
    );
    expect(Math.min(extras.width, extras.height)).toBeGreaterThanOrEqual(COMPACT_TAP);
    await expect(front(page).getByRole('textbox')).toBeVisible();
    expect((await box(front(page).getByRole('textbox'))).height).toBeGreaterThanOrEqual(
      COMPACT_TAP,
    );
    await flipCard(page, ETB);
    await front(page).evaluate((face) =>
      Promise.all(face.parentElement?.getAnimations().map((turn) => turn.finished) ?? []),
    );
    const controls = [
      showFrontButton(page, ETB),
      findingsButton(page, ETB, 3),
      back(page).getByRole('button', { name: text.showExtras }),
      ...Object.values(text.actions)
        .filter((action) => action !== text.actions.move && action !== text.actions.remove)
        .map((action) => back(page).getByRole('button', { name: `${action} ${ETB}` })),
    ];
    for (const control of controls) {
      const target =
        (await control.evaluate((element) => element.tagName)) === 'INPUT'
          ? control.locator('xpath=ancestor::label')
          : control;
      const found = await box(target);
      expect(found.width, String(control)).toBeGreaterThanOrEqual(TAP);
      expect(found.height, String(control)).toBeGreaterThanOrEqual(TAP);
    }
    await findingsButton(page, ETB, 3).click();
    await expect(dialog(page)).toBeVisible();
    const close = dialog(page).getByRole('button', { name: text.close, exact: true });
    const found = await box(close);
    expect(found.width).toBeGreaterThanOrEqual(COMPACT_TAP);
    expect(found.height).toBeGreaterThanOrEqual(COMPACT_TAP);
  });
}

test.describe('turning', () => {
  test('AC9 AC10 turns with the button, keeps one face reachable and moves the focus', async ({
    page,
  }) => {
    await visit(page, { findings: THREE });
    await expect(back(page)).toHaveAttribute('inert', '');
    await flipCard(page, ETB);
    await expect(back(page)).not.toHaveAttribute('inert');
    await expect(showFrontButton(page, ETB)).toBeFocused();
    await expect(front(page)).toHaveAttribute('inert', '');
    await page.keyboard.press('Tab');
    await expect(back(page).locator(':focus')).toHaveCount(1);
    await showFrontButton(page, ETB).focus();
    await unflipCard(page, ETB);
    await expect(front(page)).not.toHaveAttribute('inert');
    await expect(
      front(page).getByRole('button', { name: `Ver el reverso de ${ETB}`, exact: true }),
    ).toBeFocused();
  });

  test('AC9 turns by clicking the card and ignores clicks on controls', async ({ page }) => {
    await visit(page, { findings: THREE });
    const mark = front(page).getByRole('button', { name: `Favorito ${ETB}`, exact: true });
    await mark.click();
    await front(page).getByRole('textbox').click();
    await expect(front(page)).not.toHaveAttribute('inert');
    await front(page).getByRole('heading', { name: ETB, exact: true }).click();
    await expect(front(page)).toHaveAttribute('inert', '');
    await expect(back(page)).toBeVisible();
    await back(page)
      .getByText(/^Extras$/)
      .click();
    await expect(back(page)).not.toHaveAttribute('inert');
    await back(page).getByText(ETB, { exact: true }).first().click();
    await expect(front(page)).not.toHaveAttribute('inert');
    await expect(back(page)).toHaveAttribute('inert', '');
  });

  test('AC9 animates the turn also when the person asks for less motion', async ({ page }) => {
    await visit(page);
    const duration = () =>
      front(page).evaluate(
        (face) => getComputedStyle(face.parentElement as Element).transitionDuration,
      );
    expect(await duration()).toBe('0.65s');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await duration()).toBe('0.65s');
  });
});

for (const language of LANGUAGES) {
  const text = TEXT[language];
  test.describe(`the back in ${language}`, () => {
    test('AC11 keeps the extras and the actions but not the PVP nor the packs', async ({
      page,
    }) => {
      await visit(page, { findings: THREE, language });
      await flipCard(page, ETB);
      const card = back(page);
      await expect(card).toContainText(new RegExp(`Extras\\s*[\\d.,]+ €`));
      await expect(card.getByRole('button', { name: text.showExtras })).toHaveAttribute(
        'aria-expanded',
        'false',
      );
      await expect(card).not.toContainText(/Detalles|Details/);
      await expect(card).not.toContainText(text.pvp);
      await expect(card.getByText(text.packs)).toHaveCount(0);
      for (const action of [
        text.actions.edit,
        text.actions.photo,
        text.actions.notes,
        text.actions.copy,
      ]) {
        await expect(
          card.getByRole('button', { name: `${action} ${ETB}`, exact: true }),
        ).toBeVisible();
      }
      for (const action of [text.actions.move, text.actions.remove]) {
        await expect(card.getByRole('button', { name: `${action} ${ETB}` })).toHaveCount(0);
      }
    });

    test('AC11 offers every action on an own product that has no extras', async ({ page }) => {
      await visitOwn(page, language);
      await flipCard(page, OWN_NAME);
      const card = back(page, OWN_NAME);
      await expect(card).toContainText(text.noExtras);
      await expect(card.getByRole('button', { name: text.showExtras })).toHaveCount(0);
      for (const action of Object.values(text.actions)) {
        await expect(
          card.getByRole('button', { name: `${action} ${OWN_NAME}`, exact: true }),
        ).toBeVisible();
      }
    });

    test('AC12 summarizes 0, 3 and 6 findings', async ({ page }) => {
      await visit(page, { language });
      await flipCard(page, ETB);
      const none = findingsButton(page, ETB, 0);
      await expect(none).toBeVisible();
      await expect(none).toHaveText(text.add);
      await expect(back(page)).not.toContainText(`${text.findings} · 0`);
    });

    test('AC12 shows three lines for three findings with the verdict word', async ({ page }) => {
      await visit(page, { findings: THREE, language });
      await flipCard(page, ETB);
      const summary = back(page).locator('app-finding-summary');
      const button = findingsButton(page, ETB, 3);
      await expect(summary).toContainText(`${text.findings} · 3`);
      await expect(summary).toContainText('Tienda A');
      await expect(summary).toContainText('Tienda C');
      await expect(summary).toContainText(/[\d.,]+ €/);
      await expect(summary).toContainText(text.verdicts[0]);
      await expect(summary).not.toContainText(/\+ \d+/);
      await expect(summary).not.toContainText(text.ago);
      await expect(button).toHaveAccessibleDescription(new RegExp(LONG_SHOP));
    });

    test('AC12 shows four lines and the rest for six findings', async ({ page }) => {
      await visit(page, { findings: SIX, language });
      await flipCard(page, ETB);
      const summary = back(page).locator('app-finding-summary');
      await expect(findingsButton(page, ETB, 6)).toBeVisible();
      await expect(summary).toContainText(`${text.findings} · 6`);
      await expect(summary).toContainText(text.more(2));
      await expect(summary).toContainText('Tienda A');
      await expect(summary).toContainText('Tienda D');
      await expect(summary).not.toContainText('Tienda E');
      await expect(summary).not.toContainText(text.ago);
    });
  });
}

test.describe('the findings dialog', () => {
  test('AC13 opens a dialog with every finding and the focus inside', async ({ page }) => {
    await visit(page, { findings: SIX });
    await openFindings(page, ETB, 6);
    await expect(rows(page)).toHaveCount(6);
    await expect(dialog(page).getByText(LONG_SHOP)).toBeVisible();
    await expect(dialog(page).locator(':focus')).toHaveCount(1);
    await expect(dialog(page).getByRole('button', { name: 'Cerrar', exact: true })).toBeVisible();
  });

  test('AC13 opens with the keyboard', async ({ page }) => {
    await visit(page, { findings: THREE });
    await flipCard(page, ETB);
    await findingsButton(page, ETB, 3).focus();
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page).locator(':focus')).toHaveCount(1);
  });

  for (const language of LANGUAGES) {
    const text = TEXT[language];
    test(`AC14 edits in place with the buttons on one row and as tall as the fields in ${language}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await visit(page, { findings: THREE, language });
      await openFindings(page, ETB, 3);
      await dialog(page)
        .getByRole('button', { name: `${text.edit} Tienda A`, exact: true })
        .click();
      const shop = field(page, /^(Tienda|Shop)$/);
      const price = field(page, /^(Precio|Price)/);
      const link = field(page, /^(Enlace|Link)/);
      for (const control of [shop, price, link]) await expect(control).toBeVisible();
      await expect(shop).toBeFocused();
      const save = dialog(page).getByRole('button', { name: text.save, exact: true });
      const cancel = dialog(page).getByRole('button', { name: text.cancel, exact: true });
      const [saveBox, cancelBox, shopBox, priceBox, linkBox] = await Promise.all(
        [save, cancel, shop, price, link].map(box),
      );
      expect(Math.abs(saveBox.y - cancelBox.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(saveBox.height - shopBox.height)).toBeLessThanOrEqual(1);
      expect(Math.abs(cancelBox.height - shopBox.height)).toBeLessThanOrEqual(1);
      expect(Math.abs(shopBox.y - priceBox.y)).toBeLessThanOrEqual(1);
      expect(linkBox.width).toBeGreaterThan(shopBox.width);
      expect(
        Math.abs(
          linkBox.width -
            (Math.max(saveBox.x + saveBox.width, cancelBox.x + cancelBox.width) -
              Math.min(saveBox.x, cancelBox.x)),
        ),
      ).toBeLessThanOrEqual(2);
      await cancel.click();
      await expect(shop).toHaveCount(0);
    });
  }

  test('AC15 links a safe address in a new tab and refuses the others', async ({ page }) => {
    await visit(page, {
      findings: [
        finding('Tienda A', 20, { url: 'https://shop.test/a' }),
        finding('Sin enlace', 30, { url: '' }),
      ],
    });
    await openFindings(page, ETB, 2);
    const link = dialog(page).getByRole('link', { name: /Tienda A/ });
    await expect(link).toHaveAttribute('href', 'https://shop.test/a');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toContainText(TEXT.es.newTab);
    await expect(dialog(page).getByRole('link', { name: /Sin enlace/ })).toHaveCount(0);
    await dialog(page).getByRole('button', { name: 'Editar Tienda A', exact: true }).click();
    for (const url of ['javascript:alert(1)', 'example.com']) {
      await field(page, /^Enlace/).fill(url);
      await dialog(page).getByRole('button', { name: 'Guardar', exact: true }).click();
      await expect(dialog(page)).toContainText(TEXT.es.invalidUrl);
      await expect(field(page, /^Enlace/)).toHaveAttribute('aria-invalid', 'true');
    }
    expect((await stored(page, expansionKey('30-aniversario'))).findings[0].url).toBe(
      'https://shop.test/a',
    );
  });

  test('AC16 deletes a finding only after the confirmation and keeps the focus inside', async ({
    page,
  }) => {
    await visit(page, { findings: THREE });
    await openFindings(page, ETB, 3);
    const confirm = dialogs(page).filter({ hasText: /«Tienda A»/ });
    const remove = dialog(page).getByRole('button', { name: 'Borrar hallazgo Tienda A' });
    await remove.click();
    await expect(confirm).toBeVisible();
    await confirm.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await expect(rows(page)).toHaveCount(3);
    await expect(remove).toBeFocused();
    await remove.click();
    await confirm.getByRole('button', { name: 'Borrar', exact: true }).click();
    await expect(rows(page)).toHaveCount(2);
    await expect(dialog(page).locator(':focus')).toHaveCount(1);
    expect((await stored(page, expansionKey('30-aniversario'))).findings).toHaveLength(2);
  });

  test('AC16 deletes an own product only after the confirmation', async ({ page }) => {
    await visitOwn(page);
    await flipCard(page, OWN_NAME);
    const remove = back(page, OWN_NAME).getByRole('button', {
      name: `Borrar producto ${OWN_NAME}`,
      exact: true,
    });
    await remove.click();
    await dialogs(page).getByRole('button', { name: 'Cancelar', exact: true }).click();
    await expect(back(page, OWN_NAME)).toBeVisible();
    await expect(remove).toBeFocused();
    await remove.click();
    await dialogs(page).getByRole('button', { name: 'Borrar', exact: true }).click();
    await expect(page.getByRole('group', { name: new RegExp(OWN_NAME) })).toHaveCount(0);
  });
});

const MODALS = (language: Language) => {
  const text = TEXT[language];
  const act = (action: string) => async (page: Page) => {
    await flipCard(page, OWN_NAME);
    const origin = back(page, OWN_NAME).getByRole('button', {
      name: `${action} ${OWN_NAME}`,
      exact: true,
    });
    await origin.click();
    return origin;
  };
  return [
    ['edit product', act(text.actions.edit)],
    ['photo', act(text.actions.photo)],
    ['notes', act(text.actions.notes)],
    ['copy', act(text.actions.copy)],
    ['move', act(text.actions.move)],
    ['confirmation', act(text.actions.remove)],
    [
      'findings',
      async (page: Page) => {
        await flipCard(page, OWN_NAME);
        const origin = findingsButton(page, OWN_NAME, 0);
        await origin.click();
        return origin;
      },
    ],
  ] as const;
};

for (const language of LANGUAGES) {
  const text = TEXT[language];
  test.describe(`every modal closes with a cross in ${language}`, () => {
    for (const [name, open] of MODALS(language)) {
      for (const closer of ['the cross', 'Escape'] as const) {
        test(`AC17 ${name} closes with ${closer}`, async ({ page }) => {
          await visitOwn(page, language);
          const origin = await open(page);
          const modal = dialogs(page).last();
          await expect(modal).toBeVisible();
          const close = modal.getByRole('button', { name: text.close, exact: true });
          const found = await box(close);
          expect(found.width).toBeGreaterThanOrEqual(COMPACT_TAP);
          expect(found.height).toBeGreaterThanOrEqual(COMPACT_TAP);
          await expect(close).toHaveText('');
          if (closer === 'Escape') await page.keyboard.press('Escape');
          else await close.click();
          await expect(dialogs(page)).toHaveCount(0);
          await expect(origin).toBeFocused();
        });
      }
    }
  });
}

test('AC17 closes the More panel at 360 px with a cross', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await visitOwn(page);
  await openMore(page);
  const close = morePanel(page).getByRole('button', { name: 'Cerrar', exact: true });
  const found = await box(close);
  expect(found.width).toBeGreaterThanOrEqual(COMPACT_TAP);
  expect(found.height).toBeGreaterThanOrEqual(COMPACT_TAP);
  await expect(close).toHaveText('');
  await close.click();
  await expect(morePanel(page)).toBeHidden();
});

const WIDE_FONT = `
  :root { --font-family: Verdana, 'DejaVu Sans', sans-serif !important }
  * { letter-spacing: 0.12em !important }
`;
const expectWideFontToFit = async (page: Page, width: number) => {
  await page.addStyleTag({ content: WIDE_FONT });
  await expect(page.locator('app-product-item').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    width,
  );
  expect(await clipped(page)).toEqual([]);
};

const boosterCounters = (page: Page) =>
  page.locator('app-product-item').evaluateAll((cards) =>
    cards.flatMap((card) => {
      const toggles = [...card.querySelectorAll('button[aria-pressed]')];
      const counter = [...card.querySelectorAll('p > span')].find((span) =>
        /(sobres?|boosters?)$/i.test(span.textContent?.trim() ?? ''),
      );
      if (!counter || !toggles.length) return [];
      const range = document.createRange();
      range.selectNodeContents(counter);
      const text = range.getBoundingClientRect();
      const boxes = toggles.map((toggle) => toggle.getBoundingClientRect());
      const edges = card.getBoundingClientRect();
      return [
        {
          label: counter.textContent?.trim(),
          covered:
            text.left < edges.left ||
            text.right > edges.right ||
            boxes.some(
              (box) =>
                text.left < box.right &&
                text.right > box.left &&
                text.top < box.bottom &&
                text.bottom > box.top,
            ),
          below: text.top >= Math.max(...boxes.map((box) => box.bottom)),
        },
      ];
    }),
  );

for (const language of LANGUAGES) {
  for (const width of [360, 375, 768]) {
    test(`AC18 keeps the booster count clear of the marks in ${language} at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await visit(page, { language });
      await expect(page.locator('app-product-item').first()).toBeVisible();
      const plain = await boosterCounters(page);
      expect(plain.length).toBeGreaterThan(0);
      expect(plain.filter(({ covered }) => covered)).toEqual([]);
      if (width === 768) expect(plain.filter(({ below }) => below)).toEqual([]);
      await useWideFont(page);
      expect((await boosterCounters(page)).filter(({ covered }) => covered)).toEqual([]);
      expect(await clipped(page)).toEqual([]);
    });
  }
}

for (const language of LANGUAGES) {
  for (const width of [320, 360, 375]) {
    test(`AC18 fits a wide system font in ${language} at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await visit(page, { findings: THREE, language });
      await expectWideFontToFit(page, width);
    });

    test(`AC18 fits the three verdicts in a wide system font in ${language} at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await visitOwn(page, language);
      await expectWideFontToFit(page, width);
      for (const [index, { product, price }] of VERDICTS.entries()) {
        await front(page, product).getByRole('textbox').fill(price);
        await expect(front(page, product)).toContainText(TEXT[language].verdicts[index]);
      }
      await expectWideFontToFit(page, width);
    });
  }
}
