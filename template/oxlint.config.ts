import { defineConfig } from "oxlint";

export default defineConfig({
  plugins: ["eslint", "import", "nextjs", "react", "typescript", "unicorn"],
  categories: {
    correctness: "error",
  },
  options: {
    reportUnusedDisableDirectives: "error",
  },
  ignorePatterns: [".next/**", "src/api/api-generated.ts", "src/paths/*.ts"],
  rules: {
    // Prevents accidental double imports that might sometime occur with auto import or with AI agents
    "no-duplicate-imports": "error",
    "no-useless-rename": [
      "error",
      {
        ignoreDestructuring: false,
        ignoreImport: false,
        ignoreExport: false,
      },
    ],
    "object-shorthand": ["error", "properties"],
    "eslint/no-constant-binary-expression": "error",
    "no-console": [
      "error",
      {
        // Only console.error and console.warn are allowed.
        allow: ["error", "warn"],
      },
    ],
    curly: ["error", "all"],
    "eslint/no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "classnames",
            message: "Using 'classnames' module directly is not allowed. Use 'mergeClassNames' instead because it works with Tailwind.",
          },
          {
            name: "clsx",
            message: "Using 'clsx' module directly is not allowed. Use 'mergeClassNames' instead because it works with Tailwind.",
          },
        ],
      },
    ],
    "typescript/no-unused-vars": [
      "error",
      {
        // Allow unused variables with _ prefix (e.g. _index). Useful for callback function where positional arguments must be used, but maybe only second or third argument is of interest to you.
        argsIgnorePattern: "^_",
        varsIgnorePattern: "^_",
        caughtErrorsIgnorePattern: "^_",
      },
    ],
    "typescript/no-explicit-any": "error",
    // Always require boolean props to have explicit true/false value. <MyComponent isBad /> vs <MyComponent isGood={true} />
    "react/jsx-boolean-value": ["error", "always"],
    // Missing dependency array values for React hooks can lead to bugs so make sure to always error out on this
    "react/exhaustive-deps": "error",
    "react/rules-of-hooks": "error",
    "react/jsx-curly-brace-presence": [
      "error",
      {
        props: "never",
        children: "never",
        propElementValues: "always",
      },
    ],
    "react/react-in-jsx-scope": "off",
    "react/display-name": "off",
    "react/no-unescaped-entities": "off",
    // False positives on compound components (e.g. <Table.Header /> rendered inside Table is treated as recursion)
    "oxc/only-used-in-recursion": "off",
    // Files and folders are named in kebab-case (e.g. `input-numeric.tsx`, `use-window-width.ts`)
    "unicorn/filename-case": ["error", { case: "kebabCase" }],
  },
});
