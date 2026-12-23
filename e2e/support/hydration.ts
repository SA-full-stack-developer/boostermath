import { Page } from '@playwright/test';
import { readdirSync } from 'node:fs';

export const HYDRATION_DIR = 'dist/hydration/browser';
export const HYDRATION_PORT = 4310;

const HYDRATION_ERROR = /NG05\d\d/;

export const prerenderedRoutes = () =>
  readdirSync(HYDRATION_DIR, { recursive: true, encoding: 'utf8' })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => file === 'index.html' || file.endsWith('/index.html'))
    .map((file) => `/${file.slice(0, -'index.html'.length)}`)
    .sort();

export const collectHydrationErrors = (page: Page) => {
  const errors: string[] = [];
  const keep = (text: string) => HYDRATION_ERROR.test(text) && errors.push(text);
  page.on('console', (message) => keep(message.text()));
  page.on('pageerror', (error) => keep(error.message));
  return errors;
};

export const blockExternalRequests = (page: Page) =>
  page.route(
    (url) => url.port !== String(HYDRATION_PORT),
    (route) => route.abort(),
  );
