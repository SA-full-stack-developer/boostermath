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
  signal,
  viewChild,
} from '@angular/core';
import { Announcer } from '../../../services/announcer/announcer';
import { InputModality } from '../../../services/input-modality/input-modality';
import { PageFocus } from '../../../services/page-focus/page-focus';
import { CloseButton } from '../close-button/close-button';
import { hiddenGap } from './hidden-gap';

const CONTROLS =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

@Component({
  selector: 'app-form-modal',
  imports: [CloseButton],
  templateUrl: './form-modal.html',
  styleUrl: './form-modal.scss',
  host: {
    '(pointerdown)': 'press($event)',
    '(click)': 'dismiss($event)',
  },
})
export class FormModal {
  private _isPressedOutside = false;
  readonly heading = input.required<string>();
  readonly isHero = input(false);
  readonly closed = output();

  private readonly _dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly _content = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _document = inject(DOCUMENT);
  private readonly _modality = inject(InputModality);
  private readonly _openers = [this._modality.pressedButton, this._document.activeElement].filter(
    (candidate) => candidate instanceof HTMLElement,
  );
  private readonly _pageFocus = inject(PageFocus);
  private readonly _injector = inject(EnvironmentInjector);
  protected readonly announcer = inject(Announcer);
  protected readonly gap = signal(hiddenGap(null, 0));

  constructor() {
    const viewport = this._document.defaultView?.visualViewport;
    if (viewport) {
      const follow = () => this._follow(viewport);
      follow();
      viewport.addEventListener('resize', follow);
      viewport.addEventListener('scroll', follow);
      this._destroyRef.onDestroy(() => {
        viewport.removeEventListener('resize', follow);
        viewport.removeEventListener('scroll', follow);
      });
    }
    afterNextRender(() => {
      const dialog = this._dialog().nativeElement;
      if (dialog.closest('[inert]')) this.closed.emit();
      else {
        this.announcer.clear();
        dialog.showModal();
        this._modality.focus(
          this._content().nativeElement.querySelector<HTMLElement>(CONTROLS) ??
            dialog.querySelector('button'),
        );
      }
    });
    this._destroyRef.onDestroy(() => {
      const opener = this._openers.find(
        (candidate) => candidate.isConnected && candidate.checkVisibility(),
      );
      if (opener) this._modality.focus(opener);
      else this._focusBelow();
      afterNextRender(
        () => {
          const { activeElement, body } = this._document;
          if (activeElement === body || !activeElement?.isConnected) this._focusBelow();
        },
        { injector: this._injector },
      );
    });
  }

  private _follow(viewport: VisualViewport) {
    const next = hiddenGap(viewport, this._document.documentElement.clientHeight);
    const { top, bottom } = this.gap();
    if (next.top === top && next.bottom === bottom) return;
    this.gap.set(next);
    afterNextRender(
      () => {
        const { activeElement } = this._document;
        if (this._dialog().nativeElement.contains(activeElement))
          activeElement?.scrollIntoView({ block: 'nearest' });
      },
      { injector: this._injector },
    );
  }

  private _focusBelow() {
    const own = this._dialog().nativeElement;
    const below = [...this._document.querySelectorAll('dialog[open]')]
      .filter((dialog) => dialog !== own)
      .at(-1);
    const control = (
      below?.querySelector('.form-modal__content') ?? below
    )?.querySelector<HTMLElement>(CONTROLS);
    if (control) this._modality.focus(control);
    else this._pageFocus.focusTitle();
  }

  protected press(event: MouseEvent) {
    this._isPressedOutside = this._isOutside(event);
  }

  protected dismiss(event: MouseEvent) {
    if (this._isPressedOutside && this._isOutside(event)) this.closed.emit();
    this._isPressedOutside = false;
  }

  private _isOutside({ target, clientX, clientY }: MouseEvent) {
    const dialog = this._dialog().nativeElement;
    if (target !== dialog) return false;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    return clientX < left || clientX > right || clientY < top || clientY > bottom;
  }

  protected cancel(event: Event) {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    this.closed.emit();
  }
}
