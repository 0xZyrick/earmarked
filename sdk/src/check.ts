// The checks behind `npx earmarked check`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export interface Check {
  ok: boolean;
  name: string;
  fix?: string;
}

const PUBLIC_PREFIX = /^\s*(?:export\s+)?(VITE_|NEXT_PUBLIC_|REACT_APP_|PUBLIC_)\w*(CHANNELS|RELAYER)\w*KEY\w*\s*=/m;

/** Offline checks of an app folder. Never returns or prints a key's value. */
export function checkProject(dir: string, env: Record<string, string | undefined> = process.env): Check[] {
  const read = (f: string) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8") : "");
  const pkg = JSON.parse(read("package.json") || "{}");
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const envFiles = existsSync(dir) ? readdirSync(dir).filter((f) => (f === ".env" || f.startsWith(".env.")) && !f.endsWith(".example")) : [];
  const envText = envFiles.map(read).join("\n");
  // .gitignore rules can live in this folder or any folder above it, up to the repo root.
  const ignored = new Set<string>();
  for (let at = resolve(dir); ; at = dirname(at)) {
    const file = join(at, ".gitignore");
    if (existsSync(file)) for (const line of readFileSync(file, "utf8").split("\n")) ignored.add(line.trim());
    if (dirname(at) === at || existsSync(join(at, ".git"))) break;
  }
  const covered = (f: string) => [f, ".env*", "*.env*", f === ".env" ? "*.env" : ".env.*"].some((p) => ignored.has(p));
  const has = (name: string) => Boolean(deps[name]);

  return [
    { ok: has("earmarked"), name: "earmarked is in package.json", fix: "npm install earmarked" },
    { ok: has("smart-account-kit"), name: "smart-account-kit is installed (passkey wallets)", fix: "npm install smart-account-kit" },
    {
      ok: Boolean(env.CHANNELS_API_KEY) || /^\s*(?:export\s+)?CHANNELS_API_KEY\s*=\s*\S+/m.test(envText),
      name: "CHANNELS_API_KEY is set for your relayer",
      fix: "Put CHANNELS_API_KEY in .env on the server (or your host's settings).",
    },
    {
      ok: !PUBLIC_PREFIX.test(envText),
      name: "The relayer key is not exposed to the browser",
      fix: "Remove the public prefix from the key's name, then replace the key.",
    },
    {
      ok: envFiles.every(covered),
      name: ".env files are ignored by git",
      fix: "Add .env* to .gitignore.",
    },
  ];
}
