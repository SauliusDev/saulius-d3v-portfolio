# Reselify Design Variants toolbar

This reference extracts Reselify's `workspace-demo.tsx`, `workspace-demo.css`, Button, Popover, and dark tokens into a reusable React toolbar. The color picker and option tiles are carried over from the source. The added `scope` prop implements the current-screen flag; omit it for the original unscoped appearance.

## Run the package

Materialize this folder with the filenames and `ui/` structure intact. Use Node 20.19+ (or 22.12+) and run `npm ci`, then `npm run dev`. The base URL shows the unscoped toolbar; `/?scoped` exercises the flag and includes an empty scope. `npm run build && npm run preview` checks production gating.

## Integrate in a React app

1. Bring in `toolbar.tsx`, `reference-color-picker.tsx`, `variant-options.tsx`, `workspace-demo.css`, `toolbar-tokens.css`, and `ui/`. Use the dependency manifest as a reference. The copied shadcn primitives wrap Base UI and expect the `render` prop and cancellable `onOpenChange` details. A Radix shadcn Popover is not a drop-in replacement.
2. In a Tailwind v4 app, include these sources in Tailwind scanning. Include `tw-animate-css` and the scoped dark token definitions. If your theme already declares the shadcn utility mappings or a `dark` custom variant, reconcile the overlapping directives instead of overriding them globally; preserve the toolbar's `[data-theme="dark"]` palette on both toolbar and portaled popovers. For exact typography, load `@fontsource-variable/inter` and apply `"Inter Variable"` to both surfaces.
3. Render one toolbar in the stable app shell under the host's development flag. Pass controlled `groups`: each has an `id`, `label`, `options`, `value`, and `onChange`. Use `kind: "data"` for a radio group. Wire `onChange` to the real screen, keep stable IDs, validate persisted selections, and keep the original as default. The toolbar persists its own flag, eye, and reference hex under `storageKey`; choose a stable app-specific prefix and pass the desired six-digit `accent`. To preserve previously saved values, keep compatible keys or migrate them in the host.
4. For multiple scopes, supply each group with its page/slide ID in `scope`, pass `{ current, label }` to the toolbar, and update `current` from the router or slide events. Groups without a scope are global. When no groups are visible, the toolbar hides the group strip and keeps its other controls. Keep the full registry available in all-groups mode. If choosing a group must navigate to its screen, do that in its `onChange`.

## Integrate in Reveal or plain HTML/Vite

Import `@fontsource-variable/inter` and `toolbar-entry.css` from the dev entry, and add Tailwind's Vite plugin. The entry omits global Preflight so slide styles are preserved. Use `mount-toolbar.tsx` to mount once into a dedicated `document.body` child outside Reveal's scaled `.slides` tree. The example below assumes `toolbarProps()` builds the props described above, and `deck` is an initialized Reveal instance:

```js
if (import.meta.env.DEV) {
  const { mountDesignVariantsToolbar } = await import("./design-variants/mount-toolbar.tsx");
  const container = document.createElement("div");
  document.body.append(container);
  const toolbar = mountDesignVariantsToolbar(container, toolbarProps());
  deck.on("slidechanged", () => toolbar.update(toolbarProps()));
}
```

Call `update` after host selection changes as well. On teardown, remove host event listeners, `unmount()` the island, then remove its container. Import the CSS and font in the same dev-only branch if the production stylesheet should exclude them. Remove the old variant bar after connecting the new one. Check for host styles overriding the portaled Popover or stealing Escape, and keep the host's presentation/export behavior wired explicitly.

## Compare before handing off

- Compare the toolbar and the **open** color picker against the running reference: 216px dark popover, 64px native swatch, compact hex input and icon-only eyedropper when supported. The browser/OS supplies the native color dialog and eyedropper chrome.
- Check variant selection, text copying, Escape/focus, persistence, app theme changes, and narrow widths. With scopes, test current-only on first use, all groups, empty scope, and closing a picker whose trigger disappears. Production should show the original without the toolbar.
