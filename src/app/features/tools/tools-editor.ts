import { Service, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { distinctUntilChanged, filter, map, startWith } from 'rxjs';
import { DEFAULT_LIMITS } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { RateCurrency, withRate } from '@core/data/rates/rates';
import { LanguageService } from '@core/i18n/language.service';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { parsePrice } from '@core/domain/pricing/price-format';
import { evaluatePrice } from '@core/domain/pricing/price-rule';
import { pvpInEuros } from '@core/domain/pricing/product-price';
import { commit } from '@core/storage/commit';
import { parseWholeNumber } from '@core/utils/whole-number';
import { TOOLS_FORM_SCHEMA } from './tools.types';

@Service()
export class ToolsEditor {
  private readonly _catalog = inject(CatalogStore);
  private readonly _store = inject(UserDataRepository).rates;
  private readonly _router = inject(Router);
  private readonly _language = inject(LanguageService).language;

  private readonly _url = toSignal(
    this._router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(
        () =>
          this._router.routerState.snapshot.root.firstChild?.paramMap.get('expansion') ?? undefined,
      ),
      distinctUntilChanged(),
      map((id) => ({ id })),
    ),
    { requireSync: true },
  );

  readonly draft = signal(TOOLS_FORM_SCHEMA);
  readonly expansions = computed(() =>
    this._catalog
      .games()
      .flatMap((game) =>
        game.expansions.map(({ id, name }) => ({ id, label: `${game.name} · ${name}` })),
      ),
  );
  readonly expansionId = linkedSignal<{ url: { id?: string }; ids: string[] }, string>({
    source: () => ({ url: this._url(), ids: this.expansions().map(({ id }) => id) }),
    computation: ({ url, ids }, previous) => {
      const kept = previous && ids.includes(previous.value) ? previous.value : undefined;
      const moved = url !== previous?.source.url ? url.id : undefined;
      return moved ?? kept ?? url.id ?? ids[0] ?? '';
    },
  });
  readonly limits = computed(() => {
    const chosen = this._catalog
      .games()
      .flatMap(({ expansions }) => expansions)
      .find(({ id }) => id === this.expansionId());
    if (!chosen) return DEFAULT_LIMITS;
    const { ideal, max } = this._catalog.view(chosen);
    return { ideal, max };
  });
  readonly rates = this._catalog.rates;
  readonly ratesNote = computed(() => this._catalog.ratesNote(this._language()));
  readonly hasFailed = this._catalog.hasFailed;
  readonly canEditRates = computed(() => !this._catalog.isLoading() && !this.hasFailed());

  readonly calculation = computed(() => {
    const { packs, price } = this.draft();
    const count = parseWholeNumber(packs);
    const written = parsePrice(price);
    if (!count || written === null) return null;
    return evaluatePrice({
      price: written,
      packs: count,
      pvp: null,
      extras: [],
      language: 'ES',
      hasExtras: false,
      ...this.limits(),
    });
  });
  readonly conversion = computed(() => {
    const { amount, currency } = this.draft();
    const written = parsePrice(amount);
    return written === null
      ? null
      : pvpInEuros({ pvp: { amount: written, currency } }, { rates: this.rates() });
  });

  saveRate(currency: RateCurrency, value: number) {
    if (!this.canEditRates()) return 'blocked' as const;
    const saved = this._store.value();
    return commit(
      this._store,
      saved.edits[currency] === value ? saved : withRate(saved, currency, value),
    );
  }
}
