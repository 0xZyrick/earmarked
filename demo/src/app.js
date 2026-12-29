
      // work/package/app/src/ui.js
var h = (tag, attrs = {}, ...children) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, String(v));
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    el.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return el;
};
var PATHS = {
  cap: "M12 4 2.8 8.6 12 13.2l9.2-4.6L12 4z M6.4 10.8v3.9c0 1.3 2.5 2.7 5.6 2.7s5.6-1.4 5.6-2.7v-3.9 M21.2 8.9v5.3",
  home: "M3.5 10.5 12 3.5l8.5 7 M5.6 9.2V20h5v-5.6h2.8V20h5V9.2",
  people: "M9 11.4a3.7 3.7 0 1 0-3.7-3.7A3.7 3.7 0 0 0 9 11.4z M2.6 20a6.4 6.4 0 0 1 12.8 0 M15.3 4.4a3.7 3.7 0 0 1 .4 7.2 M17.7 14a6.4 6.4 0 0 1 3.7 6",
  gear: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z M15.2 12a3.2 3.2 0 1 1-3.2-3.2 3.2 3.2 0 0 1 3.2 3.2z",
  school: "M4 10.2 12 5l8 5.2 M5.6 10.6V20h12.8v-9.4 M9.6 20v-4.5h4.8V20 M12 5V3.2",
  fingerprint: "M12 4.8a7.2 7.2 0 0 1 7.2 7.2c0 1.7-.3 3.3-.9 4.8 M4.8 12A7.2 7.2 0 0 1 12 4.8 M12 8.4a3.6 3.6 0 0 1 3.6 3.6c0 2.3-.5 4.4-1.4 6.3 M8.4 12a3.6 3.6 0 0 1 .6-2 M12 12v1c0 2.1-.4 4.1-1.3 6",
  shield: "M12 3l7 3v5.5c0 4.4-2.8 7.6-7 9.5-4.2-1.9-7-5.1-7-9.5V6l7-3z M9 12l2.2 2.2L15.5 10",
  copy: "M9.2 9.2H19V19H9.2z M14.8 9.2V5H5v9.8h4.2",
  share: "M12 3.5v10 M8.5 7 12 3.5 15.5 7 M5 12.5V20h14v-7.5",
  download: "M12 4v9.5 M8.5 10 12 13.5 15.5 10 M4.5 15.5V20h15v-4.5",
  plus: "M12 5v14 M5 12h14",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12 M18 6 6 18",
  calendar: "M5 6.5h14V20H5z M8 3.8v4 M16 3.8v4 M5 10.5h14",
  chevron: "M6.5 9.5 12 15l5.5-5.5",
  dots: "M6 12h.01 M12 12h.01 M18 12h.01",
  arrowUpRight: "M7 17 17 7 M9 7h8v8",
  doc: "M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5 M10 15.5h5",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4.5 20a7.5 7.5 0 0 1 15 0"
};
var SVG_NS = "http://www.w3.org/2000/svg";
var icon = (name, size = 18, cls = "") => {
  const el = document.createElementNS(SVG_NS, "svg");
  el.setAttribute("viewBox", "0 0 24 24");
  el.setAttribute("width", String(size));
  el.setAttribute("height", String(size));
  el.setAttribute("fill", "none");
  el.setAttribute("stroke", "currentColor");
  el.setAttribute("stroke-width", "1.7");
  el.setAttribute("stroke-linecap", "round");
  el.setAttribute("stroke-linejoin", "round");
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("class", cls ? `icn ${cls}` : "icn");
  el.innerHTML = `<path d="${PATHS[name]}"/>`;
  return el;
};
var money = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
var signed = (n) => `${n < 0 ? "-" : "+"}${money(Math.abs(n))}`;
var short = (addr, keep = 4) => `${addr.slice(0, 2 + keep)}\u2026${addr.slice(-keep)}`;
var shortMid = (addr) => `${addr.slice(0, 4)}\u2026${addr.slice(-2)}`;

import { state, subscribe, getState, contactById, addContact, signIn, restore, refresh, createLock, actions, act, explain, formatUsdc, contractId, signOut, getTestMoney, validAddress, removeLock } from "./store.js";
import { form, open, share, progress, confirmSchoolPayment, confirmMoneyAction } from "./ui.js";

