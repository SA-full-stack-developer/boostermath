import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'app-form-modal',
  templateUrl: './form-modal.html',
  styleUrl: './form-modal.scss',
})
export class FormModal {
  readonly heading = input.required<string>();
  readonly closed = output();

  private readonly _dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _document = inject(DOCUMENT);
  private readonly _opener = this._document.activeElement;

  constructor() {
    afterNextRender(() => this._dialog().nativeElement.showModal());
    this._destroyRef.onDestroy(() => {
      if (this._opener instanceof HTMLElement && this._opener.isConnected) {
        this._opener.focus();
        return;
      }
      const title = this._document.querySelector('h1');
      if (!title) return;
      title.tabIndex = -1;
      title.focus();
    });
  }

  protected cancel(event: Event) {
    event.preventDefault();
    this.closed.emit();
  }
}
