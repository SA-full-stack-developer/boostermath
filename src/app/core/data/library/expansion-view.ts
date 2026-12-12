import { CatalogExpansion } from '@core/data/catalog/catalog';
import { findingKey } from '@core/data/finding/finding';
import { RateCurrency } from '@core/data/rates/rates';
import { ExpansionData, ProductData } from '@core/data/user/user-data';

const applyData = <T extends { id: string; hasExtras: boolean }>(
  product: T,
  { edits, hasExtras, isFavorite, priority, isWished, isObtained, notes, photo }: ProductData = {},
) => ({
  ...product,
  ...edits,
  hasExtras: hasExtras ?? product.hasExtras,
  isFavorite: isFavorite ?? false,
  priority: priority ?? null,
  isWished: isWished ?? false,
  isObtained: isObtained ?? false,
  notes: notes ?? '',
  photo: photo ?? '',
});

export const addSeeds = (expansion: CatalogExpansion, data: ExpansionData) => {
  if (expansion.revision <= data.seedRevision) return data;
  const known = new Set([...data.seedKeys, ...data.findings.map(findingKey)]);
  return {
    ...data,
    seedRevision: expansion.revision,
    seedKeys: [...new Set([...data.seedKeys, ...expansion.findings.map(findingKey)])],
    findings: [
      ...data.findings,
      ...expansion.findings.filter((finding) => !known.has(findingKey(finding))),
    ],
  };
};

export const viewExpansion = (
  expansion: CatalogExpansion,
  data: ExpansionData,
  rates: Record<RateCurrency, number>,
) => {
  const catalogIds = new Set(expansion.products.map(({ id }) => id));
  const own = Object.entries(data.products).flatMap(([id, { own: fields }]) =>
    fields && !catalogIds.has(id) ? [{ ...fields, id, hasExtras: true, asset: '' }] : [],
  );
  const products = [...expansion.products, ...own].map((product) =>
    applyData(product, data.products[product.id]),
  );
  const ids = new Set(products.map(({ id }) => id));
  return {
    ...expansion,
    ideal: data.ideal ?? expansion.ideal,
    max: data.max ?? expansion.max,
    rates,
    products,
    findings: addSeeds(expansion, data).findings.filter(({ productId }) => ids.has(productId)),
  };
};
