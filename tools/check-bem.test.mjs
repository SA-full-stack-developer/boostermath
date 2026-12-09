import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findViolations } from './check-bem.mjs';

const GLOBAL = {
  path: 'src/styles.scss',
  text: '.notice { color: red; }\n.back-link::before { content: ""; }',
};
const html = (text) => ({ path: 'src/app/features/shop/shop-card/shop-card.html', text });
const scss = (text) => ({ path: 'src/app/features/shop/shop-card/shop-card.scss', text });
const ts = (text) => ({ path: 'src/app/features/shop/shop-card/shop-card.ts', text });
const check = (...files) => findViolations([GLOBAL, ...files]);
const reasons = (...files) =>
  check(...files).map(({ className, reason }) => `${className}:${reason}`);

test('accepts block, element, modifier and global blocks', () => {
  assert.deepEqual(
    reasons(
      html(
        '<div class="shop-card shop-card--wide"><p class="shop-card__price shop-card__price--ok notice"></p></div>',
      ),
      html(
        '<a [class.shop-card__link--last]="x" routerLinkActive="shop-card__link--active" class="back-link"></a>',
      ),
      scss(
        '.shop-card__price { a: b; }\n.shop-card__price--ok:hover .shop-card__name { a: 1.5rem; }',
      ),
      scss('@use "mixins";\n@include mixins.from-medium { .shop-card { a: math.div(1, 2); } }'),
      ts("@Component({ host: { class: 'shop-card', '[class.shop-card--open]': 'isOpen()' } })"),
    ),
    [],
  );
});

test('rejects names that are not BEM', () => {
  assert.deepEqual(
    reasons(
      html('<p class="shop-card__Price"></p>'),
      html('<p class="shop-card__a__b"></p>'),
      html('<p class="shop-card_price"></p>'),
      scss('.shop-card---x { a: b; }'),
    ),
    [
      'shop-card__Price:not-bem',
      'shop-card__a__b:not-bem',
      'shop-card_price:not-bem',
      'shop-card---x:not-bem',
    ],
  );
});

test('rejects classes of another block in every place a class is written', () => {
  assert.deepEqual(
    reasons(
      html('<p class="ok"></p>'),
      html('<p [class.last]="x"></p>'),
      html('<a routerLinkActive="active"></a>'),
      scss('.muted { a: b; }'),
      ts("@Component({ host: { class: 'other' } })"),
      ts("@Component({ host: { '[class.open]': 'x' } })"),
    ),
    [
      'ok:foreign-block',
      'last:foreign-block',
      'active:foreign-block',
      'muted:foreign-block',
      'other:foreign-block',
      'open:foreign-block',
    ],
  );
});

test('rejects classes that cannot be checked', () => {
  assert.deepEqual(
    reasons(
      html('<p class="shop-card__x {{ kind }}"></p>'),
      html('<p [class]="kind"></p>'),
      html('<p [ngClass]="kind"></p>'),
      html('<p [attr.class]="kind"></p>'),
      scss('.shop-card { &--wide { a: b; } }'),
    ),
    [
      'class="shop-card__x {{ kind }}":dynamic',
      '[class]:dynamic',
      '[ngClass]:dynamic',
      '[attr.class]:dynamic',
      '&--wide:dynamic',
    ],
  );
});

test('the root component is the app block and global files define blocks', () => {
  assert.deepEqual(
    findViolations([
      GLOBAL,
      { path: 'src/app/app.html', text: '<header class="app__header notice"></header>' },
      { path: 'src/styles.scss', text: 'body { margin: 0; }\n.Bad { a: b; }' },
    ]).map(({ className, reason }) => `${className}:${reason}`),
    ['Bad:not-bem'],
  );
});

test('ignores comments and strings in styles', () => {
  assert.deepEqual(
    reasons(scss("/* .muted { } */\n// .ok {\n.shop-card::before { content: '.x {'; }")),
    [],
  );
});

test('reports file and line', () => {
  const [violation] = check(scss('.shop-card { a: b; }\n\n.ok { a: b; }'));
  assert.deepEqual(
    { path: violation.path, line: violation.line },
    { path: 'src/app/features/shop/shop-card/shop-card.scss', line: 3 },
  );
});

test('sees classes after a url with a double slash', () => {
  assert.deepEqual(
    reasons(scss('.shop-card { background: url(http://x.com/a.png); } .Bad { a: b; }')),
    ['Bad:not-bem'],
  );
});

test('rejects dynamic, quoted and inline classes in component metadata', () => {
  assert.deepEqual(
    reasons(
      ts("@Component({ host: { '[class]': 'x', '[ngClass]': 'y', '[attr.class]': 'z' } })"),
      ts("@Component({ host: { 'class': 'Bad', \"class\": 'shop-card' } })"),
      ts('@Component({ template: \'<p class="Bad"></p>\' })'),
      ts('@Component({ template: `<p class="shop-card__x"></p>` })'),
      ts("@Component({ styles: ['.Bad { a: b; }'] })"),
      ts('@Component({ template: TEMPLATE })'),
    ),
    [
      "'[class]':dynamic",
      "'[ngClass]':dynamic",
      "'[attr.class]':dynamic",
      'Bad:not-bem',
      'Bad:not-bem',
      'Bad:not-bem',
      'template::dynamic',
    ],
  );
});

test('reads every way of writing a class attribute', () => {
  assert.deepEqual(
    reasons(
      html('<div class=Bad></div>'),
      html('<DIV CLASS="Bad"></DIV>'),
      html('<div class = "Bad"></div>'),
      html('<div class\n="Bad"></div>'),
      html('<div ngClass="x"></div>'),
    ),
    ['Bad:not-bem', 'Bad:not-bem', 'Bad:not-bem', 'Bad:not-bem', 'ngClass=:dynamic'],
  );
});

test('reads classes in extends and rejects class attribute selectors', () => {
  assert.deepEqual(
    reasons(
      scss('.shop-card { @extend .Bad; }\n[class~=x] { a: b; }\n.shop-card[class*="y"] { a: b; }'),
    ),
    ['Bad:not-bem', '[class~=:dynamic', '[class*=:dynamic'],
  );
});
