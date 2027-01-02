import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BackupService } from '@core/data/backup/backup.service';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { LIBRARY } from '@core/data/user/user-data';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { NEVER, of } from 'rxjs';
import { injectExpansionBackup } from './expansion-backup';

const CATALOG = catalogOf([expansionOf('Box;6;20;;;EN;;;box')]);
const NO_BLOCKS = { expansions: [], isLibraryBlocked: false };
const BLOCKED = { expansions: [{ id: 'base', name: 'Mi base' }], isLibraryBlocked: true };

describe('expansion backup', () => {
  const exportExpansion = vi.fn<BackupService['exportExpansion']>();
  const resetBlocks = vi.fn<BackupService['resetBlocks']>();
  const resetExpansion = vi.fn<BackupService['resetExpansion']>();
  const canWrite = signal(true);
  const id = signal('base');

  const start = async (catalog = of(CATALOG)) => {
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => catalog } },
        {
          provide: BackupService,
          useValue: { exportExpansion, resetBlocks, resetExpansion, canWrite },
        },
      ],
    });
    if (catalog !== NEVER) await TestBed.inject(CatalogStore).whenLoaded();
    return TestBed.runInInjectionContext(() => injectExpansionBackup(id, () => 'Base'));
  };

  beforeEach(() => {
    localStorage.clear();
    exportExpansion.mockReset().mockReturnValue({ missing: [] });
    resetBlocks.mockReset().mockReturnValue(NO_BLOCKS);
    resetExpansion.mockReset().mockReturnValue('saved');
    canWrite.set(true);
    id.set('base');
  });

  afterEach(() => localStorage.clear());

  it('AC1 exports this expansion and announces it', async () => {
    const backup = await start();
    backup.export();
    expect(exportExpansion).toHaveBeenCalledExactlyOnceWith('base', { isConfirmed: false });
    expect(backup.result()).toEqual({ message: 'Archivo descargado.', isError: false });
    expect(backup.missing()).toEqual([]);
  });

  it('AC12 reports a file that could not be created', async () => {
    exportExpansion.mockReturnValue('failed');
    const backup = await start();
    backup.export();
    expect(backup.result()).toEqual({
      message: 'No se ha podido crear el archivo. No se ha cambiado nada.',
      isError: true,
    });
  });

  it('asks before exporting an incomplete file, naming what is missing', async () => {
    exportExpansion.mockReturnValue({
      missing: [LIBRARY.key, 'boostermath.v2.expansion.base'],
    });
    const backup = await start();
    backup.export();
    expect(backup.result()).toBeNull();
    expect(backup.missing()).toEqual(['Juegos, expansiones y ediciones', 'Base']);
    backup.export({ isConfirmed: true });
    expect(exportExpansion).toHaveBeenLastCalledWith('base', { isConfirmed: true });
    expect(backup.missing()).toEqual([]);
    expect(backup.result()?.message).toBe('Archivo descargado.');
  });

  it('cancels an incomplete export without downloading', async () => {
    exportExpansion.mockReturnValue({ missing: [LIBRARY.key] });
    const backup = await start();
    backup.export();
    backup.cancel();
    expect(backup.missing()).toEqual([]);
    expect(exportExpansion).toHaveBeenCalledOnce();
  });

  it('AC9 asks with what would be lost and changes nothing until confirmed', async () => {
    resetBlocks.mockReturnValue(BLOCKED);
    const backup = await start();
    backup.askReset();
    expect(resetBlocks).toHaveBeenCalledExactlyOnceWith('base');
    expect(backup.reset()).toEqual({ lost: ['Mi base'], isLibraryBlocked: true });
    backup.close();
    expect(backup.reset()).toBeUndefined();
    expect(resetExpansion).not.toHaveBeenCalled();
  });

  it('AC9 resets with what was seen and announces it', async () => {
    resetBlocks.mockReturnValue(BLOCKED);
    const backup = await start();
    backup.askReset();
    backup.confirmReset();
    expect(resetExpansion).toHaveBeenCalledExactlyOnceWith('base', BLOCKED);
    expect(backup.reset()).toBeUndefined();
    expect(backup.result()).toEqual({ message: 'Expansión restablecida.', isError: false });
  });

  it.each([
    ['failed' as const, 'No hay espacio para guardar'],
    ['noCatalog' as const, 'El catálogo no se ha cargado entero'],
  ])('AC12 announces a reset that was not done: %s', async (done, opening) => {
    resetExpansion.mockReturnValue(done);
    const backup = await start();
    backup.askReset();
    backup.confirmReset();
    expect(backup.reset()).toBeUndefined();
    expect(backup.result()).toEqual({
      message: expect.stringContaining(opening),
      isError: true,
    });
  });

  it('asks again when the data changed, and forgets the notice on close', async () => {
    resetExpansion.mockReturnValue('changed');
    const backup = await start();
    backup.askReset();
    resetBlocks.mockReturnValue(BLOCKED);
    backup.confirmReset();
    expect(backup.reset()).toEqual({ lost: ['Mi base'], isLibraryBlocked: true });
    expect(backup.result()).toEqual({
      message: 'Los datos han cambiado. Revisa y vuelve a confirmar.',
      isError: false,
    });
    backup.close();
    expect(backup.result()).toBeNull();
  });

  it('forgets everything when the page moves to another expansion', async () => {
    const backup = await start();
    backup.export();
    backup.askReset();
    id.set('more');
    expect(backup.result()).toBeNull();
    expect(backup.reset()).toBeUndefined();
    backup.confirmReset();
    expect(resetExpansion).not.toHaveBeenCalled();
  });

  it('forgets what was missing when the page moves to another expansion', async () => {
    exportExpansion.mockReturnValue({ missing: [LIBRARY.key] });
    const backup = await start();
    backup.export();
    id.set('more');
    expect(backup.missing()).toEqual([]);
  });

  it('says nothing about the catalog while it is loading', async () => {
    canWrite.set(false);
    const backup = await start(NEVER);
    expect(backup.isCatalogMissing()).toBe(false);
  });

  it('explains a catalog that did not load', async () => {
    const backup = await start();
    expect(backup.isCatalogMissing()).toBe(false);
    canWrite.set(false);
    expect(backup.isCatalogMissing()).toBe(true);
  });
});
