import { isRecord } from '@core/utils/type-guards';
import { DICTIONARIES } from './dictionaries';
import { Language } from './language';

export const translateKey = (language: Language, key: string) => {
  const text = key
    .split('.')
    .reduce<unknown>(
      (node, part) => (isRecord(node) ? node[part] : undefined),
      DICTIONARIES[language],
    );
  return typeof text === 'string' ? text : key;
};
