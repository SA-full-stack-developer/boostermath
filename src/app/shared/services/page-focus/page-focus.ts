import { isPlatformServer } from '@angular/common';
import {
  DOCUMENT,
  DestroyRef,
  Injector,
  PLATFORM_ID,
  Service,
  afterNextRender,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { distinctUntilChanged, filter } from 'rxjs';

const INITIAL_NAVIGATION_ID = 1;
const pathOf = ({ urlAfterRedirects }: NavigationEnd) => urlAfterRedirects.split(/[?#]/)[0];

@Service()
export class PageFocus {
  private readonly _document = inject(DOCUMENT);
  private readonly _router = inject(Router);
  private readonly _injector = inject(Injector);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _isServer = isPlatformServer(inject(PLATFORM_ID));

  focusTitle() {
    const title =
      this._document.querySelector<HTMLElement>('main h1') ?? this._document.querySelector('h1');
    if (!title) return false;
    if (!title.hasAttribute('tabindex')) title.tabIndex = -1;
    title.focus({ preventScroll: true });
    return true;
  }

  watchNavigation() {
    if (this._isServer) return;
    this._router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        distinctUntilChanged((previous, current) => pathOf(previous) === pathOf(current)),
        filter(({ id }) => id > INITIAL_NAVIGATION_ID),
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe(() =>
        afterNextRender(
          () => {
            if (this._focusOutsideDialog()) return;
            afterNextRender(() => this._focusOutsideDialog(), { injector: this._injector });
          },
          { injector: this._injector },
        ),
      );
  }

  private _focusOutsideDialog() {
    return !!this._document.activeElement?.closest('dialog[open]') || this.focusTitle();
  }
}
