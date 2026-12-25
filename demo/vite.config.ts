import { defineConfig } from "vite";
export default defineConfig({
  define: { global: "globalThis" },
  resolve: { dedupe: ["@stellar/stellar-sdk"] },
});
