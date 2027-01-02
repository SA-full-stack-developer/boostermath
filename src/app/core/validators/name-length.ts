import { NAME_LIMIT } from '@core/data/catalog/catalog';

export const nameLengthError = (name: string) =>
  name.trim().length > NAME_LIMIT ? { kind: 'maxLength', message: 'common.form.tooLong' } : null;
