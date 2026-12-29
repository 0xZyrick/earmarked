// In-app windows. They live on <body>, so re-rendering the page never wipes what was typed.
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter((k) => k != null && k !== false));
  return n;
};
const button = (label, kind, onclick) => el("button", { type: "button", className: `btn ${kind}`, textContent: label, onclick });
let selectId = 0;

export function open(title, body, buttons = [], { locked = false } = {}) {
  const close = () => dlg.remove();
  const head = el("header", { className: "modal-head" }, el("h2", { textContent: title }));
  if (!locked) {
    const dismiss = el("button", { type: "button", className: "modal-close", textContent: "×", onclick: close });
    dismiss.setAttribute("aria-label", "Close dialog");
    head.append(dismiss);
  }
  const dlg = el("dialog", { className: "modal-card dlg", oncancel: (e) => { e.preventDefault(); if (!locked) close(); } },
    head,
    el("div", { className: "modal-body" }, ...body),
    el("footer", { className: "modal-foot" }, ...buttons.map(([label, kind, fn]) => button(label, kind, () => fn(close)))));
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg && !locked) close();
  });
  document.body.append(dlg);
  dlg.showModal();
  return close;
}

const note = (textContent, className = "field-hint") => el("p", { className, textContent });

function customSelect(options, selected, label, onChange) {
  const id = `dlg-select-${++selectId}`;
  const input = el("input", { type: "hidden", value: selected ?? options[0][0] });
  let current = options.find(([value]) => value === input.value) ?? options[0];
  const trigger = el("button", { className: "select-btn", type: "button" });
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", id);
  trigger.setAttribute("aria-label", `Select ${label}`);
  const menu = el("div", { className: "select-menu", role: "listbox", hidden: true });
  menu.id = id;
  menu.setAttribute("aria-label", label);
  const root = el("div", { className: "select dlg-select" }, input, trigger, menu);
  let open = false;

  const paint = () => {
    trigger.replaceChildren(
      el("span", { className: "select-face" }, el("span", { className: "select-name" }, el("b", { textContent: current[1] }))),
      el("span", { className: "select-caret", "aria-hidden": "true", textContent: "⌄" })
    );
    menu.replaceChildren(...options.map(([value, text]) => {
      const option = el("button", { className: `select-opt ${value === current[0] ? "active" : ""}`, type: "button", role: "option" },
        el("span", { textContent: text }),
        value === current[0] ? el("span", { className: "select-check", "aria-hidden": "true", textContent: "✓" }) : null
      );
      option.setAttribute("aria-selected", String(value === current[0]));
      option.addEventListener("click", (e) => {
        e.stopPropagation();
        current = [value, text];
        input.value = value;
        paint();
        onChange();
        close();
        trigger.focus();
      });
      return option;
    }));
  };
  const position = () => {
    const rect = trigger.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const opensAbove = below < Math.min(menu.scrollHeight, 200) && above > below;
    const height = Math.min(280, Math.max(88, opensAbove ? above : below));
    const width = Math.min(rect.width, window.innerWidth - 24);
    menu.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))}px`;
    menu.style.width = `${width}px`;
    menu.style.maxHeight = `${height}px`;
    menu.style.top = opensAbove
      ? `${Math.max(12, rect.top - height - 6)}px`
      : `${Math.min(window.innerHeight - height - 12, rect.bottom + 6)}px`;
  };
  const onOutside = (e) => {
    if (!root.contains(e.target)) close();
  };
  const onReposition = () => { if (open) position(); };
  const close = () => {
    if (!open) return;
    open = false;
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", onOutside);
    document.removeEventListener("scroll", onReposition, true);
    window.removeEventListener("resize", onReposition);
  };
  const show = (focusOption = false) => {
    if (open) return;
    open = true;
    menu.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    position();
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("scroll", onReposition, true);
    window.addEventListener("resize", onReposition);
    if (focusOption) menu.querySelector('[aria-selected="true"]')?.focus();
  };
  trigger.addEventListener("click", () => open ? close() : show());
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      show(true);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    }
  });
  menu.addEventListener("keydown", (e) => {
    const choices = [...menu.querySelectorAll('[role="option"]')];
    const index = choices.indexOf(document.activeElement);
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
      trigger.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      choices[(index + (e.key === "ArrowDown" ? 1 : choices.length - 1)) % choices.length]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      choices[e.key === "Home" ? 0 : choices.length - 1]?.focus();
    }
  });
  paint();
  return { input, root };
}

/** fields: {key,label,value,options,type,chips}. check(values) returns an error message or "". */
export function form(title, { intro, fields, confirm, check = () => "" }) {
  return new Promise((resolve) => {
    const inputs = {};
    const error = note("", "dlg-error");
    error.setAttribute("role", "alert");
    error.setAttribute("aria-live", "polite");
    const values = () => Object.fromEntries(Object.entries(inputs).map(([k, i]) => [k, i.value.trim()]));
    const rows = fields.map((f) => {
      const picker = f.options ? customSelect(f.options, f.value, f.label, () => (error.textContent = "")) : null;
      const input = picker?.input ?? el("input", { type: "text", inputMode: f.type === "money" ? "decimal" : "text", value: f.value ?? "", autocomplete: "off" });
      if (!picker) input.oninput = () => (error.textContent = "");
      inputs[f.key] = input;
      const chips = (f.chips ?? []).map(([label, v]) => button(label, "outline", () => { input.value = v; error.textContent = ""; }));
      const label = el("span", { className: "field-label", textContent: f.label });
      return picker
        ? el("div", { className: "field" }, label, picker.root)
        : el("label", { className: "field" }, label, input, chips.length ? el("span", { className: "dlg-chips" }, ...chips) : null);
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

export function confirmSchoolPayment({ school, fee, amount }) {
  return new Promise((resolve) => {
    const formattedAmount = `$${Number(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
    const recipient = el("div", { className: "send-recipient" },
      el("div", { className: "send-recipient-avatar", textContent: school.initials ?? "SC" }),
      el("div", { className: "send-recipient-copy" },
        el("strong", { className: "send-recipient-name", textContent: school.name }),
        el("code", {
          className: "send-recipient-address",
          textContent: `${school.address.slice(0, 8)}…${school.address.slice(-6)}`,
          title: school.address,
        })
      )
    );
    const total = el("div", { className: "send-total" },
      el("span", { className: "send-total-label", textContent: "YOU'RE SENDING" }),
      el("strong", { className: "send-total-amount", textContent: formattedAmount }),
      el("span", { className: "send-total-currency", textContent: "Test USDC · Stellar testnet" })
    );
    const details = el("div", { className: "send-detail" },
      el("span", { textContent: "For" }),
      el("strong", { textContent: fee || "School fees" })
    );
    const warning = el("div", { className: "send-warning", role: "note" },
      el("span", { className: "send-warning-icon", "aria-hidden": "true", textContent: "!" }),
      el("span", { textContent: "Once confirmed, this payment can’t be reversed." })
    );

    open("Review school payment", [total, recipient, details, warning], [
      ["Cancel", "ghost", (close) => { close(); resolve(false); }],
      [`Send ${formattedAmount}`, "primary", (close) => { close(); resolve(true); }],
    ], { locked: true });
  });
}

