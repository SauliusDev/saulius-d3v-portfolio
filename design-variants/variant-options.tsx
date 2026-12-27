import type { MouseEvent, PointerEvent } from "react";
import { Check } from "lucide-react";
import { Button } from "./ui/button";

export function isSelectingOptionText(event: MouseEvent<HTMLElement>) {
  const selection = window.getSelection();
  return event.detail > 0 && selection && !selection.isCollapsed
    && event.currentTarget.contains(selection.anchorNode);
}

export function clearOptionTextSelection(event: PointerEvent<HTMLElement>) {
  const selection = window.getSelection();
  if (event.button === 0 && selection && !selection.isCollapsed && event.currentTarget.contains(selection.anchorNode)) {
    selection.removeAllRanges();
  }
}

export function VariantOptions<T extends string>({ options, value, onChange }: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
      <div className="paper-demo-variant-grid">
        {options.map(option => (
            <Button key={option.value} variant="outline" aria-pressed={value === option.value} onPointerDown={clearOptionTextSelection} onClick={event => {
              if (!isSelectingOptionText(event)) onChange(option.value);
            }}
              className="paper-demo-option relative h-full min-h-9 min-w-0 justify-start rounded-md py-1.5 pr-6 pl-2 text-left text-xs leading-tight whitespace-normal aria-pressed:border-ring">
              <span className="min-w-0 select-text">{option.label}</span>
              <Check className={value === option.value ? "absolute right-1.5 size-3" : "invisible absolute right-1.5 size-3"} aria-hidden="true" />
            </Button>
        ))}
      </div>
  );
}
