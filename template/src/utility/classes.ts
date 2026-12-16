// oxlint-disable-next-line no-restricted-imports -- `mergeClassNames` is built here, so this is the only place that is allowed to use `clsx` directly
import clsx, { type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Here we define a custom tailwind-merge config so that `mergeClassNames` can properly merge our custom Tailwind theme classes. Make sure to update this config when adding new values to the custom Tailwind theme (`@theme` block in `src/styles/global.css`).
// Source: https://github.com/dcastil/tailwind-merge/blob/v3.7.3/docs/recipes.md
const customTwMerge = extendTailwindMerge({
  override: {},
});

export const mergeClassNames = (...args: ClassValue[]): string => {
  return customTwMerge(clsx(args));
};
