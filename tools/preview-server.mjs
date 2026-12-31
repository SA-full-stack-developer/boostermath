import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const BUILD = fileURLToPath(new URL('../dist/boostermath/browser', import.meta.url));
const CONTENT_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

const kindOf = (path) => {
  const stats = statSync(path, { throwIfNoEntry: false });
  if (stats?.isFile()) return 'file';
  return stats?.isDirectory() ? 'directory' : 'missing';
};

const send = (response, status, path) => {
  response.writeHead(status, {
    'content-type': CONTENT_TYPES[extname(path)] ?? 'application/octet-stream',
    'content-length': statSync(path).size,
  });
  createReadStream(path).pipe(response);
};

const decodePath = (url) => {
  try {
    const path = decodeURIComponent(url.split('?')[0]);
    return path.includes('\0') ? null : path;
  } catch {
    return null;
  }
};

export const createPreviewServer = ({ root = BUILD, fallback = 'index.csr.html' } = {}) => {
  let current = resolve(root);
  const server = createServer((request, response) => {
    const path = decodePath(request.url);
    const target = path === null ? null : join(current, path);
    if (target === null || !(target + sep).startsWith(current + sep)) {
      response.writeHead(400).end();
      return;
    }
    if (path.endsWith('/')) {
      const index = join(target, 'index.html');
      if (kindOf(index) === 'file') return send(response, 200, index);
    } else if (kindOf(target) === 'file') {
      return send(response, 200, target);
    } else if (kindOf(join(target, 'index.html')) === 'file') {
      const location = encodeURI(`/${relative(current, target).split(sep).join('/')}/`);
      response.writeHead(301, { location }).end();
      return;
    }
    const page = join(current, fallback);
    if (kindOf(page) === 'file') return send(response, 404, page);
    response.writeHead(404).end();
  });
  return Object.assign(server, {
    setRoot: (next) => {
      current = resolve(next);
    },
  });
};

const serve = (port, root = BUILD) => {
  if (kindOf(join(root, 'index.csr.html')) !== 'file') {
    console.error('No build found. Run "npm run build" first.');
    process.exit(1);
  }
  createPreviewServer({ root }).listen(port, 'localhost', () =>
    console.log(`http://localhost:${port}`),
  );
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  serve(Number(process.argv[2] ?? 4300), process.argv[3]);
}
