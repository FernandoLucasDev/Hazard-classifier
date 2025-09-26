module.exports = {
    root: true,
    env: { node: true, es2022: true },
    parser: "@typescript-eslint/parser",
    parserOptions: { ecmaVersion: 2022, sourceType: "module" },
    plugins: ["@typescript-eslint", "import"],
    extends: ["eslint:recommended", "plugin:@typescript-eslint/recommended", "plugin:import/errors", "plugin:import/warnings", "plugin:import/typescript", "prettier"],
    rules: {
      "import/order": ["error", { "groups": ["builtin", "external", "internal"], "alphabetize": { "order": "asc" } }],
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "no-console": "off"
    },
    settings: { "import/resolver": { typescript: {} } }
  };