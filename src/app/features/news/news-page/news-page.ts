import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { CatalogStore } from '@core/data/catalog.store';
import { NewsItem } from '@core/data/news';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';
import { ConfirmDialog } from '@shared/ui/confirm-dialog/confirm-dialog';
import { InputModality } from '@shared/ui/input-modality';
import { SaveNotice } from '@shared/ui/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { NewsEditor } from '../news-editor';
import { NewsForm } from '../news-form/news-form';

@Component({
  selector: 'app-news-page',
  imports: [ConfirmDialog, NewsForm, SaveNotice, TranslatePipe],
  templateUrl: './news-page.html',
  styleUrl: './news-page.scss',
})
export class NewsPage {
  protected readonly catalog = inject(CatalogStore);
  protected readonly editor = inject(NewsEditor);
  private readonly _language = inject(LanguageService).language;
  private readonly _seo = inject(SeoService);
  private readonly _modality = inject(InputModality);
  private readonly _title = viewChild.required<ElementRef<HTMLElement>>('title');

  protected readonly outcome = new SaveOutcome();
  protected readonly pending = signal<NewsItem | null>(null);
  protected readonly texts = computed(() => DICTIONARIES[this._language()].news.page);

  constructor() {
    effect(() =>
      this._seo.hide({ texts: { title: this.texts().metaTitle }, language: this._language() }),
    );
  }

  protected confirm({ isOwn, url }: NewsItem) {
    this.outcome.settle(isOwn ? this.editor.remove(url) : this.editor.hide(url));
    this.pending.set(null);
  }

  protected restore() {
    if (this.outcome.settle(this.editor.restore())) this._focusTitle();
  }

  protected async retry() {
    await this.catalog.reload();
    if (!this.catalog.hasNewsFailed()) this._focusTitle();
  }

  private _focusTitle() {
    this._modality.focus(this._title().nativeElement);
  }
}
