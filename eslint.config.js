import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import eslintConfigPrettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import globals from 'globals'
import tseslint from 'typescript-eslint'

import awaitResult from './eslint-rules/await-result.js'
import compactObjects from './eslint-rules/compact-objects.js'
import namedArguments from './eslint-rules/named-arguments.js'

const prismaImportPattern = /(^|\/)(@ft\/prisma|@prisma|prisma|\.prisma\/client)(\/|$)/
const prismaImportMessage = 'Use @ft/repo for database access.'

export default tseslint.config(
  { ignores: ['**/dist', '**/node_modules', 'prisma/generated'] },
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    extends: [tseslint.configs.base],
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ['prisma/prisma.config.ts'] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/promise-function-async': 'error',
      '@typescript-eslint/return-await': ['error', 'always'],
      'local/await-result': 'error',
    },
  },
  {
    // Covers every React frontend (apps/frontend-*) plus the shared UI kit.
    files: ['apps/frontend-*/**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: { ecmaVersion: 2023, globals: globals.browser },
  },
  {
    files: ['apps/backend-*/**/*.ts', 'prisma/src/**/*.ts', 'repo/**/*.ts', 'lib/**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.node,
      // Preserve runtime imports referenced by NestJS decorator metadata.
      parserOptions: { experimentalDecorators: true, emitDecoratorMetadata: true },
    },
  },
  {
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    ignores: ['repo/**', 'prisma/src/**', 'prisma/prisma.config.ts'],
    extends: [tseslint.configs.base],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [{ regex: prismaImportPattern.source, message: prismaImportMessage }] },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: `:matches(ImportExpression, TSImportType)[source.value=${prismaImportPattern}]`,
          message: prismaImportMessage,
        },
        {
          selector: `CallExpression[callee.name="require"][arguments.0.value=${prismaImportPattern}]`,
          message: prismaImportMessage,
        },
      ],
    },
  },
  eslintConfigPrettier,
  {
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    extends: [tseslint.configs.base],
    plugins: {
      '@stylistic': stylistic,
      local: {
        rules: {
          'await-result': awaitResult,
          'compact-objects': compactObjects,
          'named-arguments': namedArguments,
        },
      },
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      'local/compact-objects': 'error',
      'local/named-arguments': 'error',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-console': 'off',
      curly: ['error', 'all'],
      'simple-import-sort/imports': [
        'error',
        { groups: [['^\\u0000'], ['^node:'], ['^@?\\w'], ['^@ft/'], ['^'], ['^\\.']] },
      ],
      'simple-import-sort/exports': 'error',
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: 'block-like', next: '*' },
        { blankLine: 'always', prev: '*', next: 'block-like' },
      ],
    },
  },
)
