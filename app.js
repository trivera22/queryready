/* QueryReady: SQL interview practice on real Kaggle data.
   Plain static site: sql.js (SQLite in the browser) + Kaggle's public API. No backend. */
(function () {
"use strict";

/* ---------- Small helpers ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtBytes = b => b == null ? "?" : b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(0) + " KB" : (b / 1048576).toFixed(1) + " MB";
const plural = (n, w) => `${n.toLocaleString()} ${w}${n === 1 ? "" : "s"}`;
const LEVELS = ["Easy", "Medium", "Hard"];
const KAGGLE = "https://www.kaggle.com";
const PACKS = window.QR_PACKS;
const GUIDE = window.QR_GUIDE;
const CONCEPTS = GUIDE.filter(g => g.id !== "playbook");
const chapter = id => GUIDE.find(g => g.id === id);

/* ---------- Hand-built art: pixel sprites, window chrome, wave bands ---------- */
const PAL = { o: "#1b0f0f", a: "#e39a48", A: "#cd7d3b", l: "#f6e3c1", w: "#5f2731", r: "#b8532e", g: "#8fc46a", y: "#f2c25a" };
const SPRITES = {
  db: ["..oooooooo..", ".oaaaaaaaao.", "oaallaaaaaao", ".oaaaaaaaao.", "oAoooooooAAo", "oaaaaaaaaaao", ".oaaaaaaaao.", "oAoooooooAAo", "oaaaaaaaaaao", ".oaaaaaaaao.", "..oooooooo.."],
  search: ["...oooo.....", "..ollllo....", ".ollaallo...", ".olaaaalo...", ".olaaaalo...", ".ollaallo...", "..ollllo....", "...ooooro...", ".......oro..", "........oro.", ".........oro", "..........o."],
  term: ["oooooooooooo", "oaaaaaaaaaao", "oooooooooooo", "owwwwwwwwwwo", "owlwwwwwwwwo", "owwlwwwwwwwo", "owlwwwyyywwo", "owwwwwwwwwwo", "oooooooooooo"],
  clock: ["...oooooo...", "..ollllllo..", ".ollllolllo.", "olllllollllo", "olllllollllo", "olllllooooo.", "ollllllllllo", "olllllllllll", ".ollllllllo.", "..ollllllo..", "...oooooo..."],
  book: ["oooooo.oooooo", "olllloooollllo", "olwwlloollwwlo", "ollllloollllo", "olwwwlloollwlo", "ollllloollllo", "olwwlloollwwlo", "ollllloollllo", "oooooooooooooo"],
  trophy: ["oooooooooo", "oyyyyyyyyo", "oyylyyyyyo", "oyylyyyyyo", ".oyyyyyyo.", "..oyyyyo..", "...oyyo...", "...oyyo...", "..oooooo..", "..orrrro..", "..oooooo.."],
  bulb: ["...oooo...", "..oyyyyo..", ".oyylyyyo.", ".oylyyyyo.", ".oyyyyyyo.", "..oyyyyo..", "...oaao...", "...oooo...", "...oaao...", "....oo...."],
  coffee: ["...A...A......", "....A...A.....", "...A...A......", "ooooooooooo...", "owwwwwwwwwo...", "olllllllllooo.", "olrrrrrrrrlo.o", "olllllllllo..o", "olllllllllooo.", ".ollllllllo...", "..oooooooo....", "oaaaaaaaaaaao.", ".ooooooooooo.."],
  pizza: ["oooooooooooooo", "oAAAAAAAAAAAAo", "oyyyyyyyyyyyyo", ".oyrryyyyyyyo.", ".oyrryyyyrryo.", "..oyyyyyyrro..", "..oyyrryyyyo..", "...oyrryyyo...", "...oyyyyyyo...", "....oyyyyo....", ".....oyyo.....", "......oo......"],
  tv: ["...o....o.....", "....o..o......", ".....oo.......", "oooooooooooooo", "owwwwwwwwwwwwo", "owwwwlwwwwwwwo", "owwwwllwwwwwwo", "owwwwlllwwwwwo", "owwwwllwwwwwwo", "owwwwlwwwwwwwo", "owwwwwwwwwwwwo", "oooooooooooooo", "...oo....oo..."],
  ball: ["....oooo....", "..oorrrroo..", ".orrlrrrrro.", ".orlrrrrrro.", "orrrooooorro", "ooooollloooo", "olllolllollo", "olllooooollo", ".ollllllllo.", "..oolllloo..", "....oooo...."],
  smile: ["....oooo....", "..ooyyyyoo..", ".oyyyyyyyyo.", ".oyyoyyoyyo.", "oyyyoyyoyyyo", "oyyyyyyyyyyo", "oyoyyyyyyoyo", "oyyoyyyyoyyo", ".oyyooooyyo.", ".oyyyyyyyyo.", "..ooyyyyoo..", "....oooo...."],
  rocket: [".....oo.....", "....ollo....", "...ollllo...", "...olwwlo...", "...olwwlo...", "...ollllo...", "...ollllo...", "..oolllloo..", ".orolllloro.", ".orooooooro.", "....aAAa....", ".....aa....."],
  medal: ["owwo....orro", ".owwo..orro.", "..owwoorro..", "...owworo...", "....oooo....", "...oyyyyo...", "..oyylyyyo..", ".oyylyyyyyo.", ".oyyyyAyyyo.", ".oyyyAAyyyo.", "..oyyyAyyo..", "...oyyyyo...", "....oooo...."],
  clap: ["oooooooooooo", "olwwllwwllwo", "oooooooooooo", "owwwwwwwwwwo", "owllllwwwwwo", "owwwwwwwwwwo", "owlllllllwwo", "owwwwwwwwwwo", "owllllwwwwwo", "owwwwwwwwwwo", "oooooooooooo"]
};
const PACK_ICON = { coffee: ["coffee", "Coffee cup"], pizza: ["pizza", "Pizza slice"], netflix: ["tv", "TV"], pokemon: ["ball", "Capture ball"], happiness: ["smile", "Smiley face"], unicorns: ["rocket", "Rocket"], olympics: ["medal", "Medal"], movies: ["clap", "Clapperboard"] };
function packIcon(p) { const [n, t] = PACK_ICON[p.id] || ["db", "Database"]; return px(n, t); }
function px(name, title) {
  const rows = SPRITES[name], w = Math.max(...rows.map(r => r.length)), h = rows.length;
  let rects = "";
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (PAL[c]) rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PAL[c]}"/>`; }));
  return `<svg class="px" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title || name)}" preserveAspectRatio="xMidYMid meet">${rects}</svg>`;
}
function bar(title, extra) { return `<div class="bar"><span class="rings"><i></i><i></i><i></i></span><span>${title}</span><span class="grow"></span>${extra || ""}</div>`; }
function waves(top, bottom) {
  // Layered hills like Tanner's reference art: wine, rust and an amber thread
  return `<svg class="waves" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
    <rect width="1440" height="120" fill="${top}"/>
    <path d="M0 64 C 260 10, 520 10, 760 52 S 1220 118, 1440 40 L1440 120 L0 120Z" fill="#5f2731"/>
    <path d="M0 92 C 300 50, 600 60, 860 88 S 1260 120, 1440 76 L1440 120 L0 120Z" fill="#b8532e"/>
    <path d="M0 104 C 320 80, 640 88, 900 104 S 1280 120, 1440 98 L1440 120 L0 120Z" fill="${bottom}"/>
    <path d="M0 58 C 260 4, 520 4, 760 46 S 1220 112, 1440 34" fill="none" stroke="#e39a48" stroke-width="2"/></svg>`;
}

/* ---------- Saved progress (this browser only) ---------- */
const KEY = "queryready-v1";
const blank = () => ({ packId: null, cur: {}, drafts: {}, q: {}, reads: {}, mocks: [], mock: null, custom: {}, ai: {} });
let S = blank();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.q) S = Object.assign(blank(), s); } catch (e) {}
let saveWarned = false;
function save() { saveLocal(); queuePush(); }
function saveLocal() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) {
    // Browser storage is full (or blocked). Say so once instead of silently losing progress.
    if (!saveWarned) { saveWarned = true; storageNotice("Your browser's storage is full, so new progress isn't being saved. Remove a loaded dataset under “Your loaded datasets” on Find data to free space."); }
  }
}
function storageNotice(msg) {
  let b = $("notice");
  if (!b) { b = document.createElement("div"); b.id = "notice"; b.className = "wrap"; b.style.paddingTop = "12px"; $("view").before(b); }
  b.hidden = false; b.innerHTML = `<div class="err" role="alert">${esc(msg)} <button type="button" class="btn small" id="dismissnote">OK</button></div>`;
  $("dismissnote").onclick = () => { b.hidden = true; b.innerHTML = ""; };
}

/* ---------- Accounts (optional): Supabase sign-in + cloud copy of progress ----------
   Guests keep using localStorage only. When someone signs in, their local progress is merged into
   the account and every later save is merged again, so two devices never overwrite each other.
   The key in config.js is the public "anon/publishable" key: row-level security in
   supabase/setup.sql means each signed-in person can read and write only their own row. */
const ACC = window.QR_ACCOUNTS || {};
const sb = ACC.url && ACC.anonKey && window.supabase
  ? window.supabase.createClient(ACC.url, ACC.anonKey, { auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
const SYNCED = ["q", "mocks", "reads", "ai", "drafts"];
let user = null, recovering = false, syncMsg = "", pushTimer = null, overwriteNext = false, firstSync = null;
const pickSynced = o => Object.fromEntries(SYNCED.map(k => [k, o[k]]));
function mergeQ(a, b) {
  if (!a) return b; if (!b) return a;
  const base = (b.attempts || 0) > (a.attempts || 0) ? Object.assign({}, a, b) : Object.assign({}, b, a);
  const at = [a.solvedAt, b.solvedAt].filter(Boolean);
  return Object.assign(base, {
    attempts: Math.max(a.attempts || 0, b.attempts || 0),
    hint: !!(a.hint || b.hint), revealed: !!(a.revealed || b.revealed), solved: !!(a.solved || b.solved),
    concepts: [...new Set([...(a.concepts || []), ...(b.concepts || [])])],
    solvedAt: at.length ? Math.min(...at) : undefined
  });
}
// a = this device, b = the account. Progress only ever grows: solved stays solved, mocks and reads add up.
function mergeProgress(a, b) {
  a = a || {}; b = b || {};
  const q = Object.assign({}, a.q);
  for (const [id, r] of Object.entries(b.q || {})) q[id] = mergeQ(q[id], r);
  const mocks = {}; for (const m of [...(b.mocks || []), ...(a.mocks || [])]) mocks[m.date + "|" + m.pack] = m;
  const ai = Object.assign({}, b.ai);
  for (const [pid, list] of Object.entries(a.ai || {})) { const seen = new Set((ai[pid] || []).map(x => x.id)); ai[pid] = (ai[pid] || []).concat(list.filter(x => !seen.has(x.id))); }
  return {
    q, ai,
    mocks: Object.values(mocks).sort((x, y) => x.date - y.date),
    reads: Object.assign({}, b.reads, a.reads),
    drafts: Object.assign({}, b.drafts, a.drafts)
  };
}
function setSync(msg) { syncMsg = msg; const el = $("syncmsg"); if (el) el.textContent = msg; paintAccount(); }
async function pullMerge() {
  const { data, error } = await sb.from("progress").select("data").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  if (data && data.data) { Object.assign(S, mergeProgress(pickSynced(S), data.data)); saveLocal(); }
}
async function push() {
  clearTimeout(pushTimer); pushTimer = null;
  if (!sb || !user) return;
  try {
    if (overwriteNext) overwriteNext = false; else await pullMerge();
    const { error } = await sb.from("progress").upsert({ user_id: user.id, data: pickSynced(S), updated_at: new Date().toISOString() });
    if (error) throw error;
    setSync("Saved to your account at " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
  } catch (e) {
    console.warn("QueryReady sync:", e);
    setSync("Couldn't reach your account just now. Progress is safe on this device and will sync on your next save.");
  }
}
function queuePush() { if (sb && user) { clearTimeout(pushTimer); pushTimer = setTimeout(push, 2500); } }
const signedInView = () => ["ready", "account"].includes((location.hash || "#find").slice(1).split("-")[0]);
function onSignedIn(u) {
  const changed = !user || user.id !== u.id; user = u; paintAccount();
  if (!changed) return;
  setSync("Syncing your progress…");
  firstSync = push().then(() => { if (signedInView() || (location.hash || "").startsWith("#guide")) route(); });
}
if (sb) {
  sb.auth.onAuthStateChange((event, session) => {
    // Supabase advises against awaiting its own calls inside this callback, so defer the work.
    setTimeout(() => {
      if (event === "PASSWORD_RECOVERY") { recovering = true; if (session) onSignedIn(session.user); go("account"); return; }
      if (session && session.user) onSignedIn(session.user);
      else if (user) { user = null; paintAccount(); }
      if (/[?&](code|error)=/.test(location.search)) history.replaceState(null, "", location.pathname + location.hash);
    }, 0);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && user && !pushTimer) pullMerge().then(() => { if (signedInView()) route(); }).catch(() => {});
    if (document.visibilityState === "hidden" && pushTimer) push();
  });
}
function paintAccount() {
  const a = $("acct"); if (!a) return;
  a.hidden = !sb;
  a.textContent = user ? "Account" : "Sign in";
  a.title = user ? "Signed in as " + user.email : "Sign in to keep your progress on any device";
  a.dataset.on = user ? "1" : "";
  const f = $("savenote");
  if (f && sb) f.textContent = user ? "Your progress is saved to your account." : "Progress is saved on this device unless you sign in.";
}
function savedWhere() {
  if (user) return `Saved to your account`;
  return sb ? `Saved in this browser only · <a href="#account">Sign in to keep it</a>` : "Saved in this browser only";
}
const authRedirect = () => location.origin + location.pathname;
function renderAccount() {
  const shell = inner => `<div class="wrap section acct-wrap"><div class="panel acct">${bar("account.cfg")}<div class="inner">${inner}</div></div></div>`;
  if (!sb) { $("view").innerHTML = shell(`<h1 class="h2">Accounts</h1><p>Accounts aren't switched on for this copy of QueryReady. Your progress is saved in this browser.</p>`); return; }
  if (recovering) {
    $("view").innerHTML = shell(`<h1 class="h2">Choose a new password</h1>
      <form id="newpw" class="acct-form"><label>New password<input type="password" id="pw1" autocomplete="new-password" minlength="8" required></label>
      <button class="btn primary" type="submit">Save password</button><p class="status" id="amsg" role="status"></p></form>`);
    $("newpw").onsubmit = async e => {
      e.preventDefault(); const m = $("amsg"); m.className = "status"; m.textContent = "Saving…";
      const { error } = await sb.auth.updateUser({ password: $("pw1").value });
      if (error) { m.className = "status err"; m.textContent = error.message; return; }
      recovering = false; renderAccount();
    };
    return;
  }
  if (user) {
    const solved = Object.values(S.q).filter(s => s.solved && !s.revealed).length;
    $("view").innerHTML = shell(`<h1 class="h2">Your account</h1>
      <p>Signed in as <strong>${esc(user.email)}</strong>. Your answers, mock interviews, guide chapters and AI questions are saved to this account, so you can pick up on any device.</p>
      <p class="meta">${plural(solved, "question")} solved · ${plural(S.mocks.length, "mock interview")} · <span id="syncmsg" role="status">${esc(syncMsg)}</span></p>
      <p class="meta">Datasets you load from Kaggle stay on the device you loaded them on, because they are too large to store in an account.</p>
      <div class="actions"><a class="btn primary" href="#ready">See my readiness</a><button class="btn" id="syncnow" type="button">Sync now</button><button class="btn" id="signout" type="button">Sign out</button></div>
      <details class="acct-danger"><summary>Delete my account</summary><p class="meta">This permanently deletes your account and the progress saved in it. Progress on this device is kept.</p>
        <button class="btn small" id="delacct" type="button">Delete my account</button><span class="meta" id="delmsg" role="status"></span></details>`);
    $("syncnow").onclick = () => { setSync("Syncing…"); push().then(() => renderAccount()); };
    $("signout").onclick = async () => {
      $("signout").disabled = true;
      if (pushTimer) await push();
      await sb.auth.signOut();
      // Leave nothing personal behind on a shared computer; loaded datasets stay.
      S = Object.assign(blank(), { custom: S.custom, packId: S.packId, cur: S.cur }); saveLocal();
      user = null; syncMsg = ""; paintAccount(); renderAccount();
    };
    $("delacct").onclick = async () => {
      const m = $("delmsg"); m.textContent = " Deleting…";
      const { error } = await sb.rpc("delete_my_account");
      if (error) { m.textContent = " " + error.message; return; }
      await sb.auth.signOut(); user = null; syncMsg = ""; paintAccount(); renderAccount();
    };
    return;
  }
  $("view").innerHTML = shell(`<h1 class="h2">Keep your progress on any device</h1>
    <p>You can practice without an account. Sign in to save your answers, mock interviews and readiness score to your account. Anything you've already done in this browser comes with you.</p>
    <div class="acct-tabs" role="tablist"><button type="button" role="tab" data-mode="in" aria-selected="true">Sign in</button><button type="button" role="tab" data-mode="up" aria-selected="false">Create account</button></div>
    <form id="authf" class="acct-form">
      <label>Email<input type="email" id="aemail" autocomplete="email" required></label>
      <label>Password<input type="password" id="apw" autocomplete="current-password" minlength="8" required></label>
      <div class="actions"><button class="btn primary" type="submit" id="asubmit">Sign in</button><button class="btn ghost small" type="button" id="forgot">Forgot password?</button></div>
      <p class="status" id="amsg" role="status"></p>
    </form>`);
  let mode = "in";
  const msg = (t, bad) => { const m = $("amsg"); m.className = "status" + (bad ? " err" : ""); m.textContent = t; };
  document.querySelector(".acct-tabs").onclick = e => {
    const b = e.target.closest("[data-mode]"); if (!b) return; mode = b.dataset.mode;
    document.querySelectorAll(".acct-tabs button").forEach(x => x.setAttribute("aria-selected", x === b));
    $("asubmit").textContent = mode === "in" ? "Sign in" : "Create account";
    $("apw").autocomplete = mode === "in" ? "current-password" : "new-password";
    $("forgot").hidden = mode !== "in"; msg("");
  };
  $("forgot").onclick = async () => {
    const email = $("aemail").value.trim();
    if (!email) { msg("Type your email above first, then press Forgot password.", true); $("aemail").focus(); return; }
    msg("Sending…");
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: authRedirect() });
    msg(error ? error.message : "If that email has an account, a reset link is on its way. Open it in this same browser.", !!error);
  };
  $("authf").onsubmit = async e => {
    e.preventDefault();
    const email = $("aemail").value.trim(), password = $("apw").value;
    $("asubmit").disabled = true; msg(mode === "in" ? "Signing in…" : "Creating your account…");
    const res = mode === "in"
      ? await sb.auth.signInWithPassword({ email, password })
      : await sb.auth.signUp({ email, password, options: { emailRedirectTo: authRedirect() } });
    $("asubmit").disabled = false;
    if (res.error) { msg(res.error.message === "Invalid login credentials" ? "That email and password don't match an account." : res.error.message, true); return; }
    if (!res.data.session) { msg("Almost done: check your email and open the confirmation link in this browser."); return; }
    onSignedIn(res.data.user); renderAccount();
  };
}
function qs(id) { return S.q[id] || (S.q[id] = { attempts: 0, hint: false, revealed: false, solved: false, concepts: [] }); }
// Browsers give a site about 5 MB of localStorage. Keep loaded CSVs under ~3 MB in total
// so there is always room left for progress, and report why a dataset wasn't kept.
const CSV_BUDGET = 3e6;
function csvBytesStored(except) {
  let n = 0;
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("qr-csv-") && k !== "qr-csv-" + except) n += (localStorage.getItem(k) || "").length; } } catch (e) {}
  return n;
}
function saveCsv(packId, tables) {
  const data = JSON.stringify(tables);
  if (data.length > CSV_BUDGET) return "big";
  if (csvBytesStored(packId) + data.length > CSV_BUDGET) return "full";
  try { localStorage.setItem("qr-csv-" + packId, data); return "ok"; } catch (e) { return "full"; }
}
function savedNote(p) {
  const sv = p.saved || (p.savedLocally === false ? "big" : "ok");
  if (p.builtin || sv === "ok") return "";
  const mb = p.sizeMB ? ` (${p.sizeMB} MB)` : "";
  const why = sv === "big" ? `This dataset${mb} is too big to keep in your browser` : `Your browser's storage for loaded datasets is full`;
  const after = p.kaggle ? "It will re-download from Kaggle the next time you open it." : "You can practice now, but after you close or reload the page you'll need to drop the CSV in again.";
  const fix = sv === "full" ? " Removing an older dataset on Find data frees space." : "";
  return `${why}. ${after}${fix} Your progress on its questions is still saved.`;
}
function loadCsv(packId) { try { return JSON.parse(localStorage.getItem("qr-csv-" + packId)); } catch (e) { return null; } }

