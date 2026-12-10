import { DOCUMENT, Directive, ElementRef, afterRenderEffect, inject, input } from '@angular/core';

@Directive({
  selector: '[appListFocus]',
  host: { '(focusin)': 'remember($event)', '(focusout)': 'forget($event)' },
})
export class ListFocus {
  readonly appListFocus = input.required<readonly string[]>();

  private readonly _document = inject(DOCUMENT);
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);
  private _focused: { productId: string; element: HTMLElement; position: number } | null = null;

  constructor() {
    afterRenderEffect(() => {
      const shown = this.appListFocus();
      const focused = this._focused;
      if (!focused) return;
      const position = shown.indexOf(focused.productId);
      if (position === focused.position) return;
      focused.position = position;
      if (position < 0) this._focused = null;
      const { activeElement, body } = this._document;
      const title = this._document.querySelector('h1');
      if (activeElement && activeElement !== body && activeElement !== title) return;
      if (position >= 0 && focused.element.isConnected) focused.element.focus();
      else (this._document.getElementById('product-count') ?? title)?.focus();
    });
  }

  protected remember({ target }: Event) {
    const element = target as HTMLElement;
    const productId = element.closest('[data-product-id]')?.getAttribute('data-product-id');
    this._focused = productId
      ? { productId, element, position: this.appListFocus().indexOf(productId) }
      : null;
  }

  protected forget({ target }: Event) {
    queueMicrotask(() => {
      const isStillInside = this._host.nativeElement.contains(this._document.activeElement);
      if ((target as Element).isConnected && !isStillInside) this._focused = null;
    });
  }
}
