import { restoreExpansion } from '@core/data/library/library-edit';
import { expansionDefinition } from '@core/data/user/user-data';
import { Snapshot } from './backup-merge';

const restoreLibrary = (slot: Snapshot['library'], expansionId: string) =>
  slot.status === 'valid' && slot.value.expansionEdits[expansionId]
    ? { ...slot, value: restoreExpansion(slot.value, expansionId) }
    : slot;

export const resetExpansion = (snapshot: Snapshot, expansionId: string) => {
  const slot = snapshot.expansions[expansionId];
  const expansions = { ...snapshot.expansions };
  if (slot) {
    const { initial } = expansionDefinition(expansionId);
    const rates = slot.status === 'valid' ? slot.value.rates : initial.rates;
    expansions[expansionId] = { status: 'valid', value: { ...initial, rates } };
  }
  return { ...snapshot, library: restoreLibrary(snapshot.library, expansionId), expansions };
};

export const resetAll = (snapshot: Snapshot, catalogExpansionIds: string[]) =>
  catalogExpansionIds.reduce(resetExpansion, snapshot);
