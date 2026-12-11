import boundaries from 'eslint-plugin-boundaries';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const toLayers = (types) => ({ to: { element: { types } } });
const fromLayer = (type) => ({ element: { type } });

export default defineConfig([
  {
    files: ['src/**/*.ts'],
    linterOptions: { noInlineConfig: true },
    languageOptions: { parser: tseslint.parser },
    plugins: { boundaries },
    settings: {
      'boundaries/elements': [
        { type: 'core', pattern: 'src/app/core' },
        { type: 'shared', pattern: 'src/app/shared' },
        { type: 'feature', pattern: 'src/app/features/*' },
        { type: 'testing', pattern: 'src/app/testing' },
        { type: 'shell', pattern: 'src/app' },
        { type: 'shell', pattern: 'src' },
      ],
      'boundaries/dependency-nodes': ['import', 'export', 'dynamic-import'],
      'import/resolver': { typescript: { project: 'tsconfig.json' } },
    },
    rules: {
      'boundaries/no-unknown-files': 'error',
      'boundaries/no-unknown-dependencies': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: fromLayer('shell'),
              allow: toLayers(['shell', 'feature', 'shared', 'core', 'testing']),
            },
            { from: fromLayer('feature'), allow: toLayers(['shared', 'core', 'testing']) },
            { from: fromLayer('shared'), allow: toLayers(['shared', 'core', 'testing']) },
            { from: fromLayer('core'), allow: toLayers(['core', 'testing']) },
            { from: fromLayer('testing'), allow: toLayers(['testing', 'core', 'shared']) },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/**/*.spec.ts', 'src/app/testing/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['@testing/*', '**/testing/*'] }],
    },
  },
]);
