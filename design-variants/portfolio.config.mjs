import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const portfolioDir = fileURLToPath(new URL("../web", import.meta.url));
const variantsDir = import.meta.dirname;
const entry = `${variantsDir}/portfolio-preview.js`;

export default defineConfig({
  root: portfolioDir,
  envDir: false,
  cacheDir: `${variantsDir}/node_modules/.vite-portfolio`,
  css: { postcss: { plugins: [] } },
  resolve: {
    alias: {
      react: `${variantsDir}/node_modules/react`,
      "react-dom": `${variantsDir}/node_modules/react-dom`,
    },
  },
  server: {
    host: "localhost",
    port: 8000,
    strictPort: true,
    fs: { allow: [portfolioDir, variantsDir] },
  },
  optimizeDeps: { entries: [entry] },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "portfolio-design-variants",
      apply: "serve",
      transformIndexHtml: {
        order: "pre",
        handler(_html, { filename }) {
          if (filename !== `${portfolioDir}/index.html`) return;
          return [
            { tag: "meta", attrs: { name: "portfolio-dev" }, injectTo: "head" },
            { tag: "script", attrs: { type: "module", src: `/@fs${entry}` }, injectTo: "body" },
          ];
        },
      },
      handleHotUpdate({ file, modules, server }) {
        if (file.startsWith(`${portfolioDir}/`) && modules.length === 0 && /\.(js|css)$/.test(file)) {
          server.ws.send({ type: "full-reload" });
        }
      },
    },
  ],
});
