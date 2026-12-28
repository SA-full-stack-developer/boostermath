import { Locator, Page, expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { NARROW_WIDTHS, boxOf, expectFits, useWideFont } from './support/fit';
import { LANGUAGE_KEY } from './support/visual';

type Language = 'es' | 'en';
const LANGUAGES: Language[] = ['es', 'en'];
const read = (language: Language) =>
  JSON.parse(readFileSync(`src/app/core/i18n/${language}.json`, 'utf8'));
const TEXTS = { es: read('es'), en: read('en') };
const TEXT_PAGES = [
  { key: 'faq', path: '/faq/' },
  { key: 'glossary', path: '/glosario/' },
  { key: 'methodology', path: '/metodologia/' },
  { key: 'about', path: '/sobre/' },
  { key: 'legal', path: '/aviso-legal/' },
  { key: 'privacy', path: '/privacidad/' },
  { key: 'cookies', path: '/cookies/' },
  { key: 'terms', path: '/condiciones/' },
];
const INDEXED = TEXT_PAGES.slice(0, 2);
const UNINDEXED = TEXT_PAGES.slice(2);
const MEASURED = [...TEXT_PAGES, { key: 'calculator', path: '/calculadora/' }];
const CENTERED = [...MEASURED, { key: 'data', path: '/data' }];
const IDS = {
  faq: [
    'necesito-una-cuenta',
    'de-donde-salen-los-precios',
    'como-escribo-un-precio',
    'que-precio-se-usa-si-no-escribo-ninguno',
    'como-guardo-un-precio-que-he-visto-en-una-tienda',
    'puedo-anadir-productos-que-no-estan-en-el-catalogo',
    'como-paso-mis-datos-a-otro-navegador-o-dispositivo',
    'que-pasa-si-borro-los-datos-del-navegador',
    'se-actualizan-solos-los-tipos-de-cambio',
    'puedo-cambiar-de-idioma',
  ],
  glossary: [
    'tcg-juego-de-cartas-coleccionables',
    'expansion',
    'sobre',
    'precio-por-sobre',
    'pvp',
    'extras-de-un-producto',
    'ideal-y-maximo',
    'veredicto',
    'hallazgo',
    'favorito-wishlist-y-obtenido',
    'tipo-de-cambio',
  ],
};
const MIN_MEAN = 65;
const MAX_MEAN = 75;
const MAX_LINE = 85;
const OPEN_WIDTHS = [320, 1280];
const MIDDLE = 3;

const open = async (page: Page, path: string, language: Language = 'es', width = 1280) => {
  await page.setViewportSize({ width, height: 800 });
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
    [LANGUAGE_KEY, language],
  );
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
};

const lineLengths = async (page: Page) => {
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(() =>
    [...document.fonts].some((font) => font.status === 'loaded'),
  );
  expect(loaded).toBe(true);
  return page.evaluate(() => {
    const range = document.createRange();
    const paragraphs = [...document.querySelectorAll('main p')].filter(
      (paragraph) => !paragraph.closest('nav, app-tools-calculator'),
    );
    return paragraphs.flatMap((paragraph) => {
      const rows = new Map<number, number>();
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (let at = 0; at < (node.textContent ?? '').length; at++) {
          range.setStart(node, at);
          range.setEnd(node, at + 1);
          const [rect] = range.getClientRects();
          if (!rect) continue;
          const row = Math.round((rect.top + rect.bottom) / 20);
          rows.set(row, (rows.get(row) ?? 0) + 1);
        }
      }
      return [...rows.entries()]
        .sort(([first], [second]) => first - second)
        .slice(0, -1)
        .map(([, characters]) => characters);
    });
  });
};

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

const textWidths = (page: Page) =>
  page.evaluate(() => {
    const main = document.querySelector('main') as HTMLElement;
    const style = getComputedStyle(main);
    const inner = main.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const paragraphs = [...main.querySelectorAll('p')].filter(
      (paragraph) =>
        !paragraph.closest('nav, app-tools-calculator, app-home-guide') &&
        paragraph.getClientRects().length > 0,
    );
    return {
      inner,
      widths: paragraphs.map((paragraph) => paragraph.getBoundingClientRect().width),
    };
  });

