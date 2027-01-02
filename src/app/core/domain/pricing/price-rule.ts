const TOLERANCE = 1e-9;
const PVP_OK_PERCENT = 10;
const PVP_MAX_PERCENT = 30;
const FALLBACK_LANGUAGE = 'ES';

export interface Extra {
  readonly description: string;
  readonly values: readonly { readonly language?: string; readonly euros: number }[];
}

export interface PriceInput {
  readonly price: number;
  readonly packs: number;
  readonly pvp: number | null;
  readonly extras: readonly Extra[];
  readonly language: string;
  readonly hasExtras: boolean;
  readonly ideal: number;
  readonly max: number;
}

export const isPositive = (value: number) => Number.isFinite(value) && value > 0;

const classify = (value: number, okLimit: number, maxLimit: number) => {
  if (value <= okLimit + TOLERANCE) {
    return 'ok' as const;
  }
  return value <= maxLimit + TOLERANCE ? ('wa' as const) : ('ko' as const);
};

export const extraValue = ({ values }: Extra, language: string) => {
  const valid = values.filter(({ euros }) => Number.isFinite(euros) && euros >= 0);
  const inLanguage = (wanted: string) => valid.find((value) => value.language === wanted);
  const chosen = inLanguage(language) ?? inLanguage(FALLBACK_LANGUAGE) ?? valid.at(0);
  return chosen?.euros ?? 0;
};

export const okLimit = (ideal: number, max: number) => Math.min((ideal + max) / 2, max);

export function computeExtras(extras: readonly Extra[], language: string, hasExtras: boolean) {
  return hasExtras ? extras.reduce((total, extra) => total + extraValue(extra, language), 0) : 0;
}

export function pricePerPack(price: number, extras: number, packs: number) {
  if (!isPositive(price) || !Number.isInteger(packs) || packs <= 0) {
    return null;
  }
  return Math.max(0, (price - extras) / packs);
}

export function verdict(perPack: number, ideal: number, max: number) {
  if (!isPositive(ideal) || !isPositive(max)) {
    return null;
  }
  return classify(perPack, okLimit(ideal, max), max);
}

export function evaluatePrice(input: PriceInput) {
  const { price, packs, pvp, ideal, max } = input;
  if (packs === 0 && isPositive(price)) {
    return compareWithPvp(price, pvp);
  }
  const extras = computeExtras(input.extras, input.language, input.hasExtras);
  const perPack = pricePerPack(price, extras, packs);
  return perPack === null
    ? null
    : { kind: 'per-pack' as const, pricePerPack: perPack, verdict: verdict(perPack, ideal, max) };
}

function compareWithPvp(price: number, pvp: number | null) {
  if (pvp === null || !isPositive(pvp)) {
    return { kind: 'no-pvp' as const };
  }
  const percentOverPvp = (price / pvp - 1) * 100;
  return {
    kind: 'reference' as const,
    percentOverPvp,
    verdict: classify(percentOverPvp, PVP_OK_PERCENT, PVP_MAX_PERCENT),
  };
}
