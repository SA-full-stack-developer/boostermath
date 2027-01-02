import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { InputModality } from '@shared/services/input-modality/input-modality';
import { navigationEnds } from '@shared/services/navigation-ends/navigation-ends';
import { CloseButton } from '@shared/ui/dialog/close-button/close-button';
import { veilPress } from '@shared/ui/dialog/veil-press';
import { Icon, IconName } from '@shared/ui/icon/icon';
import { filter, fromEvent } from 'rxjs';

export const DESKTOP_QUERY = '(min-width: 64rem)';

@Component({
  selector: 'app-nav-panel',
  imports: [CloseButton, Icon],
  templateUrl: './nav-panel.html',
  styleUrl: './nav-panel.scss',
  host: {
    '(document:pointerdown)': 'closeOutside($event.target)',
    '(pointerdown)': 'veil.press($event)',
    '(click)': 'pick($event)',
    '(keydown.escape)': 'dismiss($event)',
    '(focusout)': 'closeOutside($event.relatedTarget)',
  },
})
export class NavPanel {
  readonly label = input.required<string>();
  readonly icon = input.required<IconName>();
  readonly isCurrent = input(false);
  readonly panelId = input.required<string>();
  readonly isOpen = signal(false);

  private readonly _tab = viewChild.required<ElementRef<HTMLButtonElement>>('tab');
  private readonly _dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly _content = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _modality = inject(InputModality);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly veil = veilPress(({ target }) => target === this._dialog().nativeElement);

  constructor() {
    navigationEnds(inject(Router).events)
      .pipe(
        filter(({ isLater }) => isLater),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.close(false));
    afterNextRender(() => {
      fromEvent(matchMedia(DESKTOP_QUERY), 'change')
        .pipe(takeUntilDestroyed(this._destroyRef))
        .subscribe(() => this.close(false));
    });
  }

  open() {
    if (this.isOpen()) return;
    const dialog = this._dialog().nativeElement;
    if (matchMedia(DESKTOP_QUERY).matches) dialog.show();
    else dialog.showModal();
    this.isOpen.set(true);
    this._content()
      .nativeElement.querySelector<HTMLElement>('a[href], button:not([disabled])')
      ?.focus();
  }

  close(returnFocus: boolean) {
    if (!this.isOpen()) return;
    this._dialog().nativeElement.close();
    this.isOpen.set(false);
    if (returnFocus) this._modality.focus(this._tab().nativeElement);
  }

  protected closeOutside(target: EventTarget | null) {
    if (this.isOpen() && target instanceof Node && !this._host.nativeElement.contains(target)) {
      this.close(false);
    }
  }

  protected dismiss(event: Event) {
    if (!this.isOpen()) return;
    event.preventDefault();
    this.close(true);
  }

  protected pick(event: MouseEvent) {
    const { target } = event;
    if (this.veil.release(event)) this.close(true);
    else if (target instanceof Element && target.closest('a[href]')) this.close(false);
  }
}
