import {
  Component,
  ElementRef,
  Signal,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { CatalogStore } from '@core/data/catalog.store';
import { OwnCommits } from '@core/data/own-commits';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';
import { InputModality } from '../input-modality';
import { SaveNotice } from '../save-notice/save-notice';
import { SaveOutcome } from '../save-notice/save-outcome';

interface OwnTarget {
  key: string;
  name: string;
  isOwn: boolean;
}

@Component({
  selector: 'app-own-page',
  imports: [ConfirmDialog, SaveNotice, TranslatePipe],
  templateUrl: './own-page.html',
  styleUrl: './own-page.scss',
})
export class OwnPage {
  readonly section = input.required<'calendar' | 'news'>();
  readonly commits = input.required<OwnCommits>();
  readonly hiddenCount = input.required<number>();
  readonly restoreLabel = input.required<string>();
  readonly hasFailed = input.required<Signal<boolean>>();

  private readonly _catalog = inject(CatalogStore);
  private readonly _language = inject(LanguageService).language;
  private readonly _seo = inject(SeoService);
  private readonly _modality = inject(InputModality);
  private readonly _title = viewChild.required<ElementRef<HTMLElement>>('title');

  protected readonly outcome = new SaveOutcome();
  protected readonly pending = signal<OwnTarget | null>(null);
  protected readonly texts = computed(() => DICTIONARIES[this._language()][this.section()].page);

  constructor() {
    effect(() =>
      this._seo.hide({ texts: { title: this.texts().metaTitle }, language: this._language() }),
    );
  }

  ask(target: OwnTarget) {
    this.pending.set(target);
  }

  protected confirm({ isOwn, key }: OwnTarget) {
    const { remove, hide } = this.commits();
    this.outcome.settle(isOwn ? remove(key) : hide(key));
    this.pending.set(null);
  }

  protected restore() {
    if (this.outcome.settle(this.commits().restore())) this._focusTitle();
  }

  protected async retry() {
    await this._catalog.reload();
    if (!this.hasFailed()()) this._focusTitle();
  }

  private _focusTitle() {
    this._modality.focus(this._title().nativeElement);
  }
}
