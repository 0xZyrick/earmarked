import { defineConfig, loadEnv } from "vite";
import { relayer } from "./relayer";
// @ts-ignore plain JS module
import { faucet } from "./faucet.js";

export default defineConfig(({ mode }) => ({
  plugins: [relayer(loadEnv(mode, process.cwd(), "").CHANNELS_API_KEY), {
    name: "test-faucet",
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), "");
      server.middlewares.use("/faucet", async (req, res) => {
        try {
          if (req.method !== "POST") throw new Error("POST only");
          let text = "";
          for await (const chunk of req) text += chunk;
          await faucet(env.FAUCET_SECRET, env.VITE_TOKEN_ID, JSON.parse(text).wallet);
          res.end("{}");
        } catch (error) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: (error as Error).message }));
        }
      });
    },
  }],
  define: { global: "globalThis" },
  resolve: { dedupe: ["@stellar/stellar-sdk"] },
}));
