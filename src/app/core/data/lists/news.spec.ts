import {
  addSite,
  hiddenCount,
  hideSite,
  initial,
  removeSite,
  restoreAll,
  takenUrls,
  visibleSites,
} from './news';

const CATALOG = [
  { name: 'Official', url: 'https://www.official.test' },
  { name: '', url: 'https://www.noname.test/news' },
];
const SAVED = { mine: [{ name: 'Mine', url: 'https://mine.test/' }], hidden: [] };
const EMPTY = { mine: [], hidden: [] };
const names = (sites: readonly { name: string }[]) => sites.map(({ name }) => name);

describe('news', () => {
  it('AC11 lists the catalog sites and then the own ones', () => {
    const sites = visibleSites(CATALOG, SAVED);
    expect(names(sites)).toEqual(['Official', 'noname.test', 'Mine']);
    expect(sites[0]).toEqual({
      key: 'https://www.official.test',
      name: 'Official',
      url: 'https://www.official.test/',
      initial: 'O',
      isOwn: false,
    });
    expect(sites[2]).toMatchObject({ key: 'https://mine.test/', isOwn: true });
  });

  it.each([
    ['Álamo', 'Á'],
    ['élan', 'É'],
    ['zeta', 'Z'],
    ['3dnews', '3'],
    ['¡Hola', 'H'],
    ['--- 2d', '2'],
    ['¿?', '¿'],
    ['', ''],
  ])('AC8 takes the initial of %j as %j', (name, expected) => {
    expect(initial(name)).toBe(expected);
  });

  it('AC8 gives each site the initial of its shown name', () => {
    expect(visibleSites(CATALOG, SAVED).map((site) => site.initial)).toEqual(['O', 'N', 'M']);
  });

  it('AC12 never lists a link that is not of the web', () => {
    const saved = { mine: [{ name: 'Bad', url: 'javascript:alert(1)' }], hidden: [] };
    expect(visibleSites([{ name: 'Broken', url: 'http://' }], saved)).toEqual([]);
  });

  it('AC12 links to the normalized address and keys by the saved one', () => {
    const saved = { mine: [{ name: 'Odd', url: 'https:Odd.test' }], hidden: [] };
    expect(visibleSites([], saved)).toEqual([
      { key: 'https:Odd.test', name: 'Odd', url: 'https://odd.test/', initial: 'O', isOwn: true },
    ]);
  });

  it('AC14 takes the normalized links of the visible sites', () => {
    const saved = { ...SAVED, hidden: [CATALOG[1].url] };
    expect(takenUrls(CATALOG, saved)).toEqual(['https://www.official.test/', 'https://mine.test/']);
  });

  it('AC16 keeps hidden what the old app hid', () => {
    const saved = { mine: [], hidden: ['https://www.official.test'] };
    expect(names(visibleSites(CATALOG, saved))).toEqual(['noname.test']);
  });

  it('AC15 hides once, counts what is in the catalog and restores', () => {
    const hidden = hideSite({ mine: [], hidden: ['https://gone.test'] }, CATALOG[0].url);
    expect(hiddenCount(CATALOG, hidden)).toBe(1);
    expect(hideSite(hidden, CATALOG[0].url)).toBe(hidden);
    expect(restoreAll(hidden)).toEqual(EMPTY);
  });

  it('AC13 adds a normalized link, with the domain as its default name', () => {
    expect(addSite(EMPTY, CATALOG, { url: ' https://WWW.New.test ', name: '  ' })).toEqual({
      mine: [{ name: 'new.test', url: 'https://www.new.test/' }],
      hidden: [],
    });
    expect(addSite(EMPTY, CATALOG, { url: 'https://new.test', name: ' New ' })).toEqual({
      mine: [{ name: 'New', url: 'https://new.test/' }],
      hidden: [],
    });
  });

  it.each([
    { url: '', name: '' },
    { url: 'javascript:alert(1)', name: '' },
    { url: 'not a link', name: '' },
    { url: 'https://new.test', name: 'a'.repeat(121) },
  ])('AC14 rejects %j', (fields) => {
    expect(addSite(EMPTY, CATALOG, fields)).toBe('invalid');
  });

  it.each(['https://www.official.test/', 'HTTPS://mine.test'])(
    'AC14 does not repeat the visible link %s',
    (url) => expect(addSite(SAVED, CATALOG, { url, name: '' })).toBe('duplicate'),
  );

  it('AC14 accepts the link of a hidden site', () => {
    const saved = hideSite(EMPTY, CATALOG[0].url);
    const added = addSite(saved, CATALOG, { url: CATALOG[0].url, name: '' });
    expect(added).toMatchObject({ mine: [{ url: 'https://www.official.test/' }] });
  });

  it('AC15 removes only that own site', () => {
    expect(removeSite(SAVED, 'https://mine.test/')).toEqual(EMPTY);
    expect(removeSite(SAVED, 'https://other.test/')).toBe(SAVED);
  });
});
