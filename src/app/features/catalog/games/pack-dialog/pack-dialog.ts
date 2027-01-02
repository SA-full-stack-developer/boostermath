import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Rings } from '@shared/ui/rings/rings';
import { PackOpening } from '../../shared/pack-opening';
import { PackArt } from '../pack-art/pack-art';
import { CUT_LINE, cutCoverage, isCut, isTap } from '../pack-cut';

const percent = (fraction: number) => `${Math.round(fraction * 100)}%`;

@Component({
  selector: 'app-pack-dialog',
  imports: [PackArt, Rings, TranslatePipe],
  templateUrl: './pack-dialog.html',
  styleUrl: './pack-dialog.scss',
  host: {
    '(pointerdown)': 'markVeil($event)',
    '(pointerup)': 'releaseVeil($event)',
    '(click)': 'dismiss($event)',
    '[style.--cut-start]': 'line.y1',
    '[style.--cut-end]': 'line.y2',
  },
})
export class PackDialog {
  protected readonly opening = inject(PackOpening);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly line = {
    x1: percent(CUT_LINE.from.x),
    y1: percent(CUT_LINE.from.y),
    x2: percent(CUT_LINE.to.x),
    y2: percent(CUT_LINE.to.y),
  };
  protected readonly progress = signal(0);
  private _isVeilPressed = false;
  private _gesture?: { id: number; start: number; points: { x: number; y: number }[] };

  constructor() {
    this.opening.ready();
    afterRenderEffect(() => {
      const dialog = this._dialog()?.nativeElement;
      if (!dialog || dialog.open) return;
      this.opening.attach(dialog);
      dialog.showModal();
    });
    this._destroyRef.onDestroy(() => {
      this._dialog()?.nativeElement.close();
      this.opening.leave();
    });
  }

  protected cancel(event: Event) {
    event.preventDefault();
    this.opening.cancel();
  }

  protected markVeil(event: PointerEvent) {
    this._isVeilPressed =
      event.target === this._dialog()?.nativeElement && !this.opening.isEcho(event);
  }

  protected releaseVeil({ target }: Event) {
    if (target !== this._dialog()?.nativeElement) this._isVeilPressed = false;
  }

  protected dismiss({ target }: Event) {
    const isVeil = this._isVeilPressed && target === this._dialog()?.nativeElement;
    this._isVeilPressed = false;
    if (isVeil) this.opening.cancel();
  }

  protected press(event: PointerEvent, pack: HTMLElement) {
    if (
      this.opening.phase() !== 'open' ||
      !event.isPrimary ||
      event.button ||
      this.opening.isEcho(event)
    )
      return;
    pack.setPointerCapture(event.pointerId);
    this._gesture = {
      id: event.pointerId,
      start: event.timeStamp,
      points: [this._point(event, pack)],
    };
  }

  protected slide(event: PointerEvent, pack: HTMLElement) {
    if (this._gesture?.id !== event.pointerId) return;
    this._gesture.points.push(this._point(event, pack));
    this.progress.set(cutCoverage(this._gesture.points, pack.getBoundingClientRect()));
  }

  protected release(event: PointerEvent, pack: HTMLElement) {
    if (this._gesture?.id !== event.pointerId) return;
    const { start, points } = this._gesture;
    points.push(this._point(event, pack));
    const box = pack.getBoundingClientRect();
    if (isCut(points, box) || isTap(points, box, event.timeStamp - start)) this.opening.cut();
    this.drop();
  }

  protected drop() {
    this._gesture = undefined;
    this.progress.set(0);
  }

  private _point({ clientX, clientY }: PointerEvent, pack: HTMLElement) {
    const { left, top } = pack.getBoundingClientRect();
    return { x: clientX - left, y: clientY - top };
  }
}
