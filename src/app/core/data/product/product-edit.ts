import { defined } from '@core/utils/defined';
import { nameKey } from '@core/utils/name-key';
import { isUploadedImage, isWebLink } from '@core/utils/safe-url';
import { ProductFields, changedFields } from './product';
import { ExpansionData, ProductData } from '@core/data/user/user-data';

export const NOTES_LIMIT = 1000;

export const withProduct = (data: ExpansionData, id: string, product: ProductData) => {
  const kept = defined(product);
  const products = Object.keys(kept).length
    ? { ...data.products, [id]: kept }
    : Object.fromEntries(Object.entries(data.products).filter(([key]) => key !== id));
  return { ...data, products };
};

export const setAllExtras = (data: ExpansionData, ids: readonly string[], hasExtras: boolean) => ({
  ...data,
  products: {
    ...data.products,
    ...Object.fromEntries(ids.map((id) => [id, { ...data.products[id], hasExtras }])),
  },
});

export const createProduct = (
  data: ExpansionData,
  expansionId: string,
  catalogIds: readonly string[],
  fields: ProductFields,
) => {
  const taken = new Set([...catalogIds, ...Object.keys(data.products)]);
  const base = `${expansionId}/own-${nameKey(fields.name) || 'product'}`;
  let id = base;
  for (let suffix = 2; taken.has(id); suffix++) id = `${base}-${suffix}`;
  return { data: withProduct(data, id, { own: fields }), id };
};

export const editProduct = (
  data: ExpansionData,
  id: string,
  original: ProductFields | undefined,
  fields: ProductFields,
) => {
  const current = data.products[id] ?? {};
  if (!original) {
    return current.own
      ? withProduct(data, id, { ...current, own: fields, edits: undefined })
      : data;
  }
  const edits = changedFields({ ...fields, pvp: fields.pvp ?? null }, original);
  return withProduct(data, id, {
    ...current,
    edits: Object.keys(edits).length ? edits : undefined,
  });
};

export const restoreProduct = (data: ExpansionData, id: string) => {
  const current = data.products[id];
  return current?.edits ? withProduct(data, id, { ...current, edits: undefined }) : data;
};

export const deleteProduct = (data: ExpansionData, id: string) =>
  data.products[id]?.own
    ? {
        ...withProduct(data, id, {}),
        findings: data.findings.filter(({ productId }) => productId !== id),
      }
    : data;

export const setPhoto = (
  data: ExpansionData,
  id: string,
  original: ProductFields | undefined,
  value: string,
) => {
  const current = data.products[id] ?? {};
  const base = current.own ?? original;
  const fields = base && { ...base, ...current.edits };
  if (!fields || (value && !isUploadedImage(value) && !isWebLink(value))) return data;
  if (isUploadedImage(value)) return withProduct(data, id, { ...current, photo: value });
  const withoutPhoto = withProduct(data, id, { ...current, photo: undefined });
  return !value && current.photo
    ? withoutPhoto
    : editProduct(withoutPhoto, id, original, { ...fields, image: value });
};

export const setNotes = (
  data: ExpansionData,
  id: string,
  original: ProductFields | undefined,
  text: string,
) => {
  const notes = text.trim();
  const current = data.products[id];
  if ((!original && !current?.own) || notes.length > NOTES_LIMIT) return data;
  return withProduct(data, id, { ...current, notes: notes || undefined });
};
