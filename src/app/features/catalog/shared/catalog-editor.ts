import { computed, inject, Service } from '@angular/core';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import {
  CollectionFields,
  createCollection,
  deleteCollection,
  editCollection,
} from '@core/data/library/collection-edit';
import {
  CatalogSource,
  canRemoveGame,
  ExpansionFields,
  GameFields,
  createExpansion,
  createGame,
  deleteExpansion,
  deleteGame,
  editExpansion,
  NewExpansion,
  editGame,
  hideGame,
  restoreExpansion,
  showHiddenGames,
} from '@core/data/library/library-edit';
import { Library, expansionDefinition } from '@core/data/user/user-data';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { saveAtomic } from '@core/storage/commit';
import { StorageService } from '@core/storage/storage.service';

const EXPANSION_PREFIX = expansionDefinition('').key;

const withNewCollection = <T extends object>(
  library: Library,
  catalog: CatalogSource,
  gameId: string,
  fields: T,
  collection?: CollectionFields,
) => {
  if (!collection) return { library, fields };
  const added = createCollection(library, catalog, gameId, collection);
  return { library: added.library, fields: { ...fields, collectionId: added.id } };
};

@Service()
export class CatalogEditor {
  private readonly _library = inject(UserDataRepository).library;
  private readonly _storage = inject(StorageService);
  private readonly _catalog = inject(CatalogStore);

  readonly canRemoveGame = computed(() =>
    canRemoveGame(this._library.value(), this._catalog.source()),
  );
  readonly hiddenGames = computed(() =>
    this._catalog.source().games.filter(({ id }) => this._library.value().hiddenGames.includes(id)),
  );

  isEdited(id: string) {
    return Object.hasOwn(this._library.value().expansionEdits, id);
  }

  expansionsLostWith(gameId: string) {
    const library = this._library.value();
    const { removed } = deleteGame(library, this._catalog.source(), gameId);
    return library.expansions.filter(({ id }) => removed.includes(id)).map(({ name }) => name);
  }

  createGame(fields: GameFields) {
    const { library, id } = createGame(this._library.value(), this._catalog.source(), fields);
    return { result: saveAtomic(this._library, library), id };
  }

  editGame(id: string, fields: GameFields) {
    if (!this._catalog.findGame(id)) return 'blocked';
    return saveAtomic(
      this._library,
      editGame(this._library.value(), this._catalog.source(), id, fields),
    );
  }

  deleteGame(id: string) {
    const current = this._library.value();
    const { library, removed } = deleteGame(current, this._catalog.source(), id);
    if (library === current) return 'blocked';
    const result = saveAtomic(this._library, library);
    if (result === 'saved') this._forget(removed);
    return result;
  }

  hideGame(id: string) {
    return this._apply((library, catalog) => hideGame(library, catalog, id));
  }

  showHiddenGames() {
    if (!this.hiddenGames().length) return 'blocked';
    return saveAtomic(this._library, showHiddenGames(this._library.value()));
  }

  createCollection(gameId: string, fields: CollectionFields) {
    if (!this._catalog.findGame(gameId)) return 'blocked';
    return this._apply(
      (library, catalog) => createCollection(library, catalog, gameId, fields).library,
    );
  }

  editCollection(gameId: string, id: string, fields: CollectionFields) {
    return this._apply((library, catalog) => editCollection(library, catalog, gameId, id, fields));
  }

  deleteCollection(gameId: string, id: string) {
    return this._apply((library, catalog) => deleteCollection(library, catalog, gameId, id));
  }

  createExpansion(gameId: string, fields: NewExpansion, collection?: CollectionFields) {
    const created = this.newExpansion(gameId, fields, collection);
    if (!created) return { result: 'blocked' as const, id: '' };
    return { result: saveAtomic(this._library, created.library), id: created.id };
  }

  newExpansion(gameId: string, fields: NewExpansion, collection?: CollectionFields) {
    if (!this._catalog.findGame(gameId)) return null;
    const source = this._catalog.source();
    const joined = withNewCollection(this._library.value(), source, gameId, fields, collection);
    const stored = this._storedExpansionIds();
    return createExpansion(joined.library, source, gameId, joined.fields, stored);
  }

  editExpansion(id: string, fields: ExpansionFields, collection?: CollectionFields) {
    const current = this._catalog
      .games()
      .flatMap(({ expansions }) => expansions)
      .find((expansion) => expansion.id === id);
    if (!current) return 'blocked';
    if (fields.gameId !== undefined && !this._catalog.findGame(fields.gameId)) return 'blocked';
    return this._apply((library, catalog) => {
      const gameId = fields.gameId ?? current.gameId;
      const joined = withNewCollection(library, catalog, gameId, fields, collection);
      const edited = editExpansion(joined.library, catalog, id, joined.fields);
      return edited === joined.library ? library : edited;
    });
  }

  restoreExpansion(id: string) {
    if (!this.isEdited(id)) return 'blocked';
    return saveAtomic(this._library, restoreExpansion(this._library.value(), id));
  }

  deleteExpansion(id: string) {
    const result = this._apply((library, catalog) => deleteExpansion(library, catalog, id));
    if (result === 'saved') this._forget([id]);
    return result;
  }

  private _apply(change: (library: Library, catalog: CatalogSource) => Library) {
    const current = this._library.value();
    const library = change(current, this._catalog.source());
    return library === current ? 'blocked' : saveAtomic(this._library, library);
  }

  private _storedExpansionIds() {
    try {
      return this._storage.keys(EXPANSION_PREFIX).map((key) => key.slice(EXPANSION_PREFIX.length));
    } catch {
      return [];
    }
  }

  private _forget(expansionIds: readonly string[]) {
    for (const id of expansionIds) this._storage.remove(expansionDefinition(id).key);
  }
}
