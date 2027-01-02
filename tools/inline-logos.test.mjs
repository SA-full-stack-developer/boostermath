import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { inlineLogos } from './inline-logos.mjs';

const LOGO = 'assets/expansiones/base.webp';
const BYTES = Buffer.from([82, 73, 70, 70, 0, 255]);
const INLINED = `data:image/webp;base64,${BYTES.toString('base64')}`;
const PAGE = 'juegos/pokemon/base/index.html';

const page = (header) =>
  `<meta property="og:image" content="https://boostermath.com.es/${LOGO}">` +
  `<img class="site-header__logo" src="logo-header-1x.png">${header}` +
  `<app-picture class="pack-art__logo"><img src="${LOGO}"></app-picture>` +
  `<script type="application/json">{"logo":"${LOGO}"}</script>`;

const picture = (src) =>
  `<app-picture _ngcontent-a="" class="expansion-page__logo" _nghost-b="">` +
  `<img loading="lazy" class="picture__image" src="${src}" alt=""></app-picture>`;

const withSite = (files, check) => {
  const dist = mkdtempSync(join(tmpdir(), 'inline-logos-'));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dist, file)), { recursive: true });
    writeFileSync(join(dist, file), content);
  }
  try {
    check(dist, (file) => readFileSync(join(dist, file), 'utf8'));
  } finally {
    rmSync(dist, { recursive: true });
  }
};

test('[perf-movil] AC3 puts the logo of an expansion inside its page and touches nothing else', () => {
  withSite({ [LOGO]: BYTES, [PAGE]: page(picture(LOGO)) }, (dist, read) => {
    assert.equal(inlineLogos(dist), 1);
    assert.equal(read(PAGE), page(picture(INLINED)));
  });
});

test('[perf-movil] AC3 leaves the pages without a logo as they are', () => {
  const plain = page('<h1>Base</h1>');
  withSite({ [LOGO]: BYTES, [PAGE]: page(picture(LOGO)), 'index.html': plain }, (dist, read) => {
    assert.equal(inlineLogos(dist), 1);
    assert.equal(read('index.html'), plain);
  });
});

test('[perf-movil] AC3 changes nothing when it runs again', () => {
  withSite({ [LOGO]: BYTES, [PAGE]: page(picture(LOGO)) }, (dist, read) => {
    inlineLogos(dist);
    const once = read(PAGE);
    assert.equal(inlineLogos(dist), 1);
    assert.equal(read(PAGE), once);
  });
});

for (const [problem, header] of [
  ['the picture file is missing', picture('assets/expansiones/none.webp')],
  ['the header has no picture', '<app-picture class="expansion-page__logo"></app-picture>'],
  ['the picture has an unknown type', picture('assets/expansiones/base.bmp')],
]) {
  test(`[perf-movil] AC3 fails naming the page when ${problem}`, () => {
    withSite(
      { [LOGO]: BYTES, 'assets/expansiones/base.bmp': BYTES, [PAGE]: page(header) },
      (dist) => {
        assert.throws(() => inlineLogos(dist), new RegExp(PAGE));
      },
    );
  });
}

test('[perf-movil] AC3 fails when no page has a logo to put inside', () => {
  withSite({ 'index.html': page('<h1>Base</h1>') }, (dist) => {
    assert.throws(() => inlineLogos(dist), /no expansion page/);
  });
});

test('[perf-movil] AC3 the published and the measured site carry the logos inside', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(scripts['build:site'], /^ng build && node tools\/inline-logos\.mjs && /);
  assert.match(scripts['check:perf'], /^ng build && node tools\/inline-logos\.mjs && /);
});
