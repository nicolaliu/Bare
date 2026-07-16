const $ = (id) => document.getElementById(id);
const patternsFor = (host) => [`*://${host}/*`, `*://*.${host}/*`];

async function getSites() { const { sites = {} } = await chrome.storage.local.get(["sites"]); return sites; }
async function setSites(sites) { await chrome.storage.local.set({ sites }); }

function normalizeDomain(input) {
  let d = (input || "").trim().toLowerCase();
  d = d.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/\s+/g, "");
  return d;
}

async function render() {
  const sites = await getSites();
  const list = $("list");
  const hosts = Object.keys(sites).sort();
  if (!hosts.length) {
    list.innerHTML = '<div class="none">还没有任何网站。用上面的输入框添加一个。</div>';
    return;
  }
  list.innerHTML = "";
  for (const host of hosts) {
    const site = sites[host];
    const authorized = await chrome.permissions.contains({ origins: patternsFor(host) }).catch(() => false);

    const card = document.createElement("div");
    card.className = "site";

    const head = document.createElement("div");
    head.className = "site-head";
    const name = document.createElement("div");
    name.className = "site-host";
    name.innerHTML = host
      + (site.preset ? '<span class="badge">预置</span>' : "")
      + (site.enabled && !authorized ? '<span class="badge" style="background:#fee;color:#c33">未授权</span>' : "");

    const controls = document.createElement("div");
    controls.className = "controls";

    const toggle = document.createElement("label");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!site.enabled;
    cb.onchange = async () => {
      if (cb.checked) {
        const ok = authorized || await chrome.permissions.request({ origins: patternsFor(host) });
        if (!ok) { cb.checked = false; alert("需要授权才能启用。"); return; }
      }
      const s = await getSites();
      s[host].enabled = cb.checked;
      await setSites(s);
      render();
    };
    toggle.appendChild(cb);
    toggle.appendChild(document.createTextNode("启用"));

    const delSite = document.createElement("button");
    delSite.className = "del-site";
    delSite.textContent = "删除网站";
    delSite.onclick = async () => {
      const s = await getSites();
      delete s[host];
      await setSites(s);
      try { await chrome.permissions.remove({ origins: patternsFor(host) }); } catch (_) {}
      render();
    };

    controls.appendChild(toggle);
    controls.appendChild(delSite);
    head.appendChild(name);
    head.appendChild(controls);
    card.appendChild(head);

    // rules (keep + hide)
    const rules = site.rules || {};
    const hide = site.hide || {};
    const count = (m) => Object.keys(m).filter(k => m[k].length).length;
    const rbox = document.createElement("div");
    rbox.className = "rules";
    if (!count(rules) && !count(hide)) {
      rbox.innerHTML = '<div class="empty">待设置 · 到该站点点选要保留的元素</div>';
    } else {
      const addRows = (map, bucket, tag) => {
        for (const k of Object.keys(map)) {
          if (!map[k].length) continue;
          for (const sel of map[k]) {
            const r = document.createElement("div");
            r.className = "rule";
            const span = document.createElement("span");
            span.innerHTML = `${tag}<span class="k">${k}</span><code>${sel.replace(/</g, "&lt;")}</code>`;
            const del = document.createElement("button");
            del.className = "del";
            del.textContent = "✕";
            del.onclick = async () => {
              const s = await getSites();
              s[host][bucket][k] = s[host][bucket][k].filter(x => x !== sel);
              if (!s[host][bucket][k].length) delete s[host][bucket][k];
              await setSites(s);
              render();
            };
            r.appendChild(span);
            r.appendChild(del);
            rbox.appendChild(r);
          }
        }
      };
      addRows(rules, "rules", '<span style="color:#2a7;margin-right:6px">保留</span>');
      addRows(hide, "hide", '<span style="color:#c33;margin-right:6px">隐藏</span>');
    }
    card.appendChild(rbox);
    list.appendChild(card);
  }
}

$("addBtn").onclick = async () => {
  const d = normalizeDomain($("domain").value);
  if (!d || !d.includes(".")) { alert("请输入一个域名，例如 youtube.com"); return; }
  const s = await getSites();
  if (s[d]) { alert("这个网站已经在列表里了。"); return; }
  const ok = await chrome.permissions.request({ origins: patternsFor(d) });
  s[d] = { preset: false, enabled: ok, rules: {}, hide: {} };
  await setSites(s);
  if (!ok) alert("未授权：已加入列表但未启用。之后点“启用”会再次请求授权。");
  $("domain").value = "";
  render();
};
$("domain").addEventListener("keydown", (e) => { if (e.key === "Enter") $("addBtn").click(); });

chrome.storage.onChanged.addListener((ch) => { if (ch.sites) render(); });
render();
