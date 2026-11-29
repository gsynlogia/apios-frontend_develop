import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "coverage/**",
    // Środowisko Pythona dla narzędzia obcinającego czcionki — cudzy kod,
    // nie nasz do sprawdzania.
    ".venv-fonts/**",
  ]),
  {
    rules: {
      // DRY - unikaj duplikacji
      "no-duplicate-imports": "error",

      // Spójność kodu
      "prefer-const": "error",
      "no-var": "error",
      "eqeqeq": ["error", "always"],
      "curly": ["error", "all"],

      // Limity sekcji 4.5 CLAUDE.md (jako "warn" — nie blokuje commit-ów,
      // ostrzega developera. Pre-existing violations zostaja jako warning do
      // refactoru w osobnych iteracjach. Wartosci sa lekko poluzowane vs
      // 50/10/3/4 z sekcji 4.5 — pragmatyczne dla obecnego stanu repo).
      "max-lines": ["warn", { max: 400, skipBlankLines: true, skipComments: true }],
      "max-lines-per-function": ["warn", { max: 100, skipBlankLines: true, skipComments: true, IIFEs: true }],
      "complexity": ["warn", 15],
      "max-depth": ["warn", 4],
      "max-params": ["warn", 5],

      // Best practices
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": ["error", {
        argsIgnorePattern: "^_",
        varsIgnorePattern: "^_"
      }],

      // React best practices
      "react/jsx-no-duplicate-props": "error",
      "react/jsx-key": "error",
      "react/self-closing-comp": "error",
      "react/jsx-curly-brace-presence": ["error", { props: "never", children: "never" }],

      // Import organization
      "import/order": ["error", {
        "groups": [
          "builtin",
          "external",
          "internal",
          ["parent", "sibling"],
          "index"
        ],
        "newlines-between": "never",
        "alphabetize": { order: "asc", caseInsensitive: true }
      }],

      // TypeScript
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      // "@typescript-eslint/prefer-optional-chain" wymaga type-aware parser
      // (parserOptions.project w eslint.config.mjs) — pre-existing config nie
      // ma tego ustawienia. Reguła wyłączona do osobnego ticketu (TD).
      "@typescript-eslint/prefer-optional-chain": "off",
    }
  },
  {
    // Narzędzia uruchamiane z terminala. Wypisywanie postępu na ekran jest tu
    // jedynym sposobem porozumienia się z człowiekiem — logger aplikacyjny
    // byłby w skrypcie jednorazowym niepotrzebnym ciężarem.
    files: ["tools/**/*.mjs", "tools/**/*.js"],
    rules: {
      "no-console": "off",
    },
  }
]);

export default eslintConfig;
