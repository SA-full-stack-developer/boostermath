import { Component, computed, inject } from '@angular/core';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { OwnActions } from '@shared/ui/own-actions/own-actions';
import { OwnPage } from '@shared/ui/own-page/own-page';
import { NewsEditor } from '../news-editor';
import { NewsForm } from '../news-form/news-form';

@Component({
  selector: 'app-news-page',
  imports: [NewsForm, OwnActions, OwnPage, TranslatePipe],
  templateUrl: './news-page.html',
  styleUrl: './news-page.scss',
})
export class NewsPage {
  protected readonly catalogStore = inject(CatalogStore);
  protected readonly editor = inject(NewsEditor);
  private readonly _language = inject(LanguageService).language;

  protected readonly texts = computed(() => DICTIONARIES[this._language()].news.page);
}