/* ---------- SQL engine ---------- */
let SQL = null, db = null, active = null, expected = {}, lastResult = null;
const sqlReady = initSqlJs({ locateFile: f => `vendor/${f}` }).then(l => (SQL = l));

function parseCSV(text) {
  const rows = []; let row = [], f = "", q = false, quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') { q = true; quoted = true; }
    else if (c === ",") { row.push({ v: f, quoted }); f = ""; quoted = false; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push({ v: f, quoted }); f = ""; quoted = false;
      if (row.length > 1 || row[0].v !== "") rows.push(row);
      row = [];
    } else f += c;
  }
  if (f !== "" || row.length) { row.push({ v: f, quoted }); rows.push(row); }
  return rows;
}

const RESERVED = new Set("abort action add all alter and as asc between by case cast check collate column commit constraint create cross current default delete desc distinct drop else end escape except exists filter from full glob group having if in index inner insert intersect into is join key left like limit match natural not null of offset on or order outer over partition primary range references regexp rename replace right row rows select set table then to transaction union unique update using values view when where window with".split(" "));
function cleanName(h, i, seen) {
  let n = String(h || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  if (!n) n = "col_" + (i + 1);
  if (/^[0-9]/.test(n)) n = "c_" + n;
  if (RESERVED.has(n)) n += "_";
  let base = n, k = 2; while (seen.has(n)) n = base + "_" + k++;
  seen.add(n); return n;
}

const isMissing = c => !c || (!c.quoted && (c.v === "" || c.v === "NA" || c.v === "NaN" || c.v === "null" || c.v === "NULL"));
function loadTable(dbx, name, csvText, note, maxRows) {
  const raw = parseCSV(csvText.replace(/^﻿/, ""));
  if (raw.length < 2) throw new Error(`${name} has no data rows`);
  const seen = new Set();
  const header = raw[0].map((c, i) => cleanName(c.v, i, seen));
  let body = raw.slice(1);
  const truncated = maxRows && body.length > maxRows ? body.length : 0;
  if (truncated) body = body.slice(0, maxRows);
  const types = header.map((_, j) => {
    let allInt = true, allNum = true, any = false;
    for (const r of body) {
      const cell = r[j]; if (isMissing(cell)) continue;
      any = true;
      const v = cell.v.trim();
      if (cell.quoted && v !== cell.v) { allNum = allInt = false; break; }
      if (v === "" || isNaN(Number(v)) || /^0\d/.test(v) || /^0x/i.test(v)) { allNum = allInt = false; break; }
      if (!/^-?\d+$/.test(v)) allInt = false;
    }
    if (!any) return "TEXT";
    return allNum ? (allInt ? "INTEGER" : "REAL") : "TEXT";
  });
  dbx.run(`CREATE TABLE ${name} (${header.map((h, j) => `${h} ${types[j]}`).join(", ")})`);
  const stmt = dbx.prepare(`INSERT INTO ${name} VALUES (${header.map(() => "?").join(",")})`);
  dbx.run("BEGIN");
  for (const r of body) stmt.run(header.map((_, j) => { const c = r[j]; if (isMissing(c)) return null; return types[j] === "TEXT" ? c.v : Number(c.v); }));
  dbx.run("COMMIT"); stmt.free();
  return { name, note: note || "", cols: header.map((h, j) => ({ name: h, type: types[j], orig: raw[0][j] ? raw[0][j].v : h })), rows: body.length, truncated };
}

/* ---------- Packs (datasets + questions) ---------- */
const builtins = PACKS.map(p => Object.assign({ builtin: true }, p, { questions: p.questions.concat((S.ai && S.ai[p.id]) || []) }));
function allPacks() { return builtins.concat(Object.values(S.custom)); }
function packById(id) { return allPacks().find(p => p.id === id); }

async function fetchBuiltInTables(pack) {
  return Promise.all(pack.tables.map(async table => {
    const response = await fetch(`data/${table.name}.csv`);
    if (!response.ok) throw new Error(`Couldn't load ${table.name}.csv (HTTP ${response.status}).`);
    return { ...table, csv: await response.text() };
  }));
}

async function openPack(pack, csvTables) {
  await sqlReady;
  setBusy(`Loading ${pack.name}…`);
  let tablesCsv = csvTables;
  if (!tablesCsv) {
    if (pack.builtin) tablesCsv = await fetchBuiltInTables(pack);
    else tablesCsv = loadCsv(pack.id);
    if (!tablesCsv && pack.kaggle) { const got = await fetchKaggleTables(pack.kaggle, pack.files); tablesCsv = got.tables; }
    if (!tablesCsv) throw new Error(`“${pack.name}” was too big to keep in this browser, so its data is gone after a reload. Drop the CSV in again on Find data to keep practicing; your progress on its questions was kept.`);
  }
  if (db) db.close();
  db = new SQL.Database();
  const meta = tablesCsv.map(t => loadTable(db, t.name, t.csv, t.note, pack.builtin ? 0 : 60000));
  active = { pack, meta, tablesCsv };
  expected = {};
  for (const q of pack.questions) { const r = execOn(db, q.solution); expected[q.id] = r.res; }
  S.packId = pack.id; save();
  lastResult = null;
  setBusy(null);
  return active;
}

/* ---------- AI-written questions (OpenRouter, free model) ----------
   The site never holds an API key. Requests go to QueryReady's own proxy, a Cloudflare Worker
   that keeps the key as a secret (its URL is in config.js). Every answer key the model writes is run against
   the real data and dropped if it errors, returns nothing, or has an ambiguous order. The template
   generator above is always the fallback. */
const AI_CFG = Object.assign({ proxy: "", models: ["nvidia/nemotron-3-ultra-550b-a55b:free"] }, window.QR_AI || {});
function aiAvailable() { return !!AI_CFG.proxy; }
async function aiChat(messages, onStep) {
  const url = AI_CFG.proxy, headers = { "Content-Type": "application/json" };
  let lastErr = null;
  for (const model of AI_CFG.models) {
    // Show a running clock so a slow answer never looks stuck.
    const c = new AbortController(), t = setTimeout(() => c.abort(), 240000), t0 = Date.now(), name = model.split("/")[1].replace(/:free$/, "");
    const tick = () => { if (onStep) onStep(`Asking ${name} to write questions for this data… ${Math.round((Date.now() - t0) / 1000)}s (usually 2 to 3 minutes)`); };
    const clock = setInterval(tick, 1000);
    try {
      tick();
      const r = await fetch(url, { method: "POST", headers, signal: c.signal, body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: 8000, reasoning: { effort: "low", exclude: true } }) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || data.error) {
        const msg = (data.error && (data.error.message || data.error)) || `HTTP ${r.status}`;
        lastErr = new Error(r.status === 429 ? "The free AI model is busy or today's free quota is used up." : r.status === 401 ? "The AI service rejected the proxy's key." : `The AI service answered: ${String(msg).slice(0, 160)}`);
        if (r.status === 401) break;
        continue;
      }
      const ch = (data.choices && data.choices[0]) || {}, msg = ch.message || {};
      if (msg.content) return msg.content;
      // Some models put their whole answer in the reasoning text. Use it only if it holds the JSON list we asked for.
      if (typeof msg.reasoning === "string" && /\[\s*\{/.test(msg.reasoning)) return msg.reasoning;
      console.info("AI empty answer", JSON.stringify({ finish: ch.finish_reason, usage: data.usage, reasoningChars: (msg.reasoning || "").length }));
      lastErr = new Error(ch.finish_reason === "length" ? "The AI model ran out of room while thinking and wrote no questions." : "The AI model returned an empty answer.");
    } catch (e) {
      // A timeout may still have used up a request on the server, so don't spend another on the backup model.
      if (e.name === "AbortError") throw new Error("The AI model took too long to answer.");
      lastErr = e;
    } finally { clearTimeout(t); clearInterval(clock); }
  }
  throw lastErr || new Error("The AI model could not be reached.");
}
function schemaForAI(dbx, metas) {
  const clip = v => { const s = String(v); return s.length > 40 ? s.slice(0, 37) + "..." : s; };
  return metas.map(m => {
    const P = profile(dbx, m);
    const cols = P.map(c => {
      let extra = "";
      if (c.type !== "TEXT") { const r = dbx.exec(`SELECT MIN(${c.name}), MAX(${c.name}) FROM ${m.name}`)[0].values[0]; extra = ` range ${r[0]} to ${r[1]}`; }
      else { const ex = dbx.exec(`SELECT DISTINCT ${c.name} FROM ${m.name} WHERE ${c.name} IS NOT NULL LIMIT 4`); extra = ex.length ? ` e.g. ${ex[0].values.map(v => JSON.stringify(clip(v[0]))).join(", ")}` : ""; }
      return `  - ${c.name} ${c.type}: ${c.distinct} distinct, ${c.nulls} NULL;${extra}`;
    }).join("\n");
    const sample = dbx.exec(`SELECT * FROM ${m.name} LIMIT 3`);
    const rows = sample.length ? sample[0].values.map(r => "  " + r.map(v => v === null ? "NULL" : clip(v)).join(" | ")).join("\n") : "";
    return `Table ${m.name} (${m.rows} rows)\n${cols}\nSample rows (${m.cols.map(c => c.name).join(" | ")}):\n${rows}`;
  }).join("\n\n").slice(0, 12000);
}
function aiPrompt(schema, packName, avoid) {
  const ids = CONCEPTS.map(c => c.id).join(", ");
  return [
    { role: "system", content: "You write realistic SQL interview questions for a practice website. Learners answer in SQLite. You reply with JSON only, no prose and no code fences." },
    { role: "user", content: `Dataset: ${packName}\n\n${schema}\n\nWrite 8 interview questions about THIS dataset: 3 Easy, 3 Medium, 2 Hard. Phrase each like a hiring manager or analyst at a company that owns this data would ask it, with a short business reason. Make them specific to the columns and values above.\n\nReply with exactly this JSON shape:\n{"questions":[{"title":"max 6 words","level":"Easy|Medium|Hard","concepts":["ids from: ${ids}"],"prompt":"1 to 3 sentences. Name every output column, say exactly how to sort (including a tie-breaker) and how to round.","columns":["exact output column names in order"],"solution":"one SQLite query","hint":"one sentence that nudges without giving the answer","followUp":"a follow-up question the interviewer would ask next","ordered":true}]}\n\nRules:\n- SQLite only: strftime() for dates, ROUND(x, n), || for concatenation. No DATE_TRUNC, ILIKE, QUALIFY, FULL JOIN or ::casts.\n- Use only the tables and columns listed. Column aliases in the solution must match "columns" exactly.\n- Return at most 50 rows (aggregate or use LIMIT). Always ORDER BY with a tie-breaker when order matters; set "ordered": false when it doesn't.\n- In prompts, wrap column and table names in backticks.\n- Easy: SELECT, WHERE, ORDER BY, simple aggregates. Medium: GROUP BY with HAVING, CASE, subqueries, joins if there are several tables. Hard: window functions, CTEs, multi-step logic.${avoid && avoid.length ? `\n- Do not repeat these existing questions: ${avoid.slice(0, 30).join("; ")}` : ""}` }
  ];
}
function parseAIJson(text) {
  const s = text.replace(/```(?:json)?/gi, ""), a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("The AI reply wasn't JSON.");
  const obj = JSON.parse(s.slice(a, b + 1));
  const qs = Array.isArray(obj) ? obj : obj.questions;
  if (!Array.isArray(qs)) throw new Error("The AI reply had no questions.");
  return qs;
}
function conceptsFromSQL(sql) {
  const s = sql.toLowerCase(), c = [];
  if (/^\s*with\b/.test(s)) c.push("cte");
  if (/\bover\s*\(/.test(s)) c.push("window");
  if (/\bjoin\b/.test(s)) c.push("join");
  if (/\(\s*select\b/.test(s.replace(/\bas\s*\(\s*select\b/g, ""))) c.push("subquery");
  if (/\bhaving\b/.test(s)) c.push("having");
  if (/\bgroup by\b/.test(s)) c.push("group");
  if (/\b(count|sum|avg|min|max)\s*\(/.test(s)) c.push("agg");
  if (/\bcase\b/.test(s)) c.push("case");
  if (/\bdistinct\b/.test(s)) c.push("distinct");
  if (/\b(strftime|julianday|date)\s*\(/.test(s)) c.push("dates");
  if (/\b(substr|upper|lower|trim|instr|replace|length)\s*\(|\blike\b|\|\|/.test(s)) c.push("strings");
  if (/\bis (not )?null\b|\bcoalesce\s*\(|\bifnull\s*\(/.test(s)) c.push("null");
  if (/\bwhere\b/.test(s)) c.push("where");
  if (/\border by\b|\blimit\b/.test(s)) c.push("order");
  if (!c.length) c.push("select");
  return c.filter(id => CONCEPTS.some(x => x.id === id)).slice(0, 4);
}
function promptHTML(text) {
  // The model's prompt is shown as text; only `backticks` become <code>.
  return String(text).split(/\n{2,}/).map(par => `<p>${esc(par).replace(/`([^`]{1,80})`/g, "<code>$1</code>")}</p>`).join("");
}
function reversedCopy(dbx, metas) {
  // Same data, rows stored in the opposite order: if an answer key returns a different order here,
  // its ORDER BY leaves ties unresolved and a learner's correct query could be marked wrong.
  const r = new SQL.Database(dbx.export());
  for (const m of metas) r.run(`CREATE TABLE __rev AS SELECT * FROM ${m.name} ORDER BY rowid DESC; DROP TABLE ${m.name}; ALTER TABLE __rev RENAME TO ${m.name};`);
  return r;
}
function checkAIQuestions(dbx, metas, raw, packId) {
  const rev = reversedCopy(dbx, metas);
  const out = [], seen = new Set(), stamp = Date.now().toString(36), report = { written: raw.length, kept: 0, dropped: [] };
  const drop = (q, why) => report.dropped.push(`${(q && q.title) || "untitled"}: ${why}`);
  try {
    for (const q of raw) {
      if (!q || typeof q.solution !== "string" || typeof q.prompt !== "string" || !q.title) { drop(q, "missing fields"); continue; }
      const sol = q.solution.trim().replace(/;\s*$/, "");
      if (sol.includes(";") || /^\s*(insert|update|delete|drop|alter|create|attach|detach|pragma|vacuum|reindex|replace\s+into)\b/i.test(sol) || !/^\s*(select|with)\b/i.test(sol)) { drop(q, "not a single SELECT"); continue; }
      const a = execOn(dbx, sol);
      if (a.error) { drop(q, "answer key failed: " + a.error); continue; }
      const res = a.res;
      if (!res || !res.values.length) { drop(q, "answer key returned no rows"); continue; }
      if (res.values.length > 200) { drop(q, "answer key returned too many rows"); continue; }
      if (res.values.every(r => r.every(v => v === null))) { drop(q, "answer key returned only NULLs"); continue; }
      const cols = Array.isArray(q.columns) ? q.columns.map(String) : [];
      if (cols.length && cols.length !== res.columns.length) { drop(q, "column list doesn't match the answer key"); continue; }
      const b = execOn(rev, sol);
      if (b.error || !b.res) { drop(q, "answer key isn't stable"); continue; }
      let ordered = q.ordered !== false && /\border\s+by\b/i.test(sol.replace(/over\s*\([^)]*\)/gi, ""));
      const sameOrder = b.res.values.length === res.values.length && res.values.every((r, i) => JSON.stringify(r) === JSON.stringify(b.res.values[i]));
      const sameSet = sameOrder || JSON.stringify(res.values.map(r => JSON.stringify(r)).sort()) === JSON.stringify(b.res.values.map(r => JSON.stringify(r)).sort());
      if (!sameSet) { drop(q, "ties make the answer ambiguous"); continue; }
      if (ordered && !sameOrder) ordered = false;
      const sig = JSON.stringify([res.columns.length, res.values.slice(0, 20)]);
      if (seen.has(sig)) { drop(q, "duplicate of another question"); continue; }
      seen.add(sig);
      const level = LEVELS.includes(q.level) ? q.level : "Medium";
      out.push({ id: `${packId}-ai${stamp}-${out.length + 1}`, title: String(q.title).slice(0, 60), level, concepts: conceptsFromSQL(sol), prompt: promptHTML(q.prompt), columns: res.columns.slice(), solution: sol + ";", hint: String(q.hint || "Break the question into steps and build the query one clause at a time.").slice(0, 300), followUp: q.followUp ? String(q.followUp).slice(0, 300) : "", ordered, generated: "ai" });
    }
  } finally { rev.close(); }
  // At most 3 per level, easiest first
  const kept = LEVELS.flatMap(l => out.filter(q => q.level === l).slice(0, 3));
  report.kept = kept.length;
  if (report.dropped.length) console.info("QueryReady AI questions left out:", report.dropped);
  return { questions: kept, report };
}
async function writeAIQuestions(dbx, metas, pack, onStep, avoid) {
  const text = await aiChat(aiPrompt(schemaForAI(dbx, metas), pack.name, avoid), onStep);
  if (onStep) onStep("Checking every answer key against the data…");
  return checkAIQuestions(dbx, metas, parseAIJson(text), pack.id);
}

/* ---------- Kaggle ---------- */
async function timed(url, ms) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status === 429 ? "Kaggle is rate-limiting requests. Wait a minute and try again." : `Kaggle answered ${r.status}`); return r; }
  finally { clearTimeout(t); }
}
let catalog = null;
async function kaggleSearch(q) {
  try {
    const r = await timed(`${KAGGLE}/api/v1/datasets/list?search=${encodeURIComponent(q)}&filetype=csv&sortBy=votes&maxSize=60000000`, 9000);
    const j = await r.json();
    return { live: true, items: j.slice(0, 12).map(d => ({ ref: d.refNullable || d.ref, title: d.titleNullable || d.title, sub: d.subtitleNullable || "", bytes: d.totalBytesNullable, lic: d.licenseNameNullable || "", votes: d.voteCount || d.voteCountNullable || 0, downloads: d.downloadCount || 0, upd: (d.lastUpdatedNullable || "").slice(0, 10) })) };
  } catch (e) {
    if (!catalog) { try { catalog = await (await fetch("catalog.json")).json(); } catch (_) { catalog = { items: [] }; } }
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = catalog.items.map(d => { const hay = (d.title + " " + d.sub + " " + d.ref + " " + (d.themes || []).join(" ")).toLowerCase(); return [words.reduce((s, w) => s + (hay.includes(w) ? 1 : 0), 0), d]; })
      .filter(([s]) => s > 0).sort((a, b) => b[0] - a[0] || b[1].votes - a[1].votes).slice(0, 12).map(x => x[1]);
    return { live: false, error: e.name === "AbortError" ? "Kaggle took too long to answer" : e.message, items: hits };
  }
}
async function kaggleFiles(ref) {
  const r = await timed(`${KAGGLE}/api/v1/datasets/list/${ref}`, 12000);
  const j = await r.json();
  return (j.datasetFiles || []).filter(f => /\.csv$/i.test(f.name)).map(f => ({ name: f.name, bytes: f.totalBytes }));
}
async function unzipFirst(buf) {
  const dv = new DataView(buf), u = new Uint8Array(buf);
  let eocd = -1; for (let i = u.length - 22; i >= Math.max(0, u.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("Couldn't read the zip file from Kaggle");
  let cd = dv.getUint32(eocd + 16, true);
  if (cd === 0xffffffff) { const loc = eocd - 20; const z64 = Number(dv.getBigUint64(loc + 8, true)); cd = Number(dv.getBigUint64(z64 + 48, true)); }
  let p = cd, entry = null;
  while (dv.getUint32(p, true) === 0x02014b50) {
    const method = dv.getUint16(p + 10, true); let cs = dv.getUint32(p + 20, true), us = dv.getUint32(p + 24, true);
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true); let off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
    let x = p + 46 + nl; const xe = x + xl;
    while (x < xe) { const id = dv.getUint16(x, true), sz = dv.getUint16(x + 2, true); if (id === 1) { let q = x + 4; if (us === 0xffffffff) { us = Number(dv.getBigUint64(q, true)); q += 8; } if (cs === 0xffffffff) { cs = Number(dv.getBigUint64(q, true)); q += 8; } if (off === 0xffffffff) off = Number(dv.getBigUint64(q, true)); } x += 4 + sz; }
    if (/\.csv$/i.test(name)) { entry = { method, cs, off }; break; }
    p = xe + cl;
  }
  if (!entry) throw new Error("No CSV inside the zip");
  const lnl = dv.getUint16(entry.off + 26, true), lxl = dv.getUint16(entry.off + 28, true);
  const start = entry.off + 30 + lnl + lxl, data = u.slice(start, start + entry.cs);
  if (entry.method === 0) return data.buffer;
  return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();
}
function decodeText(buf) { try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch (e) { return new TextDecoder("windows-1252").decode(buf); } }
function tableNameFor(file, used) { const base = file.split("/").pop().replace(/\.csv$/i, ""); return cleanName(base, 0, used); }
async function fetchKaggleTables(ref, files, onStep) {
  let list = files;
  if (!list) list = await kaggleFiles(ref);
  if (!list.length) throw new Error("This dataset has no CSV files Kaggle will hand out directly.");
  list = list.slice().sort((a, b) => (a.bytes || 0) - (b.bytes || 0));
  const pick = []; let total = 0;
  for (const f of list) { if (pick.length >= 4) break; if ((f.bytes || 0) > 40e6) continue; if (total + (f.bytes || 0) > 60e6) continue; pick.push(f); total += f.bytes || 0; }
  if (!pick.length) throw new Error("Every CSV in this dataset is over 40 MB, too big to practice on in a browser.");
  const used = new Set(), tables = [];
  for (const f of pick) {
    onStep && onStep(`Downloading ${f.name} (${fmtBytes(f.bytes)})…`);
    const r = await timed(`${KAGGLE}/api/v1/datasets/download/${ref}/${f.name.split("/").map(encodeURIComponent).join("/")}`, 90000);
    let buf = await r.arrayBuffer();
    const head = new Uint8Array(buf, 0, 2);
    if (head[0] === 0x50 && head[1] === 0x4b) buf = await unzipFirst(buf);
    tables.push({ name: tableNameFor(f.name, used), note: `From ${f.name} on Kaggle.`, csv: decodeText(buf), file: f.name });
  }
  return { tables, files: pick, skipped: list.length - pick.length };
}

/* ---------- Question generator for any dataset (plain code, no AI) ---------- */
function profile(dbx, meta) {
  const t = meta.name, n = meta.rows;
  return meta.cols.map(c => {
    const r = dbx.exec(`SELECT COUNT(DISTINCT ${c.name}), SUM(${c.name} IS NULL), MAX(LENGTH(${c.name})) FROM ${t}`)[0].values[0];
    const sample = dbx.exec(`SELECT ${c.name} FROM ${t} WHERE ${c.name} IS NOT NULL LIMIT 50`);
    const vals = sample.length ? sample[0].values.map(v => v[0]) : [];
    const isDate = c.type === "TEXT" && vals.length > 0 && vals.every(v => /^\d{4}-\d{2}-\d{2}/.test(v));
    const idLike = /(^id$|_id$|^id_|_no$|^no$|number$|_code$|^code$|zip|postal|phone|lat|lon|^index$|^unnamed)/.test(c.name);
    // Row numbers and keys make poor measures: unnamed columns, or integers that are unique on every row
    const rowKey = /^col_\d+$/.test(c.name) || (c.type === "INTEGER" && r[0] === n && n > 20);
    return { name: c.name, type: c.type, distinct: r[0], nulls: r[1] || 0, maxLen: r[2] || 0, isDate, idLike: idLike || rowKey, n };
  });
}
function roles(P, n, dep) {
  // Pick the columns a question can lean on: a category (C), a second category (C2), a measure (M), a label (L), a date (D).
  const catScore = c => Math.abs(Math.log(c.distinct / 8)) + c.nulls / n;
  const cats = P.filter(c => !c.isDate && c.distinct >= 2 && c.distinct <= 40 && c.nulls < n * 0.5 && (c.type === "TEXT" || (c.type === "INTEGER" && /year|season|generation|level|grade|class|rating|month/.test(c.name)))).sort((a, b) => catScore(a) - catScore(b));
  const nums = P.filter(c => (c.type === "REAL" || c.type === "INTEGER") && !c.idLike && c.distinct > 5 && !/year/.test(c.name)).sort((a, b) => a.nulls - b.nulls || b.distinct - a.distinct);
  const labels = P.filter(c => c.type === "TEXT" && !c.isDate && c.distinct >= Math.min(n, 30) * 0.5 && c.maxLen <= 80).sort((a, b) => (/(name|title)/.test(b.name) ? 1 : 0) - (/(name|title)/.test(a.name) ? 1 : 0) || b.distinct - a.distinct);
  const dates = P.filter(c => c.isDate && c.nulls < n);
  const C = cats[0], M = nums[0], D = dates[0];
  const C2 = cats.find(c => c !== C && c.distinct <= 6 && c.type === "TEXT" && C && dep(C, c));
  const L = labels.find(l => !C || l.name !== C.name);
  return { cats, C, C2, M, L, D, score: (C ? 2 : 0) + (M ? 2 : 0) + (L ? 1 : 0) + (D ? 1 : 0) + (C2 ? 1 : 0) };
}
function generateQuestions(dbx, metas, packId) {
  const ranked = metas.map(m => { const P = profile(dbx, m); return { m, P, R: roles(P, m.rows, (a, b) => dbx.exec(`SELECT COUNT(*) FROM (SELECT DISTINCT ${a.name}, ${b.name} FROM ${m.name})`)[0].values[0][0] > a.distinct + 1) }; }).sort((a, b) => b.R.score - a.R.score || b.m.rows - a.m.rows);
  const main = ranked[0].m, P = ranked[0].P, T = main.name, n = main.rows;
  const { C, C2, M, L, D } = ranked[0].R;
  const withNulls = P.filter(c => c.nulls > 0).sort((a, b) => b.nulls - a.nulls)[0];
  const out = [];
  const add = (level, title, concepts, prompt, columns, solution, hint, followUp) => out.push({ id: `${packId}-g${out.length + 1}`, title, level, concepts, prompt, columns, solution, hint, followUp, ordered: true, generated: true });
  add("Easy", "Size up the table", ["select", "agg"], `<p>Before anything else, an interviewer expects you to look at the data. How many rows are in <code>${T}</code>?</p>`, ["row_count"],
    `SELECT COUNT(*) AS row_count\nFROM ${T};`, "COUNT(*) counts every row, NULLs included.", "What would you check next to understand what one row represents?");
  if (C) add("Easy", `Breakdown by ${C.name}`, ["group", "agg", "order"], `<p>How many rows are there for each value of <code>${C.name}</code>? Most common first; break ties alphabetically.</p>`, [C.name, "row_count"],
    `SELECT ${C.name}, COUNT(*) AS row_count\nFROM ${T}\nGROUP BY ${C.name}\nORDER BY row_count DESC, ${C.name};`, `GROUP BY ${C.name}, then COUNT(*). Sort by the count descending.`, `Does a NULL ${C.name} show up as its own group? Should it?`);
  if (M && L) add("Easy", `Top 10 by ${M.name}`, ["order", "null"], `<p>Return the 10 rows with the highest <code>${M.name}</code>, showing <code>${L.name}</code> and <code>${M.name}</code>. Skip rows where ${M.name} is missing, and break ties by ${L.name}.</p>`, [L.name, M.name],
    `SELECT ${L.name}, ${M.name}\nFROM ${T}\nWHERE ${M.name} IS NOT NULL\nORDER BY ${M.name} DESC, ${L.name}\nLIMIT 10;`, "Filter NULLs with IS NOT NULL, sort descending, LIMIT 10.", "If two rows tie at 10th place, which one should make the list?");
  if (C && M) {
    const sizes = dbx.exec(`SELECT COUNT(*) FROM ${T} GROUP BY ${C.name} ORDER BY 1`)[0].values.map(v => v[0]);
    const k = Math.max(2, sizes[Math.floor(sizes.length / 3)] || 2);
    add("Medium", `Average ${M.name} by ${C.name}`, ["group", "having", "agg"], `<p>For each <code>${C.name}</code> with at least <strong>${k}</strong> rows, return the row count and the average <code>${M.name}</code> rounded to 2 decimals. Highest average first.</p>`, [C.name, "row_count", "avg_" + M.name],
      `SELECT ${C.name}, COUNT(*) AS row_count, ROUND(AVG(${M.name}), 2) AS avg_${M.name}\nFROM ${T}\nGROUP BY ${C.name}\nHAVING COUNT(*) >= ${k}\nORDER BY avg_${M.name} DESC;`, "The minimum-rows rule is about groups, so it goes in HAVING, not WHERE.", "Why might a tiny group top this list, and why does the HAVING filter help?");
    add("Medium", `Above the overall average`, ["subquery", "group"], `<p>For each <code>${C.name}</code>, count how many rows have <code>${M.name}</code> above the <strong>overall</strong> average ${M.name}. Most first, ties alphabetically. Leave out groups with none.</p>`, [C.name, "above_avg"],
      `SELECT ${C.name}, COUNT(*) AS above_avg\nFROM ${T}\nWHERE ${M.name} > (SELECT AVG(${M.name}) FROM ${T})\nGROUP BY ${C.name}\nORDER BY above_avg DESC, ${C.name};`, `A scalar subquery computes the average once: (SELECT AVG(${M.name}) FROM ${T}).`, "How would you compare each row to its own group's average instead?");
  }
  if (C && !M) {
    const sizes = dbx.exec(`SELECT COUNT(*) FROM ${T} GROUP BY ${C.name} ORDER BY 1`)[0].values.map(v => v[0]);
    const k = sizes[Math.floor(sizes.length / 2)] || 2;
    add("Medium", `Big ${C.name} groups only`, ["group", "having"], `<p>Return each <code>${C.name}</code> with <strong>at least ${k}</strong> rows, and its row count. Most first, ties alphabetically.</p>`, [C.name, "row_count"],
      `SELECT ${C.name}, COUNT(*) AS row_count\nFROM ${T}\nGROUP BY ${C.name}\nHAVING COUNT(*) >= ${k}\nORDER BY row_count DESC, ${C.name};`, "A filter on COUNT(*) has to go in HAVING, because WHERE runs before the groups exist.", "Why can't the count filter live in WHERE?");
  }
  if (C && L) add("Medium", `Unique ${L.name} per ${C.name}`, ["distinct", "group"], `<p>For each <code>${C.name}</code>, how many <strong>distinct</strong> <code>${L.name}</code> values are there? Most first, ties alphabetically.</p>`, [C.name, "distinct_" + L.name],
    `SELECT ${C.name}, COUNT(DISTINCT ${L.name}) AS distinct_${L.name}\nFROM ${T}\nGROUP BY ${C.name}\nORDER BY distinct_${L.name} DESC, ${C.name};`, `COUNT(DISTINCT ${L.name}) counts each value once.`, `How is this different from COUNT(${L.name})? When would they match?`);
  if (C && C2) {
    const vals = dbx.exec(`SELECT DISTINCT ${C2.name} FROM ${T} WHERE ${C2.name} IS NOT NULL ORDER BY 1 LIMIT 3`)[0].values.map(v => v[0]);
    const q = v => `'${String(v).replace(/'/g, "''")}'`;
    const colName = v => cleanName("n_" + v, 0, new Set());
    add("Medium", `Pivot ${C2.name} into columns`, ["case", "group"], `<p>For each <code>${C.name}</code>, count rows for each of these <code>${C2.name}</code> values as separate columns: ${vals.map(v => `<code>${esc(v)}</code>`).join(", ")}. Sort by ${C.name}.</p>`, [C.name, ...vals.map(colName)],
      `SELECT ${C.name},\n${vals.map(v => `       SUM(CASE WHEN ${C2.name} = ${q(v)} THEN 1 ELSE 0 END) AS ${colName(v)}`).join(",\n")}\nFROM ${T}\nGROUP BY ${C.name}\nORDER BY ${C.name};`, "Conditional counting: SUM(CASE WHEN col = 'x' THEN 1 ELSE 0 END), one per output column.", "How would you add a total column and a percentage column?");
    add("Hard", `Most common ${C2.name} per ${C.name}`, ["window", "cte", "group"], `<p>For each <code>${C.name}</code>, which <code>${C2.name}</code> appears most often? Return ${C.name}, ${C2.name} and row_count. Ties go to the alphabetically first ${C2.name}. Sort by ${C.name}.</p>`, [C.name, C2.name, "row_count"],
      `WITH counts AS (\n  SELECT ${C.name}, ${C2.name}, COUNT(*) AS row_count\n  FROM ${T}\n  WHERE ${C2.name} IS NOT NULL\n  GROUP BY ${C.name}, ${C2.name}\n), ranked AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY ${C.name} ORDER BY row_count DESC, ${C2.name}) AS rn\n  FROM counts\n)\nSELECT ${C.name}, ${C2.name}, row_count\nFROM ranked\nWHERE rn = 1\nORDER BY ${C.name};`, "Count per pair in one CTE, rank inside each group with ROW_NUMBER in a second, keep rn = 1.", "What changes if you want every tied value, not just one?");
  }
  if (withNulls) add("Medium", `Missing-data audit`, ["null", "case", "agg"], `<p>Data quality check: return the total rows, the number of rows where <code>${withNulls.name}</code> is missing, and the percentage missing (rounded to 1 decimal).</p>`, ["total_rows", "missing", "pct_missing"],
    `SELECT COUNT(*) AS total_rows,\n       SUM(CASE WHEN ${withNulls.name} IS NULL THEN 1 ELSE 0 END) AS missing,\n       ROUND(100.0 * SUM(CASE WHEN ${withNulls.name} IS NULL THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_missing\nFROM ${T};`, "COUNT(*) - COUNT(col) also gives the missing count. Multiply by 100.0 to avoid integer division.", "Would you drop these rows, fill them, or leave them? What would you ask first?");
  if (D) add("Medium", `Trend by month`, ["dates", "group"], `<p>Count rows per month using <code>${D.name}</code>. Return <code>month</code> as YYYY-MM and the count, in calendar order.</p>`, ["month", "row_count"],
    `SELECT strftime('%Y-%m', ${D.name}) AS month, COUNT(*) AS row_count\nFROM ${T}\nWHERE ${D.name} IS NOT NULL\nGROUP BY month\nORDER BY month;`, `strftime('%Y-%m', ${D.name}) turns a date into its year-month.`, "How would you show month-over-month change? (LAG)");
  if (C && M && L) add("Hard", `Top 3 per ${C.name}`, ["window", "cte"], `<p>Within each <code>${C.name}</code>, find the 3 rows with the highest <code>${M.name}</code> (ties broken by ${L.name}). Return ${C.name}, ${L.name}, ${M.name} and <code>rank_in_group</code>, sorted by ${C.name} then rank.</p>`, [C.name, L.name, M.name, "rank_in_group"],
    `WITH ranked AS (\n  SELECT ${C.name}, ${L.name}, ${M.name},\n         ROW_NUMBER() OVER (PARTITION BY ${C.name} ORDER BY ${M.name} DESC, ${L.name}) AS rank_in_group\n  FROM ${T}\n  WHERE ${M.name} IS NOT NULL\n)\nSELECT ${C.name}, ${L.name}, ${M.name}, rank_in_group\nFROM ranked\nWHERE rank_in_group <= 3\nORDER BY ${C.name}, rank_in_group;`, "Rank inside a CTE with ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...), then filter rank <= 3 outside.", "What changes if you use RANK() instead of ROW_NUMBER()?");
  if (C) add("Hard", `Share of total`, ["window", "group"], `<p>For each <code>${C.name}</code>, return its row count and its share of all rows as a percentage rounded to 1 decimal (<code>pct_of_total</code>). Largest first, ties alphabetically.</p>`, [C.name, "row_count", "pct_of_total"],
    `SELECT ${C.name}, COUNT(*) AS row_count,\n       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct_of_total\nFROM ${T}\nGROUP BY ${C.name}\nORDER BY row_count DESC, ${C.name};`, "SUM(COUNT(*)) OVER () adds up the group counts across all groups, on every row.", "How would you do this without a window function? (Scalar subquery for the total.)");
  if (D && M) add("Hard", `Running total of ${M.name}`, ["window", "cte", "dates"], `<p>Sum <code>${M.name}</code> by month (YYYY-MM from <code>${D.name}</code>), and show a running total. Return month, total and running_total, both rounded to 2 decimals, in calendar order.</p>`, ["month", "total", "running_total"],
    `WITH monthly AS (\n  SELECT strftime('%Y-%m', ${D.name}) AS month, SUM(${M.name}) AS total\n  FROM ${T}\n  WHERE ${D.name} IS NOT NULL\n  GROUP BY month\n)\nSELECT month, ROUND(total, 2) AS total,\n       ROUND(SUM(total) OVER (ORDER BY month), 2) AS running_total\nFROM monthly\nORDER BY month;`, "Aggregate to months in a CTE, then SUM(total) OVER (ORDER BY month).", "How would you restart the running total each year?");
  // Joins when there's more than one table with a shared column
  for (let i = 0; i < metas.length && out.filter(q => q.concepts.includes("join")).length < 2; i++) for (let j = 0; j < metas.length; j++) {
    if (i === j) continue;
    const A = metas[i], B = metas[j];
    const shared = A.cols.map(c => c.name).find(nm => B.cols.some(c => c.name === nm) && /(id|key|code|name)/.test(nm));
    if (!shared || out.some(q => q.solution.includes(`${A.name} AS a`) || q.solution.includes(`${B.name} AS a`))) continue;
    add("Medium", `Match ${A.name} to ${B.name}`, ["join", "agg"], `<p>Join <code>${A.name}</code> to <code>${B.name}</code> on <code>${shared}</code>. How many joined rows are there?</p>`, ["joined_rows"],
      `SELECT COUNT(*) AS joined_rows\nFROM ${A.name} AS a\nJOIN ${B.name} AS b ON b.${shared} = a.${shared};`, "INNER JOIN on the shared key, then COUNT(*).", `Is ${shared} unique in each table? If not, what does that do to the row count?`);
    add("Hard", `Orphans in ${A.name}`, ["join", "null"], `<p>How many rows in <code>${A.name}</code> have <strong>no</strong> matching <code>${shared}</code> in <code>${B.name}</code>?</p>`, ["unmatched_rows"],
      `SELECT COUNT(*) AS unmatched_rows\nFROM ${A.name} AS a\nLEFT JOIN ${B.name} AS b ON b.${shared} = a.${shared}\nWHERE b.${shared} IS NULL;`, "LEFT JOIN keeps every row of the left table; rows with no match have NULLs on the right.", "How would NOT EXISTS express the same thing?");
    break;
  }
  // Keep only questions whose answer key runs and returns rows
  const ok = out.filter(q => { const r = execOn(dbx, q.solution); return !r.error && r.res && r.res.values.length > 0 && r.res.values.length <= 2000; });
  // Keep it interview-sized: at most 3 per level, joins first, ids renumbered so progress keys stay stable per dataset
  const kept = [];
  for (const lv of LEVELS) kept.push(...ok.filter(q => q.level === lv).sort((a, b) => (b.concepts.includes("join") ? 1 : 0) - (a.concepts.includes("join") ? 1 : 0)).slice(0, 3));
  return kept.map(q => Object.assign(q, { id: `${packId}-${q.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` }));
}

/* ---------- Running and grading ---------- */
function execOn(dbx, sql) {
  try {
    let last = null;
    for (const stmt of dbx.iterateStatements(sql)) {
      const columns = stmt.getColumnNames(), values = [];
      while (stmt.step()) { values.push(stmt.get()); if (values.length > 20000) break; }
      if (columns.length) last = { columns, values };
    }
    return { res: last };
  } catch (err) { return { error: err.message || String(err) }; }
}
// Reference queries already apply each exercise's requested rounding.
function gradeValue(value, numericColumn) {
  if (numericColumn && typeof value === "string" && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim())) value = Number(value);
  if (typeof value !== "number" || Number.isInteger(value)) return value;
  // Drop binary floating-point noise without rounding away cents on large totals.
  const rounded = Number(value.toPrecision(15));
  return Math.abs(rounded - value) <= 1e-10 ? rounded : value;
}
const rowEq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const keyOf = row => JSON.stringify(row, (_, v) => typeof v === "number" && !Number.isFinite(v) ? { number: String(v) } : v);
const sortRows = rows => rows.map(r => [keyOf(r), r]).sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0)).map(x => x[1]);
const rowSetEq = (a, b) => { const A = sortRows(a), B = sortRows(b); return A.length === B.length && A.every((r, i) => rowEq(r, B[i])); };
function grade(q, res) {
  const exp = expected[q.id];
  if (!exp) return { ok: false, msg: "The answer key for this question didn't run on this data." };
  if (!res) return { ok: false, msg: "Your query didn't return a result. The last statement should be a SELECT." };
  if (res.columns.length !== exp.columns.length) return { ok: false, msg: `Expected ${exp.columns.length} column${exp.columns.length === 1 ? "" : "s"} (${exp.columns.join(", ")}). Yours returned ${res.columns.length}.` };
  if (res.values.length !== exp.values.length) return { ok: false, msg: `You returned ${plural(res.values.length, "row")}; the answer has ${exp.values.length}. Check your filters, GROUP BY and LIMIT.` };
  const numeric = exp.columns.map((_, i) => exp.values.every(row => row[i] === null || typeof row[i] === "number"));
  const normalize = rows => rows.map(row => row.map((value, i) => gradeValue(value, numeric[i])));
  const actual = normalize(res.values), target = normalize(exp.values);
  if (actual.every((row, i) => rowEq(row, target[i]))) return { ok: true };
  if (rowSetEq(actual, target)) {
    if (q.ordered === false) return { ok: true };
    return { ok: false, msg: "Right rows, wrong order. Re-read the sorting instructions, including tie-breakers." };
  }
  const ms = rows => sortRows(rows.map(r => sortRows(r.map(v => [v])).map(x => x[0])));
  const A = ms(actual), B = ms(target);
  if (A.every((r, i) => rowEq(r, B[i]))) return { ok: false, msg: `The values are right but the columns are in a different order. Return: ${exp.columns.join(", ")}.` };
  return { ok: false, msg: "Row count matches, but some values don't. Check rounding, which column each value comes from, and NULL handling." };
}

