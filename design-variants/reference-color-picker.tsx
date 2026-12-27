import { useState } from "react";
import { Pipette } from "lucide-react";
import { Button } from "./ui/button";

export const hexColor = /^#[\da-f]{6}$/i;

export function ReferenceColorPicker({ color, onChange }: { color: string; onChange: (color: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [sampleError, setSampleError] = useState(false);
  const EyeDropper = (window as Window & {
    EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
  }).EyeDropper;

  async function sampleColor() {
    if (!EyeDropper) return;
    setSampleError(false);
    try {
      const { sRGBHex } = await new EyeDropper().open();
      setDraft(null);
      onChange(sRGBHex);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setSampleError(true);
    }
  }

  return (
    <>
      <input aria-label="Choose a color" type="color" value={color.toLowerCase()} className="paper-demo-color-preview"
        onChange={event => {
          setDraft(null);
          onChange(event.currentTarget.value);
        }} />
      <div className="flex items-end gap-2">
        <label className="grid min-w-0 flex-1 gap-1 text-xs text-muted-foreground">
          Hex
          <input className="h-8 w-full rounded-md border bg-background px-2 font-mono text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            value={draft ?? color} spellCheck={false}
            onChange={event => {
              const value = event.currentTarget.value;
              setDraft(value);
              const candidate = value.startsWith("#") ? value : `#${value}`;
              if (hexColor.test(candidate)) onChange(candidate);
            }}
            onBlur={() => setDraft(null)}
            onKeyDown={event => { if (event.key === "Enter") setDraft(null); }} />
        </label>
        {EyeDropper && <Button variant="outline" size="icon" className="rounded-md" aria-label="Sample a screen color"
          title="Sample a screen color" onClick={sampleColor}><Pipette aria-hidden="true" /></Button>}
      </div>
      {sampleError && <p role="status" className="text-xs text-muted-foreground">Couldn’t sample a color. Try again or use Hex.</p>}
    </>
  );
}
