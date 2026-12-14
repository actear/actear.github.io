# actear 博客主题

Hexo 的独立 EJS 主题。用原生 CSS 和 JavaScript 实现，不依赖 Vue、React 或第三方 CDN。

## 文件

- `layout/`：首页、文章页、归档、分类、标签与公共模板。
- `source/css/site.css`：深浅配色、排版、响应式布局。
- `source/js/site.js`：主题切换、归档搜索、图片预览、代码复制、阅读进度与目录。
- `source/js/hero-motion.js`：首页周报标题、阅读按钮和校园入口的入场。
- 站点 `source/js/nav-preview.js` 和 `source/css/nav-preview.css`：归档、分类和标签共用的导航面板。
- `layout/_partial/nav-preview.ejs`：构建时从文章、分类和标签生成快捷入口。

## 导航交互

悬停时同一个面板在 320ms 内滑向新菜单，并按内容调整大小；两组链接随方向交叉淡入淡出。快速折返从当前画面继续。离开后保留 160ms，方便跨过面板间隙。

主链接仍可直接点击。键盘左右切换主链接，上下或 Tab 进入面板，Escape 关闭并还原焦点。手机用原生 `details` 菜单。系统开启减弱动态效果时关闭过渡。

动画参考了 x.ai 导航的交互思路；实现独立编写，没有复制其代码或素材，也不需要付费组件。

菜单使用浏览器的 Web Animations API，不依赖 GSAP；不支持动画时仍能即时切换。只有首页入场使用 GSAP 3.15.1 Core，取自 [官方 npm 发布包](https://www.npmjs.com/package/gsap/v/3.15.1)，放在 `source/js/vendor/gsap.min.js`，保留 [GreenSock 许可](https://gsap.com/standard-license)。库加载失败时首页内容仍可见。

## 发布检查

```sh
npm run clean
npm run build
npm run check
```

首页头版取最新周报，旁栏为「云游拜泉一中」；第 2 页起只列文章。归档按月排列，分类与正文搜索可组合，搜索词不发送到服务器。

校园页基于 [Feiye-Ye / baiquan-campus v1.2.0](https://github.com/Feiye-Ye/baiquan-campus/releases/tag/v1.2.0)（MIT）。改动 `hexo-tools/baiquan/src/` 后，在仓库根目录执行 `npm ci --prefix hexo-tools/baiquan`（首次安装）、`npm run build --prefix hexo-tools/baiquan`、`npm run check --prefix hexo-tools/baiquan`，再按上面的流程构建博客。一起提交生成的 `source/baiquan/index.html`。封面 `source/images/baiquan-campus.webp` 取自光影巡游「夕阳下的操场」的起始镜头。

照片随笔在 front matter 里指定 `cover`、`cover_alt`，可加原图宽高 `cover_width`、`cover_height` 和从正文选取的 `cover_quote`。文章页把照片移到标题旁，RSS 仍保留原来的位置。普通配图和截图不自动当封面。

确有后续时，在原段落下写一条 Markdown 引用，以「后来呢：」开头，链接到后文的具体小节。`npm run check` 会检查目标和锚点。没有后续的文章不用加。

目前所有文章都是公开文章。以后若加入 `secret` 加密文章，主题会中止构建，避免正文意外公开；需要先接入解密功能。

旧主题和旧样式没有删除。完整恢复旧版应回退主题改版及后续相关提交。仅切换 `theme` 和 `highlight.enable` 不够：当前 CI 检查还包含新主题的文件要求，也需要同步恢复。
