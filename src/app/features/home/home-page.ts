import { Component, effect, inject } from '@angular/core';
import { LANGUAGES } from '@core/i18n/language';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-home-page',
  imports: [TranslatePipe],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly languages = LANGUAGES;
  protected readonly languageService = inject(LanguageService);
  private readonly _seo = inject(SeoService);

  constructor() {
    effect(() => this._seo.apply('home', this.languageService.language()));
  }
}