export function confirmMoneyAction({ title, amount, fee, description, confirm, cancel = "Keep it locked" }) {
  return new Promise((resolve) => {
    const formattedAmount = `$${Number(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
    const total = el("div", { className: "send-total confirm-total" },
      el("span", { className: "send-total-label", textContent: "AMOUNT" }),
      el("strong", { className: "send-total-amount", textContent: formattedAmount }),
      el("span", { className: "send-total-currency", textContent: "Test USDC · Stellar testnet" })
    );
    const details = el("div", { className: "send-detail" },
      el("span", { textContent: "Fee lock" }),
      el("strong", { textContent: fee })
    );
    const explanation = el("p", { className: "confirm-explanation", textContent: description });
    open(title, [total, details, explanation], [
      [cancel, "ghost", (close) => { close(); resolve(false); }],
      [confirm, "primary", (close) => { close(); resolve(true); }],
    ], { locked: true });
  });
}

export function share(link, { created = false, hash } = {}) {
  const input = el("input", { type: "text", readOnly: true, value: link, onfocus: (e) => e.target.select() });
  const status = note(created
    ? "Your lock is confirmed on Stellar testnet. Share this invite so others can contribute."
    : "Send this to the person who will release it, and to anyone chipping in.");
  open(created ? "Lock created" : "Share this lock", [
    created ? resultMessage("success", "Your lock is ready to share.") : null,
    input,
    status,
    created && hash ? el("a", { className: "txlink dlg-result-link", target: "_blank", rel: "noopener noreferrer", href: `https://stellar.expert/explorer/testnet/tx/${hash}`, textContent: "View lock transaction ↗" }) : null,
  ], [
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
export async function progress(title, fn, {
  signs = true,
  successTitle = "All set",
  successMessage = "Your request was completed.",
  showSuccess = true,
  checkMessage = "Check the lock’s activity before retrying, in case the transaction went through.",
} = {}) {
  if (busy) return false;
  busy = true;
  const text = note("Preparing…", "dlg-status");
  const hint = note(signs ? "Your device may ask for your fingerprint, face or PIN. That is you signing. Keep this window open." : "");
  const close = open(title, [el("div", { className: "dlg-spin" }), text, hint], [], { locked: true });
  try {
    const hash = await fn((s) => (text.textContent = s));
    close();
    if (showSuccess) {
      open(successTitle, [
        resultMessage("success", successMessage),
        hash ? el("a", { className: "txlink dlg-result-link", target: "_blank", rel: "noopener noreferrer", href: `https://stellar.expert/explorer/testnet/tx/${hash}`, textContent: "View confirmed transaction ↗" }) : null,
      ], [["OK", "primary", (c) => c()]]);
    }
    return true;
  } catch (e) {
    close();
    const problem = friendly(e, checkMessage);
    open(problem.title, [
      resultMessage("error", problem.message),
      problem.check ? note(problem.check, "dlg-result-hint") : null,
    ], [["OK", "primary", (c) => c()]]);
    return false;
  } finally {
    busy = false;
  }
}

function resultMessage(kind, text) {
  return el("div", { className: `dlg-result dlg-result-${kind}`, role: kind === "error" ? "alert" : "status" },
    el("span", { className: "dlg-result-mark", "aria-hidden": "true", textContent: kind === "success" ? "✓" : "!" }),
    el("p", { textContent: text })
  );
}

function friendly(e, checkMessage) {
  const m = String(e?.message ?? e);
  if (/NotAllowed|timed out or was not allowed|user.*(?:cancel|deny|closed)|(?:cancelled|canceled) (?:the )?(?:passkey|signing|authentication) prompt/i.test(m)) {
    return { title: "Request canceled", message: "The passkey request was closed or timed out. No transaction was sent." };
  }
  if (/fetch|network|connection/i.test(m)) {
    return {
      title: "We couldn’t confirm the result",
      message: "The connection to Stellar testnet was interrupted.",
      check: checkMessage,
    };
  }
  if (/timeout|not.?found on chain|pending/i.test(m)) {
    return {
      title: "Still waiting for confirmation",
      message: "The network hasn’t confirmed the result yet.",
      check: checkMessage,
    };
  }
  if (/not enough (?:test )?(?:usdc|funds)|insufficient balance/i.test(m)) {
    return { title: "Not enough test money", message: "Your balance is too low for this amount. Add test money or choose a smaller amount." };
  }
  if (/trustline|cannot hold this token/i.test(m)) {
    return { title: "The receiving wallet needs setup", message: "This wallet needs a USDC trustline before it can receive the payment." };
  }
  const readable = m.split("\n")[0].replace(/^Error:\s*/, "").slice(0, 200);
  if (readable && !/(?:Error\(|XDR|RPC|Soroban|stack|TypeError|undefined|null)/i.test(readable)) {
    return { title: "We couldn’t complete that", message: readable, check: checkMessage };
  }
  return {
    title: "We couldn’t complete that",
    message: "Something interrupted this action.",
    check: checkMessage,
  };
}
