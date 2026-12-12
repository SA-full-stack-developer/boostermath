import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, posix, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const CODE_DIR = 'Guia de codigo';
// La carpeta del espejo cambia en cada equipo: no se fija en el repositorio.
export const DEFAULT_VAULT = process.env.BOOSTERMATH_VAULT?.trim() ?? '';
export const SCAN_ROOT = 'src/app';

const NODE_WIDTH = 320;
const NODE_HEIGHT = 80;
const COL_GAP = 120;
const ROW_GAP = 28;
const GROUP_PAD = 28;
const ORIGIN_Y = 100;

const AREA_ORDER = [
  'entrada',
  'core/domain',
  'core/data',
  'core/storage',
  'core/migration',
  'core/i18n',
  'core/seo',
  'core/startup',
  'core/guards',
  'core/utils',
  'features/catalog',
  'features/not-found',
  'shared/ui',
  'shared/pipes',
];

const AREA_LABELS = {
  entrada: 'Entrada y configuración',
  'core/domain': 'Dominio',
  'core/data': 'Datos',
  'core/storage': 'Persistencia',
  'core/migration': 'Migración',
  'core/i18n': 'i18n',
  'core/seo': 'SEO',
  'core/startup': 'Arranque',
  'core/guards': 'Guards',
  'core/utils': 'Utilidades',
  'features/catalog': 'Catálogo',
  'features/not-found': 'No encontrado',
  'shared/ui': 'UI compartida',
  'shared/pipes': 'Pipes',
};

const AREA_COLORS = {
  entrada: '#4C6EF5',
  'core/domain': '#F59F00',
  'core/data': '#12B886',
  'core/storage': '#E8590C',
  'core/migration': '#D6336C',
  'core/i18n': '#7048E8',
  'core/seo': '#0CA678',
  'core/startup': '#F76707',
  'core/guards': '#C2255C',
  'core/utils': '#868E96',
  'features/catalog': '#1C7ED6',
  'features/not-found': '#495057',
  'shared/ui': '#37B24D',
  'shared/pipes': '#82C91E',
};

const EDGE_COLORS = {
  inyecta: '#E8590C',
  enruta: '#1C7ED6',
  renderiza: '#37B24D',
  usa: '#868E96',
};

const EDGE_PRIORITY = { inyecta: 4, enruta: 3, renderiza: 2, usa: 1 };

const IMPORT_RE =
  /\bimport\s+(?:type\s+)?(?:([\w$]+)\s*,?\s*)?(?:\{([\s\S]*?)\}\s*)?(?:\*\s+as\s+([\w$]+)\s*)?from\s*['"]([^'"]+)['"]/g;
const SIDE_EFFECT_RE = /\bimport\s*['"]([^'"]+)['"]/g;
const INJECT_RE = /\binject\s*(?:<[^>()]*>)?\s*\(\s*([A-Za-z_$][\w$]*)\s*\)/g;
const COMPONENT_IMPORTS_RE = /\bimports\s*:\s*\[([\s\S]*?)\]/g;

const EXPORT_PATTERNS = [
  [/export\s+(?:abstract\s+)?class\s+([\w$]+)/g, 'clase'],
  [/export\s+interface\s+([\w$]+)/g, 'interface'],
  [/export\s+type\s+([\w$]+)/g, 'tipo'],
  [/export\s+enum\s+([\w$]+)/g, 'enum'],
  [/export\s+function\s+([\w$]+)/g, 'funcion'],
  [/export\s+(?:const|let|var)\s+([\w$]+)/g, 'constante'],
];

const hashOf = (text) => createHash('sha1').update(text).digest('hex');

export const unitId = (path) => `u_${hashOf(path).slice(0, 16)}`;

