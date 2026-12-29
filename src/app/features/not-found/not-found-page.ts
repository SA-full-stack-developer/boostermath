import { Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';
import { Mascot } from '@shared/ui/mascot/mascot';
import { Rings } from '@shared/ui/rings/rings';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, TranslatePipe, Mascot, Rings],
  templateUrl: './not-found-page.html',
  styleUrl: './not-found-page.scss',
})
export class NotFoundPage {
  private readonly _dictionary = inject(LanguageService).dictionary;
  private readonly _seo = inject(SeoService);

  constructor() {
    effect(() => {
      this._seo.hide({ texts: this._dictionary().notFound.meta });
    });
  }
}
