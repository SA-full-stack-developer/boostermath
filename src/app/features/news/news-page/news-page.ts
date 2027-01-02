import { Component, inject, signal } from '@angular/core';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { injectTexts } from '@core/i18n/inject-texts';
import { TranslatePipe } from '@ngx-translate/core';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { OwnHeading } from '@shared/ui/own/own-heading/own-heading';
import { OwnPage } from '@shared/ui/own/own-page/own-page';
import { OwnRow } from '@shared/ui/own/own-row/own-row';
import { NewsEditor } from '../news-editor';
import { NewsForm } from '../news-form/news-form';

@Component({
  selector: 'app-news-page',
  imports: [EmptyState, LoadErrorDialog, NewsForm, OwnHeading, OwnPage, OwnRow, TranslatePipe],
  templateUrl: './news-page.html',
  styleUrl: './news-page.scss',
})
export class NewsPage {
  protected readonly catalogStore = inject(CatalogStore);
  protected readonly editor = inject(NewsEditor);

  protected readonly texts = injectTexts(({ news }) => news.page);
  protected readonly isAdding = signal(false);
}
