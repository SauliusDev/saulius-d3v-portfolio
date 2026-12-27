import { useId, useLayoutEffect, useRef, useState } from "react";
import { Eye, EyeOff, Flag, Terminal } from "lucide-react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "./ui/popover";
import { hexColor, ReferenceColorPicker } from "./reference-color-picker";
import { clearOptionTextSelection, isSelectingOptionText, VariantOptions } from "./variant-options";
import "./workspace-demo.css";

export type VariantGroup = {
  id: string;
  label: string;
  title?: string;
  scope?: string;
  kind?: "data";
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
};

export function readPreference(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function savePreference(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* State still works in this session. */ }
}

type Scope = { current: string | readonly string[]; label: string };
type ActiveMenu = { type: "group"; id: string } | { type: "color" } | null;

export function DesignVariantsToolbar({ groups, storageKey, accent = "#60A5FA", scope }: {
  groups: readonly VariantGroup[];
  storageKey: string;
  accent?: string;
  scope?: Scope;
}) {
  const id = useId();
  const [hidden, setHidden] = useState(() => readPreference(`${storageKey}:menu-hidden`) === "true");
  const [currentOnly, setCurrentOnly] = useState(() => readPreference(`${storageKey}:current-only`) !== "false");
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>(null);
  const [referenceColor, setReferenceColor] = useState(() => {
    const saved = readPreference(`${storageKey}:reference-color`);
    return (saved && hexColor.test(saved) ? saved : accent).toUpperCase();
  });
  const flagRef = useRef<HTMLButtonElement>(null);
  const eyeRef = useRef<HTMLButtonElement>(null);
  const focusedGroup = useRef<string | null>(null);
  const currentScopes = typeof scope?.current === "string" ? [scope.current] : scope?.current;
  const visibleGroups = groups.filter(group => !currentScopes || !currentOnly || !group.scope || currentScopes.includes(group.scope));
  const hiddenActiveGroup = !hidden && activeMenu?.type === "group"
    && !visibleGroups.some(group => group.id === activeMenu.id) ? activeMenu.id : null;

  useLayoutEffect(() => {
    if (!hiddenActiveGroup) return;
    setActiveMenu(null);
    if (focusedGroup.current === hiddenActiveGroup &&
      (document.activeElement === document.body || !document.activeElement?.isConnected)) {
      (flagRef.current ?? eyeRef.current)?.focus();
    }
  }, [hiddenActiveGroup]);

  function updateReferenceColor(color: string) {
    const hex = color.toUpperCase();
    setReferenceColor(hex);
    savePreference(`${storageKey}:reference-color`, hex);
  }

  function toggleToolbar() {
    setActiveMenu(null);
    setHidden(!hidden);
    savePreference(`${storageKey}:menu-hidden`, String(!hidden));
  }

  return (
    <aside aria-label="Design variants" className="paper-demo-control rounded-xl border bg-popover text-popover-foreground print:hidden"
      data-collapsed={hidden} data-theme="dark" onFocusCapture={() => { focusedGroup.current = null; }}>
      <span className="paper-demo-title flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold" title="Design variants">
        <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" /> <span>Design variants</span>
      </span>
      <div id={id} className="paper-demo-variants" hidden={hidden || visibleGroups.length === 0}>
        {visibleGroups.map(group => (
          <Popover key={group.id} open={!hidden && activeMenu?.type === "group" && activeMenu.id === group.id}
            onOpenChange={(open, details) => {
              if (details.reason === "outside-press" || details.reason === "focus-out") {
                details.cancel();
                return;
              }
              setActiveMenu(current => open ? { type: "group", id: group.id }
                : current?.type === "group" && current.id === group.id ? null : current);
            }}>
            <PopoverTrigger aria-label={`${group.label} ${group.options.length}`}
              onFocus={() => { focusedGroup.current = group.id; }}
              render={<Button variant="ghost" size="sm" className="paper-demo-trigger rounded-md" />}>
              {group.label} <span className="paper-demo-count text-muted-foreground tabular-nums">{group.options.length}</span>
            </PopoverTrigger>
            {!hidden && <PopoverContent side="top" align="center" sideOffset={12} data-theme="dark"
              onFocus={() => { focusedGroup.current = group.id; }}
              className={`paper-demo-menu rounded-xl border p-3 motion-reduce:animate-none ${group.options.length > 6 ? "paper-demo-menu-wide" : ""}`}>
              <PopoverTitle className="text-sm font-semibold">{group.title ?? group.label}</PopoverTitle>
              {group.kind === "data" ? (
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={group.title ?? group.label}>
                  {group.options.map(option => (
                    <label key={option.value} className="relative cursor-pointer" onPointerDown={clearOptionTextSelection}
                      onClick={event => { if (isSelectingOptionText(event)) event.preventDefault(); }}>
                      <input className="peer sr-only" type="radio" name={`${id}-${group.id}`} checked={group.value === option.value}
                        onChange={() => group.onChange(option.value)} />
                      <span className="paper-demo-option block rounded-md border px-3 py-2 text-center text-xs select-text peer-checked:border-ring peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              ) : <VariantOptions options={group.options} value={group.value} onChange={group.onChange} />}
            </PopoverContent>}
          </Popover>
        ))}
      </div>
      {!hidden && scope && (
        <Button ref={flagRef} size="icon" variant="ghost" className="paper-demo-scope size-8 rounded-lg"
          aria-label={scope.label} aria-pressed={currentOnly} title={scope.label} onClick={() => {
            setCurrentOnly(!currentOnly);
            savePreference(`${storageKey}:current-only`, String(!currentOnly));
          }}>
          <Flag aria-hidden="true" />
        </Button>
      )}
      {!hidden && (
        <Popover open={activeMenu?.type === "color"} onOpenChange={(open, details) => {
          if (details.reason === "outside-press" || details.reason === "focus-out") {
            const event = details.event;
            const target = event instanceof FocusEvent ? event.relatedTarget : event.target;
            if (target instanceof Element && eyeRef.current?.contains(target)) {
              details.cancel();
              return;
            }
          }
          setActiveMenu(current => open ? { type: "color" } : current?.type === "color" ? null : current);
        }}>
          <PopoverTrigger aria-label="Color picker" title="Color picker"
            render={<Button size="icon" variant="ghost" className="paper-demo-color size-8 rounded-lg" />}>
            <span className="size-4 rounded border border-white/25" style={{ backgroundColor: referenceColor }} />
          </PopoverTrigger>
          <PopoverContent side="top" align="end" sideOffset={12} data-theme="dark"
            className="paper-demo-menu paper-demo-color-menu rounded-xl border p-3 motion-reduce:animate-none">
            <PopoverTitle className="text-sm font-semibold">Color picker</PopoverTitle>
            <ReferenceColorPicker color={referenceColor} onChange={updateReferenceColor} />
          </PopoverContent>
        </Popover>
      )}
      <Button ref={eyeRef} size="icon" variant="ghost" className="paper-demo-eye size-8 rounded-lg active:translate-none"
        onClick={toggleToolbar} aria-label={hidden ? "Show design variants" : "Hide design variants"}
        aria-expanded={!hidden} aria-controls={id} title={hidden ? "Show design variants" : "Hide design variants"}>
        {hidden ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
      </Button>
    </aside>
  );
}
