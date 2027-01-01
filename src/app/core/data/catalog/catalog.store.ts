import { computed, inject, Service } from '@angular/core';
import { rxResource, toObservable } from '@angular/core/rxjs-interop';
import { filter, firstValueFrom } from 'rxjs';
import { CatalogExpansion, latestUpdate, ratesNoteIn } from './catalog';
import { CatalogRepository } from './catalog.repository';
import { Language } from '@core/i18n/language';
import { viewExpansion } from '@core/data/library/expansion-view';
import { viewExpansions, viewGames } from '@core/data/library/library-view';
import { PUBLISHED_RATES, effectiveRates } from '@core/data/rates/rates';
import { UserDataRepository } from '@core/data/user/user-data.repository';

export type ViewGame = NonNullable<ReturnType<CatalogStore['findGame']>>;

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
    collections: this._catalog()?.collections ?? [],
  }));
  readonly dataUpdated = computed(() =>
    latestUpdate(this.source().expansions.map(({ updated = '' }) => updated)),
  );
  readonly calendar = computed(() => this._catalog()?.calendar ?? []);
  readonly news = computed(() => this._catalog()?.news ?? []);
  readonly hasCalendarFailed = computed(() => !!this._catalog()?.hasCalendarFailed);
  readonly hasNewsFailed = computed(() => !!this._catalog()?.hasNewsFailed);
  readonly isLoading = this._resource.isLoading;
  readonly hasFailed = computed(() => this._catalog()?.hasGames === false);
  readonly isPartial = computed(() => this._catalog()?.hasAllExpansions === false);
  readonly games = computed(() => {
    const catalog = this._catalog();
    return catalog ? viewGames(catalog, this._userData.library.value()) : [];
  });
  private readonly _expansions = computed(() =>
    viewExpansions(this.source(), this._userData.library.value()),
  );
  private readonly _newest = computed(() => this._expansions().find(({ isOwn }) => !isOwn));
  readonly rates = computed(() =>
    effectiveRates(
      this._newest()?.rates ?? null,
      this._expansions().map(({ id, rates }) => ({
        ...rates,
        ...this._userData.expansion(id).value().rates,
      })),
      this._userData.rates.value().edits,
      [...PUBLISHED_RATES, ...this.source().expansions.map(({ rates }) => rates)],
    ),
  );

  private readonly _isLoading$ = toObservable(this.isLoading);

  ratesNote(language: Language) {
    return ratesNoteIn(language, this._newest());
  }

  findGame(gameId: string) {
    return this.games().find(({ id }) => id === gameId);
  }

  findExpansion(gameId: string, expansionId: string) {
    return this.findGame(gameId)?.expansions.find(({ id }) => id === expansionId);
  }

  view(expansion: CatalogExpansion) {
    return viewExpansion(expansion, this._userData.expansion(expansion.id).value(), this.rates());
  }

  async whenLoaded() {
    await firstValueFrom(this._isLoading$.pipe(filter(() => !this.isLoading())));
  }

  async reload() {
    this._resource.reload();
    await this.whenLoaded();
  }
}
