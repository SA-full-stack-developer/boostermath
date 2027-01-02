import { inject, Service } from '@angular/core';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { transferProduct } from '@core/data/product/product-transfer';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { commitAll } from '@core/storage/commit';
import { StorageService } from '@core/storage/storage.service';
import { CatalogEditor } from '../shared/catalog-editor';
import { ProductEditor } from './product-editor';

interface TransferRequest {
  mode: 'copy' | 'move';
  source: CatalogExpansion;
  seen: NonNullable<ReturnType<ProductTransferEditor['snapshot']>>;
  gameId: string;
  target: { expansionId: string } | { newName: string };
}

const BLOCKED = {
  result: 'blocked',
  gameId: '',
  gameName: '',
  expansionId: '',
  name: '',
  expansionName: '',
} as const;

@Service()
export class ProductTransferEditor {
  private readonly _catalog = inject(CatalogStore);
  private readonly _userData = inject(UserDataRepository);
  private readonly _storage = inject(StorageService);
  private readonly _catalogEditor = inject(CatalogEditor);
  private readonly _productEditor = inject(ProductEditor);

  destinations(sourceId: string) {
    return this._catalog.games().map(({ id, name, collections, expansions }) => ({
      id,
      name,
      collections,
      expansions: expansions
        .filter((expansion) => expansion.id !== sourceId)
        .map((expansion) => ({
          id: expansion.id,
          name: expansion.name,
          collectionId: expansion.collectionId,
        })),
    }));
  }

  snapshot(source: CatalogExpansion, productId: string) {
    const { products, findings } = this._catalog.view(source);
    const product = products.find(({ id }) => id === productId);
    return (
      product && {
        product,
        findings: findings.filter((finding) => finding.productId === productId),
      }
    );
  }

  transfer({ mode, source, seen, gameId, target }: TransferRequest) {
    const { id } = seen.product;
    if (JSON.stringify(this.snapshot(source, id)) !== JSON.stringify(seen)) return BLOCKED;
    if (mode === 'move' && !this._productEditor.isOwn(source, id)) return BLOCKED;
    const destination =
      'newName' in target
        ? this._created(gameId, target.newName)
        : this._existing(source.id, target.expansionId);
    if (!destination) return BLOCKED;
    const { game, library, catalogIds, names } = destination;
    const origin = this._userData.expansion(source.id);
    const store = this._userData.expansion(destination.id);
    const done = transferProduct({
      mode,
      ...seen,
      source: { id: source.id, data: origin.value() },
      target: { id: destination.id, data: store.value(), catalogIds, names },
    });
    const result = commitAll(
      this._storage,
      ...(library ? [this._userData.library.stage(library)] : []),
      store.stage(done.target),
      ...(mode === 'move' ? [origin.stage(done.source)] : []),
    );
    return {
      result,
      gameId: game.id,
      gameName: game.name,
      expansionId: destination.id,
      name: done.name,
      expansionName: destination.name,
    };
  }

  private _existing(sourceId: string, expansionId: string) {
    const found = this._catalog
      .games()
      .flatMap((game) => game.expansions.map((expansion) => ({ game, expansion })))
      .find(({ expansion }) => expansion.id === expansionId);
    if (!found || expansionId === sourceId) return null;
    const { game, expansion } = found;
    return {
      game,
      library: null,
      id: expansion.id,
      name: expansion.name,
      catalogIds: expansion.products.map(({ id }) => id),
      names: this._catalog.view(expansion).products.map(({ name }) => name),
    };
  }

  private _created(gameId: string, newName: string) {
    const name = newName.trim();
    const game = this._catalog.findGame(gameId);
    const created = this._catalogEditor.newExpansion(gameId, { name, logo: '' });
    return game && created && { ...created, game, name, catalogIds: [], names: [] };
  }
}
