import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-product-count',
  imports: [TranslatePipe],
  template: `
    @if (count() === 1) {
      {{ 'catalog.count.one' | translate }}
    } @else {
      {{ 'catalog.count.many' | translate: { count: count() } }}
    }
  `,
})
export class ProductCount {
  readonly count = input.required<number>();
}
