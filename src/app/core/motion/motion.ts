import { StoredDefinition } from '@core/storage/stored-data';

const MOTIONS = ['system', 'reduced', 'full'] as const;

export const STORED_MOTION: StoredDefinition<(typeof MOTIONS)[number]> = {
  key: 'boostermath.v2.motion',
  version: 1,
  initial: 'system',
  isValid: (data): data is (typeof MOTIONS)[number] => MOTIONS.some((motion) => motion === data),
};
