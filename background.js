// Bare — background service worker
//
// On-demand model (v0.5): the extension has NO blanket site access. It only runs on a
// site after you enable it AND grant the per-site host permission (a one-time Chrome
// prompt, triggered from the popup/options). Once granted, we register a content script
// for that origin so the site auto-applies on every future visit. Nothing runs anywhere
// you didn't explicitly authorize.

const PRESETS = {
  "www.youtube.com": {
    preset: true, enabled: true,
    rules: { "/": ["ytd-searchbox", "#search-form", "#center"], "/results": ["ytd-search"] }, hide: {}
  },
  "www.bilibili.com":    { preset: true, enabled: true, rules: {}, hide: {} },
  "search.bilibili.com": { preset: true, enabled: true, rules: {}, hide: {} },
  "www.taobao.com":      { preset: true, enabled: true, rules: {}, hide: {} },
  "s.taobao.com":        { preset: true, enabled: true, rules: {}, hide: {} },
  "www.instagram.com":   { preset: true, enabled: true, rules: {}, hide: {} },
  "www.xiaohongshu.com": { preset: true, enabled: true, rules: {}, hide: {} }
};

const patternsFor = (host) => [`*://${host}/*`, `*://*.${host}/*`];

// Rebuild the single registered content script so it matches exactly the set of
// enabled sites we currently hold host permission for.
async function reconcile() {
  const { sites = {} } = await chrome.storage.local.get("sites");
  const matches = [];
  for (const [host, cfg] of Object.entries(sites)) {
    if (!cfg || !cfg.enabled) continue;
    const pats = patternsFor(host);
    let has = false;
    try { has = await chrome.permissions.contains({ origins: pats }); } catch (_) {}
    if (has) matches.push(...pats);
  }
  try { await chrome.scripting.unregisterContentScripts({ ids: ["zen"] }); } catch (_) {}
  if (matches.length) {
    try {
      await chrome.scripting.registerContentScripts([{
        id: "zen",
        matches,
        js: ["content.js"],
        css: ["content.css"],
        runAt: "document_idle"
      }]);
    } catch (_) {}
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const { sites = {} } = await chrome.storage.local.get("sites");
  let changed = false;
  for (const [host, cfg] of Object.entries(PRESETS)) {
    if (!(host in sites)) { sites[host] = cfg; changed = true; }
  }
  if (changed) await chrome.storage.local.set({ sites });
  reconcile();
});
chrome.runtime.onStartup.addListener(reconcile);
chrome.storage.onChanged.addListener((ch) => { if (ch.sites) reconcile(); });
chrome.permissions.onAdded.addListener(reconcile);
chrome.permissions.onRemoved.addListener(reconcile);
