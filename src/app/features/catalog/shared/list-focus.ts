import { DOCUMENT, Directive, ElementRef, afterEveryRender, inject, input } from '@angular/core';
import { InputModality } from '@shared/services/input-modality/input-modality';

@Directive({
  selector: '[appListFocus]',
  host: { '(focusin)': 'remember($event)', '(focusout)': 'forget($event)' },
})
export class ListFocus {
  readonly appListFocus = input.required<readonly string[]>();

  private readonly _document = inject(DOCUMENT);
  private readonly _modality = inject(InputModality);
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);
  private _focused: { productId: string; element: HTMLElement; position: number } | null = null;
  private _shown: readonly string[] = [];

  constructor() {
    afterEveryRender(() => {
      this._shown = this.appListFocus();
      const focused = this._focused;
      if (!focused) return;
      const position = this._shown.indexOf(focused.productId);
      const hasMoved = position !== focused.position;
      focused.position = position;
      const { activeElement, body } = this._document;
      if (activeElement === focused.element) return;
      this._focused = null;
      const title = this._document.querySelector('h1');
      if (!hasMoved || (activeElement && activeElement !== body && activeElement !== title)) return;
      if (position >= 0 && focused.element.isConnected) this._modality.focus(focused.element);
      else this._modality.focus(this._document.getElementById('product-count') ?? title);
    });
  }

  protected remember({ target }: Event) {
    const element = target as HTMLElement;
    const productId = element.closest('[data-product-id]')?.getAttribute('data-product-id');
    this._focused = productId
      ? { productId, element, position: this._shown.indexOf(productId) }
      : null;
  }

  protected forget({ target }: Event) {
    queueMicrotask(() => {
      const isStillInside = this._host.nativeElement.contains(this._document.activeElement);
      if ((target as Element).isConnected && !isStillInside) this._focused = null;
    });
  }
}
