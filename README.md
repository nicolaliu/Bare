# Bare

**Declutter the sites you choose. Keep only what matters — hide feeds, recommendations, and clutter.**

Bare is a Chrome extension that turns the sites *you* pick into a clean, minimal view. Instead of blocking things one by one, you choose what to **keep** (usually just the search box on the home page, and the results after you search) and everything else on that page is hidden.

*[English](#english) · [中文](#中文)*

![Before and after](store_compare.png)

---

## English

### Why
Attention is the only real currency of life.
Feeds, recommendations, and infinite scroll are engineered to keep you there — their goal (more time on site) is the opposite of yours (find the thing and leave). Bare hands the control back to you: **you decide what stays on the page，gain your attention back, gain your life back.** 

It runs **only on the sites you explicitly add**, and only after you grant permission for that site. All your rules are stored **locally** in your browser — no account, no server, no tracking, no ads.

### Install

**From the Chrome Web Store** — *https://chromewebstore.google.com/detail/bare/gfdhbkkipdebjbpejcjebnejfaepjfpk*

**Load it manually (works today):**
1. Download this repository (green **Code** button → **Download ZIP**, then unzip — or `git clone`).
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select the project folder (the one containing `manifest.json`).
5. The Bare icon appears in your toolbar. Pin it via the puzzle-piece menu.

### How to use

**1 · Enable Bare on a site**
Open a site (e.g. `youtube.com`), click the Bare icon, then **"启用 / Enable on this site"**. Chrome asks for permission to run on that site — allow it (one time). From then on, Bare applies automatically on that site.

![Enable](store_step1.png)

**2 · Pick what to keep**
Click **"选择要保留的元素 / Pick element to keep"**. The whole page becomes clickable; hover to highlight, and click the part you want to keep — the search box, for example. **You can select several at once**: keep clicking to add more (each is outlined green), click a marked element again to remove it. Press **Enter** (or **完成 / Done**) to save; **Esc** (or **取消 / Cancel**) to discard. The page then collapses to only what you kept.

![Pick](store_step2.png)

**3 · That's it**
Everything else on that page type is hidden.

![Result](store_step3.png)

### More controls
- **Hide clutter inside what you kept** — the search box may still show its own autocomplete/suggestions. Use **"选择要隐藏的元素 / Pick element to hide"** to remove them, or paste a CSS selector into the box in the popup (handy for things that only appear while typing).
- **Per page type** — rules are saved per site *and* per page section (home vs. search results), so each page stays exactly as clean as you want. Set the search box on the home page, the results list on the results page.
- **Turn a site on/off** — toggle any site without deleting your rules.
- **Manage everything** — the popup's *"管理全部网站 / Manage all sites"* link opens a page to add sites by domain, toggle, delete, and review every rule.
- **Presets** — a few sites come pre-added. YouTube ships with starter rules (works out of the box after you enable it); the rest are added but rule-less on purpose — just pick once.

### How it works
Bare hides *everything* on the page, then reveals only the element(s) you picked, their contents, and the path up to the page root (an **allowlist**). A separate **blocklist** can hide specific things even inside a kept area. Rules re-apply automatically as the page changes (infinite scroll, single-page navigation). Content scripts are registered **on demand**, only for the sites you authorize — Bare never requests access to all sites.

### Privacy
Bare collects **nothing**. Your site list and selectors live only in your browser's local storage; there is no backend and no network request. See [PRIVACY.md](PRIVACY.md).

### Good to know
- **Selectors can drift.** When a site redesigns, a saved rule may stop working (blank area or leftover clutter). Just re-pick — the picker is the fix.
- **Multi-select geometry.** Bare keeps the union of your picks *plus their paths to the page root.* Picking elements that sit **near each other** stays clean; picking elements **far apart** can leave some in-between layers visible. For those cases, prefer "keep one big container + hide the clutter inside it."
- **Ads/sponsored inside a results list** ride along with the list container; use the hide tool to remove them.

### Contributing
Issues and PRs welcome. Development notes and the engine's internals are in [DEV_NOTES.md](DEV_NOTES.md).

### License
[MIT](LICENSE)

---

## 中文

### 为什么做它
注意力是人生唯一且真实的货币。
推荐流、无限滚动是被专门设计来"留住你"的——它的目标(让你多待)和你的目标(拿了就走)正好相反。Bare 把控制权还给你:**页面上留什么,你说了算，拿回你的注意力，拿回属于你的人生。**

它**只在你明确添加的网站上运行**,而且要经你授权后才生效。所有规则都**仅存在你本地浏览器**——无账号、无服务器、无追踪、无广告。

### 安装

**从 Chrome 应用商店** —— *https://chromewebstore.google.com/detail/bare/gfdhbkkipdebjbpejcjebnejfaepjfpk*

**手动加载(现在就能用):**
1. 下载本仓库(绿色 **Code** 按钮 → **Download ZIP**,解压;或 `git clone`)。
2. Chrome 打开 `chrome://extensions`。
3. 打开右上角 **开发者模式 / Developer mode**。
4. 点 **加载已解压的扩展程序 / Load unpacked**,选择含 `manifest.json` 的那个文件夹。
5. 工具栏出现 Bare 图标,通过拼图菜单把它钉住(pin)。

### 怎么用

**第 1 步 · 在某个网站启用**
打开一个网站(比如 `youtube.com`)→ 点 Bare 图标 → 点 **「在此网站启用」**。Chrome 会请求"在此网站运行"的权限,允许即可(一次性)。之后 Bare 在这个网站上自动生效。

**第 2 步 · 点选要保留的东西**
点 **「选择要保留的元素」**。整页进入可点选状态,鼠标悬停高亮,点你要保留的那块(比如搜索框)。**支持一次选多块**:继续点就能加(每块描绿框),再点一次已选的可取消。按 **Enter**(或 **完成**)保存,**Esc**(或 **取消**)放弃。保存后页面就塌成只剩你选的这几块。

**第 3 步 · 完成**
这一类页面上的其余内容都被隐藏了。

### 更多控制
- **隐藏保留区里的杂物** —— 搜索框可能还带自己的联想/建议下拉。用 **「选择要隐藏的元素」** 点掉它;或者把 CSS 选择器粘进弹窗那个输入框(对付只在打字时才出现的元素很好用)。
- **按页面类型** —— 规则按"网站 + 页面区段"(首页 vs 搜索结果页)分开保存,每类页面各留各的。首页留搜索框、结果页留结果列表。
- **单站开关** —— 不删规则也能临时停用某个站。
- **统一管理** —— 弹窗里的 **「管理全部网站」** 打开一个页面,可按域名添加、开关、删除,并查看每一条规则。
- **预置站点** —— 有几个站已预先加好。YouTube 带了初始规则(启用后开箱即用);其余是"加好但规则留空",点一次即可。

### 工作原理
Bare 会**隐藏整页**,再只显示你点选的元素、它们的内容、以及它们到页面根节点的路径(**白名单**)。另有一套**黑名单**,能在保留区**内部**单独隐藏指定元素。页面变化时(无限滚动、前端路由跳页)规则会自动重新应用。内容脚本是**按需注册**的,只作用于你授权过的网站——Bare 从不申请访问所有网站的权限。

### 隐私
Bare **不收集任何数据**。你的网站列表和选择器只存在浏览器本地;没有后端、不发任何网络请求。详见 [PRIVACY.md](PRIVACY.md)。

### 使用小贴士
- **选择器会随改版失效。** 网站一改版,已存的规则可能失灵(某块空白或没净化干净)。重新点选即可修复——picker 就是修法。
- **多选的几何特性。** Bare 保留的是"你选中块的并集 + 各自到根的路径"。选**彼此相邻**的块很干净;选**离得很远**的块,可能顺带留下中间层。这种情况更推荐"保留一个大容器 + 隐藏里面的杂物"。
- **结果列表内部的广告/赞助** 会跟着列表容器一起留下;用隐藏工具清掉即可。

### 参与贡献
欢迎提 Issue 和 PR。引擎内部原理和开发笔记见 [DEV_NOTES.md](DEV_NOTES.md)。

### 许可
[MIT](LICENSE)
