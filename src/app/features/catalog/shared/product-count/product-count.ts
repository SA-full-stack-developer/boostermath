import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-product-count',
  imports: [TranslatePipe],
  host: {
    '[attr.role]': "shown() === null ? null : 'status'",
    '[attr.tabindex]': 'shown() === null ? null : -1',
    '[attr.id]': "shown() === null ? null : 'product-count'",
  },
  template: `
    @let visible = shown() ?? count();
    @if (isNarrowed()) {
      @if (count() === 1) {
        {{ 'catalog.count.shownOfOne' | translate: { shown: visible } }}
      } @else {
        {{ 'catalog.count.shownOfMany' | translate: { shown: visible, count: count() } }}
      }
    } @else if (count() === 1) {
      {{ 'catalog.count.one' | translate }}
    } @else {
      {{ 'catalog.count.many' | translate: { count: count() } }}
    }
  `,
})
export class ProductCount {
  readonly count = input.required<number>();
  readonly shown = input<number | null>(null);
  readonly isNarrowed = input(false);
}
