// Local fee relayer: runs inside the Vite dev server, so the API key never reaches the browser.
// Get a free testnet key at https://channels.openzeppelin.com/testnet/gen
import { ChannelsClient } from "@openzeppelin/relayer-plugin-channels/dist/client/index.js";
import type { Plugin } from "vite";

export function relayer(apiKey: string | undefined): Plugin {
  return {
    name: "local-relayer",
    configureServer(server) {
      server.middlewares.use("/relayer", async (req, res) => {
        const reply = (status: number, body: unknown) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        if (req.method !== "POST") return reply(405, { success: false, error: "POST only" });
        if (!apiKey) return reply(500, { success: false, error: "CHANNELS_API_KEY is missing from demo/.env.local" });
        try {
          let text = "";
          for await (const chunk of req) text += chunk;
          const { func, auth, xdr } = JSON.parse(text);
          const client = new ChannelsClient({ baseUrl: "https://channels.openzeppelin.com/testnet", apiKey });
          const result = xdr
            ? await client.submitTransaction({ xdr })
            : await client.submitSorobanTransaction({ func, auth });
          reply(200, { success: true, data: result });
        } catch (error) {
          const e = error as { message?: string; errorDetails?: unknown };
          console.error("Relayer error:", e.message, e.errorDetails ?? "");
          reply(400, { success: false, error: e.message ?? "Relayer failed" });
        }
      });
    },
  };
}
