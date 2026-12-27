import { createRoot } from "react-dom/client";
import { DesignVariantsToolbar } from "./toolbar";
import type { ComponentProps } from "react";

type ToolbarProps = ComponentProps<typeof DesignVariantsToolbar>;

/** A React island for a plain HTML/Vite app, Reveal deck, or other DOM host. */
export function mountDesignVariantsToolbar(container: HTMLElement, props: ToolbarProps) {
  const root = createRoot(container);
  function update(next: ToolbarProps) {
    root.render(<DesignVariantsToolbar {...next} />);
  }
  update(props);
  return { update, unmount: () => root.unmount() };
}
