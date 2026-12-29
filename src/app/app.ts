import { Component, computed, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { LanguageService } from '@core/i18n/language.service';
import { MotionService } from '@core/motion/motion.service';
import { StartupService } from '@core/startup/startup.service';
import { ThemeService } from '@core/theme/theme.service';
import { TranslatePipe } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { PageFocus } from '@shared/services/page-focus/page-focus';
import { Rings } from '@shared/ui/rings/rings';
import { ScrollArrows } from './shell/scroll-arrows/scroll-arrows';
import { SiteFooter } from './shell/site-footer/site-footer';
import { SiteHeader } from './shell/site-header/site-header';

@Component({
  selector: 'app-root',
  imports: [Rings, RouterOutlet, ScrollArrows, SiteFooter, SiteHeader, TranslatePipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly languageService = inject(LanguageService);
  protected readonly themeService = inject(ThemeService);
  protected readonly motionService = inject(MotionService);
  protected readonly catalog = inject(CatalogStore);
  protected readonly hasPostponed = inject(StartupService).hasPostponed;
  protected readonly announcer = inject(Announcer);
  private readonly _router = inject(Router);
  private readonly _pageFocus = inject(PageFocus);

  protected readonly currentUrl = computed(
    () => this._router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? '/',
  );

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
