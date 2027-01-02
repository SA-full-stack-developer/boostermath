import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LanguageService } from '@core/i18n/language.service';
import { footerGroups } from '@core/seo/page-links';
import { SitePageGroup } from '@core/seo/site-pages';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '@shared/ui/icon/icon';
import { Mascot } from '@shared/ui/mascot/mascot';

@Component({
  selector: 'app-site-footer',
  imports: [Icon, RouterLink, RouterLinkActive, TranslatePipe, Mascot],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
})
export class SiteFooter {
  readonly openGroups = signal(new Set<SitePageGroup>());

  private readonly _language = inject(LanguageService);

  protected readonly groups = computed(() => footerGroups(this._language.dictionary()));
  protected readonly explain = computed(() => this._language.dictionary().home.explain);

  toggle(key: SitePageGroup) {
    this.openGroups.update((open) => {
      const next = new Set(open);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }
}
