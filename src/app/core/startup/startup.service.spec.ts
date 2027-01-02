import { TestBed } from '@angular/core/testing';
import { MigrationService } from '@core/migration/migration.service';
import { StartupService } from './startup.service';

describe('StartupService', () => {
  const start = async (result: string) => {
    TestBed.configureTestingModule({
      providers: [{ provide: MigrationService, useValue: { run: async () => result } }],
    });
    const startup = TestBed.inject(StartupService);
    startup.start();
    await startup.finished;
    return startup.hasPostponed();
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it.each([
    ['postponed', true],
    ['done', false],
    ['none', false],
  ])('AC10 warns only about a postponed migration: %s', async (result, hasPostponed) => {
    localStorage.setItem('boostermath.v1.meta', '{}');
    expect(await start(result)).toBe(hasPostponed);
  });

  it('does not warn without old data', async () => {
    expect(await start('postponed')).toBe(false);
  });

  it('does not warn with a blocked storage', async () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(await start('postponed')).toBe(false);
  });
});
