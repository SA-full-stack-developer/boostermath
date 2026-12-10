import { computed, inject, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';

export function injectKeptWhileNavigating<T>(source: () => T | undefined) {
  const router = inject(Router);
  const value = linkedSignal<{ value: T | undefined; isNavigating: boolean }, T | undefined>({
    source: () => ({ value: source(), isNavigating: router.currentNavigation() !== null }),
    computation: ({ value, isNavigating }, previous) =>
      value ?? (isNavigating ? previous?.value : undefined),
  });
  return { value, isKept: computed(() => source() === undefined && value() !== undefined) };
}