async function doAction(l, a) {
  const to = contactById(l.contactId), balance = getState().balance;
  let amount;
  if (a.type === "contribute") {
    const min = Number(formatUsdc(a.min)), max = Number(formatUsdc(a.max)), most = Math.min(max, balance);
    if (balance < min) return open("Not enough test money", [`You need at least $${min}. Your balance is $${balance}. Add test money under Account.`], [["OK", "primary", (c) => c()]]);
    const v = await form("Chip in", {
      intro: `${l.fee} · $${max} still needed · your balance $${balance}`, confirm: "Chip in",
      fields: [{ key: "amount", label: `Amount in $ (at least ${min})`, type: "money", value: String(most), chips: [[`$${min}`, String(min)], [`$${most}`, String(most)]] }],
      check: ({ amount }) => !/^\d+(\.\d{1,2})?$/.test(amount) ? "Enter a number, like 150 or 12.50" : +amount < min ? `The minimum is $${min}` : +amount > max ? `Only $${max} is needed` : +amount > balance ? "That is more than your balance" : ""
    });
    if (!v) return;
    amount = v.amount;
  } else {
    if (a.type === "release") {
      if (!await confirmSchoolPayment({ school: to, fee: l.fee, amount: l.funded })) return;
    } else if (a.type === "withdraw") {
      if (!await confirmMoneyAction({
        title: "Take back your share?",
        amount: formatUsdc(a.amount),
        fee: l.fee,
        description: "This removes your contribution from the lock and returns it to your wallet.",
        confirm: "Withdraw to my wallet",
      })) return;
    } else {
      const owner = contactById(a.owner);
      if (!await confirmMoneyAction({
        title: "Return this contribution?",
        amount: formatUsdc(a.amount),
        fee: l.fee,
        description: `This sends the selected share back to ${owner.name}.`,
        confirm: `Return to ${owner.name}`,
      })) return;
    }
  }
  const title = a.type === "release" ? "Sending to school" : a.type === "contribute" ? `Chipping in $${amount}`
    : a.type === "withdraw" ? "Taking back your share" : `Returning share to ${contactById(a.owner).name}`;
  const actionAmount = a.type === "release" ? Number(l.funded)
    : a.type === "contribute" ? Number(amount) : Number(formatUsdc(a.amount));
  const success = a.type === "release"
    ? { successTitle: "Payment sent", successMessage: `${money(actionAmount)} was sent to ${to.name} and confirmed on Stellar testnet.` }
    : a.type === "contribute"
      ? { successTitle: "Contribution confirmed", successMessage: `${money(actionAmount)} was added to “${l.fee}”.` }
      : a.type === "withdraw"
        ? { successTitle: "Share withdrawn", successMessage: `${money(actionAmount)} was withdrawn from “${l.fee}” and returned to your wallet.` }
        : { successTitle: "Share returned", successMessage: `${money(actionAmount)} was returned to ${contactById(a.owner).name} from “${l.fee}”.` };
  await progress(title, (step) => act(l, a, amount, step), success);
}
var actionLabel = (a) => a.type === "contribute" ? "Chip in" : a.type === "withdraw" ? "Take back my share" : a.type === "release" ? "Send to school" : `Return $${formatUsdc(a.amount)} to ${contactById(a.owner).name}`;

