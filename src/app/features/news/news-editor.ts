import { Service, computed, inject } from '@angular/core';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import {
  addSite,
  hiddenCount,
  hideSite,
  removeSite,
  restoreAll,
  takenUrls,
  visibleSites,
} from '@core/data/lists/news';
import { ownCommits } from '@core/data/lists/own-commits';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { commit } from '@core/storage/commit';
import { NewsForm } from './news.types';

@Service()
export class NewsEditor {
  private readonly _catalog = inject(CatalogStore);
  private readonly _store = inject(UserDataRepository).news;

  readonly sites = computed(() => visibleSites(this._catalog.news(), this._store.value()));
  readonly hiddenCount = computed(() => hiddenCount(this._catalog.news(), this._store.value()));
  readonly takenUrls = computed(() => takenUrls(this._catalog.news(), this._store.value()));

  readonly commits = ownCommits(this._store, {
    remove: removeSite,
    hide: hideSite,
    restore: restoreAll,
  });

  add(fields: NewsForm) {
    const next = addSite(this._store.value(), this._catalog.news(), fields);
    return typeof next === 'string' ? ('blocked' as const) : commit(this._store, next);
  }
}
