import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';
import { StoredDefinition } from './stored-data';

const KEY = 'boostermath.v2.notes';
const NOTES: StoredDefinition<string[]> = {
  key: KEY,
  version: 2,
  initial: ['start'],
  isValid: (data): data is string[] =>
    Array.isArray(data) && data.every((note) => typeof note === 'string'),
  upgrade: (data) => [data],
};
const VALID = '{"v":2,"data":["kept"]}';
const UNUSABLE = [
  { reason: 'damaged', text: '{"v":2,"data":["ke' },
  { reason: 'damaged', text: '{"v":2,"data":[5]}' },
  { reason: 'damaged', text: '{"v":1,"data":5}' },
  { reason: 'newer', text: '{"v":3,"data":["kept"]}' },
];

describe('StorageService', () => {
  const open = (definition = NOTES) => TestBed.inject(StorageService).open(definition);
  const stored = () => localStorage.getItem(KEY);
  const notify = (key: string | null = KEY) =>
    window.dispatchEvent(new StorageEvent('storage', { key }));
  const changeElsewhere = (text: string) => {
    localStorage.setItem(KEY, text);
    notify();
  };
  const fill = () =>
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
  const block = () =>
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('AC1 recovers what was saved', () => {
    expect(open().save(['a', 'b'])).toBe('saved');
    TestBed.resetTestingModule();
    expect(open().value()).toEqual(['a', 'b']);
  });

  it('AC2 starts with the initial value and writes nothing', () => {
    const notes = open();
    expect(notes.value()).toEqual(['start']);
    expect(notes.block()).toBeNull();
    expect(notes.hasSaveFailed()).toBe(false);
    expect(localStorage.length).toBe(0);
  });

  it('AC3 upgrades older data without writing it', () => {
    localStorage.setItem(KEY, '{"v":1,"data":"old"}');
    expect(open().value()).toEqual(['old']);
    expect(stored()).toBe('{"v":1,"data":"old"}');
  });

  describe.each(UNUSABLE)('with $reason data $text', ({ reason, text }) => {
    it('AC4 keeps the original and tells why', () => {
      localStorage.setItem(KEY, text);
      const notes = open();
      expect(notes.value()).toEqual(['start']);
      expect(notes.block()).toBe(reason);
      expect(stored()).toBe(text);
    });

    it('AC5 saves over it only when confirmed', () => {
      localStorage.setItem(KEY, text);
      const notes = open();
      expect(notes.save(['new'])).toBe('blocked');
      expect(notes.value()).toEqual(['start']);
      expect(stored()).toBe(text);
      expect(notes.save(['new'], { isConfirmed: true })).toBe('saved');
      expect(notes.block()).toBeNull();
      expect(stored()).toBe('{"v":2,"data":["new"]}');
      expect(notes.save(['newer'])).toBe('saved');
    });

    it('AC5 protects it when it appears after opening', () => {
      const notes = open();
      localStorage.setItem(KEY, text);
      expect(notes.save(['new'])).toBe('blocked');
      expect(notes.block()).toBe(reason);
      expect(stored()).toBe(text);
    });

    it('AC9 keeps the screen and blocks when another tab leaves it', () => {
      localStorage.setItem(KEY, VALID);
      const notes = open();
      changeElsewhere(text);
      expect(notes.value()).toEqual(['kept']);
      expect(notes.block()).toBe(reason);
      expect(notes.save(['new'])).toBe('blocked');
      expect(stored()).toBe(text);
      changeElsewhere('{"v":2,"data":["fixed"]}');
      expect(notes.value()).toEqual(['fixed']);
      expect(notes.block()).toBeNull();
    });
  });

  it('AC5 does not block other data', () => {
    localStorage.setItem(KEY, UNUSABLE[0].text);
    open();
    const other = open({ ...NOTES, key: 'boostermath.v2.other' });
    expect(other.save(['fine'])).toBe('saved');
    expect(stored()).toBe(UNUSABLE[0].text);
  });

  it.each([
    ['full', fill],
    ['blocked', block],
  ])('AC6 survives a %s storage', (_, fail) => {
    localStorage.setItem(KEY, VALID);
    const notes = open();
    const failure = fail();
    expect(notes.save(['new'])).toBe('failed');
    expect(notes.value()).toEqual(['new']);
    expect(notes.hasSaveFailed()).toBe(true);
    failure.mockRestore();
    expect(stored()).toBe(VALID);
    expect(notes.save(['new'])).toBe('saved');
    expect(notes.hasSaveFailed()).toBe(false);
  });

  it('AC6 opens with a blocked storage and does not overwrite what it could not read', () => {
    localStorage.setItem(KEY, UNUSABLE[0].text);
    const failure = block();
    const notes = open();
    expect(notes.value()).toEqual(['start']);
    failure.mockRestore();
    expect(notes.save(['new'])).toBe('blocked');
    expect(stored()).toBe(UNUSABLE[0].text);
  });

  it('AC6 does not overwrite valid data it could not read until confirmed', () => {
    localStorage.setItem(KEY, VALID);
    const failure = block();
    const notes = open();
    expect(notes.save(['first'])).toBe('failed');
    failure.mockRestore();
    expect(notes.save(['second'])).toBe('blocked');
    expect(notes.block()).toBe('unread');
    expect(notes.value()).toEqual(['first']);
    expect(stored()).toBe(VALID);
    expect(notes.save(['second'], { isConfirmed: true })).toBe('saved');
    expect(notes.block()).toBeNull();
    expect(notes.save(['third'])).toBe('saved');
  });

  it('AC6 stays blocked when another tab saves over a change it could not save', () => {
    localStorage.setItem(KEY, VALID);
    const failure = block();
    const notes = open();
    notes.save(['mine']);
    failure.mockRestore();
    notes.save(['mine']);
    changeElsewhere('{"v":2,"data":["theirs"]}');
    expect(notes.block()).toBe('unread');
    expect(notes.save(['mine'])).toBe('blocked');
    localStorage.removeItem(KEY);
    notify();
    expect(notes.block()).toBeNull();
    expect(notes.save(['mine'])).toBe('saved');
  });

  it('AC6 saves after an unread start when there was nothing stored', () => {
    const failure = block();
    const notes = open();
    failure.mockRestore();
    expect(notes.save(['new'])).toBe('saved');
  });

  it('AC6 saves once another tab lets it read what it could not', () => {
    const failure = block();
    const notes = open();
    failure.mockRestore();
    changeElsewhere(VALID);
    expect(notes.value()).toEqual(['kept']);
    expect(notes.save(['new'])).toBe('saved');
  });

  it('AC7 rejects data that cannot be written', () => {
    const loop: unknown[] = [];
    loop.push(loop);
    const notes = open({ ...NOTES, isValid: (data): data is string[] => Array.isArray(data) });
    expect(notes.save(loop as string[])).toBe('invalid');
    expect(localStorage.length).toBe(0);
  });

  it('AC7 rejects invalid data', () => {
    localStorage.setItem(KEY, VALID);
    const notes = open();
    expect(notes.save([5] as unknown as string[])).toBe('invalid');
    expect(notes.value()).toEqual(['kept']);
    expect(stored()).toBe(VALID);
  });

  it('AC8 takes what another tab saves without writing it again', () => {
    const notes = open();
    localStorage.setItem(KEY, VALID);
    const write = vi.spyOn(Storage.prototype, 'setItem');
    notify();
    expect(notes.value()).toEqual(['kept']);
    expect(write).not.toHaveBeenCalled();
  });

  it('AC8 ends with the last saved data when two tabs cross', () => {
    const notes = open();
    notes.save(['mine']);
    window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: VALID }));
    expect(notes.value()).toEqual(['mine']);
  });

  it('ignores changes to other data', () => {
    const notes = open();
    localStorage.setItem(KEY, VALID);
    notify('boostermath.v2.other');
    expect(notes.value()).toEqual(['start']);
  });

  it.each([KEY, null])('AC9 goes back to the initial value when %o is deleted', (key) => {
    localStorage.setItem(KEY, VALID);
    const notes = open();
    localStorage.removeItem(KEY);
    notify(key);
    expect(notes.value()).toEqual(['start']);
  });

  it('AC9 unblocks when the unusable data is deleted', () => {
    localStorage.setItem(KEY, UNUSABLE[0].text);
    const notes = open();
    localStorage.removeItem(KEY);
    notify();
    expect(notes.block()).toBeNull();
    expect(notes.save(['new'])).toBe('saved');
  });

  it('keeps a change that could not be saved when another tab saves', () => {
    const notes = open();
    const failure = fill();
    notes.save(['unsaved']);
    failure.mockRestore();
    changeElsewhere(VALID);
    expect(notes.value()).toEqual(['unsaved']);
    expect(notes.hasSaveFailed()).toBe(true);
  });

  it('stops listening when the app is destroyed', () => {
    const notes = open();
    TestBed.resetTestingModule();
    changeElsewhere(VALID);
    expect(notes.value()).toEqual(['start']);
  });

  it('catalog-edit AC10 keeps the previous value when an atomic save fails', () => {
    localStorage.setItem(KEY, VALID);
    const notes = open();
    fill();
    expect(notes.save(['new'], { isAtomic: true })).toBe('failed');
    expect(notes.value()).toEqual(['kept']);
    expect(notes.hasSaveFailed()).toBe(false);
  });

  it('catalog-edit AC6 removes stored data and tells where it was open', () => {
    localStorage.setItem(KEY, VALID);
    const notes = open();
    expect(TestBed.inject(StorageService).remove(KEY)).toBe(true);
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(notes.value()).toEqual(['start']);
  });

  it('catalog-edit AC8 forgets a failed save when its data is removed', () => {
    localStorage.setItem(KEY, VALID);
    const notes = open();
    const spy = fill();
    expect(notes.save(['unsaved'])).toBe('failed');
    expect(notes.hasSaveFailed()).toBe(true);
    spy.mockRestore();
    expect(TestBed.inject(StorageService).remove(KEY)).toBe(true);
    expect(notes.value()).toEqual(['start']);
    expect(notes.hasSaveFailed()).toBe(false);
  });

  it('catalog-edit AC10 reports a removal it could not do', () => {
    block();
    expect(TestBed.inject(StorageService).remove(KEY)).toBe(false);
  });

  describe('saving several at once', () => {
    const OTHER = 'boostermath.v2.other';
    const NEW = '{"v":2,"data":["new"]}';
    const texts = new Map([
      [KEY, NEW],
      [OTHER, NEW],
    ]);
    const saveAll = () => TestBed.inject(StorageService).saveAll(texts);
    const failAt = (key: string) => {
      const write = Storage.prototype.setItem;
      return vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
        this: Storage,
        name,
        text,
      ) {
        if (name === key && text === NEW) throw new DOMException('full', 'QuotaExceededError');
        write.call(this, name, text);
      });
    };

    it('AC11 writes them all and shows them where they were open', () => {
      const notes = open();
      expect(saveAll()).toBe(true);
      expect({ ...localStorage }).toEqual({ [KEY]: NEW, [OTHER]: NEW });
      expect(notes.value()).toEqual(['new']);
    });

    it.each<Record<string, string>>([{}, { [KEY]: VALID }, { [KEY]: VALID, [OTHER]: VALID }])(
      'AC11 leaves %o as it was when one fails',
      (before) => {
        for (const [key, text] of Object.entries(before)) localStorage.setItem(key, text);
        const notes = open();
        failAt(OTHER);
        expect(saveAll()).toBe(false);
        expect({ ...localStorage }).toEqual(before);
        expect(notes.value()).toEqual(KEY in before ? ['kept'] : ['start']);
      },
    );

    it('AC11 loses nothing when no write is accepted', () => {
      localStorage.setItem(KEY, VALID);
      localStorage.setItem(OTHER, VALID);
      const notes = open();
      fill();
      expect(saveAll()).toBe(false);
      expect({ ...localStorage }).toEqual({ [KEY]: VALID, [OTHER]: VALID });
      expect(notes.value()).toEqual(['kept']);
    });

    it('AC11 puts back a shrunk key once the grown ones leave room', () => {
      const before = { [KEY]: 'long text', [OTHER]: 'x', third: 'y' };
      for (const [key, text] of Object.entries(before)) localStorage.setItem(key, text);
      const write = Storage.prototype.setItem;
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
        this: Storage,
        key,
        text,
      ) {
        const rest = Object.entries(localStorage).filter(([name]) => name !== key);
        const size = rest.reduce((total, [, saved]) => total + String(saved).length, text.length);
        if (size > 11) throw new DOMException('full', 'QuotaExceededError');
        write.call(this, key, text);
      });
      const writes = new Map([
        [KEY, 's'],
        [OTHER, 'longer'],
        ['third', 'too long to fit'],
      ]);
      expect(TestBed.inject(StorageService).saveAll(writes)).toBe(false);
      expect({ ...localStorage }).toEqual(before);
    });

    it('AC11 fails with a blocked storage', () => {
      block();
      expect(saveAll()).toBe(false);
    });

    it('lists and reads by prefix', () => {
      localStorage.setItem(KEY, VALID);
      localStorage.setItem('elsewhere', 'x');
      const storage = TestBed.inject(StorageService);
      expect(storage.keys('boostermath.')).toEqual([KEY]);
      expect(storage.read(KEY)).toBe(VALID);
    });
  });

  describe('staging several to save together', () => {
    const KEYS = [KEY, 'boostermath.v2.second', 'boostermath.v2.third'] as const;
    const NEW = '{"v":2,"data":["new"]}';
    const openAll = () => KEYS.map((key) => open({ ...NOTES, key }));
    const stageAll = (stores: ReturnType<typeof openAll>) =>
      stores.map((store) => store.stage(['new'])).filter((staged) => typeof staged !== 'string');
    const saveTogether = (stores: ReturnType<typeof openAll>) =>
      TestBed.inject(StorageService).saveTogether(stageAll(stores));

    it('AC8 stages without writing or changing anything', () => {
      const notes = open();
      expect(notes.stage(['new'])).toEqual(expect.objectContaining({ key: KEY, text: NEW }));
      expect(notes.value()).toEqual(['start']);
      expect(localStorage.length).toBe(0);
    });

    it('AC8 writes them all and settles each store', () => {
      const stores = openAll();
      const failure = fill();
      stores[0].save(['unsaved']);
      failure.mockRestore();
      expect(saveTogether(stores)).toBe(true);
      expect({ ...localStorage }).toEqual(Object.fromEntries(KEYS.map((key) => [key, NEW])));
      for (const store of stores) {
        expect(store.value()).toEqual(['new']);
        expect(store.block()).toBeNull();
        expect(store.hasSaveFailed()).toBe(false);
      }
      expect(stores[0].save(['next'])).toBe('saved');
    });

    it.each(KEYS)(
      'AC8 leaves disk and memory as they were when %s cannot be written',
      (failing) => {
        for (const key of KEYS) localStorage.setItem(key, VALID);
        const stores = openAll();
        const write = Storage.prototype.setItem;
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
          this: Storage,
          key,
          text,
        ) {
          if (key === failing && text === NEW) throw new DOMException('full', 'QuotaExceededError');
          write.call(this, key, text);
        });
        expect(saveTogether(stores)).toBe(false);
        expect({ ...localStorage }).toEqual(Object.fromEntries(KEYS.map((key) => [key, VALID])));
        for (const store of stores) {
          expect(store.value()).toEqual(['kept']);
          expect(store.hasSaveFailed()).toBe(false);
        }
      },
    );

    it.each(UNUSABLE)('AC8 does not stage over $reason data $text', ({ reason, text }) => {
      const notes = open();
      localStorage.setItem(KEY, text);
      expect(notes.stage(['new'])).toBe('blocked');
      expect(notes.block()).toBe(reason);
      expect(stored()).toBe(text);
    });

    it('AC8 does not stage while the store is blocked', () => {
      localStorage.setItem(KEY, UNUSABLE[0].text);
      const notes = open();
      localStorage.removeItem(KEY);
      expect(notes.stage(['new'])).toBe('blocked');
    });

    it('AC8 does not stage over data it could not read', () => {
      const failure = block();
      const notes = open();
      failure.mockRestore();
      localStorage.setItem(KEY, VALID);
      expect(notes.stage(['new'])).toBe('blocked');
      expect(notes.block()).toBe('unread');
    });

    it('AC8 does not stage data that cannot be written', () => {
      expect(open().stage([5] as unknown as string[])).toBe('invalid');
    });

    it('AC8 does not stage with a storage it cannot read', () => {
      const notes = open();
      block();
      expect(notes.stage(['new'])).toBe('invalid');
    });
  });
});
