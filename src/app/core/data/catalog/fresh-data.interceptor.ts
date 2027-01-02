import { HttpInterceptorFn } from '@angular/common/http';
import { catchError } from 'rxjs';

const DATA_PREFIX = 'data/';
const NETWORK_TIMEOUT = 4000;

export const freshDataInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(DATA_PREFIX) || !navigator.serviceWorker?.controller)
    return next(request);

  const fresh = request.clone({
    setHeaders: { 'ngsw-bypass': 'true' },
    cache: 'no-cache',
    timeout: NETWORK_TIMEOUT,
  });
  return next(fresh).pipe(catchError(() => next(request)));
};
