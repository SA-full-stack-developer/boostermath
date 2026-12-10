import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  areaOf,
  buildDependencyCanvas,
  buildGraph,
  buildMap,
  buildOverviewCanvas,
  buildUnits,
  canvasPrefix,
  capaOf,
  detectKind,
  notePathOf,
  parseComponentImports,
  parseExports,
  parseImports,
  parseInjects,
  parseRoutes,
  resolveSpecifier,
  validateVault,
  writeCanvas,
} from './code-map.mjs';

const fixture = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'code-map-'));
  for (const [rel, content] of Object.entries(files)) {
    const target = join(root, rel);
    mkdirSync(join(target, '..'), { recursive: true });
    writeFileSync(target, content);
  }
  return root;
};

test('areaOf y capaOf clasifican rutas', () => {
  assert.equal(areaOf('src/app/app.ts'), 'entrada');
  assert.equal(areaOf('src/app/core/data/catalog.store.ts'), 'core/data');
  assert.equal(areaOf('src/app/features/catalog/home-page/home-page.ts'), 'features/catalog');
  assert.equal(areaOf('src/app/shared/ui/picture/picture.ts'), 'shared/ui');
  assert.equal(capaOf('src/app/core/data/catalog.store.ts'), 'core');
  assert.equal(capaOf('src/app/app.ts'), 'entrada');
});

test('notePathOf coloca la nota junto a la ruta de código', () => {
  assert.equal(notePathOf('src/app/app.ts'), 'Guia de codigo/Unidades/app.md');
  assert.equal(
    notePathOf('src/app/core/data/catalog.store.ts'),
    'Guia de codigo/Unidades/core/data/catalog.store.md',
  );
});

test('detectKind reconoce decoradores y tipos', () => {
  assert.equal(detectKind('@Component({}) export class A {}'), 'componente');
  assert.equal(detectKind('@Injectable({}) export class A {}'), 'servicio');
  assert.equal(detectKind('@Service() export class A {}'), 'servicio');
  assert.equal(detectKind('@Service({ autoProvided: false }) export class A {}'), 'servicio');
  assert.equal(detectKind("@Pipe({ name: 'a' }) export class A {}"), 'pipe');
  assert.equal(detectKind('export interface A { x: string }'), 'tipo');
  assert.equal(detectKind('export const routes = [];', 'src/app/app.routes.ts'), 'rutas');
  assert.equal(
    detectKind('export const appConfig = {};', 'src/app/app.config.ts'),
    'configuracion',
  );
});

test('parseImports extrae named, default y side-effect', () => {
  const imports = parseImports(
    "import Default from './default';\nimport { A, B as C, type D } from '@core/x';\nimport './side';\nimport * as NS from 'rxjs';",
  );
  assert.deepEqual(imports[0], { source: './default', names: ['Default'] });
  assert.deepEqual(imports[1], { source: '@core/x', names: ['A', 'B', 'D'] });
  assert.deepEqual(imports[2], { source: 'rxjs', names: ['NS'] });
  assert.deepEqual(imports[3], { source: './side', names: [] });
});

test('parseExports, parseInjects y parseComponentImports', () => {
  const text = `
    @Component({ imports: [RouterLink, TranslatePipe] })
    export class Page {
      private readonly _store = inject(CatalogStore);
      private readonly _document = inject(DOCUMENT);
    }
    export interface Row { id: string }
    export const LIMIT = 3;
  `;
  const exports = parseExports(text);
  assert.deepEqual(
    exports.map((item) => `${item.name}:${item.kind}`),
    ['Page:clase', 'Row:interface', 'LIMIT:constante'],
  );
  assert.deepEqual(parseInjects(text), ['CatalogStore', 'DOCUMENT']);
  assert.deepEqual(parseComponentImports(text), ['RouterLink', 'TranslatePipe']);
});

test('parseRoutes lee path, componente y guardas', () => {
  const text = `export const routes = [
    {
      path: 'juegos/:game',
      canMatch: [catalogGuard],
      loadComponent: () =>
        import('@features/catalog/game-page/game-page').then((module) => module.GamePage),
    },
  ];`;
  const routes = parseRoutes(text);
  assert.equal(routes.length, 1);
  assert.equal(routes[0].path, 'juegos/:game');
  assert.equal(routes[0].componentSource, '@features/catalog/game-page/game-page');
  assert.equal(routes[0].componentName, 'GamePage');
  assert.deepEqual(routes[0].guards, ['catalogGuard']);
});

test('resolveSpecifier resuelve alias y relativos a .ts', () => {
  assert.equal(resolveSpecifier('src/app/app.ts', './app.routes'), 'src/app/app.routes.ts');
  assert.equal(
    resolveSpecifier('src/app/core/data/catalog.store.ts', './catalog.repository'),
    'src/app/core/data/catalog.repository.ts',
  );
  assert.equal(
    resolveSpecifier('src/app/app.ts', '@core/guards/catalog.guard'),
    'src/app/core/guards/catalog.guard.ts',
  );
  assert.equal(resolveSpecifier('src/app/app.ts', '@angular/core'), null);
});

