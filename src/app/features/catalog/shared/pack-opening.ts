import { Location, ViewportScroller } from '@angular/common';
import { DestroyRef, Service, computed, inject, signal } from '@angular/core';
import { Router, Scroll } from '@angular/router';
import { filter, take, takeUntil, timer } from 'rxjs';
import { PackExpansion } from './pack-expansion';

interface Opening {
  gameId: string;
  expansion: PackExpansion;
  name: string;
  origin: HTMLElement;
  at?: Press;
}

interface Press {
  x: number;
  y: number;
  time: number;
}

const CUT_TIMEOUT = 1550;
const SCROLL_TIMEOUT = 1000;
const ECHO_TIME = 600;
const ECHO_DISTANCE = 12;

@Service()
export class PackOpening {
  private readonly _location = inject(Location);
  private readonly _router = inject(Router);
  private readonly _scroller = inject(ViewportScroller);

  private readonly _current = signal<Opening | null>(null);
  private readonly _phase = signal<'idle' | 'open' | 'cutting'>('idle');
  private readonly _dialogs = signal(0);
  private _dialog?: HTMLDialogElement;
  private _from?: { path: string; position: [number, number] };
  private _deal?: { gameId: string; expansionId: string };
  private _timeout?: ReturnType<typeof setTimeout>;
  private _isLeaving = false;
  private _isNavigating = false;

  readonly current = this._current.asReadonly();
  readonly phase = this._phase.asReadonly();
  readonly isReady = computed(() => this._dialogs() > 0);

  constructor() {
    const subscription = this._location.subscribe(() => this._onPop());
    inject(DestroyRef).onDestroy(() => {
      subscription.unsubscribe();
      clearTimeout(this._timeout);
    });
  }

  ready() {
    this._dialogs.update((count) => count + 1);
  }

  leave() {
    this._dialogs.update((count) => count - 1);
    if (!this.isReady()) this._reset();
  }

  attach(dialog: HTMLDialogElement) {
    this._dialog = dialog;
  }

  open(opening: Opening) {
    if (this._current() || !this.isReady()) return;
    const path = this._location.path(true);
    this._from = { path, position: this._scroller.getScrollPosition() };
    this._current.set(opening);
    this._phase.set('open');
    this._location.go(path, '', { ...this._state(), packOpen: opening.expansion.id });
  }

  cancel() {
    if (!this._current() || this._isLeaving) return;
    if (this._state()?.packOpen) {
      this._isLeaving = true;
      this._location.back();
    } else this._close();
  }

  cut() {
    if (this._phase() !== 'open') return;
    this._phase.set('cutting');
    this._timeout = setTimeout(() => this.finishCut(), CUT_TIMEOUT);
  }

  async finishCut() {
    const opening = this._current();
    if (!opening || this._phase() !== 'cutting' || this._isNavigating) return;
    this._isNavigating = true;
    clearTimeout(this._timeout);
    const { gameId, expansion } = opening;
    this._deal = { gameId, expansionId: expansion.id };
    const isThere = await this._router
      .navigate(['/juegos', gameId, expansion.id], { replaceUrl: true })
      .catch(() => false);
    if (!isThere) this._deal = undefined;
    if (this._current() !== opening) return;
    if (isThere) this._reset();
    else this._close();
  }

  isEcho({ clientX, clientY, timeStamp }: PointerEvent) {
    const at = this._current()?.at;
    return (
      !!at &&
      timeStamp - at.time < ECHO_TIME &&
      Math.hypot(clientX - at.x, clientY - at.y) < ECHO_DISTANCE
    );
  }

  takeDeal(gameId: string, expansionId: string) {
    const deal = this._deal;
    this._deal = undefined;
    return deal?.gameId === gameId && deal.expansionId === expansionId;
  }

  private _state() {
    return this._location.getState() as { packOpen?: unknown } | null | undefined;
  }

  private _onPop() {
    if (!this._current() || this._state()?.packOpen) return;
    const from = this._from;
    this._close();
    if (from && from.path === this._location.path(true)) this._restoreScroll(from.position);
  }

  private _close() {
    const origin = this._current()?.origin;
    this._dialog?.close();
    this._reset();
    origin?.focus({ preventScroll: true });
  }

  private _reset() {
    clearTimeout(this._timeout);
    this._dialog = undefined;
    this._isLeaving = false;
    this._isNavigating = false;
    this._current.set(null);
    this._phase.set('idle');
  }

  private _restoreScroll(position: [number, number]) {
    this._router.events
      .pipe(
        filter((event) => event instanceof Scroll),
        take(1),
        takeUntil(timer(SCROLL_TIMEOUT)),
      )
      .subscribe(() =>
        queueMicrotask(() => this._scroller.scrollToPosition(position, { behavior: 'instant' })),
      );
  }
}
