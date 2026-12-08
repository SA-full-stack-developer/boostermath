import { Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './not-found-page.html',
  styleUrl: './not-found-page.scss',
})
export class NotFoundPage {
  private readonly _language = inject(LanguageService).language;
  private readonly _seo = inject(SeoService);

  constructor() {
    effect(() => {
      const language = this._language();
      this._seo.hide({ texts: DICTIONARIES[language].notFound.meta, language });
    });
  }
}
