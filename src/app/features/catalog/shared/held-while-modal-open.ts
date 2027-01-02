import { Signal, computed, linkedSignal } from '@angular/core';
import type { ProductPanel } from '../products/product-panel/product-panel';

export const heldWhileModalOpen = <T>(
  panels: Signal<readonly ProductPanel[]>,
  shown: () => readonly T[],
  all: () => readonly T[],
  idOf: (item: T) => string,
) => {
  const ids = linkedSignal<{ ids: string[]; isHeld: boolean }, string[]>({
    source: () => ({
      ids: shown().map(idOf),
      isHeld: panels().some((panel) => panel.hasModal()),
    }),
    computation: (source, previous) => (source.isHeld && previous ? previous.value : source.ids),
  });
  return computed(() => {
    const byId = new Map(all().map((item) => [idOf(item), item]));
    return ids().flatMap((id) => byId.get(id) ?? []);
  });
};
