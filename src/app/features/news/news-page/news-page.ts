import { Component, inject } from '@angular/core';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { injectTexts } from '@core/i18n/inject-texts';
import { TranslatePipe } from '@ngx-translate/core';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { OwnActions } from '@shared/ui/own/own-actions/own-actions';
import { OwnPage } from '@shared/ui/own/own-page/own-page';
import { NewsEditor } from '../news-editor';
import { NewsForm } from '../news-form/news-form';

@Component({
  selector: 'app-news-page',
  imports: [EmptyState, NewsForm, OwnActions, OwnPage, TranslatePipe],
  templateUrl: './news-page.html',
})
export class NewsPage {
  protected readonly catalogStore = inject(CatalogStore);
  protected readonly editor = inject(NewsEditor);

  protected readonly texts = injectTexts(({ news }) => news.page);
}
