import { TestBed } from '@angular/core/testing';
import { InstallService } from './install.service';

const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const stubDevice = ({ agent = 'Mozilla/5.0', isStandalone = false } = {}) => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(agent);
  const matchMedia = vi.fn((query: string) =>
    Object.assign(new EventTarget(), {
      matches: isStandalone && query === '(display-mode: standalone)',
    }),
  );
  vi.stubGlobal('matchMedia', matchMedia);
};

const offer = () => {
  const prompt = vi.fn(() => Promise.resolve());
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt });
  window.dispatchEvent(event);
  return { event, prompt };
};

const start = () => {
  const service = TestBed.inject(InstallService);
  TestBed.tick();
  return service;
};

describe('InstallService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('[pwa-release] AC8 offers the browser dialog and opens it on request', () => {
    stubDevice();
    const service = start();
    expect(service.mode()).toBe('none');
    const { event, prompt } = offer();
    expect(service.mode()).toBe('prompt');
    expect(event.defaultPrevented).toBe(true);
    service.install();
    expect(prompt).toHaveBeenCalledOnce();
    expect(service.mode()).toBe('none');
    service.install();
    expect(prompt).toHaveBeenCalledOnce();
    offer();
    expect(service.mode()).toBe('prompt');
  });

  it('[pwa-release] AC9 offers nothing once the app has been installed', () => {
    stubDevice();
    const service = start();
    const { prompt } = offer();
    window.dispatchEvent(new Event('appinstalled'));
    expect(service.mode()).toBe('none');
    service.install();
    expect(prompt).not.toHaveBeenCalled();
  });

  it.each([IPHONE_SAFARI, 'Mozilla/5.0 (Linux; Android 15)'])(
    '[pwa-release] AC9 offers nothing when opened as an app on %s',
    (agent) => {
      stubDevice({ agent, isStandalone: true });
      const service = start();
      offer();
      expect(service.mode()).toBe('none');
    },
  );

  it('[pwa-release] AC10 explains the steps on iPhone Safari', () => {
    stubDevice({ agent: IPHONE_SAFARI });
    const service = start();
    expect(service.mode()).toBe('steps');
    service.install();
    expect(service.mode()).toBe('steps');
  });

  it.each([
    ['Chrome on iPhone', IPHONE_SAFARI.replace('Version/18.0', 'Version/18.0 CriOS/140.0')],
    ['Firefox on iPhone', IPHONE_SAFARI.replace('Version/18.0', 'Version/18.0 FxiOS/140.0')],
    ['Edge on iPhone', IPHONE_SAFARI.replace('Version/18.0', 'Version/18.0 EdgiOS/140.0')],
    ['Opera on iPhone', IPHONE_SAFARI.replace('Version/18.0', 'Version/18.0 OPiOS/16.0')],
    ['Opera Touch on iPhone', IPHONE_SAFARI.replace('Version/18.0', 'Version/18.0 OPT/5.0')],
    ['DuckDuckGo on iPhone', `${IPHONE_SAFARI} Ddg/18.0`],
    ['an older DuckDuckGo on iPhone', `${IPHONE_SAFARI} DuckDuckGo/7`],
    ['Yandex on iPhone', IPHONE_SAFARI.replace('Mobile/', 'YaBrowser/25.4.3.512.10 SA/3 Mobile/')],
    ['a web view on iPhone', IPHONE_SAFARI.replace(' Safari/604.1', '')],
    ['an iPhone browser with no version', IPHONE_SAFARI.replace('Version/18.0 ', '')],
    ['Safari on iPad', IPHONE_SAFARI.replace('(iPhone; CPU iPhone OS', '(iPad; CPU OS')],
    ['Firefox', 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0'],
    ['Android', 'Mozilla/5.0 (Linux; Android 15) Chrome/140.0 Mobile Safari/537.36'],
  ])('[pwa-release] AC10 offers nothing on %s', (_, agent) => {
    stubDevice({ agent });
    expect(start().mode()).toBe('none');
  });
});
