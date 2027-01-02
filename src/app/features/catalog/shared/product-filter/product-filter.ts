import { Component, computed, inject, input, viewChild } from '@angular/core';
import { PRODUCT_FILTER_SCHEMA, PriceRange, ProductSort } from '@core/data/product/product-filter';
import { injectTexts } from '@core/i18n/inject-texts';
import { TranslateParser, TranslatePipe } from '@ngx-translate/core';
import { FilterPanel } from '@shared/ui/filter-panel/filter-panel';
import { RangeFilter } from '@shared/ui/range-filter/range-filter';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { SelectField } from '@shared/ui/form/select-field/select-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { Icon } from '@shared/ui/icon/icon';
import { injectPacksLabel } from '../packs-key';
import { ProductCount } from '../product-count/product-count';
import { FilterGroupName, ProductQuery, RangeName } from '../product-query';

@Component({
  selector: 'app-product-filter',
  imports: [FilterPanel, Icon, ProductCount, RangeFilter, SelectField, TextField, TranslatePipe],
  templateUrl: './product-filter.html',
  styleUrl: './product-filter.scss',
})
export class ProductFilter {
  readonly query = input.required<ProductQuery>();
  readonly total = input.required<number>();
  readonly shown = input.required<number>();
  readonly outcome = input.required<SaveOutcome>();

  private readonly _parser = inject(TranslateParser);
  private readonly _search = viewChild.required(TextField);
  private readonly _packsText = injectPacksLabel();

  protected readonly sorts = PRODUCT_FILTER_SCHEMA.sorts;
  protected readonly texts = injectTexts(({ catalog }) => catalog.filter);
  protected readonly verdictTexts = injectTexts(({ common }) => common.verdict);
  protected readonly ranges = computed(() => {
    const options = this.query().options();
    const filter = this.query().filter();
    return (['pvp', 'perPack'] as const).flatMap((id) => {
      const bounds = options[id];
      return bounds ? [{ id, bounds, value: filter[id] }] : [];
    });
  });
  protected readonly panelLabel = computed(() => {
    const count = this.query().activeCount();
    const { panel, panelActive } = this.texts();
    return count ? (this._parser.interpolate(panelActive, { count }) ?? panel) : panel;
  });
  protected readonly groups = computed(() => {
    const { languages, packs, extras, verdicts, releases } = this.query().options();
    const names: Readonly<Record<string, string>> = this.texts().languages;
    return [
      this._group('verdicts', verdicts, (verdict) =>
        verdict === 'none' ? this.texts().noPrice : this.verdictTexts()[verdict],
      ),
      this._group(
        'statuses',
        PRODUCT_FILTER_SCHEMA.statuses,
        (status) => this.texts().statuses[status],
      ),
      this._group('packs', packs, this._packsText),
      this._group('languages', languages, (language) => names[language] ?? language),
      this._group('extras', extras, (kind) => this.texts().extras[kind]),
      this._group('releases', releases, (release) => this.texts().releases[release]),
    ].filter(({ options }) => options.length > 0);
  });

  protected sortBy(sort: string) {
    this.outcome().settle(this.query().setSort(sort as ProductSort));
  }

  protected toggle({ group, value }: { group: string; value: string }) {
    const name = group as FilterGroupName;
    this.outcome().settle(this.query().toggle(name, name === 'packs' ? Number(value) : value));
  }

  protected setRange(name: RangeName, range: PriceRange) {
    this.outcome().settle(this.query().setRange(name, range));
  }

  protected clearSearch() {
    this.query().search.set('');
    this._search().focus();
  }

  protected clear() {
    this.clearFilters();
    this._search().focus();
  }

  protected clearFilters() {
    this.outcome().settle(this.query().clear());
  }

  private _group<T extends string | number>(
    id: FilterGroupName,
    values: readonly T[],
    labelOf: (value: T) => string,
  ) {
    const pressed: readonly (string | number)[] = this.query().filter()[id];
    return {
      id,
      label: this.texts().groups[id],
      options: values.map((value) => ({
        value: String(value),
        label: labelOf(value),
        isPressed: pressed.includes(value),
      })),
    };
  }
}
