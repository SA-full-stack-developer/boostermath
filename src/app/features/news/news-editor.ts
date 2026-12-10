import { Injectable, computed, inject } from '@angular/core';
import { CatalogStore } from '@core/data/catalog.store';
import {
  addSite,
  hiddenCount,
  hideSite,
  removeSite,
  restoreAll,
  visibleSites,
} from '@core/data/news';
import { UserDataRepository } from '@core/data/user-data.repository';
import { commit } from '@core/storage/commit';
import { parseWebLink } from '@core/utils/safe-url';
import { NewsForm } from './news.types';

@Injectable({ providedIn: 'root' })
export class NewsEditor {
  private readonly _catalog = inject(CatalogStore);
  private readonly _store = inject(UserDataRepository).news;

  readonly sites = computed(() => visibleSites(this._catalog.news(), this._store.value()));
  readonly hiddenCount = computed(() => hiddenCount(this._catalog.news(), this._store.value()));
  readonly takenUrls = computed(() => this.sites().flatMap(({ url }) => parseWebLink(url) ?? []));

  add(fields: NewsForm) {
    const next = addSite(this._store.value(), this._catalog.news(), fields);
    return typeof next === 'string' ? ('blocked' as const) : commit(this._store, next);
  }

  remove(url: string) {
    return commit(this._store, removeSite(this._store.value(), url));
  }

  hide(url: string) {
    return commit(this._store, hideSite(this._store.value(), url));
  }

  restore() {
    return commit(this._store, restoreAll(this._store.value()));
  }
}
