import { Page } from '@playwright/test';

type Shifting = Window & { cls: number };

export const recordShifts = (page: Page) =>
  page.addInitScript(() => {
    const shifting = window as unknown as Shifting;
    shifting.cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
        if (!shift.hadRecentInput) shifting.cls += shift.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

export const shiftScore = (page: Page) => page.evaluate(() => (window as unknown as Shifting).cls);
