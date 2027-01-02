import { TestBed } from '@angular/core/testing';
import { readExpansion } from '@core/data/catalog/catalog';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { StorageService } from '@core/storage/storage.service';
import { of, throwError } from 'rxjs';
import { LegacyMigrator } from './legacy-migrator';
import { MigrationService } from './migration.service';

const EXPANSION = readExpansion(
  { id: 'a', name: 'A', rev: 1, csv: 'Box;9;50;;;ES;;;box', finds: [] },
  'g',
);
const CATALOG = {
  games: [{ id: 'g', name: 'G', icon: '', image: '' }],
  expansions: EXPANSION ? [EXPANSION] : [],
  calendar: [],
  news: [],
  missing: [] as string[],
};
const DONE = 'boostermath.v2.migration';

describe('MigrationService loading', () => {
  const load = vi.fn(() => of(CATALOG));
  const created = vi.fn();
  const migrate = vi.fn((): 'postponed' | 'done' => 'done');
  const run = () => TestBed.inject(MigrationService).run();
  const oldData = () => localStorage.setItem('boostermath.v1.s.a', '{}');

  beforeEach(() => {
    localStorage.clear();
    load.mockReset().mockImplementation(() => of(CATALOG));
    created.mockReset();
    migrate.mockReset().mockImplementation(() => 'done');
    TestBed.configureTestingModule({
      providers: [
        { provide: CatalogRepository, useValue: { load } },
        {
          provide: LegacyMigrator,
          useFactory: () => {
            created();
            return { migrate };
          },
        },
      ],
    });
  });
  afterEach(() => localStorage.clear());

  it('IB-8 asks for nothing without old keys', async () => {
    expect(await run()).toBe('none');
    expect(created).not.toHaveBeenCalled();
    expect(load).not.toHaveBeenCalled();
  });

  it('IB-8 creates the migrator once when there are old keys', async () => {
    oldData();
    expect(await run()).toBe('done');
    expect(created).toHaveBeenCalledTimes(1);
    expect(migrate).toHaveBeenCalledWith(CATALOG);
  });

  it('IB-10 postpones when the catalog does not load', async () => {
    oldData();
    load.mockImplementation(() => throwError(() => new Error('offline')));
    expect(await run()).toBe('postponed');
    expect(migrate).not.toHaveBeenCalled();
  });

  it('IB-10 postpones when the migrator does not load', async () => {
    oldData();
    created.mockImplementation(() => {
      throw new Error('chunk');
    });
    expect(await run()).toBe('postponed');
  });

  it('IB-10 postpones when the migration throws', async () => {
    oldData();
    migrate.mockImplementation(() => {
      throw new Error('The migrated data is not valid');
    });
    expect(await run()).toBe('postponed');
  });

  it('IB-8 does not migrate when another tab has finished', async () => {
    oldData();
    const first = run();
    localStorage.setItem(DONE, '{}');
    expect(await first).toBe('none');
    expect(migrate).not.toHaveBeenCalled();
  });

  it('IB-8 has no await between the last check and the migration', async () => {
    oldData();
    const storage = TestBed.inject(StorageService);
    const read = storage.read.bind(storage);
    let hasTicked = false;
    vi.spyOn(storage, 'read').mockImplementation((key) => {
      if (key === DONE) {
        hasTicked = false;
        void Promise.resolve().then(() => (hasTicked = true));
      }
      return read(key);
    });
    let wasSync = false;
    migrate.mockImplementation(() => {
      wasSync = !hasTicked;
      return 'done';
    });
    await run();
    expect(wasSync).toBe(true);
  });
});
