import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import eslintConfigPrettier from 'eslint-config-prettier'

const prismaImportPattern =
  /(^|\/)(@ft\/prisma|@prisma\/.+|packages\/prisma|generated\/prisma|\.prisma\/client)(\/|$)|^prisma(\/|$)/
const prismaImportMessage = 'Use @ft/repo for database access.'

export default tseslint.config(
  { ignores: ['**/dist', '**/node_modules'] },
  {
    // Covers every React frontend (apps/frontend-*) plus the shared UI kit.
    files: ['apps/frontend-*/**/*.{ts,tsx}', 'packages/ui/**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
  },
  {
    files: ['apps/backend-*/**/*.ts', 'packages/prisma/src/**/*.ts', 'repo/**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.node,
    },
  },
  {
    files: ['apps/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    extends: [tseslint.configs.base],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: prismaImportPattern.source,
              message: prismaImportMessage,
            },
          ],
        },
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
)
