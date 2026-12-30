import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { freshDataInterceptor } from './fresh-data.interceptor';

const FILE = 'data/games.json';
const FRESH = ['new'];
const SAVED = ['old'];

describe('freshDataInterceptor', () => {
  const control = (controller: object | null) =>
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { controller },
    });

  const ask = (url: string) => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([freshDataInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const received: unknown[] = [];
    TestBed.inject(HttpClient)
      .get(url)
      .subscribe((body) => received.push(body));
    return { http: TestBed.inject(HttpTestingController), received };
  };

  const expectUntouched = (http: HttpTestingController, url: string) => {
    const { request } = http.expectOne(url);
    expect(request.headers.has('ngsw-bypass')).toBe(false);
    expect(request.cache).toBeUndefined();
    expect(request.timeout).toBeUndefined();
    http.verify();
  };

  afterEach(() => Reflect.deleteProperty(navigator, 'serviceWorker'));

  it('[pwa-release] AC7 asks the network first, past the service worker', () => {
    control({});
    const { http, received } = ask(FILE);
    const fresh = http.expectOne(FILE);
    expect(fresh.request.headers.has('ngsw-bypass')).toBe(true);
    expect(fresh.request.cache).toBe('no-cache');
    expect(fresh.request.timeout).toBe(4000);
    fresh.flush(FRESH);
    expect(received).toEqual([FRESH]);
    http.verify();
  });

  it.each([
    ['the network fails', { status: 0, statusText: '' }],
    ['the server answers with an error', { status: 503, statusText: 'Unavailable' }],
  ])('[pwa-release] AC7 falls back to the saved copy when %s', (_, failure) => {
    control({});
    const { http, received } = ask(FILE);
    http.expectOne(FILE).flush('', failure);
    const saved = http.expectOne(FILE);
    expect(saved.request.headers.has('ngsw-bypass')).toBe(false);
    expect(saved.request.cache).toBeUndefined();
    saved.flush(SAVED);
    expect(received).toEqual([SAVED]);
    http.verify();
  });

  it('[pwa-release] AC7 leaves the request alone on a page without service worker', () => {
    control(null);
    expectUntouched(ask(FILE).http, FILE);
  });

  it('[pwa-release] AC7 leaves the request alone where service workers do not exist', () => {
    expectUntouched(ask(FILE).http, FILE);
  });

  it('[pwa-release] AC7 leaves alone what is not catalog data', () => {
    control({});
    expectUntouched(ask('assets/data/games.json').http, 'assets/data/games.json');
  });
});
