import { computed, inject, linkedSignal } from '@angular/core';
import {
  DEFAULT_FILTER,
  ListKind,
  PriceRange,
  ProductFacts,
  ProductFilter,
  ProductSort,
  activeCount,
  effectiveFilter,
  filterOptions,
  refineRows,
} from '@core/data/product/product-filter';
import { LanguageService } from '@core/i18n/language.service';
import { ListFilters } from './list-filters';

export type FilterGroupName = Exclude<keyof ProductFilter, 'sort' | RangeName>;
export type RangeName = 'pvp' | 'perPack';
export type ProductQuery = ReturnType<typeof injectProductQuery>;

export const injectProductQuery = (
  kind: () => ListKind,
  facts: () => readonly ProductFacts[],
  list: () => string = kind,
) => {
  const filters = inject(ListFilters);
  const language = inject(LanguageService).language;
  const search = linkedSignal({ source: list, computation: () => '' });
  const options = computed(() => filterOptions(facts()));
  const filter = computed(() => effectiveFilter(filters.of(kind()), options()));
  const count = computed(() => activeCount(filter()));
  const change = (changes: Partial<ProductFilter>) =>
    filters.save(kind(), { ...filters.of(kind()), ...changes });

  return {
    search,
    options,
    filter,
    activeCount: count,
    isActive: computed(() => search().trim() !== '' || count() > 0),
    refine: <T>(rows: readonly T[], factsOf: (row: T) => ProductFacts) =>
      refineRows(rows, factsOf, { text: search(), filter: filter(), language: language() }),
    setSort: (sort: ProductSort) => change({ sort }),
    toggle: (group: FilterGroupName, value: string | number) => {
      const values: readonly (string | number)[] = filters.of(kind())[group] ?? [];
      return change({
        [group]: values.includes(value)
          ? values.filter((item) => item !== value)
          : [...values, value],
      });
    },
    setRange: (name: RangeName, range: PriceRange) => change({ [name]: range }),
    clear: () => {
      search.set('');
      return change({ ...DEFAULT_FILTER, sort: filters.of(kind()).sort });
    },
  };
};
