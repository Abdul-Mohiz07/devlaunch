import js from '@eslint/js';
import globals from 'globals';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/node_modules/', '**/dist/', '**/assets/', '**/dist-installer/', '**/installer-stage/', 'apps/desktop/', 'docs/curriculum/source/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      // The web app's API types are still loose. Tightening them is planned separately.
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  { files: ['**/*.{js,mjs,cjs}', 'apps/server/**/*.ts'], languageOptions: { globals: globals.node } },
  { files: ['**/*.cjs'], rules: { '@typescript-eslint/no-require-imports': 'off' } },
  {
    files: ['apps/web/**/*.tsx'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'jsx-a11y': jsxA11y },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      'react-hooks/rules-of-hooks': 'error',
      // Pages load their data once when they open
      'react-hooks/exhaustive-deps': 'off',
      // Scrollable logs must be reachable with the keyboard
      'jsx-a11y/no-noninteractive-tabindex': ['error', { roles: ['log'], tags: [] }],
      // Focus moves into a dialog that the user just opened
      'jsx-a11y/no-autofocus': 'off',
    },
  }
);
