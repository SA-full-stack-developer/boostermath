import { parseWebLink } from './safe-url';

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
