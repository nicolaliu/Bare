let HOST = "", PATHKEY = "/", TAB = null, KEY = null;
const $ = (id) => document.getElementById(id);

async function activeTab() {
  const [t] = await chrome.tabs.query({ active: true, currentWindow: true });
  return t;
}
const keyForPath = (p) => "/" + ((p || "").split("/")[1] || "");
const patternsFor = (host) => [`*://${host}/*`, `*://*.${host}/*`];

function resolveKey(host, sites) {
  let best = null;
  for (const k of Object.keys(sites)) {
    if (host === k || host.endsWith("." + k)) {
      if (!best || k.length > best.length) best = k;
    }
  }
  return best;
}
async function getSites() { const { sites = {} } = await chrome.storage.local.get(["sites"]); return sites; }
async function setSites(sites) { await chrome.storage.local.set({ sites }); }

// Start content.js in the current tab immediately (safe to call repeatedly — guarded).
async function ensureInjected() {
  try {
    await chrome.scripting.insertCSS({ target: { tabId: TAB.id }, files: ["content.css"] });
    await chrome.scripting.executeScript({ target: { tabId: TAB.id }, files: ["content.js"] });
  } catch (_) {}
}

async function render() {
  TAB = await activeTab();
  const body = $("body");
  body.innerHTML = "";

  let u = null;
  try { u = new URL(TAB && TAB.url ? TAB.url : ""); } catch (_) {}
  if (!u || !/^https?:$/.test(u.protocol)) {
    $("host").textContent = "";
    body.innerHTML = '<div class="empty">请在一个普通网页（http / https）上打开我 —— 新标签页、chrome:// 设置页等读不到地址。</div>';
    return;
  }
  HOST = u.hostname;
  PATHKEY = keyForPath(u.pathname);
  $("host").textContent = HOST + "  ·  " + PATHKEY;

  const sites = await getSites();
  KEY = resolveKey(HOST, sites);
  const site = KEY ? sites[KEY] : null;
  const authorized = await chrome.permissions.contains({ origins: patternsFor(KEY || HOST) }).catch(() => false);
  const active = !!(site && site.enabled && authorized);

  if (!active) {
    const btn = document.createElement("button");
    btn.className = "primary";
    btn.textContent = (site && site.enabled && !authorized) ? "授权并在此网站启用"
      : site ? "在此网站启用" : "＋ 添加并在此网站启用";
    btn.onclick = async () => {
      const key = KEY || HOST;
      const ok = authorized || await chrome.permissions.request({ origins: patternsFor(key) });
      if (!ok) { alert("需要授权才能在此网站生效。"); return; }
      const s = await getSites();
      s[key] = s[key] || { preset: false, enabled: true, rules: {}, hide: {} };
      s[key].enabled = true;
      await setSites(s);
      await ensureInjected();
      render();
    };
    body.appendChild(btn);
    const note = document.createElement("div");
    note.className = "empty";
    note.textContent = "启用会请求“在此网站运行”的权限（一次性）。之后用下面的按钮点选要保留 / 要隐藏的元素。";
    body.appendChild(note);
    if (site) renderRules(body, site, KEY);
    return;
  }

  // ---- active state ----
  const row = document.createElement("div");
  row.className = "row";
  const label = document.createElement("span");
  label.innerHTML = `已在此网站启用${site.preset ? '<span class="badge">预置</span>' : ""}`;
  const off = document.createElement("button");
  off.className = "del"; off.style.width = "auto"; off.textContent = "停用";
  off.onclick = async () => {
    const s = await getSites();
    s[KEY].enabled = false;
    await setSites(s);
    render();
  };
  row.appendChild(label); row.appendChild(off);
  body.appendChild(row);

  const mkPick = (text, mode, cls) => {
    const b = document.createElement("button");
    b.className = cls; b.textContent = text;
    b.onclick = async () => {
      try { await chrome.tabs.sendMessage(TAB.id, { type: "zen-pick", mode }); window.close(); }
      catch (_) { alert("这个标签页需要先刷新一次再点选。"); }
    };
    body.appendChild(b);
  };
  mkPick("选择要保留的元素", "keep", "primary");
  mkPick("选择要隐藏的元素", "hide", "ghost");

  const manual = document.createElement("div");
  manual.className = "manual";
  const input = document.createElement("input");
  input.placeholder = "或粘贴要隐藏的 CSS 选择器";
  const add = document.createElement("button");
  add.textContent = "隐藏";
  const commit = async () => {
    const sel = input.value.trim(); if (!sel) return;
    const s = await getSites();
    s[KEY].hide = s[KEY].hide || {};
    s[KEY].hide[PATHKEY] = Array.from(new Set([...(s[KEY].hide[PATHKEY] || []), sel]));
    await setSites(s); input.value = ""; render();
  };
  add.onclick = commit;
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") commit(); });
  manual.appendChild(input); manual.appendChild(add);
  body.appendChild(manual);

  renderRules(body, site, KEY);
}

function renderRules(body, site, key) {
  const box = document.createElement("div");
  box.className = "rules";
  const rules = site.rules || {};
  const hide = site.hide || {};
  const count = (m) => Object.values(m).reduce((n, a) => n + a.length, 0);
  if (!count(rules) && !count(hide)) {
    box.innerHTML = '<div class="empty">还没有规则。启用后用按钮点选要保留 / 要隐藏的元素。</div>';
    body.appendChild(box);
    return;
  }
  const addRows = (map, bucket, tag) => {
    for (const k of Object.keys(map)) {
      for (const sel of map[k]) {
        const r = document.createElement("div"); r.className = "rule";
        const span = document.createElement("span");
        span.innerHTML = `${tag} <b>${k}</b> <code>${sel.replace(/</g, "&lt;")}</code>`;
        const del = document.createElement("button"); del.className = "del"; del.textContent = "✕";
        del.onclick = async () => {
          const s = await getSites();
          if (!s[key] || !s[key][bucket] || !s[key][bucket][k]) { render(); return; }
          s[key][bucket][k] = s[key][bucket][k].filter(x => x !== sel);
          if (!s[key][bucket][k].length) delete s[key][bucket][k];
          await setSites(s); render();
        };
        r.appendChild(span); r.appendChild(del); box.appendChild(r);
      }
    }
  };
  addRows(rules, "rules", '<span style="color:#2a7">保留</span>');
  addRows(hide, "hide", '<span style="color:#c33">隐藏</span>');
  body.appendChild(box);
}

$("manage").onclick = () => chrome.runtime.openOptionsPage();
render();