export function areaOf(relPath) {
  const after = relPath.replace(/^src\/app\//, '');
  const parts = after.split('/');
  if (parts.length === 1) return 'entrada';
  if (['core', 'features', 'shared'].includes(parts[0])) return `${parts[0]}/${parts[1]}`;
  return 'entrada';
}

export function capaOf(relPath) {
  const area = areaOf(relPath);
  return area === 'entrada' ? 'entrada' : area.split('/')[0];
}

export function notePathOf(relPath) {
  const after = relPath.replace(/^src\/app\//, '').replace(/\.ts$/, '.md');
  return `${CODE_DIR}/Unidades/${after}`;
}

export function detectKind(text, relPath = '') {
  if (/@Component\s*\(/.test(text)) return 'componente';
  if (/@Directive\s*\(/.test(text)) return 'directiva';
  if (/@Pipe\s*\(/.test(text)) return 'pipe';
  if (/@(Injectable|Service)\s*\(/.test(text)) return 'servicio';
  if (/@NgModule\s*\(/.test(text)) return 'modulo';
  if (/Can(Activate|Match|Deactivate)Fn/.test(text) || /\.guard\.ts$/.test(relPath))
    return 'guarda';
  if (/app\.routes(\.server)?\.ts$/.test(relPath)) return 'rutas';
  if (/app\.config/.test(relPath)) return 'configuracion';
  if (
    /^export\s+(interface|type)\b/m.test(text) &&
    !/^export\s+(class|function|const)\b/m.test(text)
  ) {
    return 'tipo';
  }
  if (/^export\s+function\b/m.test(text)) return 'funcion';
  if (/^export\s+(const|let|var)\b/m.test(text)) return 'constante';
  return 'utilidad';
}

export function parseImports(text) {
  const imports = [];
  for (const match of text.matchAll(IMPORT_RE)) {
    const [, defaultName, named, namespace, source] = match;
    const names = new Set();
    if (defaultName) names.add(defaultName);
    if (named) {
      for (const part of named.split(',')) {
        const cleaned = part.trim().replace(/^type\s+/, '');
        if (!cleaned) continue;
        const asMatch = cleaned.match(/^([\w$]+)\s+as\s+[\w$]+$/);
        names.add(asMatch ? asMatch[1] : cleaned);
      }
    }
    if (namespace) names.add(namespace);
    imports.push({ source, names: [...names] });
  }
  for (const match of text.matchAll(SIDE_EFFECT_RE)) {
    imports.push({ source: match[1], names: [] });
  }
  return imports;
}

export function parseExports(text) {
  const exports = [];
  const seen = new Set();
  for (const [pattern, kind] of EXPORT_PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      const name = match[1];
      if (seen.has(name)) continue;
      seen.add(name);
      exports.push({ name, kind });
    }
  }
  return exports;
}

export function parseInjects(text) {
  const names = new Set();
  for (const match of text.matchAll(INJECT_RE)) names.add(match[1]);
  return [...names];
}

export function parseComponentImports(text) {
  const names = new Set();
  for (const match of text.matchAll(COMPONENT_IMPORTS_RE)) {
    for (const part of match[1].split(',')) {
      const name = part.trim().match(/^([A-Za-z_$][\w$]*)/)?.[1];
      if (name) names.add(name);
    }
  }
  return [...names];
}

export function parseRoutes(text) {
  const routes = [];
  const blocks = text.matchAll(/path:\s*'([^']*)'([\s\S]*?)(?=path:\s*'|\];)/g);
  for (const block of blocks) {
    const [, path, rest] = block;
    const component = rest.match(
      /loadComponent[\s\S]{0,120}?import\(\s*['"]([^'"]+)['"]\s*\)[\s\S]{0,120}?=>\s*[\w$.]+\.(\w+)/,
    );
    const guards = rest.match(/canMatch:\s*\[([^\]]*)\]/)?.[1] ?? '';
    routes.push({
      path,
      componentSource: component?.[1] ?? null,
      componentName: component?.[2] ?? null,
      guards: guards
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean),
    });
  }
  return routes;
}

export function resolveSpecifier(fromRel, source) {
  let base;
  if (source.startsWith('.')) {
    base = posix.normalize(posix.join(posix.dirname(fromRel), source));
  } else if (source.startsWith('@core/')) {
    base = `src/app/core/${source.slice('@core/'.length)}`;
  } else if (source.startsWith('@shared/')) {
    base = `src/app/shared/${source.slice('@shared/'.length)}`;
  } else if (source.startsWith('@features/')) {
    base = `src/app/features/${source.slice('@features/'.length)}`;
  } else {
    return null;
  }
  if (!base.endsWith('.ts')) base += '.ts';
  return posix.normalize(base);
}

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