/* ---------- Layout shell ---------- */
const VIEWS = { find: "Find data", practice: "Practice", mock: "Mock interview", guide: "Guide", ready: "Readiness", account: "Account" };
function route() {
  const h = (location.hash || "#find").slice(1); const [view, arg] = h.split("-", 2).length ? [h.split("-")[0], h.slice(h.indexOf("-") + 1)] : [h];
  const v = VIEWS[view] ? view : "find";
  document.querySelectorAll("nav.tabs a").forEach(a => a.setAttribute("aria-current", a.dataset.v === v ? "page" : "false"));
  scrollStrip(document.querySelector('nav.tabs a[aria-current="page"]'));
  closeDrawer();
  const r = { find: renderFind, practice: renderPractice, mock: renderMock, guide: () => renderGuide(h.includes("-") ? arg : null), ready: renderReady, account: renderAccount }[v];
  Promise.resolve(r()).catch(err => { $("view").innerHTML = `<div class="wrap section"><div class="err">${esc(err.message || err)}</div></div>`; setBusy(null); });
  window.scrollTo({ top: 0 });
}
window.addEventListener("hashchange", route);
function go(hash) { if (location.hash === "#" + hash) route(); else location.hash = hash; }
function setBusy(msg) { const b = $("busy"); if (!b) return; b.hidden = !msg; b.textContent = msg || ""; }

