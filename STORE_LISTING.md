# Chrome Web Store — 提交材料 & 文案

直接复制粘贴到开发者后台对应字段即可。带 `<...>` 的地方是你要填的。

---

## 基本信息

**名称 (Name)**
Bare
（提交前请在 chromewebstore.google.com 搜一下确认没被占用——`Bare` 是常用词，撞车概率不低。若已被占，换一个造词类的，例如 Unfeed / Defeed。）

**简短描述 / Summary（≤132 字符，英文）**
Declutter the sites you choose. Keep only the search box and results; hide feeds, recommendations, and clutter.

**类别 (Category)**：Productivity（效率）
**语言**：English + 中文（简介可双语，见下）

---

## 详细描述 (Detailed description)

英文（主）：

Bare turns the sites you choose into a clean, minimal view. Instead of blocking things one by one, you pick what to **keep** — usually just the search box on the home page, and the results list after you search — and everything else is hidden.

How it works:
- Add a site, then click "pick the element to keep" and click the part(s) of the page you want to stay (e.g., the search bar) — you can select several at once. Everything else on that page type is hidden.
- Need to remove clutter inside what you kept (autocomplete dropdowns, embedded "recommended" widgets)? Use "pick the element to hide", or paste a CSS selector.
- Rules are saved per site and per page type (home vs. results), so each page stays exactly as clean as you want.

Privacy & permissions:
- Bare runs **only on the sites you explicitly add**, and only after you grant permission for that site.
- It stores your rules **locally** in your browser. No account, no server, no network requests, no tracking, no ads.

Note: This is a hands-on tool. You choose what to keep on each site by clicking elements, so it works best if you're comfortable pointing at the part of a page you care about. It is not a one-click, pre-configured blocker for every website.

中文（可附在下方）：

Bare 把你选择的网站变成干净的极简视图。它不是逐个屏蔽干扰，而是让你点选要**保留**的东西——通常首页只留搜索框、搜索后只留结果列表，其余全部隐藏。规则按"网站 + 页面类型"保存。它只在你明确添加的网站上、且经你授权后运行；所有规则仅存于本地浏览器，无账号、无服务器、无网络请求、无追踪、无广告。这是一个需要你亲手点选的工具，最适合愿意自己指定"页面上想留哪块"的用户，而不是对所有网站开箱即用的一键屏蔽器。

---

## 单一用途声明 (Single purpose)
> Chrome 要求用一句话说明扩展的单一用途，照抄：

Bare hides distracting page elements on websites the user explicitly selects, leaving only the content the user chooses to keep.

---

## 权限用途说明 (Permission justifications)
> 审核会逐项问"为什么需要"，逐条填：

- **storage** — Save the user's per-site rules (which elements to keep or hide) locally in the browser.
- **scripting** — Inject the small hide/show script into the specific sites the user has added, so their rules take effect.
- **activeTab** — Read the current tab's address so the user can add it, and apply changes to the current page immediately when they enable a site.
- **Host permissions (requested per site, not up front)** — Modify page content (hide/show elements) **only** on the specific websites the user explicitly enables. The extension requests `*://<site>/*` for each site individually via an in-product prompt; it does not request access to all sites.

> 关键卖点，主动写进"权限"说明里：本扩展**没有**申请 `<all_urls>` 之类的全站权限，而是按用户逐站授权（optional host permissions）。这能显著减少审核对"读改所有网站"的顾虑。

---

## 数据用途声明 (Data safety / Privacy practices)
> 后台会有一组勾选题，按实际如实填：

- Does your extension collect or use user data? → **No**（不收集任何用户数据）
- 因此几乎所有子项都选"不收集"。
- Remote code：**No, I am not using remote code**（所有代码都在扩展包内，无远程加载）。
- 隐私政策 URL：填你托管的 `PRIVACY.md` 链接（GitHub Pages / Notion 免费页均可）。
- 勾选那条"我遵守开发者计划政策"的声明。

---

## 需要准备的素材

- **图标**：已生成 `icon16.png` / `icon48.png` / `icon128.png`（深色圆角 + 白色 Z），并已在 `manifest.json` 声明。商店列表里再单独上传那张 **128×128**（即 `icon128.png`）。
- **截图**：至少 1 张，推荐 1280×800 或 640×400。建议放"改造前 vs 改造后"的对比图（比如 YouTube 首页塞满推荐 → 只剩搜索框）。
  - 商标注意：截图里出现 YouTube 等真实站点用于**演示功能**一般没问题（合理使用）；但**不要**把别家 logo 放进你的应用图标，也别让文案/画面显得与该平台有官方关联或背书。
- **隐私政策链接**：见上。
- **打包 zip**：把这个文件夹里的**运行文件**压成 zip（注意 zip 解开后 `manifest.json` 在根目录，别多套一层）。README / PRIVACY / 本文件这几个 .md **不需要**打进 zip（不影响运行，删不删都行）。

---

## 提交流程回顾

1. 用一个专门的 Google 账号，打开 `https://chrome.google.com/webstore/devconsole/`，交一次性 5 美元注册费。
2. "Add new item" → 上传 zip。
3. 填上面的名称 / 简介 / 详细描述 / 单一用途 / 权限说明 / 数据声明 / 隐私政策链接，传图标和截图。
4. 提交审核。首审通常等几天，可能被打回让你补权限说明——按上面的话术回复即可。

---

## ⚠️ 提交前务必先确认（非技术项）

- **TikTok 合规**：你是在职员工，公开发布（哪怕免费）可能涉及公司的 side-project / IP / 利益冲突政策。发布前请先按之前说的，查员工手册或问 HR/manager。**免费、无捐赠**通常最宽松，但仍建议确认。
- **F-1 OPT**：本次是**免费、不含任何收款入口**，风险较低；**不要**加捐赠 / 付费入口，除非你已向 DSO 和移民律师确认过。
