import { isRawInfo, isRawRelease } from '@core/data/catalog/catalog';
import { isRawFinding } from '@core/data/finding/finding';
import {
  Guarded,
  isArrayOf,
  isBoolean,
  isNumber,
  isObjectOf,
  isOptional,
  isRecordOf,
  isString,
} from '@core/utils/type-guards';
import { LEGACY_PREFIX } from './legacy-prefix';

const STATE_PREFIX = `${LEGACY_PREFIX}s.`;

const isFlag = (data: unknown) => isBoolean(data) || isNumber(data);
const isFlags = isOptional(isRecordOf(isOptional(isFlag)));
const isTexts = isOptional(isRecordOf(isOptional(isString)));
const isRates = isOptional(isRecordOf(isOptional(isNumber)));
const isTextList = isOptional(isArrayOf(isString));

export const isState = isObjectOf(
  {},
  {
    ok: isOptional(isNumber),
    mx: isOptional(isNumber),
    csv: isOptional(isString),
    seedRev: isOptional(isNumber),
    finds: isOptional(isArrayOf(isRawFinding)),
    imgs: isTexts,
    imgUrl: isTexts,
    dates: isTexts,
    obs: isTexts,
    noex: isFlags,
    sealed: isFlags,
    wish: isFlags,
    fav: isFlags,
    fx: isRates,
  },
);
export type LegacyState = Guarded<typeof isState>;

const isCustomPart = isObjectOf({}, { csv: isOptional(isString), game: isOptional(isString) });
const isCustom = (
  data: unknown,
): data is Guarded<typeof isRawInfo> & Guarded<typeof isCustomPart> =>
  isRawInfo(data) && isCustomPart(data);

const GAME_SHAPE = { icon: isOptional(isString), img: isOptional(isString) };
export const isMeta = isObjectOf(
  {},
  {
    cur: isOptional(isString),
    game: isOptional(isString),
    last: isTexts,
    recent: isTextList,
    custom: isOptional(isArrayOf(isCustom)),
    games: isOptional(isArrayOf(isObjectOf({ id: isString, name: isString }, GAME_SHAPE))),
    gameOv: isOptional(isRecordOf(isObjectOf({ name: isString }, GAME_SHAPE))),
    hiddenGames: isTextList,
    expOv: isOptional(
      isRecordOf(
        isObjectOf(
          {},
          {
            name: isOptional(isString),
            serie: isOptional(isString),
            logo: isOptional(isString),
            rel: isOptional(isArrayOf(isRawRelease)),
          },
        ),
      ),
    ),
  },
);

const isUi = isObjectOf(
  {},
  { help: isOptional(isBoolean), ck: (data: unknown): data is unknown => data !== undefined },
);
const isCal = isObjectOf(
  {},
  {
    mine: isOptional(
      isArrayOf(
        isObjectOf({ id: isString, d: isString, t: isString }, { c: isOptional(isString) }),
      ),
    ),
    hidden: isTextList,
  },
);
const isNews = isObjectOf(
  {},
  {
    mine: isOptional(isArrayOf(isObjectOf({ n: isString, u: isString }, {}))),
    hidden: isTextList,
  },
);

const read = <T>(guard: (data: unknown) => data is T, text: string | undefined) => {
  const data: unknown = JSON.parse(text ?? 'null') ?? {};
  if (!guard(data)) throw new Error('The old data is damaged');
  return data;
};

export const readLegacy = (texts: ReadonlyMap<string, string>) => {
  const part = <T>(guard: (data: unknown) => data is T, name: string) =>
    read(guard, texts.get(LEGACY_PREFIX + name));
  try {
    return {
      meta: part(isMeta, 'meta'),
      ui: part(isUi, 'ui'),
      cal: part(isCal, 'cal'),
      news: part(isNews, 'news'),
      states: Object.fromEntries(
        [...texts]
          .filter(([key, text]) => key.startsWith(STATE_PREFIX) && text !== 'null')
          .map(([key, text]) => [key.slice(STATE_PREFIX.length), read(isState, text)]),
      ),
    };
  } catch {
    return null;
  }
};
export type Legacy = NonNullable<ReturnType<typeof readLegacy>>;
