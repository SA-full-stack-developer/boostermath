import {
  Component,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { latestUpdate } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { injectTexts } from '@core/i18n/inject-texts';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { homeGraph } from '@core/seo/structured-data';
import { HOME_UPDATED } from '@core/seo/site-pages';
import { TranslatePipe } from '@ngx-translate/core';
import { PageFocus } from '@shared/services/page-focus/page-focus';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { SaveNotice } from '@shared/ui/form/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { TextSections } from '@shared/ui/text-sections/text-sections';
import { UpdatedDate } from '@shared/ui/updated-date/updated-date';
import { CatalogEditor } from '../../shared/catalog-editor';
import { injectGameChoice } from '../game-choice';
import { GameDetail } from '../game-detail/game-detail';
import { GameForm } from '../game-form/game-form';
import { GamePicker } from '../game-picker/game-picker';
import { HomeGuide } from '../home-guide/home-guide';
import { PackDialog } from '../pack-dialog/pack-dialog';

@Component({
  selector: 'app-home-page',
  imports: [
    LoadErrorDialog,
    GameForm,
    GameDetail,
    GamePicker,
    HomeGuide,
    EmptyState,
    NgTemplateOutlet,
    PackDialog,
    RouterLink,
    TextSections,
    TranslatePipe,
    SaveNotice,
    UpdatedDate,
  ],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly catalog = inject(CatalogStore);
  protected readonly editor = inject(CatalogEditor);
  private readonly _dictionary = inject(LanguageService).dictionary;
  private readonly _seo = inject(SeoService);
  private readonly _pageFocus = inject(PageFocus);
  private readonly _injector = inject(Injector);

  protected readonly dialog = signal<'game' | null>(null);
  protected readonly outcome = new SaveOutcome();
  protected readonly explain = computed(() => this._dictionary().home.explain);
  protected readonly choice = injectGameChoice(this.catalog.games);
  protected readonly chosenGame = computed(() => this.catalog.findGame(this.choice.chosen() ?? ''));
  protected readonly isEmpty = computed(
    () => !this.catalog.isLoading() && !this.catalog.hasFailed() && !this.catalog.games().length,
  );
  protected readonly emptySteps = injectTexts(({ home }) => home.empty.steps);
  protected readonly updated = computed(() =>
    latestUpdate([HOME_UPDATED, this.catalog.dataUpdated()]),
  );
  constructor() {
    effect(() => {
      this._seo.describe('/', {
        texts: this._dictionary().home.meta,
        data: homeGraph(this.catalog.dataUpdated()),
      });
    });
  }

  protected showHidden() {
    if (this.outcome.settle(this.editor.showHiddenGames(), 'restored')) {
      this.focusTitle();
    }
  }

  protected focusTitle() {
    afterNextRender(() => this._pageFocus.focusTitle(), { injector: this._injector });
  }
}
