import { defineConfig } from "oxfmt";

export default defineConfig({
  singleQuote: false,
  arrowParens: "always",
  bracketSameLine: false,
  bracketSpacing: true,
  jsxSingleQuote: false,
  printWidth: 160,
  quoteProps: "as-needed",
  semi: true,
  tabWidth: 2,
  trailingComma: "es5",
  useTabs: false,
  // Keep `package.json` keys in the order they were written in
  sortPackageJson: false,
  sortImports: {
    customGroups: [
      {
        groupName: "styles",
        elementNamePattern: ["@/styles", "@/styles/**"],
      },
    ],
    groups: ["styles", ["builtin", "external"], "internal", ["parent", "sibling", "index"], "unknown"],
    internalPattern: ["@/"],
    ignoreCase: false,
    sortSideEffects: true,
  },
  sortTailwindcss: {
    // Tailwind v4 is configured in CSS, so this is where custom theme values are read from
    stylesheet: "./src/styles/global.css",
    functions: ["mergeClassNames"],
  },
  overrides: [
    {
      // VS Code snippets are JSON with comments, which doesn't officially allow trailing commas
      files: ["*.code-snippets"],
      options: {
        trailingComma: "none",
      },
    },
  ],
  // Files ignored by `.gitignore` are skipped automatically
  ignorePatterns: [".next", ".github", "src/paths/**"],
});
