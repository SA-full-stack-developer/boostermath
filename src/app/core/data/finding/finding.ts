import {
  Guarded,
  isArrayOf,
  isBoolean,
  isNumber,
  isObjectOf,
  isOptional,
  isString,
} from '@core/utils/type-guards';
import { safeLink } from '@core/utils/safe-url';

export const isFinding = isObjectOf(
  {
    productId: isString,
    shop: isString,
    price: isNumber,
    url: isString,
    isAvailable: isBoolean,
    language: isString,
    notes: isString,
    history: isArrayOf(isObjectOf({ price: isNumber, at: isNumber }, {})),
  },
  { updatedAt: isNumber },
);
export type Finding = Guarded<typeof isFinding>;

export const isRawFinding = isObjectOf(
  { n: isString, s: isString, p: isNumber },
  {
    u: isOptional(isString),
    a: isOptional(isBoolean),
    l: isOptional(isString),
    t: isOptional(isNumber),
    o: isOptional(isString),
    h: isOptional(isArrayOf(isObjectOf({ p: isNumber }, { t: isOptional(isNumber) }))),
  },
);

export const readFinding = (raw: Guarded<typeof isRawFinding>, productId: string) => ({
  productId,
  shop: raw.s,
  price: raw.p,
  url: safeLink(raw.u ?? ''),
  isAvailable: raw.a !== false,
  language: raw.l ?? '',
  notes: raw.o ?? '',
  history: (raw.h ?? []).map(({ p, t }) => ({ price: p, at: t ?? 0 })),
  updatedAt: raw.t ?? undefined,
});

export const findingKey = ({ productId, shop, url, language, price }: Finding) =>
  JSON.stringify(url ? [productId, shop, url] : [productId, shop, language, price]);