export function buildUnits(root = process.cwd()) {
  const scanDir = join(root, SCAN_ROOT);
  if (!existsSync(scanDir)) throw new Error(`No existe ${scanDir}`);
  const units = [];
  for (const full of walk(scanDir)) {
    if (!full.endsWith('.ts') || full.endsWith('.spec.ts') || full.endsWith('.d.ts')) continue;
    const rel = relative(root, full).split('\\').join('/');
    const text = readFileSync(full, 'utf8');
    const exports = parseExports(text);
    const imports = parseImports(text);
    const injects = parseInjects(text);
    const componentImports = parseComponentImports(text);
    const selector = text.match(/selector\s*:\s*'([^']+)'/)?.[1] ?? null;
    const template = text.match(/templateUrl\s*:\s*'([^']+)'/)?.[1] ?? null;
    const style = text.match(/styleUrl\s*:\s*'([^']+)'/)?.[1] ?? null;
    units.push({
      id: unitId(rel),
      path: rel,
      name: basename(rel, '.ts'),
      area: areaOf(rel),
      capa: capaOf(rel),
      kind: detectKind(text, rel),
      exports,
      imports,
      injects,
      componentImports,
      selector,
      template,
      style,
      routes: rel.endsWith('app.routes.ts') ? parseRoutes(text) : [],
      lines: text.split('\n').length,
      hash: hashOf(text),
      notePath: notePathOf(rel),
      description: text.match(/^\s*\*\s*(.+)$/m)?.[1]?.trim() ?? '',
    });
  }
  return units.sort((a, b) => a.path.localeCompare(b.path));
}

export function buildGraph(units) {
  const byPath = new Map(units.map((unit) => [unit.path, unit]));
  const byName = new Map();
  for (const unit of units) for (const exported of unit.exports) byName.set(exported.name, unit);

  const edgeMap = new Map();
  const addEdge = (from, to, kind) => {
    if (!from || !to || from === to) return;
    const key = `${from}|${to}`;
    const current = edgeMap.get(key);
    if (!current || EDGE_PRIORITY[kind] > EDGE_PRIORITY[current.kind]) {
      edgeMap.set(key, { from, to, kind });
    }
  };

  for (const unit of units) {
    for (const imported of unit.imports) {
      const resolved = resolveSpecifier(unit.path, imported.source);
      const target = resolved ? byPath.get(resolved) : null;
      if (target) addEdge(unit.path, target.path, 'usa');
    }
    for (const name of unit.injects) {
      const target = byName.get(name);
      if (target) addEdge(unit.path, target.path, 'inyecta');
    }
    for (const name of unit.componentImports) {
      const target = byName.get(name);
      if (target && ['componente', 'pipe', 'directiva'].includes(target.kind)) {
        addEdge(unit.path, target.path, 'renderiza');
      }
    }
    for (const route of unit.routes) {
      if (route.componentSource) {
        const resolved = resolveSpecifier(unit.path, route.componentSource);
        const target = resolved ? byPath.get(resolved) : null;
        if (target) addEdge(unit.path, target.path, 'enruta');
      }
      for (const guard of route.guards) {
        const target = byName.get(guard);
        if (target) addEdge(unit.path, target.path, 'usa');
      }
    }
  }

  const edges = [...edgeMap.values()].sort(
    (a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to),
  );
  const deps = new Map();
  const usedBy = new Map();
  for (const edge of edges) {
    if (!deps.has(edge.from)) deps.set(edge.from, []);
    deps.get(edge.from).push(edge);
    if (!usedBy.has(edge.to)) usedBy.set(edge.to, []);
    usedBy.get(edge.to).push(edge);
  }
  return { edges, deps, usedBy, byPath, byName };
}

export function buildMap(root = process.cwd()) {
  const units = buildUnits(root);
  const graph = buildGraph(units);
  const enriched = units.map((unit) => ({
    ...unit,
    dependsOn: (graph.deps.get(unit.path) ?? []).map((edge) => ({
      path: edge.to,
      name: graph.byPath.get(edge.to)?.name ?? basename(edge.to, '.ts'),
      kind: edge.kind,
    })),
    usedBy: (graph.usedBy.get(unit.path) ?? []).map((edge) => ({
      path: edge.from,
      name: graph.byPath.get(edge.from)?.name ?? basename(edge.from, '.ts'),
      kind: edge.kind,
    })),
  }));
  return {
    generatedAt: new Date().toISOString(),
    root,
    units: enriched,
    edges: graph.edges,
    external: externalImports(units),
  };
}

