import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { gameRedirect } from './game-redirect.guard';

@Component({ template: '' })
class Home {}

describe('gameRedirect', () => {
  it('sends a game address to the home with that game asked for', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Home },
          { path: 'juegos/:game', canActivate: [gameRedirect], children: [] },
        ]),
      ],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/juegos/magic');
    expect(router.url).toBe('/?juego=magic');
  });
});
