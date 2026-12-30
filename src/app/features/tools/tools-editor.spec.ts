import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { NEVER, of } from 'rxjs';
import { CatalogExpansion, readExpansion } from '@core/data/catalog/catalog';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { formatAmount } from '@core/domain/pricing/price-format';
import { catalogOf } from '@testing/catalog-fixture';
import { savedData } from '@testing/storage';
import { provideTestTranslate } from '@testing/translate';
import { ToolsEditor } from './tools-editor';

@Component({ template: '' })
class Page {}

const released = (id: string, date: string, ok: number, mx: number, cny: number) =>
  readExpansion(
    { id, name: id, csv: '', finds: [], ok, mx, rel: [['Europa', date]], fx: { CNY: cny } },
    'pokemon',
  ) as CatalogExpansion;
const EXPANSIONS = [
  released('old', '2025-01-01', 4, 5, 7.1),
  released('new', '2026-01-01', 6, 7.5, 7.524),
];
const KEY = 'boostermath.v2.rates';

describe('ToolsEditor', () => {
  const start = async ({ url = '/', catalog = catalogOf(EXPANSIONS) } = {}) => {
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => of(catalog) } },
        provideRouter([
          { path: '', component: Page },
          { path: 'news', component: Page },
          { path: 'juegos/:game/:expansion', component: Page },
        ]),
      ],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    const editor = TestBed.inject(ToolsEditor);
    await TestBed.inject(CatalogStore).whenLoaded();
    const write = (change: Partial<ReturnType<typeof editor.draft>>) =>
      editor.draft.update((draft) => ({ ...draft, ...change }));
    return { editor, router, write };
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('lists the expansions with their game, the newest first and chosen', async () => {
    const { editor } = await start();
    expect(editor.expansions()).toEqual([
      { id: 'new', label: 'Pokémon · new' },
      { id: 'old', label: 'Pokémon · old' },
    ]);
    expect(editor.expansionId()).toBe('new');
  });

  it.each([
    ['54,00', 6, 'ok'],
    ['67,50', 7.5, 'wa'],
  ])('AC3 gives the verdict for 9 packs at %s', async (price, pricePerPack, verdict) => {
    const { editor, write } = await start();
    write({ packs: '9', price });
    expect(editor.calculation()).toEqual({ kind: 'per-pack', pricePerPack, verdict });
  });

  it.each([
    ['', '54'],
    ['9', ''],
    ['0', '54'],
    ['1,5', '54'],
    ['-3', '54'],
    ['abc', '54'],
    ['9', 'abc'],
  ])('AC4 has no result with %o packs at %o', async (packs, price) => {
    const { editor, write } = await start();
    write({ packs, price });
    expect(editor.calculation()).toBeNull();
  });

  it('AC5 changes the limits and the verdict with the expansion, not the rates', async () => {
    const { editor, write } = await start();
    write({ packs: '9', price: '54' });
    const rates = editor.rates();
    editor.expansionId.set('old');
    expect(editor.limits()).toEqual({ ideal: 4, max: 5 });
    expect(editor.calculation()).toMatchObject({ verdict: 'ko' });
    expect(editor.rates()).toEqual(rates);
  });

  it('AC5 takes the limits that the user gave to the chosen expansion', async () => {
    localStorage.setItem(
      'boostermath.v2.expansion.new',
      JSON.stringify({
        v: 1,
        data: {
          seedRevision: 0,
          seedKeys: [],
          findings: [],
          products: {},
          rates: {},
          ideal: 4,
          max: 6,
        },
      }),
    );
    const { editor, write } = await start();
    write({ packs: '9', price: '54' });
    expect(editor.limits()).toEqual({ ideal: 4, max: 6 });
    expect(editor.calculation()).toMatchObject({ verdict: 'wa' });
  });

  it('AC2 takes the expansion of the address when it is created', async () => {
    const { editor } = await start({ url: '/juegos/pokemon/old' });
    expect(editor.expansionId()).toBe('old');
  });

  it('AC2 follows the address on each expansion and keeps the chosen one elsewhere', async () => {
    const { editor, router, write } = await start({ url: '/juegos/pokemon/old' });
    write({ packs: '9' });
    expect(editor.expansionId()).toBe('old');
    await router.navigateByUrl('/news');
    expect(editor.expansionId()).toBe('old');
    await router.navigateByUrl('/juegos/pokemon/new');
    expect(editor.expansionId()).toBe('new');
    editor.expansionId.set('old');
    await router.navigateByUrl('/juegos/pokemon/new?language=ES');
    expect(editor.expansionId()).toBe('old');
    await router.navigateByUrl('/');
    expect(editor.expansionId()).toBe('old');
    expect(editor.draft().packs).toBe('9');
  });

  it.each(['/news', '/juegos/pokemon/new'])(
    'AC2 takes the address again after leaving for %s with the panel closed',
    async (away) => {
      const { editor, router } = await start({ url: '/juegos/pokemon/old' });
      expect(editor.expansionId()).toBe('old');
      editor.expansionId.set('new');
      await router.navigateByUrl(away);
      await router.navigateByUrl('/juegos/pokemon/old');
      expect(editor.expansionId()).toBe('old');
    },
  );

  it('AC6 converts with the rate of the newest expansion', async () => {
    const { editor, write } = await start();
    expect(formatAmount(editor.conversion() ?? 0)).toBe('0,13');
    write({ amount: '68' });
    expect(formatAmount(editor.conversion() ?? 0)).toBe('9,04');
    write({ currency: 'JPY' });
    expect(formatAmount(editor.conversion() ?? 0)).toBe('0,38');
    write({ amount: 'abc' });
    expect(editor.conversion()).toBeNull();
  });

  it('AC8 saves a rate and converts with it at once', async () => {
    const { editor, write } = await start();
    write({ amount: '76' });
    expect(editor.saveRate('CNY', 7.6)).toBe('saved');
    expect(savedData(KEY)).toEqual({ edits: { CNY: 7.6 } });
    expect(editor.conversion()).toBeCloseTo(10, 9);
    expect(editor.saveRate('CNY', 7.6)).toBe('blocked');
  });

  it('saves no rate while the catalog loads', () => {
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => NEVER } },
        provideRouter([]),
      ],
    });
    const editor = TestBed.inject(ToolsEditor);
    expect(editor.canEditRates()).toBe(false);
    expect(editor.saveRate('CNY', 7.6)).toBe('blocked');
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('AC13 tells a failed save and keeps the rate', async () => {
    const { editor } = await start();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(editor.saveRate('CNY', 7.6)).toBe('failed');
    expect(editor.rates().CNY).toBe(7.524);
  });

  it('AC13 does not save over newer data', async () => {
    const newer = JSON.stringify({ v: 2, data: { edits: {} } });
    localStorage.setItem(KEY, newer);
    const { editor } = await start();
    expect(editor.saveRate('CNY', 7.6)).toBe('blocked');
    expect(localStorage.getItem(KEY)).toBe(newer);
  });

  it('uses the default limits and saves no rate when the catalog fails', async () => {
    const { editor, write } = await start({ catalog: { ...catalogOf([], []), hasGames: false } });
    write({ packs: '9', price: '67,50' });
    expect(editor.limits()).toEqual({ ideal: 6, max: 7.5 });
    expect(editor.calculation()).toMatchObject({ verdict: 'wa' });
    expect(editor.expansions()).toEqual([]);
    expect(editor.canEditRates()).toBe(false);
    expect(editor.saveRate('CNY', 7.6)).toBe('blocked');
    expect(localStorage.getItem(KEY)).toBeNull();
  });
});
