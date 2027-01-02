import { inject } from '@angular/core';
import { CanMatchFn } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { StartupService } from '@core/startup/startup.service';

export const catalogGuard: CanMatchFn = async (_, [, game, expansion]) => {
  const store = inject(CatalogStore);
  await inject(StartupService).finished;
  await store.whenLoaded();
  if (store.hasFailed()) return true;
  if (!store.findGame(game.path)) return false;
  return !expansion || store.isPartial() || !!store.findExpansion(game.path, expansion.path);
};
