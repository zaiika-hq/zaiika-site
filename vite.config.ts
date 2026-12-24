import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

import { BRAND_NAME, SIGNATURE_NAME, SIGNATURE_TIER_NAME } from "./src/brand"

// Fills %BRAND_NAME%, %SIGNATURE_NAME% and %SIGNATURE_TIER_NAME% in the HTML pages from src/brand.ts.
function brandPlaceholders(): Plugin {
  const values: Record<string, string> = { BRAND_NAME, SIGNATURE_NAME, SIGNATURE_TIER_NAME }
  return {
    name: "brand-placeholders",
    transformIndexHtml: (html) => html.replace(/%(BRAND_NAME|SIGNATURE_NAME|SIGNATURE_TIER_NAME)%/g, (_, key) => values[key]),
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), brandPlaceholders()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, "index.html"),
        signature: path.resolve(import.meta.dirname, "signature/index.html"),
      },
    },
  },
})