test('buildUnits y buildGraph generan unidades y aristas', () => {
  const root = fixture({
    'src/app/core/data/y.ts': 'export class Y {}\n',
    'src/app/core/data/x.ts': [
      "import { Injectable, inject } from '@angular/core';",
      "import { Y } from './y';",
      "@Injectable({ providedIn: 'root' })",
      'export class X {',
      '  private readonly _y = inject(Y);',
      '}',
    ].join('\n'),
    'src/app/core/data/x.spec.ts': 'export const ignored = true;\n',
  });
  try {
    const units = buildUnits(root);
    assert.equal(units.length, 2);
    const x = units.find((unit) => unit.name === 'x');
    assert.equal(x.kind, 'servicio');
    assert.deepEqual(x.injects, ['Y']);
    const graph = buildGraph(units);
    assert.ok(
      graph.edges.some(
        (edge) =>
          edge.from.endsWith('/x.ts') && edge.to.endsWith('/y.ts') && edge.kind === 'inyecta',
      ),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildDependencyCanvas conserva posiciones salvo relayout', () => {
  const root = fixture({
    'src/app/app.ts': 'export class App {}\n',
    'src/app/core/data/x.ts': 'export class X {}\n',
  });
  try {
    const map = buildMap(root);
    const first = buildDependencyCanvas(map);
    const unitNode = first.nodes.find((node) => node.type === 'file');
    unitNode.x = 1234;
    unitNode.y = 567;
    const kept = buildDependencyCanvas(map, first);
    const keptNode = kept.nodes.find((node) => node.id === unitNode.id);
    assert.equal(keptNode.x, 1234);
    assert.equal(keptNode.y, 567);
    const reset = buildDependencyCanvas(map, first, { relayout: true });
    const resetNode = reset.nodes.find((node) => node.id === unitNode.id);
    assert.notEqual(resetNode.x, 1234);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('canvasPrefix detecta el vault de Obsidian por encima del proyecto', () => {
  const obsidian = mkdtempSync(join(tmpdir(), 'obsidian-'));
  const project = join(obsidian, 'Booster Math Angular 22');
  mkdirSync(join(obsidian, '.obsidian'), { recursive: true });
  mkdirSync(project, { recursive: true });
  try {
    assert.equal(canvasPrefix(project), 'Booster Math Angular 22/');
    assert.equal(canvasPrefix(obsidian), '');
  } finally {
    rmSync(obsidian, { recursive: true, force: true });
  }
});

test('los canvas usan el prefijo del vault y el de proyecto incluye unidades', () => {
  const root = fixture({
    'src/app/app.ts': 'export class App {}\n',
    'src/app/core/i18n/language.service.ts': 'export class LanguageService {}\n',
  });
  try {
    const map = buildMap(root);
    const prefix = 'Booster Math Angular 22/';
    const dependency = buildDependencyCanvas(map, null, { prefix });
    const overview = buildOverviewCanvas(map, null, { prefix });
    assert.ok(
      dependency.nodes
        .filter((node) => node.type === 'file')
        .every((node) => node.file.startsWith(prefix)),
    );
    assert.ok(
      overview.nodes.some((node) => node.file === `${prefix}Guia de codigo/Unidades/app.md`),
    );
    assert.ok(
      overview.nodes.some((node) =>
        node.file.endsWith('Guia de codigo/Unidades/core/i18n/language.service.md'),
      ),
    );
    assert.ok(overview.edges.some((edge) => edge.label === 'usa'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('validateVault resuelve las referencias de canvas con prefijo del vault', () => {
  const obsidian = mkdtempSync(join(tmpdir(), 'obsidian-'));
  const project = join(obsidian, 'Booster Math Angular 22');
  const root = fixture({ 'src/app/app.ts': 'export class App {}\n' });
  mkdirSync(join(obsidian, '.obsidian'), { recursive: true });
  try {
    const map = buildMap(root);
    const prefix = canvasPrefix(project);
    mkdirSync(join(project, 'Guia de codigo/Unidades'), { recursive: true });
    writeFileSync(join(project, map.units[0].notePath), '# App\n\n[[app]]\n');
    writeCanvas(
      project,
      'Mapa de dependencias.canvas',
      buildDependencyCanvas(map, null, { prefix }),
    );
    const result = validateVault(project);
    assert.deepEqual(result.missingCanvasRefs, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(obsidian, { recursive: true, force: true });
  }
});

test('validateVault detecta enlaces y referencias rotas', () => {
  const root = fixture({
    'src/app/app.ts': 'export class App {}\n',
  });
  const vault = mkdtempSync(join(tmpdir(), 'code-vault-'));
  try {
    const map = buildMap(root);
    mkdirSync(join(vault, 'Guia de codigo/Unidades'), { recursive: true });
    writeFileSync(join(vault, map.units[0].notePath), '# App\n\n[[app]]\n[[missing]]\n');
    writeCanvas(vault, 'Mapa de dependencias.canvas', buildDependencyCanvas(map));
    const clean = validateVault(vault);
    assert.equal(clean.notes, 1);
    assert.deepEqual(clean.missingLinks, [{ note: map.units[0].notePath, target: 'missing' }]);
    assert.deepEqual(clean.missingCanvasRefs, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(vault, { recursive: true, force: true });
  }
});

test('buildMap incluye metadatos y dependencias de ida y vuelta', () => {
  const root = fixture({
    'src/app/core/data/y.ts': 'export class Y {}\n',
    'src/app/core/data/x.ts': "import { Y } from './y';\nexport class X { y = new Y(); }\n",
  });
  try {
    const map = buildMap(root);
    const x = map.units.find((unit) => unit.name === 'x');
    const y = map.units.find((unit) => unit.name === 'y');
    assert.ok(x.dependsOn.some((dep) => dep.name === 'y'));
    assert.ok(y.usedBy.some((dep) => dep.name === 'x'));
    assert.match(readFileSync(join(root, 'src/app/core/data/x.ts'), 'utf8'), /export class X/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
