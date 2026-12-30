import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { Mark, MARK_VIEWS } from '@core/data/product/marks';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon, IconName } from '@shared/ui/icon/icon';
import { InstallAction } from '../install-action/install-action';
import { InstallSteps } from '../install-steps/install-steps';
import { NavPanel } from '../nav-panel/nav-panel';
import { Preferences } from '../preferences/preferences';

const MARKS = {
  favorite: { icon: 'heart', key: 'catalog.marks.favorite.title' },
  wished: { icon: 'bookmark', key: 'catalog.marks.wished.title' },
  obtained: { icon: 'package', key: 'catalog.marks.obtained.title' },
} as const satisfies Record<Mark, { icon: IconName; key: string }>;

const SECTIONS = [
  { path: 'calendar', icon: 'calendar', key: 'calendar.page.title' },
  { path: 'news', icon: 'newspaper', key: 'news.page.title' },
  { path: 'data', icon: 'database', key: 'data.page.title' },
  { path: 'tools', icon: 'wrench', key: 'common.tools' },
] as const satisfies readonly { path: string; icon: IconName; key: string }[];

@Component({
  selector: 'app-site-header',
  imports: [
    Icon,
    InstallAction,
    InstallSteps,
    NavPanel,
    Preferences,
    RouterLink,
    RouterLinkActive,
    TranslatePipe,
  ],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  private readonly _language = inject(LanguageService);

  protected readonly isShowingSteps = signal(false);

  protected readonly marks = computed(() =>
    MARK_VIEWS.map(({ path, kind }) => ({
      path: `/${path}`,
      icon: MARKS[kind].icon,
      label: translateKey(this._language.dictionary(), MARKS[kind].key),
    })),
  );
  protected readonly sections = computed(() =>
    SECTIONS.map(({ path, icon, key }) => ({
      path,
      icon,
      label: translateKey(this._language.dictionary(), key),
    })),
  );

  private readonly _router = inject(Router);
  readonly section = computed(() => {
    const url = this._router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? '/';
    const first = this._router.parseUrl(url).root.children['primary']?.segments[0]?.path;
    return SECTIONS.some(({ path }) => path === first) ? 'more' : null;
  });
}
