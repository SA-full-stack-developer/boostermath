import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  EnvironmentInjector,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Announcer } from '../../../services/announcer/announcer';
import { InputModality } from '../../../services/input-modality/input-modality';
import { PageFocus } from '../../../services/page-focus/page-focus';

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
  private readonly _modality = inject(InputModality);
  private readonly _openers = [this._modality.pressedButton, this._document.activeElement].filter(
    (candidate) => candidate instanceof HTMLElement,
  );
  private readonly _pageFocus = inject(PageFocus);
  private readonly _injector = inject(EnvironmentInjector);
  protected readonly announcer = inject(Announcer);

  constructor() {
    afterNextRender(() => {
      const dialog = this._dialog().nativeElement;
      if (dialog.closest('[inert]')) this.closed.emit();
      else {
        this.announcer.clear();
        dialog.showModal();
      }
    });
    this._destroyRef.onDestroy(() => {
      const opener = this._openers.find(
        (candidate) => candidate.isConnected && candidate.checkVisibility(),
      );
      if (opener) this._modality.focus(opener);
      else this._pageFocus.focusTitle();
      afterNextRender(
        () => {
          const { activeElement, body } = this._document;
          if (activeElement === body || !activeElement?.isConnected) this._pageFocus.focusTitle();
        },
        { injector: this._injector },
      );
    });
  }

  protected cancel(event: Event) {
    event.preventDefault();
    this.closed.emit();
  }
}
