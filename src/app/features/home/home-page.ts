import { Component, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '@core/data/catalog.store';
import { UserDataRepository } from '@core/data/user-data.repository';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly catalog = inject(CatalogStore);
  private readonly _library = inject(UserDataRepository).library.value;
  private readonly _language = inject(LanguageService).language;
  private readonly _seo = inject(SeoService);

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
}
