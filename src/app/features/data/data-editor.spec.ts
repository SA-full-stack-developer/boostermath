import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BackupService } from '@core/data/backup/backup.service';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { LIBRARY } from '@core/data/user/user-data';
import { LanguageService } from '@core/i18n/language.service';
import { encode } from '@core/storage/stored-data';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { of } from 'rxjs';
import { DataEditor } from './data-editor';

const CATALOG = catalogOf([expansionOf('Box;6;20;;;EN;;;box')]);
const key = (id: string) => `boostermath.v2.expansion.${id}`;

const FILE = new File(['{}'], 'copy.json');
const NO_BLOCKS = { expansions: [], isLibraryBlocked: false };
const SUMMARY = {
  added: [],
  merged: [],
  overwritten: [],
  replacedExpansions: [],
  replacedLists: [],
  addedFindings: 0,
  hasCalendar: false,
  hasNews: false,
  currencies: [],
  discarded: { findings: 0, marks: 0 },
};

const previewOf = (summary: object = {}) =>
  ({ summary: { ...SUMMARY, ...summary }, token: {} }) as unknown as Exclude<
    Awaited<ReturnType<BackupService['preview']>>,
    string
  >;

describe('DataEditor', () => {
  const exportAll = vi.fn<BackupService['exportAll']>();
  const downloadLegacy = vi.fn<BackupService['downloadLegacy']>();
  const preview = vi.fn<BackupService['preview']>();
  const apply = vi.fn<BackupService['apply']>();
  const resetBlocks = vi.fn<BackupService['resetBlocks']>();
  const resetAll = vi.fn<BackupService['resetAll']>();
  const canWrite = signal(true);

  const start = async (hasLegacy = false) => {
    TestBed.configureTestingModule({
      providers: [
        DataEditor,
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
        {
          provide: BackupService,
          useValue: {
            exportAll,
            downloadLegacy,
            preview,
            apply,
            resetBlocks,
            resetAll,
            canWrite,
            hasLegacy: signal(hasLegacy),
          },
        },
      ],
    });
    await TestBed.inject(CatalogStore).whenLoaded();
    return TestBed.inject(DataEditor);
  };

  beforeEach(() => {
    localStorage.clear();
    exportAll.mockReset().mockReturnValue({ missing: [] });
    downloadLegacy.mockReset().mockReturnValue('saved');
    preview.mockReset().mockResolvedValue(previewOf());
    apply.mockReset().mockReturnValue('saved');
    resetBlocks.mockReset().mockReturnValue(NO_BLOCKS);
    resetAll.mockReset().mockReturnValue('saved');
    canWrite.set(true);
  });

  afterEach(() => localStorage.clear());

  it('AC12 exports everything without asking and announces it', async () => {
    const editor = await start();
    editor.exportAll();
    expect(exportAll).toHaveBeenCalledExactlyOnceWith({ isConfirmed: false });
    expect(editor.result()?.status).toBe('downloaded');
    expect(editor.missing()).toEqual([]);
  });

  it('asks before downloading an incomplete file, naming what is missing', async () => {
    localStorage.setItem(
      LIBRARY.key,
      encode(LIBRARY, {
        ...LIBRARY.initial,
        expansions: [{ ...CATALOG.expansions[0], id: 'mine', name: 'Mía' }],
        expansionEdits: { base: { name: 'Mi base' } },
      }) ?? '',
    );
    const editor = await start();
    exportAll.mockReturnValue({ missing: [key('base'), key('mine'), key('gone')] });
    editor.exportAll();
    expect(editor.missing()).toEqual(['Mi base', 'Mía', 'gone']);
    expect(editor.result()).toBeNull();
  });

  it('names the lists that cannot be read in the current language', async () => {
    const editor = await start();
    exportAll.mockReturnValue({
      missing: ['library', 'calendar', 'news', 'rates'].map((part) => `boostermath.v2.${part}`),
    });
    editor.exportAll();
    expect(editor.missing()).toEqual([
      'Juegos, expansiones y ediciones',
      'Calendario',
      'Noticias',
      'Tipos de cambio',
    ]);
    await TestBed.inject(LanguageService).use('en');
    expect(editor.missing()).toEqual([
      'Games, expansions and edits',
      'Calendar',
      'News',
      'Exchange rates',
    ]);
  });

  it('tells apart the rates it cannot be sure of from what it cannot read', async () => {
    const editor = await start();
    exportAll.mockReturnValue({ missing: ['boostermath.v2.rates-in-use'] });
    editor.exportAll();
    expect(editor.isAsking()).toBe(true);
    expect(editor.hasDoubtfulRates()).toBe(true);
    expect(editor.missing()).toEqual([]);
    expect(editor.result()).toBeNull();
    editor.cancel();
    expect(editor.isAsking()).toBe(false);
    expect(editor.hasDoubtfulRates()).toBe(false);
  });

  it('downloads the incomplete file once confirmed', async () => {
    const editor = await start();
    exportAll.mockReturnValue({ missing: [key('base')] });
    editor.exportAll();
    editor.exportAll({ isConfirmed: true });
    expect(exportAll).toHaveBeenLastCalledWith({ isConfirmed: true });
    expect(editor.missing()).toEqual([]);
    expect(editor.result()?.status).toBe('downloaded');
  });

  it('downloads nothing when the question is cancelled', async () => {
    const editor = await start();
    exportAll.mockReturnValue({ missing: [key('base')] });
    editor.exportAll();
    editor.cancel();
    expect(editor.missing()).toEqual([]);
    expect(editor.result()).toBeNull();
    expect(exportAll).toHaveBeenCalledOnce();
  });

  it('announces that the export failed', async () => {
    const editor = await start();
    exportAll.mockReturnValue('failed');
    editor.exportAll();
    expect(editor.result()?.status).toBe('failed');
    expect(editor.missing()).toEqual([]);
  });

  it.each([
    ['saved', 'downloaded'],
    ['failed', 'failed'],
  ] as const)('AC11 downloads the old data and announces it (%s)', async (done, result) => {
    const editor = await start(true);
    downloadLegacy.mockReturnValue(done);
    editor.downloadLegacy();
    expect(editor.result()?.status).toBe(result);
  });

  it.each([true, false])('AC11 offers the old data only when there is some (%s)', async (has) => {
    expect((await start(has)).hasLegacy()).toBe(has);
  });

  it('AC3 shows the summary of the file and writes nothing until confirmed', async () => {
    const editor = await start();
    await editor.preview(FILE);
    expect(preview).toHaveBeenCalledExactlyOnceWith(FILE);
    expect(editor.summary()).toEqual(previewOf().summary);
    expect(apply).not.toHaveBeenCalled();
    editor.close();
    expect(editor.summary()).toBeUndefined();
    expect(apply).not.toHaveBeenCalled();
    expect(editor.result()).toBeNull();
  });

  it('AC8 lists what the file brings, what it replaces and what it discards', async () => {
    const editor = await start();
    preview.mockResolvedValue(
      previewOf({
        added: ['New'],
        merged: ['Base', 'More'],
        replacedExpansions: ['Broken'],
        replacedLists: ['calendar'],
        addedFindings: 3,
        hasCalendar: true,
        hasNews: true,
        currencies: ['CNY', 'JPY'],
        discarded: { findings: 2, marks: 1 },
      }),
    );
    await editor.preview(FILE);
    expect(editor.lines()).toEqual([
      { key: 'data.summary.added', params: { items: 'New' } },
      { key: 'data.summary.merged', params: { items: 'Base, More' } },
      { key: 'data.summary.replaced', params: { items: 'Broken, Calendario' } },
      { key: 'data.summary.currencies', params: { items: 'CNY, JPY' } },
      { key: 'data.summary.findings', params: { count: 3 } },
      { key: 'data.summary.calendar', params: {} },
      { key: 'data.summary.news', params: {} },
      { key: 'data.summary.discarded', params: { findings: 2, marks: 1 } },
    ]);
  });

  it('lists only the findings for a file with nothing else to say', async () => {
    const editor = await start();
    await editor.preview(FILE);
    expect(editor.lines()).toEqual([{ key: 'data.summary.findings', params: { count: 0 } }]);
  });

  it.each(['tooLarge', 'notJson', 'notBoosterMath', 'newer', 'invalid', 'noCatalog'] as const)(
    'AC5 announces why the file is rejected (%s)',
    async (reason) => {
      const editor = await start();
      preview.mockResolvedValue(reason);
      await editor.preview(FILE);
      expect(editor.result()?.status).toBe(reason);
      expect(editor.isError()).toBe(true);
      expect(editor.summary()).toBeUndefined();
    },
  );

  it.each([
    ['saved', 'imported', false],
    ['failed', 'notSaved', true],
    ['noCatalog', 'noCatalog', true],
  ] as const)('AC12 confirms the import and announces it (%s)', async (done, status, isError) => {
    const editor = await start();
    apply.mockReturnValue(done);
    await editor.preview(FILE);
    await editor.confirmImport();
    expect(apply).toHaveBeenCalledExactlyOnceWith(previewOf());
    expect(editor.summary()).toBeUndefined();
    expect(editor.result()?.status).toBe(status);
    expect(editor.isError()).toBe(isError);
  });

  it('repeats the summary when the data has changed since it was shown', async () => {
    const editor = await start();
    await editor.preview(FILE);
    preview.mockResolvedValue(previewOf({ addedFindings: 5 }));
    apply.mockReturnValue('changed');
    await editor.confirmImport();
    expect(preview).toHaveBeenCalledTimes(2);
    expect(editor.summary()?.addedFindings).toBe(5);
    expect(editor.result()?.status).toBe('changed');
    editor.close();
    expect(editor.result()).toBeNull();
  });

  it('does not reopen a question cancelled while the summary is repeated', async () => {
    const editor = await start();
    await editor.preview(FILE);
    apply.mockReturnValue('changed');
    const repeated = editor.confirmImport();
    editor.close();
    await repeated;
    expect(editor.summary()).toBeUndefined();
    expect(editor.result()).toBeNull();
  });

  it('closes the summary and says why when the file cannot be read again', async () => {
    const editor = await start();
    await editor.preview(FILE);
    preview.mockResolvedValue('invalid');
    apply.mockReturnValue('changed');
    await editor.confirmImport();
    expect(editor.result()?.status).toBe('invalid');
    expect(editor.summary()).toBeUndefined();
  });

  it.each([previewOf(), 'invalid' as const])(
    'drops a late answer once something else has been asked (%o)',
    async (late) => {
      const editor = await start();
      preview.mockResolvedValue(late);
      const reading = editor.preview(FILE);
      editor.askReset();
      await reading;
      expect(editor.reset()).toBeDefined();
      expect(editor.summary()).toBeUndefined();
      expect(editor.result()).toBeNull();
    },
  );

  it('drops a late answer even after the newer question is cancelled', async () => {
    const editor = await start();
    const reading = editor.preview(FILE);
    editor.askReset();
    editor.close();
    await reading;
    expect(editor.summary()).toBeUndefined();
  });

  it('AC10 asks before resetting all, naming what will be lost', async () => {
    const editor = await start();
    resetBlocks.mockReturnValue({
      expansions: [{ id: 'base', name: 'Mi base' }],
      isLibraryBlocked: true,
    });
    editor.askReset();
    expect(editor.reset()).toEqual({ lost: ['Mi base'], isLibraryBlocked: true });
    expect(resetAll).not.toHaveBeenCalled();
    editor.close();
    expect(editor.reset()).toBeUndefined();
    expect(resetAll).not.toHaveBeenCalled();
  });

  it.each([
    ['saved', 'reset'],
    ['failed', 'notSaved'],
    ['noCatalog', 'noCatalog'],
  ] as const)('AC10 resets all once confirmed and announces it (%s)', async (done, status) => {
    const editor = await start();
    resetAll.mockReturnValue(done);
    editor.askReset();
    editor.confirmReset();
    expect(resetAll).toHaveBeenCalledExactlyOnceWith(NO_BLOCKS);
    expect(editor.reset()).toBeUndefined();
    expect(editor.result()?.status).toBe(status);
  });

  it('asks again when something new would be lost', async () => {
    const editor = await start();
    editor.askReset();
    resetBlocks.mockReturnValue({
      expansions: [{ id: 'base', name: 'Box' }],
      isLibraryBlocked: false,
    });
    resetAll.mockReturnValueOnce('changed');
    editor.confirmReset();
    expect(editor.reset()?.lost).toEqual(['Box']);
    expect(editor.result()?.status).toBe('changed');
    editor.confirmReset();
    expect(resetAll).toHaveBeenLastCalledWith(
      expect.objectContaining({ expansions: [{ id: 'base', name: 'Box' }] }),
    );
    expect(editor.result()?.status).toBe('reset');
  });

  it('keeps the reset question open while exporting before it', async () => {
    const editor = await start();
    editor.askReset();
    editor.exportAll();
    expect(editor.reset()).toBeDefined();
    expect(editor.result()?.status).toBe('downloaded');
  });

  it('forgets the previous result when it asks something new', async () => {
    const editor = await start();
    editor.exportAll();
    editor.askReset();
    expect(editor.result()).toBeNull();
  });

  it.each([true, false])('says whether it can import and reset (%s)', async (can) => {
    canWrite.set(can);
    const editor = await start();
    expect(editor.canWrite()).toBe(can);
    expect(editor.isCatalogMissing()).toBe(!can);
  });
});
