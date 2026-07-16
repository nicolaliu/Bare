(() => {
  if (window.__zenFocusLoaded) return;
  window.__zenFocusLoaded = true;
  const HOST = location.hostname;
  let sites = {};        // hostname/domain -> { preset, enabled, rules: { pathKey -> [selectors] } }

  const pathKey = (p) => "/" + ((p || location.pathname).split("/")[1] || "");

  // Resolve which managed entry applies to the current host.
  // An entry matches if it's the exact host OR the host is a subdomain of it,
  // so adding "youtube.com" covers www./m./music. — and the MOST specific match wins,
  // so a "search.bilibili.com" entry overrides a broader "bilibili.com".
  function resolveKey(host) {
    let best = null;
    for (const k of Object.keys(sites)) {
      if (host === k || host.endsWith("." + k)) {
        if (!best || k.length > best.length) best = k;
      }
    }
    return best;
  }

  function currentSite() {
    const k = resolveKey(HOST);
    return k ? sites[k] : null;
  }

  function activeSelectors() {
    const site = currentSite();
    if (!site || !site.enabled) return null;
    return (site.rules || {})[pathKey()] || null;
  }

  function clearHidden() {
    document.querySelectorAll(".zen-hide").forEach(el => el.classList.remove("zen-hide"));
  }

  function clearForceHide() {
    document.querySelectorAll(".zen-force-hide").forEach(el => el.classList.remove("zen-force-hide"));
  }

  function focus() {
    if (suspended) { clearHidden(); clearForceHide(); return; }   // picker is revealing the page
    const site = currentSite();
    if (!site || !site.enabled) { clearHidden(); clearForceHide(); return; }

    // --- allowlist: keep only picked elements (plus their subtree + ancestor path) ---
    const sels = (site.rules || {})[pathKey()] || [];
    const keepEls = [];
    for (const s of sels) {
      try { document.querySelectorAll(s).forEach(e => keepEls.push(e)); } catch (_) {}
    }
    if (sels.length && keepEls.length) {
      const keepSet = new Set(keepEls);
      const paths = new Set();
      for (const k of keepEls) {
        let n = k;
        while (n && n !== document.documentElement) { paths.add(n); n = n.parentElement; }
      }
      for (const p of paths) {
        if (keepSet.has(p)) continue;               // never descend into a keep subtree
        for (const c of p.children) {
          if (paths.has(c)) c.classList.remove("zen-hide");
          else if (!c.classList.contains("zen-picker-ui")) c.classList.add("zen-hide");
        }
      }
    } else {
      clearHidden(); // no keep rule (or targets not present yet) -> don't blank
    }

    // --- blocklist: hide specific elements, even INSIDE a kept region ---
    clearForceHide();
    const hideSels = (site.hide || {})[pathKey()] || [];
    for (const s of hideSels) {
      try {
        document.querySelectorAll(s).forEach(e => {
          if (!e.classList.contains("zen-picker-ui")) e.classList.add("zen-force-hide");
        });
      } catch (_) {}
    }
  }

  // ---- run / idle depending on whether this host is managed ----
  let timer, observing = false;
  const schedule = () => { clearTimeout(timer); timer = setTimeout(focus, 120); };
  const mo = new MutationObserver(schedule);

  function sync() {
    const site = currentSite();
    const on = !!(site && site.enabled);
    if (on && !observing) {
      mo.observe(document.documentElement, { childList: true, subtree: true });
      observing = true;
    } else if (!on && observing) {
      mo.disconnect();
      observing = false;
      clearHidden();
      clearForceHide();
      return;
    }
    if (on) focus();
    else { clearHidden(); clearForceHide(); }
  }

  // SPA route changes
  const fireNav = () => schedule();
  history.pushState = ((f) => function () { const r = f.apply(this, arguments); fireNav(); return r; })(history.pushState);
  history.replaceState = ((f) => function () { const r = f.apply(this, arguments); fireNav(); return r; })(history.replaceState);
  window.addEventListener("popstate", fireNav);

  // ---- element picker (continuous multi-select) ----
  let picking = false, hovered = null, bar = null, countEl = null, pickMode = "keep";
  let suspended = false;              // while true, focus() reveals the page (see above)
  const pending = [];                 // [{ sel, el }] chosen this session, not yet saved

  function startPicker(mode) {
    if (picking) return;
    pickMode = mode === "hide" ? "hide" : "keep";
    picking = true;
    suspended = true;                 // reveal the whole page so every target is clickable
    pending.length = 0;
    clearHidden();
    clearForceHide();
    buildBar();
    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("click", onPick, true);
    document.addEventListener("keydown", onKey, true);
  }

  function endPicker(commit) {
    document.removeEventListener("mousemove", onMove, true);
    document.removeEventListener("click", onPick, true);
    document.removeEventListener("keydown", onKey, true);
    if (hovered) { hovered.classList.remove("zen-picker-hover"); hovered = null; }
    for (const p of pending) p.el.classList.remove("zen-pick-keep", "zen-pick-hide");
    if (bar) { bar.remove(); bar = null; countEl = null; }
    picking = false;
    suspended = false;
    if (commit && pending.length) {
      saveMany(pickMode === "hide" ? "hide" : "rules", pending.map(p => p.sel));
    }
    pending.length = 0;
    focus();                          // restore view (a save also re-applies via storage.onChanged)
  }

  function buildBar() {
    bar = document.createElement("div");
    bar.id = "zen-picker-bar";
    bar.className = "zen-picker-ui";
    const label = document.createElement("span");
    label.textContent = pickMode === "hide" ? "点选要【隐藏】的元素" : "点选要【保留】的元素";
    countEl = document.createElement("span");
    countEl.className = "zen-count";
    const done = document.createElement("button");
    done.className = "zen-done"; done.textContent = "完成";
    done.addEventListener("click", (e) => { e.stopPropagation(); endPicker(true); });
    const cancel = document.createElement("button");
    cancel.className = "zen-cancel"; cancel.textContent = "取消";
    cancel.addEventListener("click", (e) => { e.stopPropagation(); endPicker(false); });
    bar.appendChild(label); bar.appendChild(countEl); bar.appendChild(done); bar.appendChild(cancel);
    document.body.appendChild(bar);
    updateCount();
  }
  function updateCount() {
    if (countEl) countEl.textContent = `已选 ${pending.length} · Enter 完成 / Esc 取消`;
  }

  const inUI = (el) => !!(el && el.closest && el.closest(".zen-picker-ui"));

  function onMove(e) {
    if (inUI(e.target)) { if (hovered) { hovered.classList.remove("zen-picker-hover"); hovered = null; } return; }
    if (hovered) hovered.classList.remove("zen-picker-hover");
    hovered = e.target;
    hovered.classList.add("zen-picker-hover");
  }
  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); endPicker(false); }
    else if (e.key === "Enter") { e.preventDefault(); endPicker(true); }
  }
  function onPick(e) {
    if (inUI(e.target)) return;       // clicks on the bar/buttons handle themselves
    e.preventDefault();
    e.stopPropagation();
    const el = e.target;
    const cls = pickMode === "hide" ? "zen-pick-hide" : "zen-pick-keep";
    const idx = pending.findIndex(p => p.el === el);
    if (idx >= 0) {                   // clicking a marked element again removes it
      pending[idx].el.classList.remove(cls);
      pending.splice(idx, 1);
    } else {
      const sel = buildSelector(el);
      if (!sel) return;
      el.classList.add(cls);
      if (hovered === el) { hovered.classList.remove("zen-picker-hover"); hovered = null; }
      pending.push({ sel, el });
    }
    updateCount();
  }

  function buildSelector(el) {
    if (el.id) {
      const s = "#" + CSS.escape(el.id);
      if (document.querySelectorAll(s).length === 1) return s;
    }
    const tag = el.tagName.toLowerCase();
    if (tag.includes("-") && document.querySelectorAll(tag).length <= 3) return tag;
    const parts = [];
    let n = el;
    while (n && n.nodeType === 1 && n !== document.body) {
      if (n.id) { parts.unshift("#" + CSS.escape(n.id)); break; }
      let part = n.tagName.toLowerCase();
      const sibs = [...n.parentElement.children].filter(c => c.tagName === n.tagName);
      if (sibs.length > 1) part += `:nth-of-type(${sibs.indexOf(n) + 1})`;
      parts.unshift(part);
      n = n.parentElement;
    }
    return parts.join(" > ");
  }

  // Picking implies you want this site managed — auto-add it if it isn't yet.
  function saveMany(bucket, sels) {
    chrome.storage.local.get(["sites"], (d) => {
      const s = d.sites || {};
      const key = resolveKey(HOST) || HOST;
      s[key] = s[key] || { preset: false, enabled: true, rules: {}, hide: {} };
      s[key][bucket] = s[key][bucket] || {};
      const pk = pathKey();
      s[key][bucket][pk] = Array.from(new Set([...(s[key][bucket][pk] || []), ...sels]));
      chrome.storage.local.set({ sites: s });
    });
  }

  // ---- storage load + live sync ----
  chrome.storage.local.get(["sites"], (d) => {
    sites = d.sites || {};
    if (document.body) sync();
    else document.addEventListener("DOMContentLoaded", sync);
  });
  chrome.storage.onChanged.addListener((ch) => {
    if (ch.sites) { sites = ch.sites.newValue || {}; sync(); }
  });
  chrome.runtime.onMessage.addListener((msg, _s, send) => {
    if (msg.type === "zen-pick") startPicker(msg.mode);
    if (msg.type === "zen-reapply") sync();
    send && send({ ok: true });
  });
})();
