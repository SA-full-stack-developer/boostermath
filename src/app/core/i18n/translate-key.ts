import { isRecord } from '@core/utils/type-guards';
import { Dictionary } from './dictionaries';

export const translateKey = (dictionary: Dictionary, key: string) => {
  const text = key
    .split('.')
    .reduce<unknown>((node, part) => (isRecord(node) ? node[part] : undefined), dictionary);
  return typeof text === 'string' ? text : key;
};
