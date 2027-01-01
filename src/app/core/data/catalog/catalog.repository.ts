import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { readCalendar, readExpansion, readGames, readNews } from './catalog';

const CALENDAR_FILE = 'calendario.json';
const NEWS_FILE = 'noticias.json';

@Service()
export class CatalogRepository {
  private readonly _http = inject(HttpClient);

  load() {
    return forkJoin({
      games: this._read('games.json', readGames),
      calendar: this._read(CALENDAR_FILE, readCalendar),
      news: this._read(NEWS_FILE, readNews),
    }).pipe(
      switchMap(({ games, calendar, news }) => {
        const listed = games.value ?? [];
        const reads = listed.flatMap(({ game, files }) =>
          files.map(({ file, collectionId }) =>
            this._read(file, (raw) => readExpansion(raw, game.id, collectionId)),
          ),
        );
        return (reads.length ? forkJoin(reads) : of([])).pipe(
          map((expansions) => ({
            games: listed.map(({ game }) => game),
            collections: listed.flatMap(({ collections }) => collections),
            expansions: expansions.flatMap(({ value }) => value ?? []),
            calendar: calendar.value ?? [],
            news: news.value ?? [],
            hasGames: games.value !== null,
            hasCalendarFailed: calendar.value === null,
            hasNewsFailed: news.value === null,
            hasAllExpansions: expansions.every(({ value }) => value !== null),
            missing: [games, calendar, news, ...expansions]
              .filter(({ value }) => value === null)
              .map(({ file }) => file),
          })),
        );
      }),
    );
  }

  private _read<T>(file: string, read: (raw: unknown) => T | null) {
    return this._http.get<unknown>(`data/${file}`).pipe(
      map((raw) => ({ file, value: read(raw) })),
      catchError(() => of({ file, value: null })),
    );
  }
}
