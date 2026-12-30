import { parsePrice } from './price-format';
import { PriceInput, computeExtras, evaluatePrice, isPositive, okLimit } from './price-rule';

const SCALE_END = 1.5;

export interface PricedProduct extends Pick<
  PriceInput,
  'packs' | 'extras' | 'language' | 'hasExtras'
> {
  readonly pvp?: { readonly amount: number; readonly currency: string } | null;
}

export interface PriceSettings extends Pick<PriceInput, 'ideal' | 'max'> {
  readonly rates: Readonly<Record<string, number>>;
}

export function pvpInEuros(
  { pvp }: Pick<PricedProduct, 'pvp'>,
  { rates }: Pick<PriceSettings, 'rates'>,
) {
  if (!pvp) return null;
  const rate = pvp.currency === 'EUR' ? 1 : rates[pvp.currency];
  return isPositive(rate) && isPositive(pvp.amount) ? pvp.amount / rate : null;
}

export function priceLimits(product: PricedProduct, { ideal, max }: PriceSettings) {
  const { packs, extras, language, hasExtras } = product;
  if (!isPositive(packs) || !isPositive(ideal) || !isPositive(max)) return null;
  const extrasValue = computeExtras(extras, language, hasExtras);
  return { ok: okLimit(ideal, max) * packs + extrasValue, max: max * packs + extrasValue };
}

export function scaleOf({ ideal, max }: PriceSettings, perPack: number | null) {
  const toPercent = (value: number) => Math.min(100, (value / (max * SCALE_END)) * 100);
  const ok = toPercent(okLimit(ideal, max));
  return { ok, wa: toPercent(max) - ok, mark: perPack === null ? null : toPercent(perPack) };
}

function evaluateAt(
  product: PricedProduct,
  settings: PriceSettings,
  price: number,
  source: 'shop' | 'pvp',
) {
  const result = evaluatePrice({
    ...product,
    ...settings,
    price,
    pvp: pvpInEuros(product, settings),
  });
  return result && result.kind !== 'no-pvp'
    ? { ...result, source }
    : ({ kind: 'no-comparison' } as const);
}

export function evaluateWrittenPrice(
  product: PricedProduct,
  settings: PriceSettings,
  price: number,
) {
  return evaluateAt(product, settings, price, 'shop');
}

export function evaluateProduct(product: PricedProduct, settings: PriceSettings, text: string) {
  const isWritten = text.trim() !== '';
  const price = isWritten ? parsePrice(text) : pvpInEuros(product, settings);
  if (price === null) return { kind: isWritten ? 'invalid' : 'ask' } as const;
  if (!isWritten && product.packs === 0) return { kind: 'only-pvp' } as const;
  return evaluateAt(product, settings, price, isWritten ? 'shop' : 'pvp');
}

export function verdictOf(evaluation: ReturnType<typeof evaluateProduct>) {
  return 'verdict' in evaluation ? evaluation.verdict : null;
}

export function priceFacts(
  product: PricedProduct,
  prices: readonly number[],
  settings: PriceSettings,
) {
  const pvp = pvpInEuros(product, settings);
  const evaluate = (price: number | null) =>
    price === null ? null : evaluateWrittenPrice(product, settings, price);
  const perPackOf = (result: ReturnType<typeof evaluate>) =>
    result?.kind === 'per-pack' ? result.pricePerPack : null;
  const best = evaluate(prices[0] ?? pvp);
  return {
    perPack: perPackOf(best),
    pvpPerPack: perPackOf(evaluate(pvp)),
    pvp,
    verdict: best && verdictOf(best),
    isIdeal: best !== null && verdictOf(best) === 'ok',
  };
}
