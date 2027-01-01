import { TestBed } from '@angular/core/testing';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { RATES } from '@core/data/rates/rates';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import {
  CALENDAR,
  ExpansionData,
  LIBRARY,
  NEWS,
  expansionDefinition,
} from '@core/data/user/user-data';
import { StoredDefinition, encode } from '@core/storage/stored-data';
import { localDay } from '@core/utils/day';
import { NEVER, Observable, of } from 'rxjs';
import { catalogOf, expansionOf } from '../../../testing/catalog-fixture';
import { savedData } from '../../../testing/storage';
import { BackupService } from './backup.service';

const BASE = expansionOf('Box;6;20;;;EN;;;box');
const CATALOG = catalogOf([BASE, { ...BASE, id: 'more', name: 'More', products: [] }]);
const MAX_SIZE = 20 * 1024 * 1024;
const A = 'boostermath.v2.expansion.base';
const B = 'boostermath.v2.expansion.more';
const NOTHING_SEEN = { expansions: [], isLibraryBlocked: false };

const dataOf = (data: Partial<ExpansionData> = {}) => ({
  ...expansionDefinition('base').initial,
  ...data,
});

const put = <T>(definition: StoredDefinition<T>, data: T) =>
  localStorage.setItem(definition.key, encode(definition, data) ?? '');

const marked = (id: string, rates: Record<string, number> = {}) =>
  dataOf({ products: { [`${id}/box`]: { isFavorite: true } }, rates });

const seed = () => {
  put(expansionDefinition('base'), marked('base', { JPY: 190 }));
  put(expansionDefinition('more'), marked('more'));
  put(LIBRARY, {
    ...LIBRARY.initial,
    expansionEdits: { base: { name: 'Mi base' } },
  });
  put(CALENDAR, {
    mine: [{ id: 'm', date: '2026-01-01', title: 'Mine', color: '#000000' }],
    hidden: [],
  });
  put(NEWS, { mine: [{ name: 'Web', url: 'https://web.test' }], hidden: [] });
  put(RATES, { edits: { CNY: 8 } });
};

const stored = () => ({ ...localStorage });

const fileOf = (content: unknown) => {
  const text = typeof content === 'string' ? content : JSON.stringify(content);
  return { size: text.length, text: () => Promise.resolve(text) } as File;
};

const backupOf = (file: object = {}) => ({
  format: 'boostermath-backup',
  version: 1,
  scope: 'all',
  exportedAt: 1,
  games: [],
  gameEdits: {},
  hiddenGames: [],
  expansions: [],
  expansionEdits: {},
  data: {},
  ...file,
});

const wished = (id: string) => ({
  seedRevision: 0,
  seedKeys: [],
  findings: [],
  products: { [`${id}/box`]: { isWished: true } },
});

const BOTH = backupOf({ data: { base: wished('base'), more: wished('more') } });

