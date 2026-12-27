import "@fontsource-variable/inter";
import "./toolbar-entry.css";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { DesignVariantsToolbar, readPreference, savePreference, type VariantGroup } from "./toolbar";

const storageKey = "design-variants-reference";
const homeOptions = [
  { value: "original", label: "Original" },
  { value: "ledger", label: "Ledger" },
  { value: "rhythm", label: "Weekly rhythm" },
  { value: "receipt", label: "Sale receipt" },
  { value: "showcase", label: "Item spotlight" },
  { value: "brief", label: "Weekly brief" },
];
const watchlistOptions = [
  { value: "table", label: "Table" },
  { value: "gallery", label: "Gallery" },
  { value: "centered", label: "Centered" },
];
const dataOptions = [{ value: "demo", label: "Demo" }, { value: "empty", label: "Empty" }];

function useVariant(id: string, options: VariantGroup["options"]) {
  const key = `${storageKey}:${id}`;
  const [value, setValue] = useState(() => {
    const saved = import.meta.env.DEV ? readPreference(key) : null;
    return options.find(option => option.value === saved)?.value ?? options[0].value;
  });
  return {
    value, options, onChange(next: string) {
      setValue(next);
      savePreference(key, next);
    },
  };
}

function Preview() {
  const [page, setPage] = useState("home");
  const home = useVariant("home", homeOptions);
  const watchlist = useVariant("watchlist", watchlistOptions);
  const data = useVariant("data", dataOptions);
  const scoped = new URLSearchParams(location.search).has("scoped");
  const groups: VariantGroup[] = [
    { id: "home", label: "Home", title: "Home cards", scope: "home", ...home },
    { id: "watchlist", label: "Watchlist layout", scope: "watchlist", ...watchlist },
    { id: "data", label: "Data", title: "Data state", scope: "home", kind: "data", ...data },
  ];
  return (
    <main style={{ fontFamily: "Inter Variable, system-ui, sans-serif", padding: 24 }}>
      <h1>Design Variants reference</h1>
      <nav aria-label="Example screens">
        <button onClick={() => setPage("home")}>Home screen</button>{" "}
        <button onClick={() => setPage("watchlist")}>Watchlist screen</button>{" "}
        <button onClick={() => setPage("about")}>Empty scope</button>
      </nav>
      <p>Active screen: {page}</p>
      <p>Home: {home.value} · Watchlist: {watchlist.value} · Data: {data.value}</p>
      {import.meta.env.DEV && <DesignVariantsToolbar groups={groups} storageKey={storageKey}
        scope={scoped ? { current: page, label: "Show variants for the current screen only" } : undefined} />}
    </main>
  );
}

createRoot(document.getElementById("app")!).render(<Preview />);
