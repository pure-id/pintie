# 拼贴 · 词语收集 & 诗集（静态网站）

纯前端单页应用：收集词语 → 创作台把词块拼成一首诗 → 存进诗集，翻页阅读。
全部逻辑都在这一个 `index.html` 里（HTML + CSS + JS + 素材数据），不需要后端、不需要构建，上传到 GitHub 后即可用 GitHub Pages 直接打开。

## 目录结构

```
.
├─ index.html            网站首页（GitHub Pages 的入口，必须是这个名字）
├─ .nojekyll             空文件，告诉 GitHub Pages 原样发布、不要走 Jekyll 构建
├─ .gitignore            上传时忽略的系统垃圾文件
├─ build_inspiration.js  重新生成 index.html 里「灵感素材」的脚本（可选，只在改素材时用）
├─ fonts/                页面用到的本地字体（@font-face 相对路径引用）
├─ images/               图片素材（当前为空，先用 .gitkeep 占位）
├─ papers/               试卷素材源文件（*.txt，文件名即科目名）
├─ poems/                古诗素材源文件（*.txt）
└─ essays/               文言文素材源文件（*.txt，文件名即篇名）
```

## 本地预览

- 直接双击 `index.html` 用浏览器打开即可（不需要服务器）。
- 也可以用本地小服务器预览：在本目录执行 `npx serve .`，然后打开提示的地址。

## 修改「灵感素材」（可选）

`papers/`、`poems/`、`essays/` 三个文件夹里的是纯文本素材，页面实际读的是 `index.html` 里已经嵌入的数据。
改完 txt 后在本目录执行：

```
node build_inspiration.js
```

脚本会把三个文件夹的内容重新写进 `index.html` 的「灵感素材」代码块（`INSPIRE_PAPERS / INSPIRE_POEMS / INSPIRE_ESSAYS`），内容按纯文本原样保留。

## 部署到 GitHub Pages（概要）

1. 把本目录全部文件上传到一个 GitHub 仓库（仓库名随意）。
2. 仓库 **Settings → Pages → Build and deployment**，Source 选 **Deploy from a branch**，Branch 选 `main` 和 `/(root)`，保存。
3. 等 1～2 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

> 注意：诗集、词库等用户数据存在浏览器的 `localStorage` 里，只属于当前浏览器 / 当前设备，不会随仓库上传，其他人打开你的网站看到的是他们自己浏览器里的数据。
