import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { CatalogRepository } from './catalog.repository';

const GAMES = [{ id: 'g', name: 'Game', icon: 'x', expansions: ['a.json', 'b.json'] }];
const CALENDAR = [{ d: '2026-11-06', t: 'Launch', c: '#16a34a' }];
const NEWS = [
  { n: 'Web', u: 'https://example.com' },
  { n: 'Bad', u: 'javascript:alert(1)' },
];
const expansion = (id: string, change = {}) => ({
  id,
  name: id.toUpperCase(),
  rev: 2,
  ok: 5,
  mx: 8,
  fx: { JPY: 180 },
  rel: [['Europa', '2026-11-06']],
  csv: [
    '# nombre;sobres',
    'Box JP;9;4500 JPY;Pin:1,5|Promo:ES=5 EN=6|bad;Web;;2026-01-01;https://img.test/a.png;box',
    'Deck;0;17,99;;;en;;javascript:x;deck',
  ].join('\n'),
  noex: { Deck: true },
  dates: { Deck: '2026-02-02' },
  finds: [
    { n: 'Deck', s: 'Shop', p: 15, u: 'https://shop.test', t: 7, h: [{ p: 16, t: 3 }] },
    { n: 'Deck', s: 'Bad', p: 15, u: 'javascript:x' },
    { n: 'Gone', s: 'Shop', p: 1 },
  ],
  ...change,
});

describe('CatalogRepository', () => {
  const load = async (files: Record<string, unknown>) => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const catalog = firstValueFrom(TestBed.inject(CatalogRepository).load());
    const http = TestBed.inject(HttpTestingController);
    for (let pending = http.match(() => true); pending.length; pending = http.match(() => true)) {
      for (const request of pending) {
        const name = request.request.url.replace('data/', '');
        if (files[name]) request.flush(files[name] as object);
        else request.flush('', { status: 404, statusText: 'Not found' });
      }
    }
    return catalog;
  };
  const all = {
    'games.json': GAMES,
    'a.json': expansion('a'),
    'b.json': expansion('b'),
    'calendario.json': CALENDAR,
    'noticias.json': NEWS,
  };

  it('puts each expansion in the collection that games.json gives it', async () => {
    const collections = [{ id: 'c', name: 'C', expansions: ['b.json'] }];
    const catalog = await load({ ...all, 'games.json': [{ ...GAMES[0], collections }] });
    expect(catalog.collections).toEqual([
      { id: 'c', gameId: 'g', name: 'C', logo: '', logoEn: '' },
    ]);
    expect(catalog.expansions.map(({ id, collectionId }) => [id, collectionId])).toEqual([
      ['a', undefined],
      ['b', 'c'],
    ]);
  });

  it('AC1 reads the whole catalog', async () => {
    const catalog = await load(all);
    expect(catalog.missing).toEqual([]);
    expect(catalog.games).toEqual([{ id: 'g', name: 'Game', icon: 'x', image: '' }]);
    expect(catalog.calendar).toEqual([{ date: '2026-11-06', title: 'Launch', color: '#16a34a' }]);
    expect(catalog.news).toEqual([{ name: 'Web', url: 'https://example.com' }]);
    expect(catalog.expansions.map(({ id, gameId }) => [id, gameId])).toEqual([
      ['a', 'g'],
      ['b', 'g'],
    ]);
    expect(catalog.expansions[0]).toMatchObject({
      name: 'A',
      revision: 2,
      ideal: 5,
      max: 8,
      rates: { JPY: 180, CNY: 7.5 },
      releases: [{ region: 'Europa', date: '2026-11-06' }],
    });
  });

  it('AC1 reads the products', async () => {
    const { expansions } = await load(all);
    expect(expansions[0].products).toEqual([
      {
        id: 'a/box',
        name: 'Box JP',
        packs: 9,
        pvp: { amount: 4500, currency: 'JPY' },
        extras: [
          { description: 'Pin', values: [{ euros: 1.5 }] },
          {
            description: 'Promo',
            values: [
              { language: 'ES', euros: 5 },
              { language: 'EN', euros: 6 },
            ],
          },
        ],
        origin: 'Web',
        language: 'JP',
        date: '2026-01-01',
        image: 'https://img.test/a.png',
        hasExtras: true,
        asset: '',
      },
      {
        id: 'a/deck',
        name: 'Deck',
        packs: 0,
        pvp: { amount: 17.99, currency: 'EUR' },
        extras: [],
        origin: '',
        language: 'EN',
        date: '2026-02-02',
        image: '',
        hasExtras: false,
        asset: '',
      },
    ]);
  });

  it('offers the published photos of an expansion that has them', async () => {
    const { expansions } = await load({ ...all, 'a.json': expansion('a', { photos: true }) });
    expect(expansions[0].products.map(({ asset }) => asset)).toEqual([
      'assets/productos/a/box.webp',
      'assets/productos/a/deck.webp',
    ]);
  });

  it('offers no photo for a product the expansion marks as without one', async () => {
    const flagged = expansion('a', { photos: true, noPhoto: { 'Box JP': true } });
    const { expansions } = await load({ ...all, 'a.json': flagged });
    expect(expansions[0].products.map(({ asset }) => asset)).toEqual([
      '',
      'assets/productos/a/deck.webp',
    ]);
  });

  it('reads the findings of known products', async () => {
    const { expansions } = await load(all);
    expect(expansions[0].findings).toEqual([
      {
        productId: 'a/deck',
        shop: 'Shop',
        price: 15,
        url: 'https://shop.test',
        isAvailable: true,
        language: '',
        notes: '',
        history: [{ price: 16, at: 3 }],
        updatedAt: 7,
      },
      expect.objectContaining({ shop: 'Bad', url: '' }),
    ]);
  });

  it.each([
    ['absent', undefined],
    ['without a shape', { id: 'b' }],
    ['with a product without identifier', expansion('b', { csv: 'Box;1;;;;;;;' })],
    ['with a repeated identifier', expansion('b', { csv: 'A;1;;;;;;;x\nB;1;;;;;;;x' })],
  ])('AC2 tells which expansion is %s and keeps the rest', async (_, file) => {
    const catalog = await load({ ...all, 'b.json': file });
    expect(catalog.missing).toEqual(['b.json']);
    expect(catalog.expansions.map(({ id }) => id)).toEqual(['a']);
    expect(catalog).toMatchObject({ hasGames: true, hasAllExpansions: false });
  });

  it('AC2 survives without any file', async () => {
    const catalog = await load({});
    expect(catalog.expansions).toEqual([]);
    expect(catalog).toMatchObject({ hasGames: false, hasAllExpansions: true });
    expect([...catalog.missing].sort()).toEqual(['calendario.json', 'games.json', 'noticias.json']);
    expect(catalog).toMatchObject({ hasCalendarFailed: true, hasNewsFailed: true });
  });

  it('does not need the calendar nor the news', async () => {
    const catalog = await load({
      ...all,
      'calendario.json': undefined,
      'noticias.json': undefined,
    });
    expect(catalog).toMatchObject({ hasGames: true, hasAllExpansions: true });
  });
});
