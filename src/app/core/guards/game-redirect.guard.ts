import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';

export const GAME_PARAM = 'juego';

export const gameRedirect: CanActivateFn = ({ params }) =>
  new RedirectCommand(
    inject(Router).createUrlTree(['/'], { queryParams: { [GAME_PARAM]: params['game'] } }),
    { replaceUrl: true },
  );
