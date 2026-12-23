import { StoredDefinition } from '@core/storage/stored-data';

export const STORED_GUIDE_OPEN: StoredDefinition<boolean> = {
  key: 'boostermath.v2.homeGuide',
  version: 1,
  initial: true,
  isValid: (data) => typeof data === 'boolean',
};