function externalImports(units) {
  const counts = new Map();
  for (const unit of units) {
    for (const imported of unit.imports) {
      if (resolveSpecifier(unit.path, imported.source)) continue;
      const key = imported.source.split('/').slice(0, 2).join('/');
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count || a.source.localeCompare(b.source));
}

function findObsidianRoot(start) {
  let dir = resolve(start);
  while (true) {
    if (existsSync(join(dir, '.obsidian'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

export function canvasPrefix(vaultPath) {
  const root = findObsidianRoot(vaultPath);
  if (!root) return '';
  const rel = relative(root, resolve(vaultPath)).split('\\').join('/');
  return rel && rel !== '.' ? `${rel}/` : '';
}

function readExistingCanvas(path) {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

function existingPositions(canvas, relayout) {
  const positions = new Map();
  if (relayout || !canvas) return positions;
  for (const node of canvas.nodes ?? []) positions.set(node.id, node);
  return positions;
}

export function edgeSides(from, to) {
  if (!from || !to) return { fromSide: 'right', toSide: 'left' };
  const fromX = from.x + from.width / 2;
  const fromY = from.y + from.height / 2;
  const toX = to.x + to.width / 2;
  const toY = to.y + to.height / 2;
  const dx = toX - fromX;
  const dy = toY - fromY;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? { fromSide: 'right', toSide: 'left' } : { fromSide: 'left', toSide: 'right' };
  }
  return dy >= 0 ? { fromSide: 'bottom', toSide: 'top' } : { fromSide: 'top', toSide: 'bottom' };
}

function orderedAreas(units) {
  const found = new Set(units.map((unit) => unit.area));
  const ordered = AREA_ORDER.filter((area) => found.has(area));
  for (const area of [...found].sort()) if (!ordered.includes(area)) ordered.push(area);
  return ordered;
}

function groupBox(areaNodes) {
  if (!areaNodes.length) return null;
  const minX = Math.min(...areaNodes.map((node) => node.x)) - GROUP_PAD;
  const minY = Math.min(...areaNodes.map((node) => node.y)) - GROUP_PAD - 32;
  const maxX = Math.max(...areaNodes.map((node) => node.x + node.width)) + GROUP_PAD;
  const maxY = Math.max(...areaNodes.map((node) => node.y + node.height)) + GROUP_PAD;
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function areaLabel(area) {
  return AREA_LABELS[area] ?? area;
}

function areaColor(area) {
  return AREA_COLORS[area] ?? '#868E96';
}

export function buildDependencyCanvas(
  map,
  existing = null,
  { relayout = false, prefix = '' } = {},
) {
  const units = map.units;
  const positions = existingPositions(existing, relayout);
  const areas = orderedAreas(units);
  const nodes = [];

  areas.forEach((area, column) => {
    const colX = column * (NODE_WIDTH + COL_GAP);
    const areaUnits = units.filter((unit) => unit.area === area);
    const existingArea = areaUnits.filter((unit) => positions.has(unit.id));
    const maxBottom = existingArea.length
      ? Math.max(...existingArea.map((unit) => positions.get(unit.id).y + NODE_HEIGHT))
      : ORIGIN_Y - ROW_GAP;
    let nextY = maxBottom + ROW_GAP;
    const areaNodes = [];

    for (const unit of areaUnits) {
      const kept = positions.get(unit.id);
      const file = `${prefix}${unit.notePath}`;
      const node = kept
        ? { ...kept, id: unit.id, type: 'file', file }
        : {
            id: unit.id,
            type: 'file',
            file,
            x: colX,
            y: nextY,
            width: NODE_WIDTH,
            height: NODE_HEIGHT,
          };
      if (!kept) nextY += NODE_HEIGHT + ROW_GAP;
      nodes.push(node);
      areaNodes.push(node);
    }

    const box = groupBox(areaNodes);
    if (box) {
      nodes.unshift({
        id: `g_${hashOf(area).slice(0, 16)}`,
        type: 'group',
        label: areaLabel(area),
        color: areaColor(area),
        ...box,
      });
    }
  });

  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const edges = [];
  for (const edge of map.edges) {
    const from = map.units.find((unit) => unit.path === edge.from)?.id;
    const to = map.units.find((unit) => unit.path === edge.to)?.id;
    if (!from || !to || !nodeById.has(from) || !nodeById.has(to)) continue;
    edges.push({
      id: `e_${hashOf(`${from}>${to}:${edge.kind}`).slice(0, 16)}`,
      fromNode: from,
      toNode: to,
      ...edgeSides(nodeById.get(from), nodeById.get(to)),
      color: EDGE_COLORS[edge.kind],
      label: edge.kind,
    });
  }

  return { nodes, edges };
}

const OVERVIEW_NODES = [
  ['app.config.ts', 0, 0],
  ['app.ts', 0, 140],
  ['app.routes.ts', 0, 280],
  ['app.config.server.ts', 0, 420],
  ['Flujos/arranque.md', 420, 0],
  ['Flujos/navegacion.md', 420, 140],
  ['Flujos/i18n.md', 420, 280],
  ['Flujos/seo.md', 420, 420],
  ['startup.service.ts', 840, 0],
  ['migration.service.ts', 840, 140],
  ['storage.service.ts', 840, 280],
  ['catalog.store.ts', 1260, 0],
  ['catalog.repository.ts', 1260, 140],
  ['user-data.repository.ts', 1260, 280],
  ['seo.service.ts', 1260, 420],
  ['language.service.ts', 1260, 560],
  ['catalog.guard.ts', 1680, 0],
  ['home-page.ts', 1680, 140],
  ['game-page.ts', 1680, 280],
  ['expansion-page.ts', 1680, 420],
  ['Flujos/guardado.md', 840, 420],
  ['Flujos/migracion.md', 840, 560],
  ['Flujos/precios.md', 1680, 560],
];

const OVERVIEW_EDGES = [
  ['app.config.ts', 'startup.service.ts', 'usa'],
  ['app.config.ts', 'language.service.ts', 'usa'],
  ['app.ts', 'catalog.store.ts', 'usa'],
  ['app.ts', 'language.service.ts', 'usa'],
  ['app.routes.ts', 'catalog.guard.ts', 'usa'],
  ['app.routes.ts', 'home-page.ts', 'enruta'],
  ['app.routes.ts', 'game-page.ts', 'enruta'],
  ['app.routes.ts', 'expansion-page.ts', 'enruta'],
  ['startup.service.ts', 'migration.service.ts', 'inyecta'],
  ['migration.service.ts', 'storage.service.ts', 'inyecta'],
  ['catalog.store.ts', 'catalog.repository.ts', 'inyecta'],
  ['catalog.store.ts', 'user-data.repository.ts', 'inyecta'],
  ['user-data.repository.ts', 'storage.service.ts', 'inyecta'],
  ['home-page.ts', 'catalog.store.ts', 'inyecta'],
  ['game-page.ts', 'catalog.store.ts', 'inyecta'],
  ['expansion-page.ts', 'catalog.store.ts', 'inyecta'],
  ['Flujos/arranque.md', 'app.config.ts', 'usa'],
  ['Flujos/navegacion.md', 'app.routes.ts', 'usa'],
  ['Flujos/i18n.md', 'language.service.ts', 'usa'],
  ['Flujos/seo.md', 'seo.service.ts', 'usa'],
  ['Flujos/guardado.md', 'storage.service.ts', 'usa'],
  ['Flujos/migracion.md', 'migration.service.ts', 'usa'],
  ['Flujos/precios.md', 'catalog.store.ts', 'usa'],
];

function overviewFile(entry, unitsByName) {
  const [name, x, y] = entry;
  if (name.endsWith('.md'))
    return { id: `ov_${hashOf(name).slice(0, 16)}`, file: `${CODE_DIR}/${name}`, x, y };
  const unit = unitsByName.get(name.replace(/\.ts$/, ''));
  if (!unit) return null;
  return { id: unit.id, file: unit.notePath, x, y };
}

export function buildOverviewCanvas(map, existing = null, { relayout = false, prefix = '' } = {}) {
  const unitsByName = new Map(map.units.map((unit) => [unit.name, unit]));
  const positions = existingPositions(existing, relayout);
  const nodes = [];
  for (const entry of OVERVIEW_NODES) {
    const built = overviewFile(entry, unitsByName);
    if (!built) continue;
    const kept = positions.get(built.id);
    nodes.push({
      ...(kept ?? {}),
      id: built.id,
      type: 'file',
      file: `${prefix}${built.file}`,
      x: kept?.x ?? built.x,
      y: kept?.y ?? built.y,
      width: kept?.width ?? NODE_WIDTH,
      height: kept?.height ?? NODE_HEIGHT,
    });
  }
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const edges = [];
  for (const [fromName, toName, kind] of OVERVIEW_EDGES) {
    const fromUnit = fromName.endsWith('.md')
      ? { id: `ov_${hashOf(fromName).slice(0, 16)}` }
      : unitsByName.get(fromName.replace(/\.ts$/, ''));
    const toUnit = toName.endsWith('.md')
      ? { id: `ov_${hashOf(toName).slice(0, 16)}` }
      : unitsByName.get(toName.replace(/\.ts$/, ''));
    if (!fromUnit || !toUnit || !nodeById.has(fromUnit.id) || !nodeById.has(toUnit.id)) continue;
    edges.push({
      id: `e_${hashOf(`${fromUnit.id}>${toUnit.id}:${kind}`).slice(0, 16)}`,
      fromNode: fromUnit.id,
      toNode: toUnit.id,
      ...edgeSides(nodeById.get(fromUnit.id), nodeById.get(toUnit.id)),
      color: EDGE_COLORS[kind],
      label: kind,
    });
  }
  return { nodes, edges };
}

const today = () => new Date().toISOString().slice(0, 10);

function tagsFor(unit) {
  const areaTag = unit.area.replace(/\//g, '-');
  return ['boostermath', 'codigo', areaTag, unit.kind];
}

function link(name) {
  return `[[${name}]]`;
}

function skeleton(unit) {
  const title =
    unit.exports.find((exported) => exported.kind === 'clase')?.name ??
    unit.exports[0]?.name ??
    unit.name;
  const deps = unit.dependsOn.map((dep) => `- ${dep.kind}: ${link(dep.name)}`).join('\n');
  const usedBy = unit.usedBy.map((item) => `- ${item.kind}: ${link(item.name)}`).join('\n');
  const api = unit.exports
    .map((exported) => `| \`${exported.name}\` | ${exported.kind} | pendiente |`)
    .join('\n');
  return `---
tags:
${tagsFor(unit)
  .map((tag) => `  - ${tag}`)
  .join('\n')}
source: ${unit.path}
kind: ${unit.kind}
capa: ${unit.capa}
area: ${unit.area}
source_hash: ${unit.hash}
estado: borrador
actualizado: ${today()}
---

# ${title} — \`${unit.name}.ts\`

<!-- auto:start -->
> [!abstract] Qué hace
> pendiente de completar.

## Rol en la arquitectura
pendiente de completar.

## API pública
| Miembro | Tipo | Qué hace |
| --- | --- | --- |
${api || '| — | — | — |'}

## Dependencias
${deps || '- Sin dependencias internas.'}

## Quién la usa
${usedBy || '- Sin consumidores internos.'}

## Recorrido del código
pendiente de completar.

## Estados y errores
pendiente de completar.

## Tests
- pendiente de completar.

## Ver también
- [[00 - Guia de codigo]]
<!-- auto:end -->

## Notas manuales
<!-- /esquema no toca esta sección. -->
`;
}

export function scaffoldNotes(map, vaultPath, { overwrite = false } = {}) {
  const created = [];
  for (const unit of map.units) {
    const target = join(vaultPath, unit.notePath);
    if (existsSync(target) && !overwrite) continue;
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, skeleton(unit));
    created.push(unit.notePath);
  }
  return created;
}

export function writeMap(map, vaultPath) {
  const target = join(vaultPath, CODE_DIR, '.code-map', 'map.json');
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(map, null, 2)}\n`);
  return target;
}

export function writeCanvas(vaultPath, name, canvas) {
  const target = join(vaultPath, CODE_DIR, name);
  const content = `${JSON.stringify(canvas, null, 2)}\n`;
  mkdirSync(dirname(target), { recursive: true });
  if (existsSync(target) && readFileSync(target, 'utf8') === content) return target;
  writeFileSync(target, content);
  return target;
}

function noteFiles(dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...noteFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full);
  }
  return files;
}

export function validateVault(vaultPath) {
  const obsidianRoot = findObsidianRoot(vaultPath) ?? resolve(vaultPath);
  const codeRoot = join(vaultPath, CODE_DIR);
  const notes = noteFiles(codeRoot);
  const relNotes = notes.map((file) => relative(vaultPath, file).split('\\').join('/'));
  const allFiles = walk(vaultPath)
    .filter((file) => /\.(md|canvas)$/.test(file) && !file.includes('/.obsidian/'))
    .map((file) => relative(vaultPath, file).split('\\').join('/'));
  const names = new Set();
  for (const file of allFiles) {
    names.add(basename(file));
    names.add(basename(file, extname(file)));
  }
  const paths = new Set(allFiles.map((file) => file.replace(/\.(md|canvas)$/, '')));
  const missingLinks = [];
  for (const file of notes) {
    const text = readFileSync(file, 'utf8');
    const rel = relative(vaultPath, file).split('\\').join('/');
    for (const match of text.matchAll(/\[\[([^\]]+)\]\]/g)) {
      const target = match[1].split('|')[0].split('#')[0].trim();
      if (!target) continue;
      if (names.has(target) || paths.has(target) || names.has(basename(target))) continue;
      missingLinks.push({ note: rel, target });
    }
  }

  const missingCanvasRefs = [];
  for (const name of ['Mapa del proyecto.canvas', 'Mapa de dependencias.canvas']) {
    const file = join(codeRoot, name);
    if (!existsSync(file)) continue;
    try {
      const canvas = JSON.parse(readFileSync(file, 'utf8'));
      for (const node of canvas.nodes ?? []) {
        if (node.type !== 'file' || !node.file) continue;
        if (!existsSync(join(obsidianRoot, node.file))) {
          missingCanvasRefs.push({ canvas: name, file: node.file });
        }
      }
    } catch {
      missingCanvasRefs.push({ canvas: name, file: '(JSON inválido)' });
    }
  }

  const drafts = relNotes.filter((file) => {
    const text = readFileSync(join(vaultPath, file), 'utf8');
    return /^estado:\s*borrador$/m.test(text);
  });

  return { notes: relNotes.length, missingLinks, missingCanvasRefs, drafts };
}

function readFlag(args, name) {
  const withEquals = args.find((arg) => arg.startsWith(`--${name}=`));
  if (withEquals) return withEquals.slice(name.length + 3);
  const index = args.indexOf(`--${name}`);
  if (index !== -1 && args[index + 1] && !args[index + 1].startsWith('--')) return args[index + 1];
  return undefined;
}

export function main(argv = process.argv.slice(2)) {
  const root = readFlag(argv, 'root') ?? process.cwd();
  const vaultPath = readFlag(argv, 'vault') ?? DEFAULT_VAULT;
  const relayout = argv.includes('--relayout');
  const dryRun = argv.includes('--dry-run');
  const noCanvas = argv.includes('--no-canvas');
  const scaffold = argv.includes('--scaffold');
  const validate = argv.includes('--validate');
  const json = argv.includes('--json');

  const map = buildMap(root);
  if (json) {
    process.stdout.write(`${JSON.stringify(map, null, 2)}\n`);
    return map;
  }

  const results = { units: map.units.length, edges: map.edges.length, writes: [] };
  if (!vaultPath || !existsSync(vaultPath)) {
    results.skipped =
      'Sin vault: define BOOSTERMATH_VAULT o pasa --vault con una carpeta que exista.';
    process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
    return results;
  }
  if (!dryRun) {
    results.writes.push(writeMap(map, vaultPath));
    if (!noCanvas) {
      const prefix = canvasPrefix(vaultPath);
      const depExisting = readExistingCanvas(
        join(vaultPath, CODE_DIR, 'Mapa de dependencias.canvas'),
      );
      const overviewExisting = readExistingCanvas(
        join(vaultPath, CODE_DIR, 'Mapa del proyecto.canvas'),
      );
      results.writes.push(
        writeCanvas(
          vaultPath,
          'Mapa de dependencias.canvas',
          buildDependencyCanvas(map, depExisting, { relayout, prefix }),
        ),
        writeCanvas(
          vaultPath,
          'Mapa del proyecto.canvas',
          buildOverviewCanvas(map, overviewExisting, { relayout, prefix }),
        ),
      );
    }
    if (scaffold) results.created = scaffoldNotes(map, vaultPath);
  }

  if (validate) results.validation = validateVault(vaultPath);
  process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
  return results;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main();
}
