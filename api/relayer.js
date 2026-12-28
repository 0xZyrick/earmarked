// Hosted version of demo/relayer.ts (Vercel function). Testnet only.
// The package barrel also loads its plugin handler and the Stellar SDK CommonJS bundle.
import { ChannelsClient } from "@openzeppelin/relayer-plugin-channels/dist/client/index.js";

export default async function handler(req, res) {
  const fail = (status, error) => res.status(status).json({ success: false, error });
  if (req.method !== "POST") return fail(405, "POST only");
  // Only this site's own pages may use the key.
  if (req.headers.origin !== `https://${req.headers.host}`) return fail(403, "Origin is not allowed");
  const apiKey = process.env.CHANNELS_API_KEY;
  if (!apiKey) return fail(500, "CHANNELS_API_KEY is not set");
  try {
    const { func, auth, xdr } = req.body;
    const client = new ChannelsClient({ baseUrl: "https://channels.openzeppelin.com/testnet", apiKey });
    const data = xdr ? await client.submitTransaction({ xdr }) : await client.submitSorobanTransaction({ func, auth });
    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Relayer error:", error.message);
    fail(400, error.message);
  }
}
