import { Component, computed, inject, output } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { Mark, MARK_VIEWS } from '@core/data/product/marks';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon, IconName } from '@shared/ui/icon/icon';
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
] as const satisfies readonly { path: string; icon: IconName; key: string }[];

@Component({
  selector: 'app-site-header',
  imports: [Icon, NavPanel, Preferences, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  readonly toolsRequested = output();

  private readonly _language = inject(LanguageService);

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

  private readonly _catalog = inject(CatalogStore);
  private readonly _router = inject(Router);
  private readonly _segments = computed(() => {
    const url = this._router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? '/';
    return this._router.parseUrl(url).root.children['primary']?.segments.map(({ path }) => path);
  });

  readonly section = computed(() => {
    const first = this._segments()?.[0];
    if (first === 'juegos') return 'games';
    return SECTIONS.some(({ path }) => path === first) ? 'more' : null;
  });

  readonly gameTab = computed(() => {
    const games = this._catalog.games();
    if (games.length === 1) return { kind: 'link', game: games[0] } as const;
    if (!games.length && !this._catalog.isLoading()) return null;
    const [first, id] = this._segments() ?? [];
    const current = first === 'juegos' ? games.find((game) => game.id === id) : undefined;
    return { kind: 'panel', games, current } as const;
  });
}
