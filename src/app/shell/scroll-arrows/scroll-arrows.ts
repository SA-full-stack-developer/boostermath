import { Component, DOCUMENT, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MotionService } from '@core/motion/motion.service';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '@shared/ui/icon/icon';
import { fromEvent, merge } from 'rxjs';

@Component({
  selector: 'app-scroll-arrows',
  imports: [Icon, TranslatePipe],
  templateUrl: './scroll-arrows.html',
  styleUrl: './scroll-arrows.scss',
})
export class ScrollArrows {
  private readonly _document = inject(DOCUMENT);
  private readonly _motion = inject(MotionService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly isScrollable = signal(false);
  protected readonly isAtTop = signal(true);
  protected readonly isAtBottom = signal(false);

  constructor() {
    afterNextRender(() => this._watch());
  }

  protected scrollToTop() {
    this._scrollTo(0);
  }

  protected scrollToBottom() {
    this._scrollTo(this._document.documentElement.scrollHeight);
  }

  private _scrollTo(top: number) {
    this._document.defaultView?.scrollTo({
      top,
      behavior: this._motion.isReduced() ? 'instant' : 'smooth',
    });
  }

  private _watch() {
    const view = this._document.defaultView;
    if (!view) return;
    merge(fromEvent(view, 'scroll', { passive: true }), fromEvent(view, 'resize'))
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe(() => this._measure(view));
    const observer = new view.ResizeObserver(() => this._measure(view));
    observer.observe(this._document.body);
    this._destroyRef.onDestroy(() => observer.disconnect());
    this._measure(view);
  }

  private _measure(view: Window) {
    const hidden = this._document.documentElement.scrollHeight - view.innerHeight;
    this.isScrollable.set(hidden > 1);
    this.isAtTop.set(view.scrollY <= 1);
    this.isAtBottom.set(view.scrollY >= hidden - 1);
  }
}
