import { afterNextRender, DOCUMENT, inject, Service, signal } from '@angular/core';

@Service()
export class InstallService {
  private readonly _mode = signal<'none' | 'prompt' | 'steps'>('none');
  private _offer: (Event & { prompt(): Promise<unknown> }) | null = null;

  readonly mode = this._mode.asReadonly();

  constructor() {
    const view = inject(DOCUMENT).defaultView;
    if (view?.matchMedia?.('(display-mode: standalone)').matches) return;
    view?.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this._offer = event as NonNullable<typeof this._offer>;
      this._mode.set('prompt');
    });
    view?.addEventListener('appinstalled', () => this._forget());
    afterNextRender(() => {
      const agent = view?.navigator.userAgent ?? '';
      if (
        /iPhone.*Version\/.*Safari\//.test(agent) &&
        !/CriOS|FxiOS|EdgiOS|OPiOS|OPT|Ddg\/|DuckDuckGo\/|YaBrowser\//.test(agent)
      )
        this._mode.set('steps');
    });
  }

  install() {
    if (!this._offer) return;
    void this._offer.prompt();
    this._forget();
  }

  private _forget() {
    this._offer = null;
    this._mode.set('none');
  }
}
