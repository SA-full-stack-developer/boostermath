import { DOCUMENT, Directive, ElementRef, afterRenderEffect, inject, input } from '@angular/core';

@Directive({
  selector: '[appListFocus]',
  host: { '(focusin)': 'remember($event)', '(focusout)': 'forget($event)' },
})
export class ListFocus {
  readonly appListFocus = input.required<readonly string[]>();

  private readonly _document = inject(DOCUMENT);
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);
  private _productId: string | null = null;

  constructor() {
    afterRenderEffect(() => {
      const shown = this.appListFocus();
      if (this._productId === null || shown.includes(this._productId)) return;
      this._productId = null;
      const { activeElement, body } = this._document;
      const title = this._document.querySelector('h1');
      if (activeElement && activeElement !== body && activeElement !== title) return;
      (this._document.getElementById('product-count') ?? title)?.focus();
    });
  }

  protected remember({ target }: Event) {
    const card = (target as Element).closest('[data-product-id]');
    this._productId = card?.getAttribute('data-product-id') ?? null;
  }

  protected forget({ target }: Event) {
    queueMicrotask(() => {
      const isStillInside = this._host.nativeElement.contains(this._document.activeElement);
      if ((target as Element).isConnected && !isStillInside) this._productId = null;
    });
  }
}
