// Hosted test-money button. The key stays in Vercel's settings. Testnet only.
import { faucet } from "../demo/faucet.js";

export default async function handler(req, res) {
  if (req.method !== "POST" || req.headers.origin !== `https://${req.headers.host}`)
    return res.status(403).json({ error: "Not allowed" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    await faucet(process.env.FAUCET_SECRET, process.env.TOKEN_ID || "CDQXLAP3WLIVOVH5AUTEPILNERHNNDJIE3RGE7YJGK6U4DOZAQZ3DZDO", body.wallet);
    res.status(200).json({});
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}
