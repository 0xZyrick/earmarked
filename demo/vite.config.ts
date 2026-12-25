import { defineConfig, loadEnv } from "vite";
import { relayer } from "./relayer";

export default defineConfig(({ mode }) => ({
  plugins: [relayer(loadEnv(mode, process.cwd(), "").CHANNELS_API_KEY)],
  define: { global: "globalThis" },
  resolve: { dedupe: ["@stellar/stellar-sdk"] },
}));