/* ---------- Find data ---------- */
const THEMES = ["coffee", "sports", "movies", "music", "video games", "finance", "health", "travel", "climate", "startups", "food", "education"];
let lastSearch = { q: "", lib: null, kag: null };
function renderFind() {
  const recent = Object.values(S.custom);
  $("view").innerHTML = `
  <section class="hero"><div class="wrap">
    <div class="hero-copy">
      <h1>Practice SQL interviews on <em>real Kaggle data</em>.</h1>
      <p class="lede">Search any theme you care about, load a real dataset, and work through interview-style questions from easy to hard. Then sit a timed mock interview and watch your readiness climb.</p>
      <p class="hero-start"><button type="button" class="btn primary" data-tryq="coffee|coffee-1">Try a coffee SQL question →</button></p>
      <form class="searchbox" id="sform" role="search"><input id="sq" type="search" placeholder="Try “coffee”, “nba”, “spotify”…" aria-label="Search themes" value="${esc(lastSearch.q)}"><button type="submit" id="sbtn">Search Kaggle</button></form>
      <div class="sstatus" id="sstatus" role="status" aria-live="polite"></div>
      <div class="chips">${THEMES.map(t => `<button type="button" data-theme-q="${t}">${t}</button>`).join("")}</div>
    </div><div></div>
    <div class="hero-art" aria-hidden="true"></div>
  </div></section>
  <div class="wrap steps">
    <div class="step">${px("search", "Search")}<div><b>1 · Search</b><span>Pick any theme. Ready-made packs open instantly; any Kaggle dataset loads in one click.</span></div></div>
    <div class="step">${px("term", "Practice")}<div><b>2 · Practice</b><span>Answer interview questions in real SQLite. <kbd>Ctrl</kbd>+<kbd>Enter</kbd> runs, Check grades.</span></div></div>
    <div class="step">${px("book", "Learn")}<div><b>3 · Learn</b><span>Stuck? Every question links to a two-minute chapter of the Guide.</span></div></div>
    <div class="step">${px("clock", "Mock")}<div><b>4 · Mock it</b><span>Sit a 25-minute mock interview and get a hire / no-hire debrief.</span></div></div>
  </div>
  <section class="wrap section" id="kagsec" ${lastSearch.kag ? "" : "hidden"}>
    <div class="sec-head"><h2>From Kaggle</h2><span class="sub" id="kagnote"></span></div>
    <div class="kag" id="kaglist"></div>
  </section>
  <section class="wrap section" id="libsec">
    <div class="sec-head"><h2 id="libtitle">Ready-to-practice packs</h2><span class="sub">Real Kaggle datasets with hand-written, verified interview questions</span></div>
    <div class="grid-cards" id="libgrid"></div>
  </section>
  <div class="band">${waves("var(--bg)", "#4a1e26")}</div>
  <section class="band wine"><div class="wrap section">
    <div class="sec-head"><h2>Two things worth knowing before your interview</h2></div>
    <div class="info">${pipelineInfo()}${conceptInfo()}</div>
  </div></section>
  <div class="band">${waves("#4a1e26", "var(--bg)")}</div>
  <section class="wrap section">
    <div class="sec-head"><h2>Bring your own CSV</h2><span class="sub">Downloaded something from Kaggle by hand? Drop it here.</span></div>
    <label class="drop" id="drop"><input type="file" id="file" accept=".csv,text/csv" multiple hidden><span style="display:inline-block;width:44px;vertical-align:middle;margin-right:10px">${px("db", "")}</span><strong>Drop CSV files here</strong> or click to choose. Everything stays in your browser; questions are generated from the columns.</label>
    <div class="status" id="dropstatus"></div>
    <div class="win ai-win" style="margin-top:18px">${bar("ai_writer.cfg")}<div class="inner" id="aibox">${aiBoxHTML()}</div></div>
    ${recent.length ? `<div class="sec-head" style="margin-top:18px"><h2 style="font-size:20px">Your loaded datasets</h2></div><div class="grid-cards">${recent.map(packCard).join("")}</div>` : ""}
  </section>`;
  renderLib(lastSearch.q);
  if (lastSearch.kag) renderKag(lastSearch.kag);
  $("sform").onsubmit = e => { e.preventDefault(); doSearch($("sq").value.trim()); };
  $("view").querySelectorAll("[data-theme-q]").forEach(b => b.onclick = () => { $("sq").value = b.dataset.themeQ; doSearch(b.dataset.themeQ); });
  wireDrop();
}
function pipelineInfo() {
  // Real numbers from the Coffee Shop Sales pack: how each clause shrinks the rows
  const steps = [["FROM", "coffee_sales", 3636, "every sale, March 2024 to March 2025"], ["WHERE", "payment_type = 'card'", 3547, "row filter, before any grouping"], ["GROUP BY", "coffee_name", 8, "3,547 rows fold into 8 drink groups"], ["HAVING", "COUNT(*) > 500", 3, "group filter: aggregates live here"], ["SELECT", "coffee_name, COUNT(*)", 3, "only now are columns and aliases built"], ["ORDER BY", "COUNT(*) DESC", 3, "sorting can use those aliases"], ["LIMIT", "1", 1, "Americano with Milk, 809 cups"]];
  const max = Math.log10(3636);
  return `<div class="win">${bar("order_of_execution.sql")}<div class="inner"><h3>SQL doesn't run top to bottom</h3>
    <p class="meta" style="margin:0">One real query on the coffee pack, clause by clause, in the order the database actually runs it. Bar length shows rows left (log scale).</p>
    <div class="pipe">${steps.map(([kw, arg, n, note], i) => `<div class="pipe-row"><span class="kw ${i % 2 ? "alt" : ""}">${kw}</span><div class="track"><div class="fill" style="width:${Math.max(3, Math.log10(n + 1) / max * 100).toFixed(1)}%"></div></div><span class="n">${n.toLocaleString()}</span><div class="note"><code>${esc(arg)}</code> · ${esc(note)}</div></div>`).join("")}</div>
    <p class="meta" style="margin:0">That's why <code>WHERE COUNT(*) &gt; 500</code> fails and aliases work in ORDER BY. <a href="#guide-playbook">Read the playbook →</a></p></div></div>`;
}
function conceptInfo() {
  const counts = {}; builtins.forEach(p => p.questions.forEach(q => q.concepts.forEach(c => (counts[c] = (counts[c] || 0) + 1))));
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 9), top = rows[0][1];
  return `<div class="win">${bar("what_gets_tested.csv")}<div class="inner"><h3>What the 48 questions test</h3>
    <p class="meta" style="margin:0">How often each topic appears across the built-in interview questions. GROUP BY is in almost half.</p>
    <div class="bars">${rows.map(([c, n]) => `<div class="bar-row"><a href="#guide-${c}">${esc(chapter(c).title)}</a><div class="track"><div class="fill" style="width:${(n / top * 100).toFixed(1)}%"></div></div><span class="n">${n}</span></div>`).join("")}</div>
    <div style="display:flex;gap:12px;align-items:center;margin-top:auto"><span style="width:34px;flex:none">${px("bulb", "")}</span><span class="meta">Click a topic to read its two-minute chapter.</span></div></div></div>`;
}
function packCard(p) {
  const lv = LEVELS.map(l => [l, p.questions.filter(q => q.level === l).length]).filter(x => x[1]);
  const solved = p.questions.filter(q => S.q[q.id] && S.q[q.id].solved && !S.q[q.id].revealed).length;
  return `<article class="card">${bar(esc(p.tables[0].name) + ".csv")}<div class="body"><div class="card-title">${packIcon(p)}<h3>${esc(p.name)}</h3></div>
    <div class="meta">${esc(p.theme || "Your dataset")}${p.kaggle ? ` · <a href="${KAGGLE}/datasets/${esc(p.kaggle)}" target="_blank" rel="noopener">Kaggle ↗</a>` : ""}</div>
    <p style="font-size:14.5px;margin:0">${esc(p.blurb || "")}</p>
    <div class="meta">${p.tables.map(t => `<code>${esc(t.name)}</code>`).join(" ")}</div>
    ${savedNote(p) ? `<div class="meta">⚠ Not saved in this browser${p.kaggle ? ", re-downloads on open" : ""}.</div>` : ""}
    <div class="levelbar">${lv.map(([l, n]) => `<span class="lv-${l}">${n} ${l}</span>`).join("")}</div>
    <div class="row"><button class="btn primary small" data-open="${esc(p.id)}">${solved ? `Continue · ${solved}/${p.questions.length} solved` : "Start practicing"}</button>${p.builtin ? "" : `<button class="btn ghost small" data-forget="${esc(p.id)}">Remove</button>`}</div></div></article>`;
}
function scorePack(p, q) {
  if (!q) return 1;
  const hay = (p.name + " " + p.theme + " " + p.keywords + " " + p.blurb).toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).reduce((s, w) => s + (hay.includes(w) ? 2 : hay.includes(w.slice(0, 4)) ? 1 : 0), 0);
}
function renderLib(q) {
  const ranked = builtins.map(p => [scorePack(p, q), p]).sort((a, b) => b[0] - a[0]);
  const hits = ranked.filter(x => x[0] > 0).map(x => x[1]);
  const show = q && hits.length ? hits : builtins;
  $("libtitle").textContent = q && hits.length ? `Ready-made packs matching “${q}”` : q ? "Ready-made packs (none match, browse them all)" : "Ready-to-practice packs";
  $("libgrid").innerHTML = show.map(packCard).join("");
}
let searchSeq = 0;
async function doSearch(q) {
  const say = m => { const el = $("sstatus"); if (el) el.textContent = m; };
  if (!q) { say("Type a theme first, like “coffee” or “nba”."); $("sq").focus(); return; }
  const seq = ++searchSeq;
  lastSearch.q = q; renderLib(q);
  const btn = $("sbtn"); if (btn) { btn.disabled = true; btn.textContent = "Searching…"; }
  say(`Searching Kaggle for “${q}”…`);
  $("kagsec").hidden = false; $("kaglist").innerHTML = `<div class="status">Searching Kaggle for “${esc(q)}”…</div>`; $("kagnote").textContent = "";
  $("kagsec").scrollIntoView({ behavior: "smooth", block: "start" });
  let r;
  try { r = await kaggleSearch(q); } catch (err) { r = { live: false, error: err.message || String(err), items: [] }; }
  if (seq !== searchSeq || !$("kaglist")) return;
  if (btn) { btn.disabled = false; btn.textContent = "Search Kaggle"; }
  lastSearch.kag = Object.assign({ q }, r);
  renderKag(lastSearch.kag);
  say(r.items.length ? `${r.items.length} Kaggle dataset${r.items.length === 1 ? "" : "s"} for “${q}” below${r.live ? "" : " (from the saved index)"}.` : `No Kaggle CSV datasets found for “${q}”.`);
}
function renderKag(r) {
  $("kagnote").innerHTML = r.live ? `Live results, most-voted first · <a href="${KAGGLE}/datasets?search=${encodeURIComponent(r.q)}&fileType=csv" target="_blank" rel="noopener">see all on Kaggle ↗</a>` : `Kaggle didn't answer (${esc(r.error)}). Showing matches from a saved index of ~800 popular Kaggle datasets.`;
  if (!r.items.length) { $("kaglist").innerHTML = `<div class="empty">No CSV datasets found for “${esc(r.q)}”. Try a broader word, or <a href="${KAGGLE}/datasets?search=${encodeURIComponent(r.q)}" target="_blank" rel="noopener">search on Kaggle ↗</a>.</div>`; return; }
  $("kaglist").innerHTML = r.items.map(d => `<div class="kag-item win">
    <div><h4>${esc(d.title)}</h4><div class="meta">${esc(d.sub)}</div>
    <div class="meta"><a href="${KAGGLE}/datasets/${esc(d.ref)}" target="_blank" rel="noopener">${esc(d.ref)} ↗</a> · ${fmtBytes(d.bytes)} zipped${d.votes ? ` · ${esc(d.votes.toLocaleString())} votes` : ""}${d.downloads ? ` · ${esc(d.downloads.toLocaleString())} downloads` : ""}${d.lic ? " · " + esc(d.lic) : ""}</div></div>
    <div><button class="btn primary small" data-kag="${esc(d.ref)}" data-title="${esc(d.title)}">Load &amp; practice</button></div>
    <div class="status" data-kstat="${esc(d.ref)}" hidden></div></div>`).join("");
}
document.addEventListener("click", e => { if ($("view").contains(e.target)) onPackClick(e); });
async function onPackClick(e) {
  const o = e.target.closest("[data-open]"); if (o) { await openAndGo(packById(o.dataset.open)); return; }
  const f = e.target.closest("[data-forget]"); if (f) { delete S.custom[f.dataset.forget]; try { localStorage.removeItem("qr-csv-" + f.dataset.forget); } catch (_) {} save(); renderFind(); return; }
  const k = e.target.closest("[data-kag]"); if (k) await loadFromKaggle(k.dataset.kag, k.dataset.title, k);
}
async function openAndGo(pack) {
  try { await openPack(pack); go("practice"); } catch (err) { setBusy(null); alertBox(err.message); }
}
function alertBox(msg) { const s = $("dropstatus") || $("view"); s.innerHTML = `<div class="err">${esc(msg)}</div>`; s.scrollIntoView({ block: "nearest" }); }
async function loadFromKaggle(ref, title, btn) {
  const st = document.querySelector(`[data-kstat="${CSS.escape(ref)}"]`);
  const say = (m, bad) => { st.hidden = false; st.className = "status" + (bad ? " err" : ""); st.innerHTML = m; };
  btn.disabled = true;
  try {
    say("Listing files…");
    const got = await fetchKaggleTables(ref, null, m => say(esc(m)));
    say("Building the database and writing questions…");
    await createCustomPack({ name: title, kaggle: ref, files: got.files, theme: "Kaggle dataset", blurb: `Loaded live from Kaggle (${ref}).${got.skipped ? ` ${got.skipped} more CSV file(s) were skipped to keep it browser-sized.` : ""}` }, got.tables, m => say(esc(m)));
    go("practice");
  } catch (err) {
    say(`${esc(err.message || err)} You can <a href="${KAGGLE}/datasets/${esc(ref)}" target="_blank" rel="noopener">download it from Kaggle ↗</a> and drop the CSV below instead.`, true);
  } finally { btn.disabled = false; }
}
async function createCustomPack(meta, tables, onStep) {
  await sqlReady;
  const id = (meta.kaggle ? "k-" + meta.kaggle : "u-" + tables.map(t => t.name).join("-")).replace(/[^a-z0-9-]/gi, "-").toLowerCase().slice(0, 60);
  const tmp = new SQL.Database();
  const metas = tables.map(t => loadTable(tmp, t.name, t.csv, t.note, 60000));
  // Built-in questions are always the default. AI questions are an extra the user asks for on the practice page.
  const questions = generateQuestions(tmp, metas, id), ai = null;
  tmp.close();
  const pack = Object.assign({ id, questions, ai, tables: metas.map(m => ({ name: m.name, note: (tables.find(t => t.name === m.name).note || "") + (m.truncated ? ` Only the first 60,000 of ${m.truncated.toLocaleString()} rows were loaded.` : "") })) }, meta);
  S.custom[id] = pack;
  const rows = tables.map(t => ({ name: t.name, note: t.note, csv: t.csv }));
  pack.saved = saveCsv(id, rows);
  if (pack.saved !== "ok") pack.sizeMB = (JSON.stringify(rows).length / 1e6).toFixed(1);
  save();
  await openPack(pack, tables);
  return pack;
}
function wireDrop() {
  const drop = $("drop"), input = $("file");
  const handle = async files => {
    const list = [...files].filter(f => /\.csv$/i.test(f.name) || f.type === "text/csv");
    if (!list.length) return alertBox("Those don't look like CSV files.");
    $("dropstatus").textContent = "Reading files…";
    try {
      const used = new Set();
      const tables = await Promise.all(list.map(async f => ({ name: tableNameFor(f.name, used), note: `Uploaded from ${f.name}.`, csv: decodeText(await f.arrayBuffer()) })));
      await createCustomPack({ name: list.map(f => f.name.replace(/\.csv$/i, "")).join(" + "), theme: "Your upload", blurb: `Your own data: ${list.map(f => f.name).join(", ")}.` }, tables, m => ($("dropstatus").textContent = m));
      go("practice");
    } catch (err) { alertBox(err.message || String(err)); }
  };
  drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("over"); handle(e.dataTransfer.files); });
  input.addEventListener("change", () => handle(input.files));
}

