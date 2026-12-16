# Hooks

Hooks folder contains custom React hooks.

## Folder structure

Hooks files go into the top level `/hooks` folder without creating specific folders for each hook.

```
└── hooks/
    ├── use-sorting.tsx
    ├── use-window-width.ts
    └── ...
```

## Requirements

Hooks should be named starting with "use". This is a common React convention and basic React hooks follow this (e.g. useState, useEffect, useRef etc.).

One custom hook should be present per file.

## Creating a hook

Name the file in kebab-case (`use-custom-hook-name.ts`) and name the hook inside it using camelCase (`useCustomHookName`). Hooks are exported as named exports.

```ts
// `use-custom-hook-name.ts`
type UseCustomHookNameOptions = {
  property: string;
};

export const useCustomHookName = ({ property }: UseCustomHookNameOptions) => {
  // Implementation details would go here
  return property;
};
```

## Component specific hooks

If you want to create a custom hook that is specific to a component (e.g. usePagination, useModal, useWizard), place that in the same folder where the component is located for better co-location of code related to same "domain". Name the file `component-name-hook`.

```
└── components/
    ├── pagination.tsx
    └── pagination-hook.ts
```
