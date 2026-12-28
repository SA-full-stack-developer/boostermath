import { Component, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { SITE_PAGES, SitePage } from '@core/seo/site-pages';
import { TranslatePipe } from '@ngx-translate/core';
import { TextSections } from '@shared/ui/text-sections/text-sections';
import { UpdatedDate } from '@shared/ui/updated-date/updated-date';
import { ToolsCalculator } from '../tools-calculator/tools-calculator';
import { Mascot } from '@shared/ui/mascot/mascot';

@Component({
  selector: 'app-calculator-page',
  imports: [RouterLink, TextSections, ToolsCalculator, TranslatePipe, UpdatedDate, Mascot],
  templateUrl: './calculator-page.html',
  styleUrl: './calculator-page.scss',
})
export class CalculatorPage {
  private readonly _dictionary = inject(LanguageService).dictionary;
  private readonly _seo = inject(SeoService);

  protected readonly entry = SITE_PAGES.find(({ key }) => key === 'calculator') as SitePage;
  protected readonly texts = computed(() => this._dictionary().tools.page);

  constructor() {
    effect(() => {
      this._seo.describe(`/${this.entry.path}/`, {
        texts: this.texts().meta,
      });
    });
  }
}
