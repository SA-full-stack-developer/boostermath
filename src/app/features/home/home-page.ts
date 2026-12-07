import { Component, OnInit, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LANGUAGE_PATHS, Language } from '@core/i18n/language';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage implements OnInit {
  readonly language = input.required<Language>();

  protected readonly paths = LANGUAGE_PATHS;
  private readonly _seo = inject(SeoService);

  ngOnInit(): void {
    this._seo.apply('home', this.language());
  }
}