/* ---------- Shared question workspace (practice + mock) ---------- */
function schemaPanel() {
  return `<div class="panel">${bar("schema.db")}<p class="sub" style="margin:0;padding:8px 14px;font-size:13px">Click a column to insert it into your query.</p>
    ${active.meta.map((t, i) => `<details class="tbl" ${i < 2 ? "open" : ""}><summary><span class="name">${esc(t.name)}</span><span class="rows">${t.rows.toLocaleString()} rows</span></summary>
      ${t.note || (active.pack.tables.find(x => x.name === t.name) || {}).note ? `<p class="note">${esc((active.pack.tables.find(x => x.name === t.name) || {}).note || t.note)}</p>` : ""}
      <ul class="collist">${t.cols.map(c => `<li><button type="button" data-ins="${esc(c.name)}"><span>${esc(c.name)}</span><span class="t">${c.type}</span></button></li>`).join("")}</ul>
      <div class="tbl-actions"><button class="btn small" type="button" data-preview="${esc(t.name)}">Preview rows</button></div></details>`).join("")}
    <div class="tbl" style="padding:10px 14px 12px"><button class="btn ghost small" type="button" id="resetdb" style="padding-left:0">Reload original data</button></div></div>`;
}
function wireSchema(root) {
  root.addEventListener("click", e => {
    const ins = e.target.closest("[data-ins]"); if (ins) return insert(ins.dataset.ins);
    const pv = e.target.closest("[data-preview]");
    if (pv) { const r = execOn(db, `SELECT * FROM ${pv.dataset.preview} LIMIT 20`); renderResult(r.res, `Preview: ${pv.dataset.preview}`); lastResult = null; $("results").scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    if (e.target.id === "resetdb") { openPack(active.pack, active.tablesCsv).then(() => renderResult(null, "Reloaded", "The original data was reloaded.")); }
    const tg = e.target.closest("[data-chap]"); if (tg) openDrawer(tg.dataset.chap);
  });
}
function insert(text) { const ta = $("sql"); if (!ta) return; ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end"); ta.focus(); ta.dispatchEvent(new Event("input")); }
function renderResult(res, label, emptyMsg, host = $("results")) { if (!host) return;
  host.innerHTML = `${bar("results.csv")}<div class="inner"></div>`;
  const box = host.firstElementChild.nextElementSibling;
  if (!res) { box.innerHTML = `<div class="results-head"><h3>${esc(label)}</h3></div><div class="empty">${esc(emptyMsg || "The statement ran but didn't return a table. End with a SELECT to see output.")}</div>`; return; }
  if (!res.values.length) { box.innerHTML = `<div class="results-head"><h3>${esc(label)}</h3><span class="meta">0 rows</span></div><div class="empty">The query ran and matched no rows (columns: ${res.columns.map(esc).join(", ")}).</div>`; return; }
  const shown = res.values.slice(0, 300);
  const alignment = res.columns.map((_, i) => {
    const numeric = res.values.every(row => row[i] === null || typeof row[i] === "number")
      && res.values.some(row => typeof row[i] === "number");
    return numeric ? ' class="num"' : "";
  });
  box.innerHTML = `<div class="results-head"><h3>${esc(label)}</h3><span class="meta">${plural(res.values.length, "row")} × ${plural(res.columns.length, "column")}${res.values.length > 300 ? " · first 300 shown" : ""}</span></div>
    <div class="scroll"><table class="grid"><thead><tr>${res.columns.map((c, i) => `<th${alignment[i]}>${esc(c)}</th>`).join("")}</tr></thead>
    <tbody>${shown.map(r => `<tr>${r.map((v, i) => v === null ? `<td class="null${alignment[i] ? " num" : ""}">NULL</td>` : typeof v === "number" ? `<td${alignment[i]}>${esc(Number.isInteger(v) ? v : +v.toFixed(4))}</td>` : `<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function renderError(msg) { $("results").innerHTML = `${bar("results.csv")}<div class="inner"><div class="results-head"><h3>Error</h3></div><div class="err">${esc(msg)}</div></div>`; }
function verdict(kind, badge, msg, extra) { $("verdict").innerHTML = `<div class="verdict ${kind}"><span class="badge">${badge}</span><span>${esc(msg)}</span>${extra || ""}</div>`; }
function conceptTags(q) { return q.concepts.map(c => chapter(c)).filter(Boolean).map(c => `<button type="button" class="tag" data-chap="${c.id}" title="Open the Guide">${esc(c.title)}</button>`).join(""); }
function questionHTML(q, idx, total, ctx) {
  const st = ctx.state(q);
  const draft = ctx.draft(q) ?? `-- ${q.title}\nSELECT `;
  return `${bar("question.md", `<span class="meta">${ctx.mode === "mock" ? "mock interview" : esc(active.pack.name)}</span>`)}<div class="inner"><div class="q-head"><span class="tag lv-${q.level}">${q.level}</span>${q.generated === "ai" ? `<span class="tag ai-tag" title="Written by an AI model; the answer key was checked against this data">AI</span>` : ""}<span class="meta">Question ${idx + 1} of ${total}</span>${conceptTags(q)}<h2 class="q-title">${esc(q.title)}</h2></div>
    <div class="prompt">${q.prompt}</div>
    <div class="cols">Return these columns, in order: ${q.columns.map(c => `<code>${esc(c)}</code>`).join(" ")}</div>
    ${st.hint ? `<div class="callout"><strong>Hint.</strong> ${esc(q.hint)}</div>` : ""}
    <div class="editor"><div class="editor-bar"><span>query.sql · SQLite</span><span>Ctrl+Enter runs</span></div><textarea id="sql" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="SQL query">${esc(draft)}</textarea></div>
    <div class="actions">
      <button class="btn" id="run" type="button">Run</button>
      <button class="btn primary" id="check" type="button">${ctx.mode === "mock" ? "Submit answer" : "Check answer"}</button>
      <button class="btn ghost" id="hint" type="button" ${st.hint ? "disabled" : ""}>${st.hint ? "Hint shown" : ctx.mode === "mock" ? "Hint (costs points)" : "Show hint"}</button>
      <span class="spacer"></span>
      ${ctx.mode === "mock" ? "" : `<button class="btn ghost" id="reveal" type="button" ${st.attempts ? "" : "disabled title=\"Check an answer at least once first\""}>${st.revealed ? "Solution shown" : "Show solution"}</button>`}
      <button class="btn" id="next" type="button">${ctx.nextLabel}</button>
    </div>
    <div id="verdict"></div><div id="learn"></div><div id="solution"></div></div>`;
}
function wireQuestion(q, ctx) {
  const ta = $("sql");
  ta.addEventListener("input", () => ctx.setDraft(q, ta.value));
  ta.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); }
    else if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); insert("  "); }
  });
  const run = () => { const out = execOn(db, ta.value); if (out.error) { lastResult = null; return renderError(out.error); } lastResult = { q: q.id, res: out.res }; renderResult(out.res, "Your output"); };
  $("run").onclick = run;
  $("check").onclick = () => {
    if (ctx.mode === "mock" && Date.now() >= S.mock.end) return finishMock();
    const st = ctx.state(q); st.attempts++; st.concepts = q.concepts; st.final = ta.value;
    const out = execOn(db, ta.value);
    let g;
    if (out.error) { renderError(out.error); g = { ok: false, msg: "The query has an error, shown below." }; }
    else { lastResult = { q: q.id, res: out.res }; renderResult(out.res, "Your output"); g = grade(q, out.res); }
    if (g.ok) { st.solved = true; st.solvedAt = Date.now(); verdict("ok", "Correct", st.revealed ? "Matches the answer key (after the solution was shown)." : `Matches the answer key${st.attempts > 1 ? ` on attempt ${st.attempts}` : ""}.`); showFollow(q); }
    else { verdict("bad", "Not yet", g.msg); showLearn(q); }
    ctx.after(q, g.ok);
    const rv = $("reveal"); if (rv) { rv.disabled = false; rv.removeAttribute("title"); }
  };
  $("hint").onclick = () => { ctx.state(q).hint = true; ctx.after(q); const pos = ta.selectionStart; ctx.rerender(); const t2 = $("sql"); t2.focus(); t2.setSelectionRange(pos, pos); };
  if ($("reveal")) $("reveal").onclick = () => { ctx.state(q).revealed = true; ctx.after(q); $("reveal").textContent = "Solution shown"; showSolution(q); };
  $("next").onclick = ctx.next;
  const st = ctx.state(q);
  if (st.solved) { verdict("ok", "Correct", "You've solved this one."); showFollow(q); }
  if (st.revealed && ctx.mode !== "mock") showSolution(q);
  if (lastResult && lastResult.q === q.id) renderResult(lastResult.res, "Your output");
  else $("results").innerHTML = `${bar("results.csv")}<div class="inner"><div class="results-head"><h3>Results</h3><span class="meta">Nothing run yet</span></div><div class="empty">${px("term", "")}<span>Run a query to see its output. Use <strong>Preview rows</strong> in the Tables panel to look at the data first.</span></div></div>`;
}
function showLearn(q) {
  const chs = q.concepts.map(chapter).filter(Boolean);
  $("learn").innerHTML = `<div class="callout learn"><strong>Brush up, then try again:</strong> ${chs.map(c => `<button type="button" class="tag" data-chap="${c.id}">${esc(c.title)}</button>`).join(" ")}</div>`;
}
function showFollow(q) { $("learn").innerHTML = q.followUp ? `<div class="callout learn"><strong>Interviewer follow-up:</strong> ${esc(q.followUp)} <span class="meta">Practice answering out loud.</span></div>` : ""; }
function showSolution(q) {
  $("solution").innerHTML = `<div style="display:grid;gap:8px"><div class="meta">Answer key</div><pre class="code">${esc(q.solution)}</pre><div><button class="btn small" type="button" id="runkey">Run answer key</button></div></div>`;
  $("runkey").onclick = () => { lastResult = null; renderResult(expected[q.id], "Answer key output"); };
}

/* ---------- Practice ---------- */
function qState(id) { const s = S.q[id]; if (!s || !s.attempts) return "none"; if (s.solved && !s.revealed) return "solved"; if (s.revealed) return "revealed"; return "tried"; }
function aiBoxHTML() {
  const status = aiAvailable() ? "Available. Open any dataset and press Add AI questions." : "Off right now. The built-in questions work as usual.";
  return `<div class="ai-head">${px("bulb", "AI")}<div><h3 style="font-size:19px">AI question writer</h3>
    <p class="meta" style="margin:4px 0 0">Every dataset comes with built-in questions. If you want more, press <strong>Add AI questions</strong> on the practice page and a free AI model (NVIDIA Nemotron via OpenRouter) writes extra interview questions about that specific data. Every answer key is run against the data first, and anything that fails is dropped. Status: <strong>${status}</strong></p></div></div>`;
}
function aiNote(p) {
  const n = p.questions.filter(x => x.generated === "ai").length, t = p.questions.filter(x => x.generated && x.generated !== "ai").length;
  const parts = [];
  if (n) parts.push(`${plural(n, "question")} written by an AI model for this dataset`);
  if (t) parts.push(`${plural(t, "question")} generated from its columns`);
  let msg = parts.length ? parts.join(", ") + ". Every answer key was run against the data before it was shown." : "";
  if (p.ai && p.ai.error && !n) msg += ` The AI writer wasn't available, so the built-in generator wrote these. (${p.ai.error})`;
  return msg ? `<p class="meta" style="padding:0 16px 12px;margin:0">${esc(msg.trim())}</p>` : "";
}
async function moreAIQuestions(p) {
  const btn = $("aimore"), st = $("aistatus"), say = m => { if (st) st.textContent = m; };
  btn.disabled = true;
  try {
    const got = await writeAIQuestions(db, active.meta, p, say, p.questions.map(q => q.title));
    if (!got.questions.length) { say(`The AI wrote ${got.report.written} questions but none passed the answer-key check. Try again.`); return; }
    for (const q of got.questions) { const r = execOn(db, q.solution); expected[q.id] = r.res; p.questions.push(q); }
    if (p.builtin) { S.ai[p.id] = (S.ai[p.id] || []).concat(got.questions); }
    const sorted = p.questions.slice().sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
    S.cur[p.id] = sorted.indexOf(got.questions[0]); save(); lastResult = null;
    await renderPractice();
    const st2 = $("aistatus"); if (st2) st2.textContent = `Added ${plural(got.questions.length, "new question")}, every answer key checked against the data.${got.report.dropped.length ? ` ${got.report.dropped.length} more didn't pass the check and ${got.report.dropped.length === 1 ? "was" : "were"} left out.` : ""}`;
  } catch (e) { say(`${e.message || e} Your current questions are unchanged.`); }
  finally { if (btn.isConnected) btn.disabled = false; }
}
async function renderPractice() {
  if (!active) {
    const p = S.packId && packById(S.packId);
    if (p) { try { await openPack(p); } catch (err) { $("view").innerHTML = `<div class="wrap section"><div class="err">${esc(err.message)}</div><p style="margin-top:12px"><a class="btn primary" href="#find">Go to Find data</a></p></div>`; return; } }
    else { $("view").innerHTML = `<div class="wrap section"><div class="sec-head"><h1 class="h2">Pick a dataset to practice on</h1></div><div class="grid-cards">${builtins.map(packCard).join("")}</div></div>`; return; }
  }
  const p = active.pack;
  if (!p.questions.length) { $("view").innerHTML = `<div class="wrap section"><div class="empty">This dataset didn't have columns the question generator could use. You can still write free queries against it from the editor after picking another pack.</div></div>`; return; }
  const sorted = p.questions.slice().sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
  let i = Math.min(S.cur[p.id] || 0, sorted.length - 1);
  const q = sorted[i];
  $("view").innerHTML = `<div class="wrap ws"><div class="ws-main">
    <div class="panel">${bar("dataset.info")}<div class="pack-head"><h1 class="h2 with-icon">${packIcon(p)}${esc(p.name)}</h1>
      ${p.kaggle ? `<a class="meta" href="${KAGGLE}/datasets/${esc(p.kaggle)}" target="_blank" rel="noopener">Kaggle: ${esc(p.kaggle)} ↗</a>` : ""}${p.license ? `<span class="meta">${esc(p.license)}</span>` : ""}
      <a class="btn small" href="#find">Change dataset</a><a class="btn small primary" href="#mock">Mock interview</a></div>
      <div class="qrail" id="rail">${sorted.map((x, j) => `<button type="button" data-i="${j}" data-state="${qState(x.id)}" aria-current="${j === i}" title="${esc(x.title)}"><span class="dot"></span>${x.level[0]}${j + 1}</button>`).join("")}</div>
      ${savedNote(p) ? `<div class="callout" role="note" style="margin:0 16px 12px"><strong>Heads up:</strong> ${esc(savedNote(p))}</div>` : ""}
      ${aiNote(p)}
      ${aiAvailable() ? `<div class="ai-row"><button class="btn small" type="button" id="aimore">${px("bulb")} Add AI questions</button><span class="meta">Optional: an AI model writes extra questions for this data.</span><span class="meta" id="aistatus" role="status" aria-live="polite"></span></div>` : ""}</div>
    <section class="panel q" id="qpanel"></section>
    <section class="panel results" id="results" aria-live="polite"></section>
  </div><aside class="side" id="side">${schemaPanel()}</aside></div>`;
  const ctx = {
    mode: "practice", state: x => qs(x.id), draft: x => S.drafts[x.id], setDraft: (x, v) => { S.drafts[x.id] = v; save(); },
    after: () => { save(); paintRail(); }, rerender: () => draw(), nextLabel: i < sorted.length - 1 ? "Next question →" : "See readiness →",
    next: () => { if (i < sorted.length - 1) { S.cur[p.id] = i + 1; save(); lastResult = null; renderPractice(); } else go("ready"); }
  };
  const paintRail = () => $("rail").querySelectorAll("button").forEach((b, j) => b.dataset.state = qState(sorted[j].id));
  const draw = () => { $("qpanel").innerHTML = questionHTML(q, i, sorted.length, ctx); wireQuestion(q, ctx); };
  draw();
  $("rail").onclick = e => { const b = e.target.closest("button"); if (b) { S.cur[p.id] = +b.dataset.i; save(); lastResult = null; renderPractice(); } };
  if ($("aimore")) $("aimore").onclick = () => moreAIQuestions(p);
}

/* ---------- Mock interview ---------- */
let tick = null;
const MOCK_MIN = 25, WEIGHT = { Easy: 20, Medium: 35, Hard: 45 };
function pickMock(p) {
  // Prefer AI-written questions when the pack has them: they read more like a real interview.
  const pick = l => { const all = p.questions.filter(q => q.level === l), ai = all.filter(q => q.generated === "ai"), xs = ai.length ? ai : all; return xs[Math.floor(Math.random() * xs.length)]; };
  return LEVELS.map(pick).filter(Boolean);
}
async function renderMock() {
  if (S.mock && S.mock.done) return renderMockResult();
  if (S.mock && S.mock.running) {
    if (Date.now() >= S.mock.end) return finishMock();
    return drawMockQuestion();
  }
  const cur = active ? active.pack : (S.packId && packById(S.packId));
  $("view").innerHTML = `<div class="wrap section" style="max-width:860px">
    <div class="mock-intro"><div><h1 style="font-size:clamp(30px,4vw,44px);color:var(--cream)">Mock interview</h1>
    <p style="font-size:17px;max-width:62ch;margin-top:12px">Three questions, easy to hard, on one dataset. <strong>${MOCK_MIN} minutes.</strong> No solutions until the end, hints cost points, and you're scored like a real screen: correctness first, then how cleanly you got there.</p></div><div style="width:180px;justify-self:center">${px("clock", "Timer")}</div></div>
    <div class="panel" style="margin-top:18px">${bar("interview_setup.cfg")}<div style="padding:16px;display:grid;gap:12px">
      <label for="mockpack"><strong>Dataset</strong></label>
      <select id="mockpack" style="padding:10px;border-radius:4px;border:2px solid var(--line-dark);background:#fbf0dc;color:var(--paper-ink);font-size:16px">${allPacks().filter(p => p.questions.length >= 2).map(p => `<option value="${esc(p.id)}" ${cur && cur.id === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>
      <div class="callout learn"><strong>Interviewer tip:</strong> talk before you type. Restate the question, ask about the grain and NULLs, then build the query in layers. Read <a href="#guide-playbook">the interview playbook</a> first if it's your first mock.</div>
      <div><button class="btn primary" id="startmock" type="button">Start the ${MOCK_MIN}-minute interview</button></div>
    </div></div>
    ${S.mocks.length ? `<div class="sec-head" style="margin-top:24px"><h2 style="font-size:22px">Past interviews</h2></div>${mockHistory()}` : ""}
  </div>`;
  $("startmock").onclick = async event => {
    const button = event.currentTarget;
    button.disabled = true;
    const p = packById($("mockpack").value);
    try {
      if (!active || active.pack.id !== p.id) await openPack(p);
    } catch (err) {
      setBusy(null);
      button.disabled = false;
      return storageNotice(err.message);
    }
    if (!button.isConnected || location.hash !== "#mock") return;
    const start = Date.now();
    // Keep the question definitions so scoring and debriefs don't depend on the open dataset.
    S.mock = { packId: p.id, packName: p.name, questions: pickMock(p), i: 0, st: {}, drafts: {}, start, end: start + MOCK_MIN * 60000, running: true };
    save();
    lastResult = null;
    tick = setInterval(paintTimer, 500);
    return drawMockQuestion();
  };
}
function mockHistory() {
  return `<div class="scroll" style="max-height:none"><table class="grid"><thead><tr><th>Date</th><th>Dataset</th><th>Score</th><th>Verdict</th><th>Time</th></tr></thead><tbody>${S.mocks.slice().reverse().map(m => `<tr><td>${esc(new Date(m.date).toLocaleDateString())}</td><td>${esc(m.pack)}</td><td class="num">${m.score}</td><td>${esc(m.verdict)}</td><td class="num">${Math.round(m.secs / 60)} min</td></tr>`).join("")}</tbody></table></div>`;
}
async function drawMockQuestion() {
  const mock = S.mock;
  if (!active || active.pack.id !== mock.packId) {
    try {
      const pack = packById(mock.packId);
      if (!pack) throw new Error("The dataset for this interview was removed.");
      await openPack(pack);
    } catch (err) {
      setBusy(null);
      if (location.hash !== "#mock" || S.mock !== mock || !mock.running) return;
      $("view").innerHTML = `<div class="wrap section"><h1>Resume mock interview</h1><div class="err">${esc(err.message)}</div><div class="actions"><button class="btn" id="retrymock" type="button">Retry dataset</button><button class="btn" id="finish" type="button">Finish interview</button></div></div>`;
      $("retrymock").onclick = renderMock;
      $("finish").onclick = finishMock;
      return;
    }
  }
  if (location.hash !== "#mock" || S.mock !== mock || !mock.running) return;
  if (Date.now() >= mock.end) return finishMock();
  const q = mock.questions[mock.i];
  $("view").innerHTML = `<div class="wrap ws"><div class="ws-main">
    <div class="panel">${bar("mock_interview.exe")}<div class="mockbar"><span style="width:30px">${px("clock", "")}</span><span class="timer" id="timer"></span><span class="meta">${esc(active.pack.name)}</span><span class="spacer"></span>
      <div class="qrail" style="padding:0">${mock.questions.map((question, j) => { const s = mock.st[question.id] || {}; return `<button type="button" data-mi="${j}" aria-current="${j === mock.i}" data-state="${s.solved ? "solved" : s.attempts ? "tried" : "none"}"><span class="dot"></span>${question.level}</button>`; }).join("")}</div>
      <button class="btn" id="finish" type="button">Finish interview</button></div></div>
    <section class="panel q" id="qpanel"></section>
    <section class="panel results" id="results" aria-live="polite"></section>
  </div><aside class="side">${schemaPanel()}</aside></div>`;
  const ctx = {
    mode: "mock", state: x => mock.st[x.id] || (mock.st[x.id] = { attempts: 0, hint: false, solved: false, concepts: x.concepts }), draft: x => mock.drafts[x.id], setDraft: (x, v) => { mock.drafts[x.id] = v; save(); },
    after: (x, ok) => { if (ok) { const g = qs(x.id); g.attempts = Math.max(g.attempts, 1); g.solved = true; g.concepts = x.concepts; } save(); },
    rerender: () => drawMockQuestion(), nextLabel: mock.i < mock.questions.length - 1 ? "Next question →" : "Finish interview",
    next: () => { if (mock.i < mock.questions.length - 1) moveTo(mock.i + 1); else finishMock(); }
  };
  const moveTo = index => { mock.i = index; save(); lastResult = null; drawMockQuestion(); };
  $("qpanel").innerHTML = questionHTML(q, mock.i, mock.questions.length, ctx);
  wireQuestion(q, ctx);
  $("view").querySelectorAll("[data-mi]").forEach(b => b.onclick = () => moveTo(+b.dataset.mi));
  $("finish").onclick = finishMock;
  paintTimer();
}
function paintTimer() {
  if (!S.mock || !S.mock.running) return clearInterval(tick);
  const left = Math.max(0, S.mock.end - Date.now()), t = $("timer");
  if (t) { t.textContent = `${String(Math.floor(left / 60000)).padStart(2, "0")}:${String(Math.floor(left / 1000) % 60).padStart(2, "0")}`; t.classList.toggle("low", left < 5 * 60000); }
  if (!left) finishMock();
}
function scoreMock(m) {
  let got = 0, max = 0;
  const rows = m.questions.map(q => {
    const s = m.st[q.id] || { attempts: 0 }, w = WEIGHT[q.level];
    max += w; let f = 0;
    if (s.solved) { f = Math.max(0.5, 1 - 0.1 * Math.max(0, s.attempts - 2)); if (s.hint) f *= 0.7; }
    got += w * f; return { q, s, pts: Math.round(w * f), w };
  });
  const score = Math.round(100 * got / (max || 1));
  const word = score >= 85 ? "Strong hire" : score >= 65 ? "Hire" : score >= 40 ? "Lean no hire" : "Not yet";
  return { rows, score, word };
}
function finishMock() {
  if (!S.mock || !S.mock.running) return;
  S.mock.running = false; S.mock.done = true; clearInterval(tick);
  S.mock.secs = Math.round((Math.min(Date.now(), S.mock.end) - S.mock.start) / 1000);
  const r = scoreMock(S.mock);
  S.mocks.push({ date: Date.now(), pack: S.mock.packName, score: r.score, verdict: r.word, secs: S.mock.secs, concepts: r.rows.filter(row => row.s.solved).flatMap(row => row.q.concepts) });
  save();
  if (location.hash === "#mock") renderMockResult();
}
function renderMockResult() {
  const r = scoreMock(S.mock);
  $("view").innerHTML = `<div class="wrap section" style="max-width:980px;display:grid;gap:16px">
    <div class="panel">${bar("scorecard.txt")}<div style="padding:20px;display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center"><span style="width:72px">${px(r.score >= 65 ? "trophy" : "bulb", "")}</span>
      <div><div class="meta">Interview score</div><div class="score-big">${r.score}<span style="font-size:.4em;color:var(--muted)">/100</span></div></div>
      <div><div class="verdict-word">${esc(r.word)}</div><div class="meta">${esc(S.mock.packName)} · ${Math.floor(S.mock.secs / 60)} min ${S.mock.secs % 60} s</div></div>
      <span class="spacer"></span><button class="btn primary" id="again" type="button">Take another mock</button><a class="btn" href="#ready">See readiness</a></div></div>
    <div class="scroll" style="max-height:none"><table class="grid"><thead><tr><th>Question</th><th>Level</th><th>Result</th><th>Tries</th><th>Hint</th><th>Points</th></tr></thead><tbody>
      ${r.rows.map(x => `<tr><td>${esc(x.q.title)}</td><td>${x.q.level}</td><td>${x.s.solved ? "Solved" : x.s.attempts ? "Not solved" : "Skipped"}</td><td class="num">${x.s.attempts || 0}</td><td>${x.s.hint ? "Yes" : "No"}</td><td class="num">${x.pts} / ${x.w}</td></tr>`).join("")}</tbody></table></div>
    <h2 style="font-size:24px;margin-top:8px;color:var(--cream)">Interviewer debrief</h2>
    ${r.rows.map(x => `<div class="panel">${bar("debrief.md")}<div style="padding:16px;display:grid;gap:8px"><h3 style="font-size:19px">${esc(x.q.title)} <span class="tag lv-${x.q.level}">${x.q.level}</span></h3>
      <div class="meta">Concepts: ${x.q.concepts.map(c => `<a href="#guide-${c}">${esc(chapter(c).title)}</a>`).join(", ")}</div>
      ${x.s.final ? `<div class="meta">Your last submission</div><pre class="code">${esc(x.s.final)}</pre>` : ""}
      <div class="meta">Answer key</div><pre class="code">${esc(x.q.solution)}</pre>
      ${x.q.followUp ? `<div class="callout learn"><strong>Follow-up they'd ask:</strong> ${esc(x.q.followUp)}</div>` : ""}</div></div>`).join("")}
  </div>`;
  $("again").onclick = () => { S.mock = null; save(); renderMock(); };
}

/* ---------- Guide ---------- */
function practiceFor(cid) {
  return builtins.flatMap(p => p.questions.filter(q => q.concepts.includes(cid)).map(q => ({ p, q }))).sort((a, b) => LEVELS.indexOf(a.q.level) - LEVELS.indexOf(b.q.level));
}
const CH_SPRITE = { playbook: "trophy", select: "term", where: "search", order: "term", null: "bulb", agg: "db", group: "db", having: "search", distinct: "search", case: "bulb", join: "db", subquery: "term", cte: "book", window: "clock", dates: "clock", strings: "term" };
function chapterHTML(c, inDrawer) {
  const tries = inDrawer ? [] : practiceFor(c.id).slice(0, 6);
  const examplePack = packById(c.examplePack || "pokemon");
  const spr = CH_SPRITE[c.id] || "book";
  return `<article class="chapter">
    <div class="chapter-head"><div><div class="meta">${c.n === "0" ? "Getting started" : `Chapter ${c.n} of ${GUIDE.length - 1}`}</div>
    ${inDrawer ? `<h2 tabindex="-1" id="drawer-title">${esc(c.title)}</h2>` : `<h1 class="h2">${esc(c.title)}</h1>`}<p class="gist">${esc(c.gist)}</p></div>${px(spr)}</div>
    <div class="body">${c.body}</div>
    <div class="guide-example"><div><h3>SQL example</h3><p class="meta">Dataset: ${esc(examplePack.name)}</p></div><pre class="code">${esc(c.example)}</pre>
      <button class="btn small" type="button" data-example="${c.id}">Run example</button>
      <div class="results" data-example-result aria-live="polite"></div>
    </div>
    <div class="box trap"><h4>Interview trap</h4>${esc(c.trap)}</div>
    <div class="box say"><h4>Say it out loud</h4>${esc(c.say)}</div>
    <div class="actions"><button class="btn ${S.reads[c.id] ? "" : "primary"}" type="button" data-read="${c.id}">${S.reads[c.id] ? "Read ✓" : "Mark as read"}</button></div>
    ${tries.length && !inDrawer ? `<div><h3 style="font-size:20px;margin:8px 0">Practice it</h3><div class="kag">${tries.map(({ p, q }) => `<div class="kag-item win"><div><h4>${esc(q.title)}</h4><div class="meta">${esc(p.name)} · <span class="lv-${q.level}" style="padding:0 6px;border-radius:4px">${q.level}</span> · ${qState(q.id) === "solved" ? "Solved" : "Not solved yet"}</div></div><button class="btn small" data-tryq="${esc(p.id)}|${esc(q.id)}">Try it</button></div>`).join("")}</div></div>` : ""}
  </article>`;
}
async function runGuideExample(button) {
  const c = chapter(button.dataset.example);
  const host = button.nextElementSibling;
  button.disabled = true;
  host.classList.remove("panel");
  host.textContent = "Running example…";
  let exampleDb;
  try {
    const pack = packById(c.examplePack || "pokemon");
    const [engine, tables] = await Promise.all([sqlReady, fetchBuiltInTables(pack)]);
    // Guide examples can run while a practice or mock query is open.
    exampleDb = new engine.Database();
    for (const table of tables) loadTable(exampleDb, table.name, table.csv, table.note);
    const { res, error } = execOn(exampleDb, c.example);
    if (error) throw new Error(error);
    renderResult(res, "Example output", null, host);
    host.classList.add("panel");
  } catch (err) {
    host.innerHTML = `<div class="err">${esc(err.message)}</div>`;
  } finally {
    if (exampleDb) exampleDb.close();
    button.disabled = false;
  }
}

function wireChapter(root) {
  root.addEventListener("click", async e => {
    const example = e.target.closest("[data-example]");
    if (example) return runGuideExample(example);
    const r = e.target.closest("[data-read]");
    if (r) {
      S.reads[r.dataset.read] = true;
      save();
      r.textContent = "Read ✓";
      r.classList.remove("primary");
      const checkmark = document.querySelector(`.toc a[data-c="${r.dataset.read}"] .read`);
      if (checkmark) checkmark.textContent = "✓";
      if ($("guide-progress")) $("guide-progress").textContent = `${Object.keys(S.reads).length}/${GUIDE.length} read`;
    }
    const t = e.target.closest("[data-tryq]"); if (t) { const [pid, qid] = t.dataset.tryq.split("|"); const p = packById(pid); const sorted = p.questions.slice().sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level)); S.cur[pid] = sorted.findIndex(q => q.id === qid); save(); lastResult = null; await openAndGo(p); }
    if (e.target.closest("[data-close]")) closeDrawer();
  });
}
function scrollStrip(el) {
  // on phones the nav and chapter list are sideways-scrolling strips: bring the current item into view
  if (!el) return; const L = el.parentElement; if (L.scrollWidth <= L.clientWidth) return;
  L.scrollLeft = Math.max(0, el.offsetLeft - L.offsetLeft - (L.clientWidth - el.offsetWidth) / 2);
}
function renderGuide(id) {
  const c = chapter(id) || GUIDE[0];
  $("view").innerHTML = `<div class="wrap guide"><nav class="toc win" aria-label="Chapters">${bar("contents.txt")}<div class="list">${GUIDE.map(g => `<a href="#guide-${g.id}" data-c="${g.id}" aria-current="${g.id === c.id}"><span class="n">${g.n}</span>${esc(g.title)}<span class="read">${S.reads[g.id] ? "✓" : ""}</span></a>`).join("")}</div></nav>
    <div><div class="win chapter-win">${bar(`chapter_${String(c.n).padStart(2, "0")}.md`, `<span class="meta" id="guide-progress" role="status">${Object.keys(S.reads).length}/${GUIDE.length} read</span>`)}<div class="inner">${chapterHTML(c)}</div></div><div class="actions" style="margin-top:20px">${GUIDE.indexOf(c) > 0 ? `<a class="btn" href="#guide-${GUIDE[GUIDE.indexOf(c) - 1].id}">← ${esc(GUIDE[GUIDE.indexOf(c) - 1].title)}</a>` : ""}<span class="spacer"></span>${GUIDE.indexOf(c) < GUIDE.length - 1 ? `<a class="btn primary" href="#guide-${GUIDE[GUIDE.indexOf(c) + 1].id}">${esc(GUIDE[GUIDE.indexOf(c) + 1].title)} →</a>` : ""}</div></div></div>`;
  scrollStrip(document.querySelector('.toc a[aria-current="true"]'));
}
function openDrawer(id) {
  const c = chapter(id); if (!c) return;
  const opener = document.activeElement;
  closeDrawer();
  const d = document.createElement("div"); d.className = "drawer"; d.id = "drawer"; d._opener = opener;
  d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="drawer-title"><button class="btn small" type="button" data-close>← Back to question</button>${chapterHTML(c, true)}</div>`;
  d.addEventListener("click", e => { if (e.target === d) closeDrawer(); });
  document.body.appendChild(d); wireChapter(d);
  d.querySelector("#drawer-title").focus();
}
function closeDrawer() { const d = $("drawer"); if (!d) return; const o = d._opener; d.remove(); if (o && document.contains(o)) o.focus(); }
document.addEventListener("keydown", e => {
  const d = $("drawer"); if (!d) return;
  if (e.key === "Escape") return closeDrawer();
  if (e.key !== "Tab") return;
  // Keep keyboard focus inside the open drawer: wrap from the last control to the first and back.
  const f = [...d.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (document.activeElement === $("drawer-title") || !d.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

/* ---------- Readiness ---------- */
const PRIORITY = ["group", "join", "where", "agg", "having", "null", "case", "window", "cte", "subquery", "order", "distinct", "dates", "strings", "select"];
function conceptStatus() {
  const m = {}; CONCEPTS.forEach(c => (m[c.id] = { solved: 0, tried: 0 }));
  for (const s of Object.values(S.q)) for (const c of s.concepts || []) { if (!m[c]) continue; if (s.solved && !s.revealed) m[c].solved++; else if (s.attempts) m[c].tried++; }
  return m;
}
function readiness() {
  const m = conceptStatus();
  const conceptPts = CONCEPTS.reduce((s, c) => s + (m[c.id].solved >= 2 ? 1 : m[c.id].solved === 1 ? 0.5 : m[c.id].tried ? 0.15 : 0), 0) / CONCEPTS.length;
  const recent = S.mocks.slice(-3), mockPts = recent.length ? recent.reduce((s, x) => s + x.score, 0) / recent.length / 100 : 0;
  return { m, score: Math.round(100 * (0.6 * conceptPts + 0.4 * mockPts)), conceptPts, mockPts, recent };
}
function dial(score) {
  // a chunky pixel ring: 24 segments around a cream face, lit in amber/rust up to the score
  const seg = 24, on = Math.round(score / 100 * seg);
  let out = "";
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * 2 * Math.PI - Math.PI / 2 + 0.03, a1 = ((i + 1) / seg) * 2 * Math.PI - Math.PI / 2 - 0.03;
    const P = (r, a) => `${(75 + r * Math.cos(a)).toFixed(1)},${(75 + r * Math.sin(a)).toFixed(1)}`;
    out += `<path d="M${P(66, a0)} A66,66 0 0 1 ${P(66, a1)} L${P(46, a1)} A46,46 0 0 0 ${P(46, a0)} Z" fill="${i < on ? (i < seg * 0.5 ? "#b8532e" : "#e39a48") : "#ead2a8"}" stroke="#1b0f0f" stroke-width="2"/>`;
  }
  return `<svg viewBox="0 0 150 150" aria-hidden="true">${out}<circle cx="75" cy="75" r="38" fill="#5f2731" stroke="#1b0f0f" stroke-width="2"/><text x="75" y="83" text-anchor="middle" font-family="Silkscreen, monospace" font-size="22" fill="#f6e3c1">${score}</text></svg>`;
}
function renderReady() {
  const r = readiness();
  const label = r.score >= 80 ? "Interview-ready" : r.score >= 55 ? "Almost there" : r.score >= 25 ? "Building up" : "Just starting";
  const weak = PRIORITY.find(id => r.m[id].solved < 2) || null;
  const nextQ = weak ? practiceFor(weak).find(x => qState(x.q.id) !== "solved") : null;
  const solvedAll = Object.values(S.q).filter(s => s.solved && !s.revealed).length;
  $("view").innerHTML = `<div class="wrap section" style="display:grid;gap:18px">
    <div class="sec-head"><h1 class="h2" style="font-size:clamp(30px,4vw,42px)">How ready are you?</h1><span class="sub">${savedWhere()}</span></div>
    <div class="ready-top">
      <div class="panel gauge">${bar("readiness.exe")}<div class="inner"><div class="gauge-row">${dial(r.score)}<div><div class="meta">Readiness score</div><div class="score-big">${r.score}<span style="font-size:.4em;color:var(--paper-muted)">/100</span></div><div class="verdict-word">${label}</div></div></div>
        <div class="meter" role="img" aria-label="${r.score} out of 100">${Array.from({ length: 20 }, (_, i) => `<i class="${i < Math.round(r.score / 5) ? "on" : ""}"></i>`).join("")}</div>
        <div class="meta">60% concept mastery (${Math.round(r.conceptPts * 100)}%) + 40% average of your last 3 mock interviews (${r.recent.length ? Math.round(r.mockPts * 100) : "none yet"}).</div>
        <div class="meta">${plural(solvedAll, "question")} solved without the answer key · ${plural(S.mocks.length, "mock interview")} taken</div></div></div>
      <div class="panel next">${bar("next_step.sql")}<div class="inner"><h3 style="font-size:22px">Your next step</h3>
        ${weak ? `<p style="margin:0">Your weakest high-priority topic is <strong>${esc(chapter(weak).title)}</strong>. Interviewers lean on it heavily.</p>
        <div class="actions"><a class="btn" href="#guide-${weak}">Read the chapter (2 min)</a>${nextQ ? `<button class="btn primary" data-tryq="${esc(nextQ.p.id)}|${esc(nextQ.q.id)}">Practice: ${esc(nextQ.q.title)}</button>` : ""}</div>` : `<p style="margin:0">Every concept is mastered. Keep your edge with timed mocks on datasets you haven't seen.</p>`}
        <div class="actions"><a class="btn primary" href="#mock">Take a mock interview</a><button class="btn ghost" id="copyrep" type="button">Copy progress report</button><span class="meta" id="copied"></span></div></div></div>
    </div>
    <div class="panel">${bar("concept_map.db")}<p class="meta" style="margin:12px 16px 0">Mastered means you solved 2 or more questions on it without the answer key. Click a topic to read it.</p>
      <div class="concepts">${CONCEPTS.map(c => { const s = r.m[c.id], cls = s.solved >= 2 ? "mastered" : s.solved || s.tried ? "practicing" : "new"; return `<a class="concept ${cls}" href="#guide-${c.id}" style="text-decoration:none;color:inherit"><b>${esc(c.title)}</b><span class="st">${cls === "mastered" ? "Mastered" : cls === "practicing" ? `Practicing · ${s.solved} solved` : "Not started"}</span></a>`; }).join("")}</div></div>
    <div class="panel">${bar("interview_day.todo")}<div class="next"><div class="inner todo">
      <ul style="margin:0;padding-left:20px;display:grid;gap:4px"><li>Restate the question and confirm the output grain before typing.</li><li>Ask about NULLs, duplicates and ties.</li><li>Peek at the data with LIMIT 5.</li><li>Build in layers with CTEs, running each one.</li><li>Sanity-check row counts and totals out loud.</li><li>Name the dialect (SQLite here; Postgres, BigQuery or Snowflake at work) and its date functions.</li></ul>${px("clock")}</div></div></div>
    ${S.mocks.length ? `<div><h3 style="font-size:22px;margin-bottom:8px">Mock interview history</h3>${mockHistory()}</div>` : ""}
    <div><button class="btn ghost" id="resetall" type="button">Reset all progress</button><span id="confirm"></span></div>
  </div>`;
  $("copyrep").onclick = () => {
    const lines = [`QueryReady progress: readiness ${r.score}/100 (${label})`, `${solvedAll} questions solved, ${S.mocks.length} mock interviews`, "", ...CONCEPTS.map(c => `${c.title}: ${r.m[c.id].solved} solved`)];
    navigator.clipboard.writeText(lines.join("\n")).then(() => ($("copied").textContent = "Copied"), () => ($("copied").textContent = "Copy blocked by the browser"));
  };
  $("resetall").onclick = () => {
    $("confirm").innerHTML = ` <span class="meta">This clears every answer, mock and upload in this browser${user ? " and in your account" : ""}.</span> <button class="btn small" id="yes" type="button">Clear everything</button> <button class="btn ghost small" id="no" type="button">Cancel</button>`;
    $("yes").onclick = () => { Object.keys(S.custom).forEach(id => { try { localStorage.removeItem("qr-csv-" + id); } catch (_) {} }); S = blank(); overwriteNext = true; save(); active = null; clearInterval(tick); renderReady(); };
    $("no").onclick = () => ($("confirm").innerHTML = "");
  };
}

/* ---------- Boot ---------- */
// The view element survives route changes; delegate its clicks once.
wireSchema($("view"));
wireChapter($("view"));
paintAccount();
if (S.mock && S.mock.running) {
  tick = setInterval(paintTimer, 500);
}
route();
if (S.mock && S.mock.running) paintTimer();
sqlReady.catch(err => { $("view").insertAdjacentHTML("afterbegin", `<div class="wrap section"><div class="err">The SQL engine failed to load (${esc(err.message || err)}). Check your connection and reload.</div></div>`); });
})();
