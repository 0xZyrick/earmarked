// In-app windows. They live on <body>, so re-rendering the page never wipes what was typed.
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter((k) => k != null && k !== false));
  return n;
};
const button = (label, kind, onclick) => el("button", { type: "button", className: `btn ${kind}`, textContent: label, onclick });

export function open(title, body, buttons = [], { locked = false } = {}) {
  const close = () => dlg.remove();
  const dlg = el("dialog", { className: "modal-card dlg", oncancel: (e) => { e.preventDefault(); if (!locked) close(); } },
    el("header", { className: "modal-head" }, el("h2", { textContent: title })),
    el("div", { className: "modal-body" }, ...body),
    el("footer", { className: "modal-foot" }, ...buttons.map(([label, kind, fn]) => button(label, kind, () => fn(close)))));
  document.body.append(dlg);
  dlg.showModal();
  return close;
}

const note = (textContent, className = "field-hint") => el("p", { className, textContent });

/** fields: {key,label,value,options,type,chips}. check(values) returns an error message or "". */
export function form(title, { intro, fields, confirm, check = () => "" }) {
  return new Promise((resolve) => {
    const inputs = {};
    const error = note("", "dlg-error");
    const values = () => Object.fromEntries(Object.entries(inputs).map(([k, i]) => [k, i.value.trim()]));
    const rows = fields.map((f) => {
      const input = f.options
        ? el("select", {}, ...f.options.map(([value, textContent]) => el("option", { value, textContent })))
        : el("input", { type: "text", inputMode: f.type === "money" ? "decimal" : "text", value: f.value ?? "", autocomplete: "off" });
      input.oninput = () => (error.textContent = "");
      inputs[f.key] = input;
      const chips = (f.chips ?? []).map(([label, v]) => button(label, "outline", () => { input.value = v; error.textContent = ""; }));
      return el("label", { className: "field" }, el("span", { className: "field-label", textContent: f.label }),
        input, chips.length ? el("span", { className: "dlg-chips" }, ...chips) : null);
    });
    open(title, [intro ? note(intro) : null, ...rows, error], [
      ["Cancel", "ghost", (close) => { close(); resolve(null); }],
      [confirm, "primary", (close) => {
        const message = check(values());
        if (message) return (error.textContent = message);
        close();
        resolve(values());
      }],
    ], { locked: true });
  });
}

export function share(link) {
  const input = el("input", { type: "text", readOnly: true, value: link, onfocus: (e) => e.target.select() });
  const status = note("Send this to the person who will release it, and to anyone chipping in.");
  open("Share this lock", [input, status], [
    ["Close", "ghost", (close) => close()],
    ["WhatsApp", "outline", () => window.open(`https://wa.me/?text=${encodeURIComponent(`Help with school fees: ${link}`)}`, "_blank", "noopener")],
    ["Copy link", "primary", async () => {
      try { await navigator.clipboard.writeText(link); status.textContent = "✓ Link copied"; }
      catch { input.select(); status.textContent = "Couldn’t copy. Select the link and copy it."; }
    }],
  ]);
}

let busy = false;
/** Shows progress, then success or failure. `fn(step)` may return a transaction hash. */
export async function progress(title, fn, { signs = true } = {}) {
  if (busy) return false;
  busy = true;
  const text = note("Preparing…", "dlg-status");
  const hint = note(signs ? "Your device may ask for your fingerprint, face or PIN. That is you signing. Keep this window open." : "");
  const close = open(title, [el("div", { className: "dlg-spin" }), text, hint], [], { locked: true });
  try {
    const hash = await fn((s) => (text.textContent = s));
    close();
    open("✓ " + title, [note("Done and confirmed.", "dlg-status"), hash ? el("a", { className: "txlink", target: "_blank", rel: "noopener", href: `https://stellar.expert/explorer/testnet/tx/${hash}`, textContent: "View transaction ↗" }) : null],
      [["OK", "primary", (c) => c()]]);
    return true;
  } catch (e) {
    close();
    open("Not completed", [note(friendly(e), "dlg-error")], [["OK", "primary", (c) => c()]]);
    return false;
  } finally {
    busy = false;
  }
}

function friendly(e) {
  const m = String(e?.message ?? e);
  if (/NotAllowed|timed out or was not allowed|cancel/i.test(m)) return "The passkey prompt was closed or timed out. Nothing was sent.";
  if (/fetch|network/i.test(m)) return "Couldn’t reach the network. Check the lock and your balance before trying again.";
  if (/timeout|not.?found on chain|pending/i.test(m)) return "We couldn’t confirm the result. Check the lock before trying again, so you don’t pay twice.";
  return m.split("\n")[0].slice(0, 200);
}
