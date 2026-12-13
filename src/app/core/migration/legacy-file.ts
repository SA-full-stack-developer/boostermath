import {
  isArrayOf,
  isObjectOf,
  isOneOf,
  isRecord,
  isRecordOf,
  isString,
} from '@core/utils/type-guards';
import { isMeta, isState, readLegacy } from './legacy-data';

const isExpansions = isArrayOf(isObjectOf({ id: isString, csv: isString }, {}));
const isDump = isObjectOf(
  {
    format: isOneOf(['boostermath-v1-storage']),
    version: (data: unknown): data is 1 => data === 1,
    keys: isRecordOf(isString),
  },
  {},
);

export const isOldExport = (data: unknown): data is Record<string, unknown> =>
  isRecord(data) &&
  ((isString(data['csv']) && Array.isArray(data['finds'])) ||
    (data['all'] === true && Array.isArray(data['exps'])));

export const fromOldExport = (data: unknown) => {
  if (!isOldExport(data)) return null;
  const exps = data['all'] === true ? data['exps'] : [data];
  if (!isExpansions(exps) || !exps.every(isState)) return null;
  const states = Object.fromEntries(exps.map((expansion) => [expansion.id, expansion]));
  if (Object.keys(states).length < exps.length) return null;
  const definitions = exps.flatMap((expansion) => Reflect.get(expansion, 'gameDef') ?? []);
  const meta: unknown = {
    games: [definitions, data['games'] ?? []].flat(),
    custom: exps,
    expOv: states,
  };
  if (!isMeta(meta)) return null;
  const games = [...new Map(meta.games?.map((game) => [game.id, game])).values()];
  return { meta: { ...meta, games }, ui: {}, cal: {}, news: {}, states };
};

export const fromStorageDump = (data: unknown) =>
  isDump(data) ? readLegacy(new Map(Object.entries(data.keys))) : null;
