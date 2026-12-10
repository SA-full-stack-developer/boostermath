import { DOCUMENT, Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class InputModality {
  private _isByPointer = false;

  constructor() {
    const document = inject(DOCUMENT);
    document.addEventListener('pointerdown', () => (this._isByPointer = true), true);
    document.addEventListener('keydown', () => (this._isByPointer = false), true);
  }

  get isByPointer() {
    return this._isByPointer;
  }

  focus(element: HTMLElement | null | undefined) {
    element?.focus({ preventScroll: this._isByPointer });
  }
}