// work/package/app/src/app.js
var view = document.getElementById("view");
var CHIP2 = 100;
var ui = {
  route: location.hash.replace(/^#\/?/, "") || "home",
  panel: null,
  // { kind: "receipt", lockId } | { kind: "contact", contactId }
  modal: false,
  preselect: null,
  tab: "schools",
  menu: null
  // { lockId, x, y, items }
};
var toastTimer;
function toast(text) {
  const t = h("div", { class: "toast", role: "status" }, text);
  document.body.append(t);
  setTimeout(() => t.remove(), 3000);
}
var copyText = async (text, msg) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
  }
  toast(msg);
};
var toastSoon = () => toast("Not built yet");
var btn = (kind, ic, label, onClick) => h("button", { class: `btn ${kind}`, onclick: onClick }, ic ? icon(ic, 16) : null, h("span", {}, label));
var pill = (text, tone) => h("span", { class: `pill ${tone}` }, text);
var avatarEl = (size) => h("span", { class: "avatar", style: `width:${size}px;height:${size}px`, "aria-hidden": "true", html: '<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="16" fill="#f0dcc8"/><circle cx="16" cy="12.6" r="5.6" fill="#9a6a44"/><path d="M4.5 32a11.5 11.5 0 0 1 23 0z" fill="#3d6b55"/></svg>' });
var contactIcon = (c, size = 30) => c.type === "school" ? h("span", { class: `c-icn ${c.tone}`, style: `width:${size}px;height:${size}px` }, icon("school", Math.round(size * 0.55))) : h("span", { class: "c-init", style: `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.34)}px` }, c.initials);
var userCard = (s) => h(
  "div",
  { class: "usercard" },
  avatarEl(32),
  h("div", { class: "uc-meta" }, h("b", {}, s.user.name), h("span", {}, `Test Balance: ${money(s.balance)}`)),
  icon("fingerprint", 14, "uc-fp")
);
var brand = () => h(
  "a",
  { class: "brand", href: "#/home" },
  h("span", { class: "brand-mark" }, h("img", { src: "/brand/earmarked-education.svg", width: "34", height: "34", alt: "" })),
  h("span", { class: "brand-name" }, "Earmarked for Education")
);
var navItem = (key, label, ic, exact) => h(
  "a",
  { class: `nav-item ${ui.route === key ? "active" : ""}`, href: `#/${key}`, "aria-current": ui.route === key ? "page" : null },
  icon(ic, 18),
  h("span", {}, label)
);
function shell(content) {
  const s = getState();
  const frame = h(
    "div",
    { class: `frame ${ui.panel ? "has-panel" : ""}` },
    h(
      "aside",
      { class: "side" },
      brand(),
      h(
        "nav",
        { class: "nav", "aria-label": "Main" },
        navItem("home", "Home", "home"),
        navItem("people", "People & Schools", "people"),
        navItem("account", "Account", "gear")
      ),
      h("div", { class: "side-spacer" }),
      userCard(s)
    ),
    h(
      "div",
      { class: "content" },
      h(
        "header",
        { class: "mobilebar" },
        brand(),
        h("span", { class: "pill green mobile-balance" }, money(s.balance))
      ),
      h("main", { class: "main", id: "main" }, content)
    )
  );
  if (ui.panel) frame.append(panelEl());
  frame.append(
    h(
      "nav",
      { class: "bottomnav", "aria-label": "Main" },
      navItem("home", "Home", "home"),
      navItem("people", "People", "people"),
      navItem("account", "Account", "gear")
    )
  );
  if (ui.modal) frame.append(modalEl());
  if (ui.menu) frame.append(h("div", { class: "menu-backdrop", onclick: closeMenu }));
  if (ui.menu) frame.append(lockMenuEl());
  if (false) frame.append(h("div", { class: "toast", role: "status" }, ui.toast));
  return frame;
}
function closeMenu() {
  if (!ui.menu) return;
  ui.menu = null;
  render();
}
function lockMenuItems(l) {
  return [
    ...actions(l).map((a) => ({ label: actionLabel(a), ic: a.type === "release" ? "school" : "plus", act: () => doAction(l, a) })),
    { label: "Share invite link", ic: "share", act: () => share(l.invite) },
    ...(l.status === "paid" || l.funded === 0 ? [{ label: "Remove from my list", ic: "x", act: async () => {
      const ok = await form("Remove from your list?", { confirm: "Remove", fields: [],
        intro: `“${l.fee}” will be hidden on this device. It stays on the blockchain${l.status === "paid" ? "" : ", and anyone with its link can still chip in"}. Opening its link brings it back.` });
      if (!ok) return;
      if (ui.panel?.lockId === l.id) ui.panel = null;
      removeLock(l.id);
      toast("Removed from your list");
    } }] : []),
    { label: "View receipt", ic: "doc", act: () => { ui.panel = { kind: "receipt", lockId: l.id }; render(); } }
  ];
}
function openLockMenu(e, lock) {
  e.stopPropagation();
  const items = lockMenuItems(lock);
  const r = e.currentTarget.getBoundingClientRect();
  const height = items.length * 38 + 16;
  ui.menu = {
    lockId: lock.id,
    items,
    x: Math.max(10, Math.min(r.right - 240, window.innerWidth - 252)),
    y: Math.min(r.bottom + 6, Math.max(10, window.innerHeight - height - 10))
  };
  render();
}
function lockMenuEl() {
  return h("div", {
    class: "lockmenu",
    role: "menu",
    style: `left:${ui.menu.x}px;top:${ui.menu.y}px`
  }, ui.menu.items.map((it) => h(
    "button",
    { class: `menu-item ${it.tone ?? ""}`, role: "menuitem", onclick: () => {
      ui.menu = null;
      it.act();
    } },
    icon(it.ic, 16),
    h("span", {}, it.label)
  )));
}
var pageHead = (title, sub, action) => h(
  "div",
  { class: "pagehead" },
  h("div", {}, h("h1", {}, title), h("p", { class: "pagesub" }, sub)),
  action
);
var headRow = (cols, areas) => h(
  "div",
  { class: "thead", role: "row" },
  cols.map((c, i) => h("span", { class: `th a-${areas[i]}`, role: "columnheader" }, c))
);
var cell = (label, content, area) => h("div", { class: `tcell a-${area}`, "data-th": label, role: "cell" }, content);
var dotsBtn = (onClick) => h("button", { class: "dots", "aria-label": "Actions", onclick: onClick }, icon("dots", 18));
var statusPill = (status) => status === "paid" ? pill("Paid to school", "green") : pill("Collecting", "blue");
function locksTable(s) {
  const rows = s.locks.map((l) => {
    const c = contactById(l.contactId);
    const pct = Math.min(100, Math.round(l.funded / l.target * 100));
    const selected = ui.panel?.kind === "receipt" && ui.panel.lockId === l.id;
    const open = () => {
      ui.panel = { kind: "receipt", lockId: l.id };
      render();
    };
    return h(
      "div",
      { class: `trow ${selected ? "selected" : ""}`, role: "button", tabindex: 0, onclick: open, onkeydown: (e) => e.key === "Enter" && open() },
      cell("FEE & SCHOOL", h("div", { class: "fee" }, h("b", {}, l.fee), h("span", {}, c.name)), "fee"),
      cell("PROGRESS", h("span", { class: "bar-track" }, h("span", { class: `bar-fill ${l.bar}`, style: `width:${pct}%` })), "progress"),
      cell("STATUS", statusPill(l.status), "status"),
      cell("DEADLINE", h("span", { class: "deadline" }, l.deadline), "deadline"),
      cell("AMOUNT", l.status === "paid" ? h("b", { class: "amount" }, money(l.funded)) : h("b", { class: "amount" }, money(l.funded), h("span", { class: "amount-total" }, ` / ${money(l.target)}`)), "amount"),
      cell("ACTIONS", dotsBtn((e) => openLockMenu(e, l)), "actions")
    );
  });
  return h(
    "section",
    { class: "tbl locks", "aria-label": "School fee locks" },
    headRow(["FEE & SCHOOL", "PROGRESS", "STATUS", "DEADLINE", "AMOUNT", "ACTIONS"], ["fee", "progress", "status", "deadline", "amount", "actions"]),
    rows
  );
}
function pageHome() {
  const s = getState();
  return [
    pageHead("Home", "Manage and track school fee locks", btn("primary", "plus", "New lock", () => {
      ui.modal = true;
      ui.preselect = null;
      render();
    })),
    h("div", { class: "balrow" }, h("span", { class: "bal-label" }, "Test Balance:"), h("span", { class: "pill green bal-pill" }, money(s.balance))),
    locksTable(s)
  ];
}
function pagePeople() {
  const s = getState();
  const schools = s.contacts.filter((c) => c.type === "school").length;
  const family = s.contacts.length - schools;
  const tabs = [
    ["all", `All (${s.contacts.length})`],
    ["schools", `Schools (${schools})`],
    ["family", `Family & Contributors (${family})`]
  ];
  const shown = s.contacts.filter((c) => ui.tab === "all" || ui.tab === "schools" === (c.type === "school"));
  const rows = shown.map((c) => {
    const selected = ui.panel?.kind === "contact" && ui.panel.contactId === c.id;
    const open = () => {
      ui.panel = { kind: "contact", contactId: c.id };
      render();
    };
    return h(
      "div",
      { class: `trow ${selected ? "selected" : ""}`, role: "button", tabindex: 0, onclick: open, onkeydown: (e) => e.key === "Enter" && open() },
      cell("NAME", h("div", { class: "who" }, contactIcon(c), h("b", {}, c.name)), "name"),
      cell("TYPE", pill(c.type === "school" ? "School" : "Family", "blue"), "type"),
      cell("ACCOUNT / WALLET", h("span", { class: "mono" }, short(c.address)), "account"),
      cell("STATUS", c.type === "school" ? pill(c.isDemo ? "Demo recipient" : "Saved recipient", "green") : pill("Contributor", "gray"), "status"),
      cell("ACTIONS", dotsBtn((e) => {
        e.stopPropagation();
        open();
      }), "actions")
    );
  });
  return [
    pageHead(
      "People & Schools",
      "Saved names and receiving accounts for your school fee locks.",
      // Invite-first: a join link brings the person in, then locks name them.
      btn("primary", "plus", "Add contact", async () => {
        const v = await form("Add contact", { confirm: "Save", fields: [
          { key: "name", label: "Name" }, { key: "address", label: "Wallet address (C… or G…)" },
          { key: "type", label: "Type", options: [["school", "School"], ["family", "Family"]] }],
          check: ({ name, address }) => !name ? "Enter a name" : !validAddress(address) ? "That is not a wallet address" : getState().contacts.some((c) => c.id === address) ? "This address is already saved" : "" });
        if (v) { addContact(v.name, v.address, v.type); toast(`${v.name} saved`); }
      })
    ),
    h(
      "div",
      { class: "tabs", role: "tablist" },
      tabs.map(([key, label]) => h("button", { class: `tab ${ui.tab === key ? "active" : ""}`, role: "tab", "aria-selected": ui.tab === key, onclick: () => {
        ui.tab = key;
        render();
      } }, label))
    ),
    h(
      "section",
      { class: "tbl contacts", "aria-label": "Contacts" },
      headRow(["NAME", "TYPE", "ACCOUNT / WALLET", "STATUS", "ACTIONS"], ["name", "type", "account", "status", "actions"]),
      rows.length ? rows : h("p", { class: "pagesub", style: "padding:18px" }, "Nothing here yet.")
    )
  ];
}
var kv = (label, ...values) => h("div", { class: "kvrow" }, h("span", { class: "kv-label" }, label), h("span", { class: "kv-val" }, values));
function activityTable(s) {
  return h(
    "div",
    { class: "tbl bare activity" },
    headRow(["ACTIVITY", "WHEN", "STATUS", "AMOUNT"], ["what", "when", "status", "amount"]),
    s.activity.map((a) => h(
      "div",
      { class: "trow static", role: "row" },
      cell("ACTIVITY", h("span", { class: "act" }, a.what), "what"),
      cell("WHEN", h("span", { class: "muted" }, a.when), "when"),
      cell("STATUS", a.status === "Completed" ? pill("Completed", "green") : pill("Locked", "gray"), "status"),
      cell("AMOUNT", h("b", { class: `amount ${a.amount > 0 ? "pos" : ""}` }, signed(a.amount)), "amount")
    ))
  );
}
function pageAccount() {
  const s = getState();
  const faucet = () => progress("Adding $500 test money", async (step) => { step("Minting on testnet, up to a minute…"); await getTestMoney(); }, {
    signs: false,
    successTitle: "Test money added",
    successMessage: "Your demo balance has been updated.",
    checkMessage: "Check your test balance before trying again; the money may already have arrived.",
  });
  return [
    pageHead(
      "Account",
      "Manage your biometric passkey sign-in and demo balance.",
      btn("primary", "plus", "Get test money", faucet)
    ),
    h(
      "section",
      { class: "card" },
      h("header", { class: "card-head" }, h("h2", {}, "Passkey & Identity")),
      h(
        "div",
        { class: "pk-row" },
        h("span", { class: "pk-avatar" }, icon("fingerprint", 22)),
        h(
          "div",
          { class: "pk-meta" },
          h("b", {}, "Biometric Passkey Active"),
          h("span", {}, `Signed in as ${s.user.name} \xB7 Protected by device hardware passkey (no seed phrases needed).`)
        ),
        h(
          "div",
          { class: "pk-actions" },
          h("span", { class: "pill dotpill" }, h("i", { class: "dot" }), "Connected"),
          btn("outline", null, "Sign out", signOut)
        )
      ),
      h(
        "div",
        { class: "kvlist" },
        kv(
          "Your smart account",
          h("span", { class: "mono" }, short(s.user.address)),
          h("button", { class: "copybtn", "aria-label": "Copy address", onclick: () => copyText(s.user.address, "Address copied") }, icon("copy", 15)),
          pill("Testnet", "green")
        ),
        kv("Authentication device", s.user.device)
      )
    ),
    h(
      "section",
      { class: "card" },
      h("header", { class: "card-head" }, h("h2", {}, "Test Balance & Demo Faucet")),
      h(
        "div",
        { class: "faucet-row" },
        h(
          "div",
          { class: "faucet-meta" },
          h("span", { class: "small-label" }, "Available test balance"),
          h("div", { class: "big-balance" }, money(s.balance)),
          h("span", { class: "sub" }, "Testnet stablecoins for demonstrating school fee locks.")
        ),
        btn("primary", "plus", "Get test money", faucet)
      ),
      h("div", { class: "card-sub" }, h("h3", {}, "Recent test balance activity")),
      activityTable(s)
    )
  ];
}
function panelHead(title, right) {
  return h(
    "header",
    { class: "panel-head" },
    h("button", { class: "iconbtn", "aria-label": "Close panel", onclick: () => {
      ui.panel = null;
      render();
    } }, icon("x", 18)),
    h("h2", {}, title),
    h("div", { class: "panel-head-right" }, right)
  );
}
var kvline = (label, value) => h("div", { class: "kvline" }, h("span", { class: "kv-label" }, label), h("span", { class: "kv-val" }, value));
function receiptPanel(l) {
  const c = contactById(l.contactId);
  const paid = l.status === "paid";
  const txLink = h("a", { class: "txlink", target: "_blank", rel: "noopener",
    href: l.tx ? `https://stellar.expert/explorer/testnet/tx/${l.tx}` : `https://stellar.expert/explorer/testnet/contract/${contractId}` },
    l.tx ? short(l.tx, 4) : "View contract", icon("arrowUpRight", 13));
  return [
    panelHead("Payment Receipt", btn("outline", "share", "Share link", () => share(l.invite))),
    h(
      "div",
      { class: "panel-body" },
      h(
        "div",
        { class: "success" },
        h("span", { class: "success-check" }, icon("check", 16)),
        h("span", { class: "success-title" }, paid ? "Paid in full" : "Collecting"),
        h("div", { class: "success-amount" }, money(l.funded)),
        h("span", { class: "success-sub" }, paid ? `Transferred to ${c.name}` : `Saving for ${c.name} \xB7 ${money(l.target)} target`)
      ),
      h(
        "div",
        { class: "kvlines" },
        kvline(paid ? "Paid to" : "Going to", h("span", { class: "who-inline" }, c.type === "school" ? icon("school", 15) : null, `${c.name} (${shortMid(c.address)})`)),
        kvline("Fee description", l.fee),
        kvline("Released by", l.releasedBy),
        kvline("Date & time", l.paidOn ?? "\u2014"),
        kvline("Transaction", txLink)
      ),
      l.contributions.length ? h(
        "div",
        { class: "fundedby" },
        h("h3", {}, `Funded together by (${l.contributions.length})`),
        l.contributions.map((p) => h(
          "div",
          { class: "funder" },
          h("span", { class: "c-init" }, p.initials),
          h("span", { class: "funder-name" }, p.who),
          h("b", {}, money(p.amount))
        ))
      ) : null
    ),
    paid ? h(
      "footer",
      { class: "panel-foot" },
            h("span", { class: "panel-caption" }, "\u{1F512} Recorded on-chain.")
    ) : l.status === "collecting" && l.funded >= l.target && l.releasedById === "you" ? h(
      "footer",
      { class: "panel-foot" },
      btn("primary", "school", "Send to school", () => doAction(l, { type: "release" }))
    ) : null
  ];
}
function contactPanel(c) {
  return [
    panelHead("Contact Details"),
    h(
      "div",
      { class: "panel-body contact-body" },
      h(
        "div",
        { class: "contact-hero" },
        contactIcon(c, 56),
        h("h2", {}, c.name),
        h("span", { class: "contact-sub" }, c.sub)
      ),
      h(
        "div",
        { class: "detail-card" },
        h(
          "div",
          { class: "detail-row" },
          h("span", { class: "small-label" }, "Receiving account"),
          h(
            "div",
            { class: "detail-val mono" },
            short(c.address),
            h("button", { class: "copybtn", "aria-label": "Copy address", onclick: () => copyText(c.address, "Address copied") }, icon("copy", 15))
          )
        ),
        h(
          "div",
          { class: "detail-row" },
          h("span", { class: "small-label" }, "Privacy note"),
          h("span", { class: "detail-val" }, c.isDemo ? "Built into the demo and shared with all users." : "Saved locally in your app database (not published on-chain).")
        ),
        h(
          "div",
          { class: "detail-row" },
          h("span", { class: "small-label" }, c.statLabel),
          h("span", { class: "detail-val" }, c.stat)
        )
      )
    ),
    h(
      "footer",
      { class: "panel-foot" },
      btn("outline", null, "Edit details", toastSoon),
      c.type === "school" ? btn("primary", null, `Start lock for ${c.name}`, () => {
        ui.modal = true;
        ui.preselect = c.id;
        render();
      }) : null
    )
  ];
}
function panelEl() {
  const body = ui.panel.kind === "receipt" ? receiptPanel(s_lock(ui.panel.lockId)) : contactPanel(s_contact(ui.panel.contactId));
  return h("aside", { class: "panel", "aria-label": ui.panel.kind === "receipt" ? "Payment Receipt" : "Contact Details" }, body);
}
var s_lock = (id) => getState().locks.find((l) => l.id === id);
var s_contact = (id) => contactById(id);
let selectMenuId = 0;
function selectBox(options, selectedId, onPick, label) {
  let current = options.find((o) => o.id === selectedId) ?? options[0];
  const showCheck = options.length > 1;
  const id = `lock-select-${++selectMenuId}`;
  const btnEl = h("button", { class: "select-btn", type: "button", "aria-haspopup": "listbox", "aria-expanded": "false", "aria-controls": id, "aria-label": label });
  const menu = h("div", { class: "select-menu", role: "listbox", hidden: true });
  menu.id = id;
  menu.setAttribute("aria-label", label);
  const root = h("div", { class: "select" }, btnEl, menu);
  let isOpen = false;
  const position = () => {
    const rect = btnEl.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const opensAbove = below < Math.min(menu.scrollHeight, 220) && above > below;
    const height = Math.min(280, Math.max(88, opensAbove ? above : below));
    const width = Math.min(rect.width, window.innerWidth - 24);
    menu.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))}px`;
    menu.style.width = `${width}px`;
    menu.style.maxHeight = `${height}px`;
    menu.style.top = opensAbove
      ? `${Math.max(12, rect.top - height - 6)}px`
      : `${Math.min(window.innerHeight - height - 12, rect.bottom + 6)}px`;
  };
  const close = (returnFocus = false) => {
    if (!isOpen) return;
    isOpen = false;
    menu.hidden = true;
    btnEl.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", onOutside);
    document.removeEventListener("scroll", onReposition, true);
    window.removeEventListener("resize", onReposition);
    if (returnFocus) btnEl.focus();
  };
  const onOutside = (e) => { if (!root.contains(e.target)) close(); };
  const onReposition = () => { if (isOpen) position(); };
  const show = (focusSelected = false) => {
    if (isOpen) return;
    isOpen = true;
    menu.hidden = false;
    btnEl.setAttribute("aria-expanded", "true");
    position();
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("scroll", onReposition, true);
    window.addEventListener("resize", onReposition);
    if (focusSelected) menu.querySelector('[aria-selected="true"]')?.focus();
  };
  const paint = () => {
    btnEl.replaceChildren(
      h(
        "span",
        { class: "select-face" },
        current.face(),
        showCheck ? h("span", { class: "select-check" }, icon("check", 14)) : null
      ),
      icon("chevron", 16, "select-caret")
    );
    menu.replaceChildren(...options.map((o) => h(
      "button",
      { class: `select-opt ${o.id === current.id ? "active" : ""}`, role: "option", "aria-selected": o.id === current.id, type: "button", onclick: (e) => {
        e.stopPropagation();
        pick(o.id);
        }, onkeydown: (e) => {
          const choices = [...menu.querySelectorAll('[role="option"]')];
          const index = choices.indexOf(e.currentTarget);
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            close(true);
          } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            choices[(index + (e.key === "ArrowDown" ? 1 : choices.length - 1)) % choices.length]?.focus();
          } else if (e.key === "Home" || e.key === "End") {
            e.preventDefault();
            choices[e.key === "Home" ? 0 : choices.length - 1]?.focus();
          }
        } },
      o.face()
    )));
  };
  const pick = (id) => {
    current = options.find((o) => o.id === id) ?? current;
    paint();
    onPick(id);
      close(true);
  };
  btnEl.addEventListener("click", (e) => {
    e.stopPropagation();
      isOpen ? close() : show();
  });
  btnEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        show(true);
      } else if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
  });
  menu.addEventListener("keydown", (e) => e.stopPropagation());
  menu.addEventListener("click", (e) => e.stopPropagation());
  paint();
  return root;
}
function modalEl() {
  const s = getState();
  if (!s.contacts.some((c) => c.type === "school")) {
      const close = () => { ui.modal = false; render(); };
      return h("div", { class: "overlay", onclick: close },
        h("div", { class: "modal-card empty-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "empty-modal-title", onclick: (e) => e.stopPropagation() },
          h("header", { class: "modal-head" },
            h("div", {}, h("h2", { id: "empty-modal-title" }, "Add a school to get started"), h("p", { class: "pagesub" }, "A lock needs a school to send the payment to.")),
            h("button", { class: "iconbtn", "aria-label": "Close", onclick: close }, icon("x", 18))
          ),
          h("div", { class: "modal-body" }, h("p", {}, "Save the school under People & Schools, then come back to create a fee lock.")),
          h("footer", { class: "modal-foot" },
            h("button", { class: "btn ghost", onclick: close }, "Not now"),
            btn("primary", "people", "Go to People & Schools", () => { close(); location.hash = "#/people"; })
          )
        )
      );
  }
  const schools = s.contacts.filter((c) => c.type === "school");
  let schoolId = ui.preselect ?? schools[0].id;
  let together = true;
  const schoolFace = (id) => {
    const c = contactById(id);
    return () => h("span", { class: "select-face-main" }, contactIcon(c, 26), h("span", { class: "select-name" }, h("b", {}, c.name), h("span", { class: "select-sub" }, `\u2713 ${shortMid(c.address)}`)));
  };
  const schoolSelect = selectBox(
    schools.map((c) => ({ id: c.id, face: schoolFace(c.id) })),
    schoolId,
    (id) => {
      schoolId = id;
    },
    "School"
  );
  const releaserOptions = [
    { id: "you", face: () => h("span", { class: "select-face-main plain" }, icon("shield", 16), h("b", {}, `${s.user.name} (You)`)) },
    ...s.contacts.filter((c) => c.type === "family").map((c) => ({
      id: c.id,
      face: () => h("span", { class: "select-face-main" }, contactIcon(c, 22), h("b", {}, c.name))
    }))
  ];
  let releaserId = "you";
  const releaserSelect = selectBox(releaserOptions, "you", (id) => {
    releaserId = id;
  }, "Who releases the funds");
  let contrib = "together";
  const choiceBtns = [
    ["just", "Just me", "I pay, someone else sends"],
    ["together", "Together", "Invite family to chip in"]
  ].map(([key, title, sub]) => h(
    "button",
    { class: `choice ${key === "together" === together ? "active" : ""}`, type: "button", "aria-pressed": key === "together" === together, onclick: (e) => {
      contrib = key;
      for (const b of choiceBtns) {
        b.classList.toggle("active", b === e.currentTarget);
        b.setAttribute("aria-pressed", b === e.currentTarget);
      }
    } },
    h("b", {}, title),
    h("span", {}, sub),
    h("span", { class: "choice-check" }, icon("check", 13))
  ));
  const feeInput = h("input", { type: "text", value: "Term fees", "aria-label": "Fee description", maxlength: "40" });
  const amountInput = h("input", { type: "number", min: "1", step: "0.01", value: "400.00", "aria-label": "Target amount in dollars" });
  const in30 = new Date(Date.now() + 30 * 864e5);
  const defaultDate = `${in30.getFullYear()}-${String(in30.getMonth() + 1).padStart(2, "0")}-${String(in30.getDate()).padStart(2, "0")}`;
  const dateInput = h("input", { type: "date", value: defaultDate, "aria-label": "Deadline" });
  const close = () => {
    ui.modal = false;
    ui.preselect = null;
    render();
  };
  const problem = h("p", { class: "dlg-error" });
  dateInput.min = new Date().toISOString().slice(0, 10);
  dateInput.max = new Date(Date.now() + 89 * 864e5).toISOString().slice(0, 10);
  const submit = async () => {
    const amount = amountInput.value, fee = feeInput.value.trim();
    const taken = getState().locks.some((l) => l.status !== "paid" && Number(l.raw.deadline) * 1000 > Date.now() && l.fee.trim().toLowerCase() === fee.toLowerCase());
    const bad = !fee ? "Describe the fee" : taken ? `You already have an open lock called “${fee}”. Use another name, such as “${fee} – Term 2”.` : new TextEncoder().encode(fee).length > 64 ? "The description is too long"
      : !/^\d+(\.\d{1,2})?$/.test(amount) || +amount <= 0 || +amount > 1e6 ? "Enter an amount above $0, with up to 2 decimals"
      : !dateInput.value || dateInput.value < dateInput.min || dateInput.value > dateInput.max ? "Pick a deadline within the next 89 days"
      : contrib === "just" && +amount > getState().balance ? `You have $${getState().balance}. Add test money first, or choose Together.`
      : contrib === "just" && releaserId === "you" ? "Choose who will send it under “Who releases the funds?”. Add them first under People & Schools as Family."
      : schoolId === (releaserId === "you" ? getState().user.address : releaserId) ? "The school can't also be the one who releases" : "";
    problem.textContent = bad;
    if (bad) return;
    const input = { fee, contactId: schoolId, target: amount, deadlineISO: dateInput.value, together: contrib === "together", releasedById: releaserId };
    ui.modal = false;
    ui.preselect = null;
    render();
    let made;
    if (await progress("Creating lock", async (step) => { made = await createLock(input, step); return made.hash; }, { showSuccess: false })) {
      share(made.invite, { created: true, hash: made.hash });
    }
  };
  const card = h(
    "div",
    { class: "modal-card", role: "dialog", "aria-modal": "true", "aria-labelledby": "create-lock-title", onclick: (e) => e.stopPropagation() },
    h(
      "header",
      { class: "modal-head" },
      h("div", {}, h("h2", { id: "create-lock-title" }, "Create a new lock"), h("p", { class: "pagesub" }, "Set aside funds for one school fee, alone or together.")),
      h("button", { class: "iconbtn", "aria-label": "Close", onclick: close }, icon("x", 18))
    ),
    h(
      "div",
      { class: "modal-body" },
      h(
        "label",
        { class: "field" },
        h("span", { class: "field-label" }, "Fee description"),
        feeInput,
        h("span", { class: "field-hint" }, "Keep it general (avoid a child's full name) since this is recorded on-chain.")
      ),
      h("label", { class: "field" }, h("span", { class: "field-label" }, "School"), schoolSelect),
      h(
        "div",
        { class: "field-grid" },
        h("label", { class: "field" }, h("span", { class: "field-label" }, "Target amount"), h("span", { class: "money-wrap" }, h("span", { class: "money-sym" }, "$"), amountInput)),
        h("label", { class: "field" }, h("span", { class: "field-label" }, "Deadline"), h("span", { class: "date-wrap" }, dateInput, icon("calendar", 15, "date-icn")))
      ),
      h("div", { class: "field" }, h("span", { class: "field-label" }, "Who is contributing?"), h("div", { class: "choices" }, choiceBtns)),
      h("div", { class: "field" }, h("span", { class: "field-label" }, "Who releases the funds?"), releaserSelect),
      problem
    ),
    h(
      "footer",
      { class: "modal-foot" },
      h("button", { class: "btn ghost", onclick: close }, "Cancel"),
      btn("primary", null, "Create lock & get invite link", submit)
    )
  );
  return h("div", { class: "overlay", onclick: close }, card);
}
var MONTHS2 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var routes = { home: pageHome, people: pagePeople, account: pageAccount };
function render() {
  view.replaceChildren(shell(getState().user.address ? (routes[ui.route] ?? routes.home)() : [
    pageHead("Earmarked for Education", "Sign in with your fingerprint. Testnet only, no real money.",
      btn("primary", "fingerprint", "Create wallet", () => progress("Creating your wallet", () => signIn(true), {
        successTitle: "Your account is ready",
        successMessage: "Your smart account is set up and ready to use on Stellar testnet.",
        checkMessage: "If an account was created, try signing in instead of creating another.",
      }))),
    btn("outline", null, "I already have one", () => progress("Signing in", async () => { await signIn(false); }, {
      successTitle: "You’re signed in",
      successMessage: "Your account is ready to use.",
      checkMessage: "Check your connection, then try signing in again.",
    }))]));
}
window.addEventListener("hashchange", () => {
  ui.route = location.hash.replace(/^#\/?/, "") || "home";
  ui.panel = null;
  ui.modal = false;
  render();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && (ui.modal || ui.panel || ui.menu)) {
    ui.modal = false;
    ui.panel = null;
    ui.menu = null;
    render();
  }
});
subscribe(render);
render();
restore().catch((e) => toast(explain(e).message));
    