import { computed } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';
import { CatalogExpansion, DEFAULT_RATES, readCalendar, readExpansion, readNews } from './catalog';
import { CatalogRepository } from './catalog.repository';
import { CatalogStore } from './catalog.store';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { pvpInEuros } from '@core/domain/pricing/product-price';

const EXPANSION = readExpansion(
  { id: 'a', name: 'A', rev: 1, csv: 'Box;9;50;;;ES;;;box', finds: [] },
  'g',
);
const CATALOG = {
  games: [{ id: 'g', name: 'G', icon: '', image: '' }],
  collections: [],
  expansions: EXPANSION ? [EXPANSION] : [],
  calendar: readCalendar([{ d: '2026-11-06', t: 'Release' }]) ?? [],
  news: readNews([{ n: 'Official', u: 'https://official.test' }]) ?? [],
  missing: [] as string[],
  hasCalendarFailed: false,
  hasNewsFailed: false,
  hasGames: true,
  hasAllExpansions: true,
};

const released = (id: string, date: string, cny: number, fxNote = id, fxNoteEn = id) =>
  readExpansion(
    {
      id,
      name: id,
      csv: 'Box CN;9;76 CNY;;;ZH;;;box',
      finds: [],
      rel: date ? [['Europa', date]] : [],
      fx: { CNY: cny },
      fxNote,
      fxNoteEn,
    },
    'g',
  ) as CatalogExpansion;
const RELEASES = [
  released('undated', '', 7.11),
  released('megaevolucion', '2025-10-10', 7.22),
  released('dominio-delta', '2026-11-06', 7.524, 'BCE 16/10/2026', 'ECB 16/10/2026'),
];
const saveCny = (id: string, CNY: number) =>
  localStorage.setItem(
    `boostermath.v2.expansion.${id}`,
    JSON.stringify({
      v: 1,
      data: { seedRevision: 0, seedKeys: [], findings: [], products: {}, rates: { CNY } },
    }),
  );