for (const language of LANGUAGES) {
  for (const { key, path } of MEASURED) {
    test(`5c-5 keeps ${key} at about 70 characters per line at 1280 px, in ${language}`, async ({
      page,
    }) => {
      await open(page, path, language);
      const lines = await lineLengths(page);
      expect(lines.length).toBeGreaterThan(0);
      expect(mean(lines)).toBeGreaterThanOrEqual(MIN_MEAN);
      expect(mean(lines)).toBeLessThanOrEqual(MAX_MEAN);
      expect(Math.max(...lines)).toBeLessThanOrEqual(MAX_LINE);
    });

    for (const width of NARROW_WIDTHS) {
      test(`5c-6 keeps the width of the ${key} text at ${width} px with a wide font, in ${language}`, async ({
        page,
      }) => {
        await open(page, path, language, width);
        await useWideFont(page);
        const { inner, widths } = await textWidths(page);
        expect(widths.length).toBeGreaterThan(0);
        for (const paragraphWidth of widths) expect(paragraphWidth).toBeCloseTo(inner, 0);
        await expectFits(page, width, [page.getByRole('main').locator('p')]);
      });
    }
  }
}

const columnOf = (page: Page) =>
  page.evaluate(() => {
    const box = (element: Element | null) => {
      const { left, width } = (element as HTMLElement).getBoundingClientRect();
      return { left, width, center: left + width / 2 };
    };
    const main = document.querySelector('main') as HTMLElement;
    return {
      view: document.documentElement.clientWidth / 2,
      heading: box(main.querySelector('h1')),
      text: box(main.querySelector('p')),
    };
  });

for (const { key, path } of CENTERED) {
  test(`5c-5 centers the column of ${key} at 1280 px with its title`, async ({ page }) => {
    await open(page, path);
    const { view, heading, text } = await columnOf(page);
    expect(heading.center).toBeCloseTo(view, 0);
    expect(text.center).toBeCloseTo(view, 0);
    expect(heading.width).toBeCloseTo(text.width, 0);
    expect(text.width).toBeLessThan(view);
  });

  for (const width of NARROW_WIDTHS) {
    test(`5c-6 keeps the title of ${key} on the left of the text at ${width} px`, async ({
      page,
    }) => {
      await open(page, path, 'es', width);
      const { heading, text } = await columnOf(page);
      expect(heading.left).toBeCloseTo(text.left, 0);
      expect(heading.width).toBeCloseTo(text.width, 0);
    });
  }
}

test('5c-5 measures the limit: without it the same page passes 100 characters per line', async ({
  page,
}) => {
  await open(page, '/faq/');
  const limited = mean(await lineLengths(page));
  await page.addStyleTag({ content: 'main * { max-width: none !important }' });
  const free = mean(await lineLengths(page));
  expect(free).toBeGreaterThan(100);
  expect(limited).toBeLessThan(free);
});

for (const path of ['/', '/nope']) {
  test(`5c-5 leaves the width of ${path} as it was`, async ({ page }) => {
    await open(page, path);
    const { inner, widths } = await textWidths(page);
    expect(widths.length).toBeGreaterThan(0);
    for (const paragraphWidth of widths) expect(paragraphWidth).toBeCloseTo(inner, 0);
  });
}

const indexOf = (page: Page) =>
  page.getByRole('navigation', { name: /^(En esta página|On this page)$/ });
const sectionHeadings = (page: Page) => page.getByRole('main').locator('h2[id]');

for (const language of LANGUAGES) {
  for (const { key, path } of INDEXED) {
    test(`5c-7 lists the headings of ${key} in order, in ${language}`, async ({ page }) => {
      await open(page, path, language);
      const expected = TEXTS[language].pages[key].sections.map(
        ({ heading }: { heading: string }) => heading,
      );
      await expect(indexOf(page).getByRole('link')).toHaveText(expected);
      await expect(sectionHeadings(page)).toHaveText(expected);
      await expect(indexOf(page)).toBeVisible();
      await expect(indexOf(page).getByRole('heading')).toHaveCount(0);
    });

    test(`5c-9 keeps the same ids in ${language} on ${key}`, async ({ page }) => {
      await open(page, path, language);
      const ids = await sectionHeadings(page).evaluateAll((headings) =>
        headings.map((item) => item.id),
      );
      expect(ids).toEqual(IDS[key as keyof typeof IDS]);
    });
  }

  for (const { key, path } of [...UNINDEXED, { key: 'calculator', path: '/calculadora/' }]) {
    test(`5c-7 gives ${key} no index and no heading ids, in ${language}`, async ({ page }) => {
      await open(page, path, language);
      await expect(indexOf(page)).toHaveCount(0);
      await expect(page.getByRole('main').locator('[id]:is(h1, h2)')).toHaveCount(0);
    });
  }
}

