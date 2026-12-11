import { computed, inject, Service } from '@angular/core';
import { rxResource, toObservable } from '@angular/core/rxjs-interop';
import { filter, firstValueFrom } from 'rxjs';
import { CatalogExpansion } from './catalog';
import { CALENDAR_FILE, CatalogRepository, NEWS_FILE } from './catalog.repository';
import { viewExpansion } from '@core/data/library/expansion-view';
import { viewGames } from '@core/data/library/library-view';
import { UserDataRepository } from '@core/data/user/user-data.repository';

@Service()
export class CatalogStore {
  private readonly _repository = inject(CatalogRepository);
  private readonly _userData = inject(UserDataRepository);
  private readonly _resource = rxResource({ stream: () => this._repository.load() });
  private readonly _catalog = computed(() =>
    this._resource.hasValue() ? this._resource.value() : null,
  );

  readonly source = computed(() => ({
    games: this._catalog()?.games ?? [],
    expansions: this._catalog()?.expansions ?? [],
  }));
  readonly calendar = computed(() => this._catalog()?.calendar ?? []);
  readonly news = computed(() => this._catalog()?.news ?? []);
  readonly hasCalendarFailed = computed(() => !!this._catalog()?.missing.includes(CALENDAR_FILE));
  readonly hasNewsFailed = computed(() => !!this._catalog()?.missing.includes(NEWS_FILE));
  readonly isLoading = this._resource.isLoading;
  readonly hasFailed = computed(() => this._catalog()?.hasGames === false);
  readonly isPartial = computed(() => this._catalog()?.hasAllExpansions === false);
  readonly games = computed(() => {
    const catalog = this._catalog();
    return catalog ? viewGames(catalog, this._userData.library.value()) : [];
  });

  private readonly _isLoading$ = toObservable(this.isLoading);

  findGame(gameId: string) {
    return this.games().find(({ id }) => id === gameId);
  }

  findExpansion(gameId: string, expansionId: string) {
    return this.findGame(gameId)?.expansions.find(({ id }) => id === expansionId);
  }

  view(expansion: CatalogExpansion) {
    return viewExpansion(expansion, this._userData.expansion(expansion.id).value());
  }

  async whenLoaded() {
    await firstValueFrom(this._isLoading$.pipe(filter(() => !this.isLoading())));
  }

  async reload() {
    this._resource.reload();
    await this.whenLoaded();
  }
}
