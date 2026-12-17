import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { MARK_VIEWS } from '@core/data/product/marks';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LANGUAGES } from '@core/i18n/language';
import { LanguageService } from '@core/i18n/language.service';
import { pageLinks } from '@core/seo/page-links';
import { StartupService } from '@core/startup/startup.service';
import { ThemeService } from '@core/theme/theme.service';
import { TranslatePipe } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { PageFocus } from '@shared/services/page-focus/page-focus';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { Icon } from '@shared/ui/icon/icon';
import { ToolsPanel } from './features/tools/tools-panel/tools-panel';

@Component({
  selector: 'app-root',
  imports: [
    Icon,
    LoadErrorDialog,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    ToolsPanel,
    TranslatePipe,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly languages = LANGUAGES;
  protected readonly languageService = inject(LanguageService);
  protected readonly themeService = inject(ThemeService);
  protected readonly catalog = inject(CatalogStore);
  protected readonly hasPostponed = inject(StartupService).hasPostponed;
  protected readonly announcer = inject(Announcer);
  private readonly _router = inject(Router);
  private readonly _pageFocus = inject(PageFocus);

  protected readonly currentUrl = computed(
    () => this._router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? '/',
  );

  protected readonly isToolsOpen = signal(false);

  protected readonly linkGroups = computed(() => {
    const dictionary = DICTIONARIES[this.languageService.language()];
    const { common, catalog } = dictionary;
    return [
      {
        label: common.marks,
        links: MARK_VIEWS.map(({ path, kind }) => ({
          path: `/${path}`,
          label: catalog.marks[kind].title,
        })),
      },
      {
        label: common.sections,
        links: (['calendar', 'news', 'data'] as const).map((section) => ({
          path: `/${section}`,
          label: dictionary[section].page.title,
        })),
      },
    ];
  });

  protected readonly footer = computed(() => {
    const language = this.languageService.language();
    return { label: DICTIONARIES[language].common.footer.label, links: pageLinks(language) };
  });

  constructor() {
    this._pageFocus.watchNavigation();
  }

  protected skipToContent(event: Event) {
    event.preventDefault();
    this._pageFocus.focusTitle();
  }

  protected async retry() {
    await this.catalog.reload();
    await this._router.navigateByUrl(this._router.url, { onSameUrlNavigation: 'reload' });
  }
}
