import { isStoredImage, parseWebLink } from './safe-url';

describe('parseWebLink', () => {
  it('AC13 normalizes a web link that was typed', () => {
    expect(parseWebLink('  HTTPS://Example.com ')).toBe('https://example.com/');
    expect(parseWebLink('http://a.test/x?y=1')).toBe('http://a.test/x?y=1');
  });

  it.each([
    '',
    'example.com',
    'javascript:alert(1)',
    'data:text/html,x',
    'ftp://a.test',
    'http://',
  ])('AC14 rejects %j', (text) => expect(parseWebLink(text)).toBeNull());
});

describe('isStoredImage', () => {
  it.each([
    '',
    'https://img.test/a.png',
    'assets/products/a.webp',
    'data:image/png;base64,AAAA',
    'data:image/svg+xml;base64,PHN2Zy8+',
    'https://',
  ])('AC6 accepts %j', (url) => expect(isStoredImage(url)).toBe(true));

  it.each([
    'javascript:alert(1)',
    'blob:https://a.test/x',
    'data:text/html;base64,PGI+',
    'data:image/svg+xml,<svg/>',
    'data:image/png;base64,<svg>',
    'data:image/png;base64,',
    'assets/../secret',
    'assets/a\n/../secret',
    'assets/a\u2028/../secret',
    'assets/.\n./secret',
    'assets/.\t./secret',
    'assets//evil.test/a.png',
    'assets/javascript:alert(1)',
    '//evil.test/a.png',
    'https:a.test/a.png',
  ])('AC6 rejects %j', (url) => expect(isStoredImage(url)).toBe(false));
});
