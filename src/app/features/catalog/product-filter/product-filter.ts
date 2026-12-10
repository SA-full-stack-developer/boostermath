import { Component, computed, inject, input, viewChild } from '@angular/core';
import { PRODUCT_FILTER_SCHEMA, ProductSort } from '@core/data/product-filter';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { TranslateParser, TranslatePipe } from '@ngx-translate/core';
import { FilterPanel } from '@shared/ui/filter-panel/filter-panel';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { SelectField } from '@shared/ui/select-field/select-field';
import { TextField } from '@shared/ui/text-field/text-field';
import { ProductCount } from '../product-count/product-count';
import { FilterGroupName, ProductQuery } from '../product-query';

@Component({
  selector: 'app-product-filter',
  imports: [FilterPanel, ProductCount, SelectField, TextField, TranslatePipe],
  templateUrl: './product-filter.html',
  styleUrl: './product-filter.scss',
})
export class ProductFilter {
  readonly query = input.required<ProductQuery>();
  readonly total = input.required<number>();
  readonly shown = input.required<number>();
  readonly outcome = input.required<SaveOutcome>();

  private readonly _language = inject(LanguageService).language;
  private readonly _parser = inject(TranslateParser);
  private readonly _search = viewChild.required(TextField);

  protected readonly sorts = PRODUCT_FILTER_SCHEMA.sorts;
  protected readonly texts = computed(() => DICTIONARIES[this._language()].catalog.filter);
  protected readonly panelLabel = computed(() => {
    const count = this.query().activeCount();
    const { panel, panelActive } = this.texts();
    return count ? (this._parser.interpolate(panelActive, { count }) ?? panel) : panel;
  });
  protected readonly groups = computed(() => {
    const { languages, packs, extras } = this.query().options();
    const names: Readonly<Record<string, string>> = this.texts().languages;
    return [
      this._group(
        'statuses',
        PRODUCT_FILTER_SCHEMA.statuses,
        (status) => this.texts().statuses[status],
      ),
      this._group('languages', languages, (language) => names[language] ?? language),
      this._group('packs', packs, (count) => this._packsLabel(count)),
      this._group('extras', extras, (kind) => this.texts().extras[kind]),
    ].filter(({ options }) => options.length > 0);
  });

  protected sortBy(sort: string) {
    this.outcome().settle(this.query().setSort(sort as ProductSort));
  }

  protected toggle({ group, value }: { group: string; value: string }) {
    const name = group as FilterGroupName;
    this.outcome().settle(this.query().toggle(name, name === 'packs' ? Number(value) : value));
  }

  protected clearSearch() {
    this.query().search.set('');
    this._search().focus();
  }

  protected clear() {
    this.outcome().settle(this.query().clear());
    this._search().focus();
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

  private _packsLabel(count: number) {
    const { packsNone, packsOne, packsMany } = DICTIONARIES[this._language()].catalog.product;
    if (count === 0) return packsNone;
    if (count === 1) return packsOne;
    return this._parser.interpolate(packsMany, { count }) ?? packsMany;
  }
}