describe('BackupService', () => {
  const load = vi.fn<() => Observable<typeof CATALOG>>(() => of(CATALOG));
  const downloads: { name: string; content: Blob }[] = [];
  const { createObjectURL, revokeObjectURL } = URL;
  let blob: Blob;
  const lastDownload = () => downloads[downloads.length - 1];

  const start = async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CatalogRepository, useValue: { load } }],
    });
    const service = TestBed.inject(BackupService);
    await TestBed.inject(CatalogStore).whenLoaded();
    return service;
  };

  const downloaded = async () => JSON.parse(await lastDownload().content.text());

  const previewOf = async (service: BackupService, content: unknown) => {
    const preview = await service.preview(fileOf(content));
    if (typeof preview === 'string') throw new Error(preview);
    return preview;
  };

  const fillUp = (full: string) => {
    const write = Storage.prototype.setItem;
    return vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key,
      text,
    ) {
      if (key === full) throw new DOMException('full', 'QuotaExceededError');
      write.call(this, key, text);
    });
  };

  const block = () =>
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

  beforeEach(() => {
    localStorage.clear();
    downloads.length = 0;
    load.mockReset().mockImplementation(() => of(CATALOG));
    URL.createObjectURL = (content) => {
      blob = content as Blob;
      return 'blob:backup';
    };
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      downloads.push({ name: this.download, content: blob });
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    localStorage.clear();
  });

  describe('canWrite', () => {
    it.each([
      ['loading', () => NEVER],
      ['failed', () => of({ ...CATALOG, hasGames: false })],
      ['partial', () => of({ ...CATALOG, hasAllExpansions: false })],
    ])('neither imports nor resets while the catalog is %s', async (_, result) => {
      seed();
      load.mockImplementation(result);
      TestBed.configureTestingModule({
        providers: [{ provide: CatalogRepository, useValue: { load } }],
      });
      const service = TestBed.inject(BackupService);
      TestBed.tick();
      const before = stored();
      expect(service.canWrite()).toBe(false);
      expect(await service.preview(fileOf(BOTH))).toBe('noCatalog');
      expect(service.resetExpansion('base', NOTHING_SEEN)).toBe('noCatalog');
      expect(service.resetAll(NOTHING_SEEN)).toBe('noCatalog');
      expect(stored()).toEqual(before);
    });

    it('does not apply a preview once the catalog is gone', async () => {
      const service = await start();
      const preview = await previewOf(service, BOTH);
      load.mockImplementation(() => of({ ...CATALOG, hasGames: false }));
      await TestBed.inject(CatalogStore).reload();
      expect(service.apply(preview)).toBe('noCatalog');
      expect(stored()).toEqual({});
    });
  });

  describe('export', () => {
    it('AC1 downloads one expansion without the others and changes nothing', async () => {
      seed();
      const service = await start();
      const before = stored();
      expect(service.exportExpansion('base')).toEqual({ missing: [] });
      expect(lastDownload().name).toBe(`boostermath-base-${localDay(new Date())}.json`);
      const file = await downloaded();
      expect(Object.keys(file.data)).toEqual(['base']);
      expect(file.scope).toBe('expansion');
      expect(file.rates).toBeUndefined();
      expect(stored()).toEqual(before);
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:backup');
    });

    it('exports all with the edited rates in use, global and inherited', async () => {
      seed();
      const service = await start();
      expect(service.exportAll()).toEqual({ missing: [] });
      expect(lastDownload().name).toBe(`boostermath-todo-${localDay(new Date())}.json`);
      expect((await downloaded()).rates).toEqual({ CNY: 8, JPY: 190 });
    });

    it.each([
      ['loading', () => NEVER],
      ['failed', () => of({ ...CATALOG, expansions: [], hasGames: false })],
      ['partial', () => of({ ...CATALOG, expansions: [BASE], hasAllExpansions: false })],
    ])('keeps the inherited rates while the catalog is %s', async (_, result) => {
      put(expansionDefinition('absent'), marked('absent', { JPY: 190 }));
      load.mockImplementation(result);
      TestBed.configureTestingModule({
        providers: [{ provide: CatalogRepository, useValue: { load } }],
      });
      const service = TestBed.inject(BackupService);
      TestBed.tick();
      expect(service.exportAll()).toEqual({ missing: [] });
      expect((await downloaded()).rates).toEqual({ JPY: 190 });
    });

    it.each([
      ['failed', { hasGames: false }, {}, ['boostermath.v2.rates-in-use']],
      ['partial', { hasAllExpansions: false }, {}, ['boostermath.v2.rates-in-use']],
      ['failed, with that currency edited', { hasGames: false }, { JPY: 180 }, []],
      ['complete', {}, {}, []],
    ])(
      'warns of two inherited rates only when nothing tells them apart: catalog %s',
      async (_, state, edits, missing) => {
        put(expansionDefinition('absent'), marked('absent', { JPY: 190 }));
        put(expansionDefinition('gone'), marked('gone', { JPY: 160 }));
        put(RATES, { edits });
        load.mockImplementation(() => of({ ...CATALOG, expansions: [], ...state }));
        const service = await start();
        expect(service.exportAll()).toEqual({ missing });
        expect(downloads).toHaveLength(missing.length ? 0 : 1);
        expect(service.exportAll({ isConfirmed: true })).toEqual({ missing });
        expect(lastDownload()).toBeDefined();
      },
    );

    it('exports the rates of an own expansion', async () => {
      const info = { id: 'mine', gameId: 'pokemon', name: 'Mine', query: '', series: '', logo: '' };
      put(LIBRARY, {
        ...LIBRARY.initial,
        expansions: [{ ...info, releases: [], ideal: 6, max: 7, rates: { KRW: 1400 } }],
      });
      const service = await start();
      service.exportAll();
      expect((await downloaded()).rates).toEqual({ KRW: 1400 });
    });

    it('does not export a published rate that nobody edited', async () => {
      put(expansionDefinition('base'), marked('base', { CNY: 7.524 }));
      const service = await start();
      service.exportAll();
      expect((await downloaded()).rates).toEqual({});
    });

    it('waits for confirmation when some data cannot be read', async () => {
      seed();
      localStorage.setItem(B, 'damaged');
      const service = await start();
      expect(service.exportAll()).toEqual({ missing: [B] });
      expect(service.exportExpansion('more')).toEqual({ missing: [B] });
      expect(downloads).toEqual([]);
      expect(service.exportAll({ isConfirmed: true })).toEqual({ missing: [B] });
      expect(service.exportExpansion('more', { isConfirmed: true })).toEqual({ missing: [B] });
      expect(downloads).toHaveLength(2);
    });

    it('reports a download that cannot start or a blocked storage', async () => {
      const service = await start();
      URL.createObjectURL = () => {
        throw new Error('no');
      };
      expect(service.exportAll()).toBe('failed');
      block();
      expect(service.exportExpansion('base')).toBe('failed');
      expect(service.downloadLegacy()).toBe('failed');
    });
  });

  describe('legacy data', () => {
    const OLD = {
      'boostermath.v1.s.base': JSON.stringify({
        csv: 'Box;6;20;;;EN;;',
        finds: [],
        fav: { Box: true },
      }),
      'boostermath.v1.cal': '{ broken',
    };

    it('AC11 downloads the old keys as they are', async () => {
      for (const [key, text] of Object.entries(OLD)) localStorage.setItem(key, text);
      put(RATES, { edits: {} });
      const service = await start();
      expect(service.hasLegacy()).toBe(true);
      expect(service.downloadLegacy()).toBe('saved');
      expect(lastDownload().name).toBe(`boostermath-antiguos-${localDay(new Date())}.json`);
      expect(await downloaded()).toEqual({
        format: 'boostermath-v1-storage',
        version: 1,
        keys: OLD,
      });
    });

    it('AC11 has nothing to offer without old data or without storage', async () => {
      expect((await start()).hasLegacy()).toBe(false);
      block();
      expect((await start()).hasLegacy()).toBe(false);
    });
  });

  describe('import', () => {
    it('AC3 previews without writing and writes on apply', async () => {
      seed();
      const service = await start();
      const before = stored();
      const preview = await previewOf(service, BOTH);
      expect(preview.summary.merged).toEqual(['Base', 'More']);
      expect(stored()).toEqual(before);
      const open = TestBed.inject(UserDataRepository).expansion('base');
      expect(service.apply(preview)).toBe('saved');
      expect(savedData(A).products['base/box']).toEqual({ isFavorite: true, isWished: true });
      expect(open.value().products['base/box']).toEqual({ isFavorite: true, isWished: true });
      expect(localStorage.getItem(NEWS.key)).toBe(before[NEWS.key]);
    });

    it('AC2 brings back everything that was exported', async () => {
      seed();
      const service = await start();
      service.exportAll();
      const file = await downloaded();
      const before = stored();
      localStorage.clear();
      expect(service.apply(await previewOf(service, file))).toBe('saved');
      expect(savedData(LIBRARY.key)).toEqual(JSON.parse(before[LIBRARY.key]).data);
      expect(savedData(CALENDAR.key)).toEqual(JSON.parse(before[CALENDAR.key]).data);
      expect(savedData(NEWS.key)).toEqual(JSON.parse(before[NEWS.key]).data);
      expect(savedData(A)).toEqual(marked('base'));
      expect(savedData(B)).toEqual(marked('more'));
      expect(savedData(RATES.key)).toEqual({ edits: { CNY: 8, JPY: 190 } });
    });

    it('[coleccion-expansiones] AC10 imports twice an exported file without duplicates', async () => {
      const collections = [{ id: 'mia', gameId: 'pokemon', name: 'Mía', logo: '' }];
      put(LIBRARY, { ...LIBRARY.initial, collections });
      const service = await start();
      service.exportAll();
      const file = await downloaded();
      localStorage.clear();
      expect(service.apply(await previewOf(service, file))).toBe('saved');
      expect(service.apply(await previewOf(service, file))).toBe('saved');
      expect(savedData(LIBRARY.key).collections).toEqual(collections);
    });

    it.each([
      ['notJson', '{'],
      ['notBoosterMath', { other: true }],
      ['newer', backupOf({ version: 2 })],
      ['invalid', backupOf({ hiddenGames: [1] })],
    ])('AC5 rejects a file as %s without writing', async (reason, content) => {
      seed();
      const service = await start();
      const before = stored();
      expect(await service.preview(fileOf(content))).toBe(reason);
      expect(stored()).toEqual(before);
    });

    it('AC5 rejects a file over 20 MB without reading it', async () => {
      const service = await start();
      const text = vi.fn();
      expect(await service.preview({ size: MAX_SIZE + 1, text } as unknown as File)).toBe(
        'tooLarge',
      );
      expect(text).not.toHaveBeenCalled();
    });

    it('AC5 accepts a file of exactly 20 MB', async () => {
      const service = await start();
      const text = () => Promise.resolve(JSON.stringify(BOTH));
      expect(await service.preview({ size: MAX_SIZE, text } as File)).toHaveProperty('summary');
      const long = { size: 1, text: () => Promise.resolve(' '.repeat(MAX_SIZE)) } as File;
      expect(await service.preview(long)).toBe('notJson');
    });

    it('AC5 rejects a text over the limit and a file that cannot be read', async () => {
      const service = await start();
      const long = { size: 1, text: () => Promise.resolve(' '.repeat(MAX_SIZE + 1)) } as File;
      expect(await service.preview(long)).toBe('tooLarge');
      const broken = { size: 1, text: () => Promise.reject(new Error('gone')) } as File;
      expect(await service.preview(broken)).toBe('notJson');
    });

    it('reads and saves a file of several megabytes', async () => {
      const service = await start();
      const notes = 'x'.repeat(4_500_000);
      const big = backupOf({
        data: { base: { ...wished('base'), products: { 'base/box': { notes } } } },
      });
      expect(service.apply(await previewOf(service, big))).toBe('saved');
      expect(savedData(A).products['base/box'].notes).toHaveLength(notes.length);
    });

    it.each([A, B])(
      'AC7 leaves every key as it was when there is no space for %s',
      async (full) => {
        seed();
        const service = await start();
        const preview = await previewOf(service, BOTH);
        const before = stored();
        fillUp(full);
        expect(service.apply(preview)).toBe('failed');
        expect(stored()).toEqual(before);
      },
    );

    it('AC7 writes nothing when a merged value cannot be saved', async () => {
      seed();
      const service = await start();
      const preview = await previewOf(service, BOTH);
      const before = stored();
      const { stringify } = JSON;
      vi.spyOn(JSON, 'stringify').mockImplementation((value: unknown) => {
        const text = stringify(value);
        if (String(text).startsWith('{"v":') && text.includes('more/box')) {
          throw new RangeError('too long');
        }
        return text;
      });
      expect(service.apply(preview)).toBe('failed');
      expect(stored()).toEqual(before);
    });

    it.each([
      ['one', (service: BackupService) => service.resetExpansion('base', NOTHING_SEEN)],
      ['all', (service: BackupService) => service.resetAll(NOTHING_SEEN)],
    ])('AC9 drops a change that was never stored when it resets %s', async (_, reset) => {
      const service = await start();
      const open = TestBed.inject(UserDataRepository).expansion('base');
      const failure = fillUp(A);
      expect(open.save({ ...open.value(), ideal: 3 })).toBe('failed');
      failure.mockRestore();
      expect(reset(service)).toBe('saved');
      expect(open.value()).toEqual(dataOf());
      expect(open.hasSaveFailed()).toBe(false);
      expect(stored()).toEqual({});
    });

    it('keeps the imported data in a store whose last save had failed', async () => {
      seed();
      const service = await start();
      const open = TestBed.inject(UserDataRepository).expansion('base');
      const failure = fillUp(A);
      expect(open.save({ ...open.value(), ideal: 3 })).toBe('failed');
      failure.mockRestore();
      expect(service.apply(await previewOf(service, BOTH))).toBe('saved');
      expect(open.value()).toEqual(savedData(A));
      expect(open.hasSaveFailed()).toBe(false);
      expect(open.save({ ...open.value(), max: 9 })).toBe('saved');
      expect(savedData(A).products['base/box']).toEqual({ isFavorite: true, isWished: true });
    });

    it('previews but does not save with a blocked storage', async () => {
      const service = await start();
      block();
      expect(service.apply(await previewOf(service, BOTH))).toBe('failed');
    });

    it('asks again when data gets blocked after the preview', async () => {
      seed();
      const service = await start();
      const preview = await previewOf(service, BOTH);
      localStorage.setItem(B, 'damaged');
      const before = stored();
      expect(service.apply(preview)).toBe('changed');
      expect(stored()).toEqual(before);
      const repeated = await previewOf(service, BOTH);
      expect(repeated.summary.replacedExpansions).toEqual(['More']);
      expect(service.apply(repeated)).toBe('saved');
      expect(savedData(B).products).toEqual({ 'more/box': { isWished: true } });
    });
  });

  describe('reset', () => {
    it('AC9 restores one expansion and keeps the rest and its rates', async () => {
      seed();
      const service = await start();
      const before = stored();
      expect(service.resetBlocks('base')).toEqual(NOTHING_SEEN);
      expect(stored()).toEqual(before);
      expect(service.resetExpansion('base', NOTHING_SEEN)).toBe('saved');
      expect(savedData(A)).toEqual(dataOf({ rates: { JPY: 190 } }));
      expect(savedData(LIBRARY.key).expansionEdits).toEqual({});
      expect(localStorage.getItem(B)).toBe(before[B]);
      expect(localStorage.getItem(CALENDAR.key)).toBe(before[CALENDAR.key]);
      expect(localStorage.getItem(RATES.key)).toBe(before[RATES.key]);
    });

    it('AC10 restores every catalog expansion and keeps own ones', async () => {
      seed();
      put(expansionDefinition('mine'), marked('mine'));
      const service = await start();
      const before = stored();
      expect(service.resetAll(service.resetBlocks())).toBe('saved');
      expect(savedData(B)).toEqual(dataOf());
      expect(localStorage.getItem('boostermath.v2.expansion.mine')).toBe(
        before['boostermath.v2.expansion.mine'],
      );
      expect(localStorage.getItem(NEWS.key)).toBe(before[NEWS.key]);
    });

    it('names the blocked data and does not write over a blocked library', async () => {
      seed();
      localStorage.setItem(B, 'damaged');
      localStorage.setItem(LIBRARY.key, 'damaged');
      const service = await start();
      const seen = service.resetBlocks();
      expect(seen).toEqual({ expansions: [{ id: 'more', name: 'More' }], isLibraryBlocked: true });
      expect(service.resetAll(seen)).toBe('saved');
      expect(savedData(B)).toEqual(dataOf());
      expect(localStorage.getItem(LIBRARY.key)).toBe('damaged');
    });

    it('names a blocked expansion as the user renamed it', async () => {
      seed();
      localStorage.setItem(A, 'damaged');
      const service = await start();
      expect(service.resetBlocks('base').expansions).toEqual([{ id: 'base', name: 'Mi base' }]);
    });

    it.each([B, LIBRARY.key])('asks again when %s gets blocked meanwhile', async (key) => {
      seed();
      const service = await start();
      const seen = service.resetBlocks();
      localStorage.setItem(key, 'damaged');
      const before = stored();
      expect(service.resetAll(seen)).toBe('changed');
      expect(stored()).toEqual(before);
    });

    it('AC7 leaves every key as it was when there is no space', async () => {
      seed();
      const service = await start();
      const before = stored();
      fillUp(B);
      expect(service.resetAll(NOTHING_SEEN)).toBe('failed');
      expect(stored()).toEqual(before);
    });

    it('does not reset with a blocked storage', async () => {
      const service = await start();
      block();
      expect(service.resetBlocks()).toEqual(NOTHING_SEEN);
      expect(service.resetAll(NOTHING_SEEN)).toBe('failed');
    });
  });
});
