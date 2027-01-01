import { TestBed } from '@angular/core/testing';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { LIBRARY } from '@core/data/user/user-data';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { savedData } from '@testing/storage';
import { of } from 'rxjs';
import { CatalogEditor } from './catalog-editor';

const CATALOG = {
  ...catalogOf([expansionOf('Box;9;50;;;ES;;;box')]),
  collections: [{ id: 'mega', gameId: 'pokemon', name: 'Mega', logo: '' }],
};
const KEY = 'boostermath.v2.library';
const expansionKey = (id: string) => `boostermath.v2.expansion.${id}`;
const DATA =
  '{"v":1,"data":{"seedRevision":0,"seedKeys":[],"findings":[],"products":{},"rates":{}}}';
const game = { name: 'Lorcana', icon: 'A', image: '' };

describe('CatalogEditor', () => {
  const start = async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: CatalogRepository, useValue: { load: () => of(CATALOG) } }],
    });
    await TestBed.inject(CatalogStore).whenLoaded();
    return TestBed.inject(CatalogEditor);
  };
  const library = () => savedData(KEY);
  const fill = () =>
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('AC1 saves a new game and shows it', async () => {
    const editor = await start();
    expect(editor.createGame(game)).toEqual({ result: 'saved', id: 'lorcana' });
    expect(library().games).toEqual([{ id: 'lorcana', ...game }]);
    expect(TestBed.inject(CatalogStore).findGame('lorcana')?.name).toBe('Lorcana');
  });

  it('AC6 deletes an own game with the data of its expansions and nothing else', async () => {
    const editor = await start();
    editor.createGame(game);
    const { id } = editor.createExpansion('lorcana', { name: 'Uno', logo: '' });
    localStorage.setItem(expansionKey(id), DATA);
    localStorage.setItem(expansionKey('base'), DATA);
    expect(editor.deleteGame('lorcana')).toBe('saved');
    expect(localStorage.getItem(expansionKey(id))).toBeNull();
    expect(localStorage.getItem(expansionKey('base'))).toBe(DATA);
    expect(library().games).toEqual([]);
    expect(library().expansions).toEqual([]);
  });

  it('AC8 deletes an own expansion with its data', async () => {
    const editor = await start();
    const { id } = editor.createExpansion('pokemon', { name: 'Uno', logo: '' });
    localStorage.setItem(expansionKey(id), DATA);
    expect(editor.deleteExpansion(id)).toBe('saved');
    expect(localStorage.getItem(expansionKey(id))).toBeNull();
  });

  it('AC8 never deletes the data of a catalog expansion', async () => {
    const editor = await start();
    localStorage.setItem(expansionKey('base'), DATA);
    expect(editor.deleteExpansion('base')).toBe('blocked');
    expect(localStorage.getItem(expansionKey('base'))).toBe(DATA);
  });

  it('does not reuse the id of data left in the browser', async () => {
    localStorage.setItem(expansionKey('uno'), DATA);
    const editor = await start();
    expect(editor.createExpansion('pokemon', { name: 'Uno', logo: '' }).id).toBe('uno-2');
  });

  it('AC15 prepares a new expansion without saving it', async () => {
    const editor = await start();
    const created = editor.newExpansion('pokemon', { name: 'Uno', logo: '' });
    expect(created?.id).toBe('uno');
    expect(created?.library.expansions.map(({ name }) => name)).toEqual(['Uno']);
    expect(editor.newExpansion('gone', { name: 'Uno', logo: '' })).toBeNull();
    expect(library()).toBeUndefined();
  });

  it('AC10 changes nothing when it cannot save', async () => {
    const editor = await start();
    editor.createGame(game);
    const before = localStorage.getItem(KEY);
    localStorage.setItem(expansionKey('lorcana-x'), DATA);
    fill();
    expect(editor.editGame('lorcana', { ...game, name: 'Otro' })).toBe('failed');
    expect(editor.deleteGame('lorcana')).toBe('failed');
    expect(editor.createExpansion('pokemon', { name: 'Dos', logo: '' }).result).toBe('failed');
    expect(localStorage.getItem(KEY)).toBe(before);
    expect(TestBed.inject(CatalogStore).findGame('lorcana')?.name).toBe('Lorcana');
  });

  it('AC3 restores a catalog expansion and AC7 hides and shows a game', async () => {
    const data = { ...LIBRARY.initial, expansionEdits: { base: { name: 'Otra' } } };
    localStorage.setItem(KEY, JSON.stringify({ v: 1, data }));
    const editor = await start();
    editor.createGame(game);
    expect(editor.restoreExpansion('base')).toBe('saved');
    expect(library().expansionEdits).toEqual({});
    expect(editor.hideGame('pokemon')).toBe('saved');
    expect(TestBed.inject(CatalogStore).findGame('pokemon')).toBeUndefined();
    expect(editor.showHiddenGames()).toBe('saved');
    expect(library().hiddenGames).toEqual(LIBRARY.initial.hiddenGames);
  });

  it('AC7 blocks hiding or deleting the last visible game without saving', async () => {
    const editor = await start();
    expect(editor.hideGame('pokemon')).toBe('blocked');
    expect(editor.deleteGame('pokemon')).toBe('blocked');
    expect(library()).toBeUndefined();
  });

  it('blocks editing a game or an expansion that no longer exists', async () => {
    const editor = await start();
    expect(editor.editGame('gone', game)).toBe('blocked');
    expect(editor.editExpansion('gone', { name: 'X', series: '', logo: '', releases: [] })).toBe(
      'blocked',
    );
    expect(library()).toBeUndefined();
  });

  it('AC7b blocks creating or moving an expansion into a game that is not visible', async () => {
    const editor = await start();
    expect(editor.createExpansion('gone', { name: 'Uno', logo: '' }).result).toBe('blocked');
    const { id } = editor.createExpansion('pokemon', { name: 'Uno', logo: '' });
    const fields = { name: 'Uno', series: '', logo: '', releases: [], gameId: 'gone' };
    expect(editor.editExpansion(id, fields)).toBe('blocked');
    expect(library().expansions.map(({ gameId }: { gameId: string }) => gameId)).toEqual([
      'pokemon',
    ]);
  });

  it('blocks restoring or showing again when there is nothing to undo', async () => {
    const editor = await start();
    expect(editor.restoreExpansion('base')).toBe('blocked');
    expect(editor.showHiddenGames()).toBe('blocked');
    expect(library()).toBeUndefined();
  });

  it('AC7b blocks editing an expansion whose game is hidden', async () => {
    const editor = await start();
    editor.createGame(game);
    const { id } = editor.createExpansion('pokemon', { name: 'Uno', logo: '' });
    const fields = { name: 'Otra', series: '', logo: '', releases: [] };
    expect(editor.editExpansion(id, fields)).toBe('saved');
    editor.hideGame('pokemon');
    const before = library();
    expect(editor.editExpansion(id, { ...fields, name: 'X' })).toBe('blocked');
    expect(library()).toEqual(before);
  });

  it('does not take inherited names for edits', async () => {
    const editor = await start();
    expect(editor.isEdited('constructor')).toBe(false);
    expect(editor.restoreExpansion('constructor')).toBe('blocked');
  });

  it('AC6 names only the expansions that deleting a game removes', async () => {
    const editor = await start();
    editor.createGame(game);
    editor.createExpansion('lorcana', { name: 'Uno', logo: '' });
    expect(editor.expansionsLostWith('lorcana')).toEqual(['Uno']);
    expect(editor.expansionsLostWith('pokemon')).toEqual([]);
  });

  it('[coleccion-expansiones] AC7 never edits or deletes a collection of the catalog', async () => {
    const editor = await start();
    const fields = { name: 'Otra', logo: '' };
    expect(editor.editCollection('pokemon', 'mega', fields)).toBe('blocked');
    expect(editor.deleteCollection('pokemon', 'mega')).toBe('blocked');
    expect(editor.createCollection('nada', fields)).toBe('blocked');
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  const PROMOS = { name: 'Promos', logo: 'https://example.com/logo.png' };
  const created = { id: 'promos', gameId: 'pokemon', ...PROMOS };
  const edit = { name: 'Uno', series: '', logo: '', releases: [] };

  it('[coleccion-expansiones] AC4b creates the collection and the expansion in one write', async () => {
    const editor = await start();
    const write = vi.spyOn(Storage.prototype, 'setItem');
    const { result } = editor.createExpansion('pokemon', { name: 'Uno', logo: '' }, PROMOS);
    expect(result).toBe('saved');
    expect(write).toHaveBeenCalledOnce();
    expect(library().collections).toEqual([created]);
    expect(library().expansions[0].collectionId).toBe('promos');
  });

  it('[coleccion-expansiones] AC4b moves an edited expansion to a new collection in one write', async () => {
    const editor = await start();
    const { id } = editor.createExpansion('pokemon', { name: 'Uno', logo: '' });
    const write = vi.spyOn(Storage.prototype, 'setItem');
    expect(editor.editExpansion(id, edit, PROMOS)).toBe('saved');
    expect(write).toHaveBeenCalledOnce();
    expect(library().collections).toEqual([created]);
    expect(library().expansions[0].collectionId).toBe('promos');
  });

  it('[coleccion-expansiones] AC4b creates the collection in the destination game', async () => {
    const editor = await start();
    editor.createGame(game);
    const { id } = editor.createExpansion('pokemon', { name: 'Uno', logo: '' });
    expect(editor.editExpansion(id, { ...edit, gameId: 'lorcana' }, PROMOS)).toBe('saved');
    expect(library().collections).toEqual([{ ...created, gameId: 'lorcana' }]);
    expect(library().expansions[0]).toMatchObject({ gameId: 'lorcana', collectionId: 'promos' });
  });

  it('[coleccion-expansiones] AC4b leaves nothing half done when the write fails', async () => {
    const editor = await start();
    const { id } = editor.createExpansion('pokemon', { name: 'Uno', logo: '' });
    const before = localStorage.getItem(KEY);
    fill();
    expect(editor.createExpansion('pokemon', { name: 'Dos', logo: '' }, PROMOS).result).toBe(
      'failed',
    );
    expect(editor.editExpansion(id, edit, PROMOS)).toBe('failed');
    expect(localStorage.getItem(KEY)).toBe(before);
    expect(TestBed.inject(CatalogStore).findGame('pokemon')?.collections).toHaveLength(1);
  });

  it('[coleccion-expansiones] AC4b creates no collection for an expansion it cannot edit', async () => {
    const editor = await start();
    expect(editor.editExpansion('base', edit, PROMOS)).toBe('blocked');
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('[coleccion-expansiones] AC4 keeps the collection and the series when nothing changes', async () => {
    const editor = await start();
    const { id } = editor.createExpansion('pokemon', {
      name: 'Uno',
      logo: '',
      collectionId: 'mega',
    });
    const before = library();
    expect(editor.editExpansion(id, { ...edit, gameId: 'pokemon' })).toBe('saved');
    expect(library()).toEqual(before);
  });
});
