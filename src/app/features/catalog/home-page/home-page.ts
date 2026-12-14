import {
  Component,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';
import { PageFocus } from '@shared/services/page-focus/page-focus';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { SaveNotice } from '@shared/ui/form/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { GameMark } from '@shared/ui/game-mark/game-mark';
import { CatalogEditor } from '../catalog-editor';
import { GameForm } from '../game-form/game-form';

@Component({
  selector: 'app-home-page',
  imports: [LoadErrorDialog, GameForm, GameMark, RouterLink, TranslatePipe, SaveNotice],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly catalog = inject(CatalogStore);
  protected readonly editor = inject(CatalogEditor);
  private readonly _library = inject(UserDataRepository).library.value;
  private readonly _language = inject(LanguageService).language;
  private readonly _seo = inject(SeoService);
  private readonly _pageFocus = inject(PageFocus);
  private readonly _injector = inject(Injector);

  protected readonly isCreating = signal(false);
  protected readonly outcome = new SaveOutcome();
  protected readonly last = computed(() => {
    const { expansion } = this._library();
    return this.catalog
      .games()
      .flatMap(({ expansions }) => expansions)
      .find(({ id }) => id === expansion);
  });

  constructor() {
    effect(() => {
      const language = this._language();
      this._seo.describe('/', { texts: DICTIONARIES[language].home.meta, language });
    });
  }

  protected showHidden() {
    if (this.outcome.settle(this.editor.showHiddenGames(), 'restored')) {
      afterNextRender(() => this._pageFocus.focusTitle(), { injector: this._injector });
    }
  }
}
