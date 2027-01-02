import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { StartupService } from '@core/startup/startup.service';

export const legacyLink: CanActivateFn = async () => {
  const router = inject(Router);
  const id = router.currentNavigation()?.extractedUrl.fragment;
  if (!id) return true;
  const store = inject(CatalogStore);
  await inject(StartupService).finished;
  await store.whenLoaded();
  const found = store
    .games()
    .flatMap(({ expansions }) => expansions)
    .find((expansion) => expansion.id === id);
  if (!found) return true;
  const page = router.createUrlTree(['/juegos', found.gameId, found.id]);
  return new RedirectCommand(page, { replaceUrl: true });
};
