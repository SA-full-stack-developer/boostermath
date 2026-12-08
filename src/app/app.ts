import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CatalogStore } from '@core/data/catalog.store';
import { LANGUAGES } from '@core/i18n/language';
import { LanguageService } from '@core/i18n/language.service';
import { StartupService } from '@core/startup/startup.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TranslatePipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly languages = LANGUAGES;
  protected readonly languageService = inject(LanguageService);
  protected readonly catalog = inject(CatalogStore);
  protected readonly hasPostponed = inject(StartupService).hasPostponed;
  private readonly _router = inject(Router);

  protected async retry() {
    await this.catalog.reload();
    await this._router.navigateByUrl(this._router.url, { onSameUrlNavigation: 'reload' });
  }
}
