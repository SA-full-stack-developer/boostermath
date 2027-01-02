import { DOCUMENT, inject, Service } from '@angular/core';

@Service()
export class InputModality {
  private _isByPointer = false;
  private _pressedButton: HTMLButtonElement | null = null;

  constructor() {
    const document = inject(DOCUMENT);
    document.addEventListener(
      'pointerdown',
      ({ target }) => {
        this._isByPointer = true;
        this._pressedButton = target instanceof Element ? target.closest('button') : null;
      },
      true,
    );
    document.addEventListener(
      'click',
      ({ target }) => {
        const button = target instanceof Element ? target.closest('button') : null;
        if (button && !(button.type === 'submit' && button.form)) this._pressedButton = button;
      },
      true,
    );
    document.addEventListener(
      'keydown',
      () => {
        this._isByPointer = false;
        this._pressedButton = null;
      },
      true,
    );
  }

  get pressedButton() {
    return this._pressedButton;
  }

  get isByPointer() {
    return this._isByPointer;
  }

  focus(element: HTMLElement | null | undefined) {
    element?.focus({ preventScroll: this._isByPointer });
  }
}