describe('CatalogStore', () => {
  const load = vi.fn(() => of(CATALOG));
  const start = async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: CatalogRepository, useValue: { load } }],
    });
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    return store;
  };
  const state = ({ games, hasFailed, isPartial, isLoading }: CatalogStore) => ({
    games: games().map(({ id }) => id),
    hasFailed: hasFailed(),
    isPartial: isPartial(),
    isLoading: isLoading(),
  });
  const GOOD = { games: ['g'], hasFailed: false, isPartial: false, isLoading: false };

  afterEach(() => localStorage.clear());
  beforeEach(() => {
    localStorage.clear();
    load.mockReset().mockImplementation(() => of(CATALOG));
  });

  it('loads the catalog once', async () => {
    const store = await start();
    await store.whenLoaded();
    expect(state(store)).toEqual(GOOD);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('AC10 tells a failed catalog and recovers when reloading', async () => {
    load.mockImplementationOnce(() =>
      of({ ...CATALOG, games: [], expansions: [], hasGames: false }),
    );
    const store = await start();
    expect(state(store)).toEqual({ ...GOOD, games: [], hasFailed: true });
    const slow = new Subject<typeof CATALOG>();
    load.mockImplementationOnce(() => slow.asObservable() as ReturnType<typeof load>);
    const loaded = store.reload();
    expect(store.isLoading()).toBe(true);
    TestBed.tick();
    slow.next(CATALOG);
    slow.complete();
    await loaded;
    expect(state(store)).toEqual(GOOD);
  });

  it('AC10 tells a partial catalog', async () => {
    load.mockImplementationOnce(() => of({ ...CATALOG, hasAllExpansions: false }));
    expect(state(await start())).toEqual({ ...GOOD, isPartial: true });
  });

  it('AC18 gives the dates and the sites of the catalog', async () => {
    const store = await start();
    expect(store.calendar()).toEqual(CATALOG.calendar);
    expect(store.news()).toEqual(CATALOG.news);
    expect([store.hasCalendarFailed(), store.hasNewsFailed()]).toEqual([false, false]);
  });

  it.each([
    ['the calendar', { hasCalendarFailed: true }, [true, false]],
    ['the news', { hasNewsFailed: true }, [false, true]],
  ])('AC18 tells that %s did not load', async (_, flags, failed) => {
    load.mockImplementation(() => of({ ...CATALOG, ...flags }));
    const store = await start();
    expect([store.hasCalendarFailed(), store.hasNewsFailed()]).toEqual(failed);
  });

  it('AC18 does not tell a failure while loading', () => {
    load.mockImplementation(() => new Subject<typeof CATALOG>());
    TestBed.configureTestingModule({
      providers: [{ provide: CatalogRepository, useValue: { load } }],
    });
    const store = TestBed.inject(CatalogStore);
    expect([store.calendar(), store.news()]).toEqual([[], []]);
    expect([store.hasCalendarFailed(), store.hasNewsFailed()]).toEqual([false, false]);
  });

  it('finds a game', async () => {
    const store = await start();
    expect(store.findGame('g')?.name).toBe('G');
    expect(store.findGame('x')).toBeUndefined();
    expect(store.findExpansion('g', 'a')?.name).toBe('A');
    expect(store.findExpansion('g', 'x')).toBeUndefined();
    expect(store.findExpansion('x', 'a')).toBeUndefined();
  });

  const startReleases = (expansions = RELEASES) => {
    load.mockImplementation(() => of({ ...CATALOG, expansions }));
    return start();
  };

  it('AC12 takes the rates and the note of the newest expansion of the catalog', async () => {
    const store = await startReleases();
    expect(store.rates()).toEqual({ CNY: 7.524, JPY: 177.5, KRW: 1499, TWD: 36.8, HKD: 8.83 });
    expect(store.ratesNote('es')).toBe('BCE 16/10/2026');
    expect(store.ratesNote('en')).toBe('ECB 16/10/2026');
  });

  it.each([
    ['the newest release over an older one', { 'dominio-delta': 7.8, megaevolucion: 7.6 }, 7.8],
    ['a published copy discarded', { 'dominio-delta': 7.4925, megaevolucion: 7.6 }, 7.6],
    ['a catalog copy discarded', { 'dominio-delta': 7.11, megaevolucion: 7.6 }, 7.6],
    ['a date over none', { undated: 7.9, megaevolucion: 7.6 }, 7.6],
    ['an expansion without a date', { undated: 7.9 }, 7.9],
  ])('AC12 keeps the rate edited in %s', async (_, saved, expected) => {
    Object.entries(saved).forEach(([id, cny]) => saveCny(id, cny));
    expect((await startReleases()).rates().CNY).toBe(expected);
  });

  it('AC12 keeps the first of the catalog, before the own ones, on the same day', async () => {
    const userData = () => TestBed.inject(UserDataRepository);
    saveCny('one', 7.6);
    saveCny('other', 7.8);
    saveCny('mine', 7.9);
    const store = await startReleases([
      released('one', '2026-01-01', 7.524),
      released('other', '2026-01-01', 7.524),
    ]);
    userData().library.save({
      ...userData().library.value(),
      expansions: [{ ...RELEASES[2], id: 'mine' }],
    });
    expect(store.rates().CNY).toBe(7.9);
    userData().library.save({
      ...userData().library.value(),
      expansions: userData()
        .library.value()
        .expansions.map((own) => ({
          ...own,
          releases: [{ region: 'Europa', date: '2026-01-01' }],
        })),
    });
    expect(store.rates().CNY).toBe(7.6);
  });

  const startWithOwn = async (rates: typeof DEFAULT_RATES) => {
    const store = await startReleases();
    const { library } = TestBed.inject(UserDataRepository);
    library.save({
      ...library.value(),
      expansions: [
        { ...RELEASES[2], id: 'mine', rates, releases: [{ region: 'Europa', date: '2027-01-01' }] },
      ],
    });
    return store;
  };

  it('AC12 takes no reference rates or note from a newer own expansion', async () => {
    const store = await startWithOwn(DEFAULT_RATES);
    expect(store.rates().CNY).toBe(7.524);
    expect(store.ratesNote('es')).toBe('BCE 16/10/2026');
  });

  it('AC12 keeps the rate that an own expansion brings with it', async () => {
    const store = await startWithOwn({ ...DEFAULT_RATES, CNY: 8.2 });
    expect(store.rates().CNY).toBe(8.2);
    saveCny('mine', 8.4);
    TestBed.resetTestingModule();
    expect((await startWithOwn({ ...DEFAULT_RATES, CNY: 8.2 })).rates().CNY).toBe(8.4);
  });

  it('AC9 AC10 applies an edited rate to every expansion', async () => {
    const store = await startReleases();
    const prices = computed(() =>
      store
        .games()[0]
        .expansions.slice(0, 2)
        .map((expansion) => {
          const view = store.view(expansion);
          return pvpInEuros(view.products[0], view);
        }),
    );
    expect(prices()).toEqual([76 / 7.524, 76 / 7.524]);
    const { rates } = TestBed.inject(UserDataRepository);
    rates.save({ edits: { CNY: 7.6 } });
    expect(prices()).toEqual([10, 10]);
    expect(store.rates().CNY).toBe(7.6);
  });

  it('gives the default rates without a catalog', async () => {
    const store = await startReleases([]);
    expect(store.rates().CNY).toBe(7.5);
    expect(store.ratesNote('es')).toBe('');
    expect(store.ratesNote('en')).toBe('');
  });

  it('dates the data of the catalog with its newest change, not with an own one', async () => {
    const store = await startReleases(
      ['2026-01-02', '2026-03-04', '2026-02-01'].map((updated, index) => ({
        ...RELEASES[index],
        updated,
      })),
    );
    const { library } = TestBed.inject(UserDataRepository);
    const own = { ...RELEASES[0], id: 'mine', updated: '2999-01-01' };
    library.save({ ...library.value(), expansions: [own] });
    expect(store.dataUpdated()).toBe('2026-03-04');
  });

  it('AC9 follows the data of the user', async () => {
    const store = await start();
    const userData = TestBed.inject(UserDataRepository);
    const [{ expansions }] = store.games();
    const ideal = computed(() => store.view(expansions[0]).ideal);
    expect(ideal()).toBe(6);
    const data = userData.expansion('a');
    data.save({ ...data.value(), ideal: 3 });
    expect(ideal()).toBe(3);
    userData.library.save({ ...userData.library.value(), hiddenGames: ['g'] });
    expect(store.games()).toEqual([]);
  });
});