const isInView = async (page: Page, target: Locator) => {
  const box = await boxOf(target);
  const height = page.viewportSize()?.height ?? 0;
  expect(box.y).toBeGreaterThanOrEqual(5);
  expect(box.y + box.height).toBeLessThanOrEqual(height);
};

const expectLanded = async (page: Page, target: Locator) => {
  await expect(target).toBeFocused();
  await expect(async () => isInView(page, target)).toPass();
  expect(await target.evaluate((item) => getComputedStyle(item).outline)).toMatch(/^3px solid /);
};

const middleEntry = async (page: Page, key: 'faq' | 'glossary') => {
  const sections = TEXTS.es.pages[key].sections;
  const { heading } = sections[MIDDLE];
  return {
    link: indexOf(page).getByRole('link', { name: heading, exact: true }),
    target: page.getByRole('heading', { level: 2, name: heading, exact: true }),
  };
};

for (const { key, path } of INDEXED) {
  for (const width of OPEN_WIDTHS) {
    for (const activation of ['Enter', 'click'] as const) {
      test(`5c-8 jumps to a middle heading of ${key} with ${activation} at ${width} px`, async ({
        page,
      }) => {
        await open(page, path, 'es', width);
        const { link, target } = await middleEntry(page, key as 'faq' | 'glossary');
        await link.focus();
        await expect(link).toBeFocused();
        await expect(target).not.toBeFocused();
        await (activation === 'Enter' ? link.press('Enter') : link.click());
        await expectLanded(page, target);
        await expect(page).toHaveURL(new RegExp(`#${IDS[key as keyof typeof IDS][MIDDLE]}$`));

        await page.keyboard.press('Tab');
        expect(
          await target.evaluate(
            (item) =>
              !!(
                item.compareDocumentPosition(document.activeElement as Node) &
                Node.DOCUMENT_POSITION_FOLLOWING
              ),
          ),
        ).toBe(true);

        await page.evaluate(() => window.scrollTo(0, 0));
        await link.focus();
        await expect(link).toBeFocused();
        await link.press('Enter');
        await expectLanded(page, target);
      });
    }
  }

  test(`5c-8 does not land on the heading of ${key} when the page is loaded without the fragment`, async ({
    page,
  }) => {
    await open(page, path);
    const { link, target } = await middleEntry(page, key as 'faq' | 'glossary');
    await link.focus();
    await expect(link).toBeFocused();
    await expect(target).not.toBeFocused();
  });
}

test('5c-8 opens /glosario/#hallazgo on its heading, with focus', async ({ page }) => {
  await open(page, '/glosario/#hallazgo');
  await expectLanded(page, page.getByRole('heading', { level: 2, name: 'Hallazgo' }));
});

test.describe('the served HTML', () => {
  test.use({ javaScriptEnabled: false });

  for (const { key, path } of TEXT_PAGES) {
    test(`5c-9 serves the headings and paragraphs of ${key} as the dictionary has them`, async ({
      page,
    }) => {
      await page.goto(path);
      const { title, intro, sections } = TEXTS.es.pages[key];
      const expected = [
        title,
        intro,
        ...sections.flatMap(
          ({ heading, paragraphs }: { heading: string; paragraphs: string[] }) => [
            heading,
            ...paragraphs,
          ],
        ),
        TEXTS.es.common.seeAlso,
      ];
      const served = page.locator('main :is(h1, h2, p):not(nav *):not(:has(time))');
      await expect(served).toHaveText(expected);

      const index = page.locator('main nav');
      const isIndexed = INDEXED.some((item) => item.key === key);
      await expect(index).toHaveCount(isIndexed ? 1 : 0);
      if (isIndexed)
        await expect(index.getByRole('link')).toHaveText(
          sections.map(({ heading }: { heading: string }) => heading),
        );
    });
  }

  for (const key of ['faq', 'glossary'] as const) {
    test(`5c-9 serves the fixed ids of ${key}`, async ({ page }) => {
      await page.goto(INDEXED.find((item) => item.key === key)?.path ?? '');
      const ids = await sectionHeadings(page).evaluateAll((headings) =>
        headings.map((item) => item.id),
      );
      expect(ids).toEqual(IDS[key]);
      expect(new Set(ids).size).toBe(ids.length);
    });
  }
});
