# Components

This folder should contain common, more shared components. So your typical buttons, form elements, loaders etc. should go here since they really aren't "domain specific" (don't belong in modules).

These should be the more common building blocks and them modules should have more "domain specific" components.

## Folder structure

Component files go into the top level `/components` folder without creating specific folders for each component. We do this because most of the time components have a single file and adding additional nesting just makes the folder structure more complex.

If you have multiple components that are tied to similar things, feel free to prefix them (e.g. input.ts, input-numeric.ts, input-password.ts).

```
└── components/
    ├── button.tsx
    ├── checkbox.tsx
    ├── documents-list.tsx
    ├── input.tsx
    ├── input-numeric.tsx
    ├── typography.tsx
    └── ...
```

## Creating a component

Name the file in kebab-case (`my-component-name.tsx`) and name the component inside it using PascalCase (`MyComponentName`) as you would usually name a React component. Components are exported as named exports, default exports are only used where Next.js requires them.

```tsx
// `my-component-name.tsx`
type MyComponentNameProps = {
  title: string;
};

export const MyComponentName = ({ title }: MyComponentNameProps) => {
  return <div>{title}</div>;
};
```

### Icon component

Since this component is a bit special and dependant on custom SVG sprite generator, it's handled as a special case and is created by that generator.

Refer to documentation in `/src/icons` folder for more details on how to create a dedicated Icon component.

### Modal manager

To set up [nice-modal-react](https://github.com/eBay/nice-modal-react) as a modal manager, first install it:

```bash
npm install @ebay/nice-modal-react
```

Then create these two helper files inside `/src/components/modal` folder.

```ts
// `register-modal-dialog.ts`
import { create as createModal, type NiceModalHocProps } from "@ebay/nice-modal-react";
import type { ComponentType, FC } from "react";

// Replace this with props that every modal dialog in this project has to accept (e.g. `{ title: string }`). Leave it as `object` if there are no such props.
type BaseModalProps = object;

/**
 * Function used to register modal dialogs for usage inside the app. This function allows modal dialogs to be used with `useModalDialog` hook after they have been registered.
 *
 * `useModalDialog` should only be used inside modal components directly and in custom hook that is created for each modal.
 */
export const registerModalDialog = createModal as <P extends BaseModalProps>(Comp: ComponentType<P>) => FC<P & NiceModalHocProps>;
```

```ts
// `use-modal-dialog.ts`
import { type NiceModalHandler, useModal } from "@ebay/nice-modal-react";
import type { ComponentProps, FC, JSX, JSXElementConstructor } from "react";

// oxlint-disable-next-line typescript/no-explicit-any -- `any` is required here to accept modal components with any props
type AnyModalComponent = FC<any>;

// oxlint-disable-next-line typescript/no-explicit-any -- `any` is required here to accept modal components with any props
type NiceModalArgs<T> = T extends keyof JSX.IntrinsicElements | JSXElementConstructor<any> ? Omit<ComponentProps<T>, "id"> : Record<string, unknown>;

type ModalDialogMethods<T> = {
  closeModal: NiceModalHandler<T>["remove"];
  modalId: NiceModalHandler<T>["id"];
  showModal: NiceModalHandler<T>["show"];
  updateModal: NiceModalHandler<T>["show"];
  isModalVisible: NiceModalHandler<T>["visible"];
};

type ModalDialogResult<T, TRemainingProps> = ModalDialogMethods<T> & {
  showModal: Partial<TRemainingProps> extends TRemainingProps ? (args?: TRemainingProps) => Promise<unknown> : (args: TRemainingProps) => Promise<unknown>;
};

export type CustomModalHookArguments<T> = Partial<T>;

/**
 * Hook that allows registered modal lifecycle to be controlled.
 */
export function useModalDialog<
  T extends AnyModalComponent,
  TComponentProps extends NiceModalArgs<T>,
  TPreparedProps extends Partial<TComponentProps> = {} | TComponentProps,
  TRemainingProps = Omit<TComponentProps, keyof TPreparedProps> & Partial<TComponentProps>,
>(modal: T, args?: TPreparedProps): ModalDialogResult<T, TRemainingProps> {
  const modalDialog = useModal(modal, args);

  return {
    // We use .remove to hide the modal because that unmounts the modal completely
    // Useful if there is a form inside the modal so that re-opening the modal resets it properly because it counts as first render again
    closeModal: modalDialog.remove,
    modalId: modalDialog.id,
    showModal: modalDialog.show as ModalDialogResult<T, TRemainingProps>["showModal"],
    updateModal: modalDialog.show as ReturnType<typeof useModal>["show"],
    isModalVisible: modalDialog.visible,
  };
}
```

Make sure to wrap the app inside `NiceModal.Provider` after in order to be able to use modal manager https://github.com/eBay/nice-modal-react#embed-your-application-with-nicemodalprovider

> Actual UI Modal implementation has to be handled separately. This just creates certain Modal helpers.
