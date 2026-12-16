// Size and shape rules for code small local models can handle (Bryson 2026-12-14: "there's got to be some linting
// rules against massive functions"). Source of truth: altbryson.com/tools/lint/; copied to each repo root.
// Only size/shape rules, no style rules. Existing violations are frozen in eslint-suppressions.json (ESLint bulk
// suppressions): new or grown violations fail; fixing one lets you prune it with `--prune-suppressions`.
// Run: npx --yes eslint@9 .     (GitHub Actions: .github/workflows/lint.yml)
export default [
  {
    ignores: ['**/node_modules/**', '**/lib/**', '**/vendor/**', '**/*.min.js', '**/dist/**', '**/archive/**',
      '**/backup20*/**', '**/data/**', 'public/etc/fs.js', '**/three*.js', '**/leaflet*.js', '**/firebase-ui*.js',
      '**/firebase/firebase-*.js'],
  },
  {
    files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script' },
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    rules: {
      'max-lines': ['error', { max: 400 }],
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true, IIFEs: true }],
      complexity: ['error', 15],
      'max-depth': ['error', 4],
      'max-params': ['error', 5],
      'max-nested-callbacks': ['error', 4],
      // Bryson 2026-12-15: short lines so small local models (Qwen) can edit them. Old lines: eslint-suppressions.json.
      'max-len': ['error', { code: 160, ignoreUrls: true, ignoreRegExpLiterals: true }],
    },
  },
  { files: ['**/*.mjs'], languageOptions: { sourceType: 'module' } },
];
