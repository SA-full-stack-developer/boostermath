import { NAME_LIMIT } from '@core/data/catalog/catalog';
import { Finding } from '@core/data/finding/finding';
import { viewExpansion } from '@core/data/library/expansion-view';
import { ExpansionData } from '@core/data/user/user-data';
import { matchName } from '@core/utils/name-key';
import { createProduct, deleteProduct, withProduct } from './product-edit';

interface Transfer {
  mode: 'copy' | 'move';
  product: ReturnType<typeof viewExpansion>['products'][number];
  findings: readonly Finding[];
  source: { id: string; data: ExpansionData };
  target: {
    id: string;
    data: ExpansionData;
    catalogIds: readonly string[];
    names: readonly string[];
  };
}

export const freeName = (name: string, taken: readonly string[]) => {
  const used = new Set(taken.map(matchName));
  let free = name;
  for (let number = 2; used.has(matchName(free)); number++) {
    const suffix = ` (${number})`;
    const base = name.slice(0, NAME_LIMIT - suffix.length).replace(/\p{Cs}$/u, '');
    free = `${base.trimEnd()}${suffix}`;
  }
  return free;
};

export const transferProduct = ({ mode, product, findings, source, target }: Transfer) => {
  const { packs, pvp, extras, origin, language, date, image, asset, hasExtras } = product;
  const { isFavorite, priority, isWished, isObtained, notes, photo } = product;
  const name = freeName(product.name, target.names);
  const own = { name, packs, pvp, extras, origin, language, date, image: image || asset };
  const userData = Object.fromEntries(
    Object.entries({ isFavorite, priority, isWished, isObtained, notes, photo }).filter(
      ([, value]) => value,
    ),
  );
  const created = createProduct(target.data, target.id, target.catalogIds, own);
  const data = withProduct(created.data, created.id, {
    own,
    ...(!hasExtras && { hasExtras }),
    ...userData,
  });
  const copied = findings.map((finding) => ({ ...finding, productId: created.id }));
  return {
    source: mode === 'move' ? deleteProduct(source.data, product.id) : source.data,
    target: { ...data, findings: [...data.findings, ...copied] },
    id: created.id,
    name,
  };
};
