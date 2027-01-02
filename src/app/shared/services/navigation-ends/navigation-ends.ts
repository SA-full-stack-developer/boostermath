import {
  Event,
  NavigationCancel,
  NavigationCancellationCode,
  NavigationEnd,
} from '@angular/router';
import { Observable, defer, filter, map, tap } from 'rxjs';

const INITIAL_NAVIGATION_ID = 1;

export const navigationEnds = (events: Observable<Event>) =>
  defer(() => {
    let loadId = INITIAL_NAVIGATION_ID;
    return events.pipe(
      tap((event) => {
        const isRedirect =
          event instanceof NavigationCancel && event.code === NavigationCancellationCode.Redirect;
        if (isRedirect && event.id === loadId) loadId += 1;
      }),
      filter((event) => event instanceof NavigationEnd),
      map(({ id, urlAfterRedirects }) => ({ urlAfterRedirects, isLater: id > loadId })),
    );
  });
