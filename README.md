<div align="center">

<img src="public/icon.svg" width="68" height="68" alt="食标尺 NutriLint Logo" />

# 食标尺 · NutriLint Website

**面向食品厂、印前与包装设计的离线标签合规审核与印前终稿软件官网**

覆盖 `GB 7718-2025` · `GB 28050-2025` · `GB 2760-2024` · `市监令 113 号`  
纯静态预渲染 · 浏览器本地字体轮廓实测 · 朱砂校样室双主题（Day / Night）· 开箱即用 GitHub Pages

[官方站点](https://nutrilint.cn) · [界面实景](#界面实景与核心交互) · [快速开始](#快速开始) · [部署指南](docs/RELEASE_ENTRY.md) · [贡献指南](CONTRIBUTING.md) · [MIT License](LICENSE)

<br />

<!-- 自动随 GitHub 明暗主题切换浅色「日校」或深色「夜校」首屏 -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/hero-night.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/hero-day.png" />
  <img src="docs/screenshots/hero-day.png" alt="食标尺 NutriLint 首屏校样台预览" width="100%" />
</picture>

<sub>提示：上方主图会根据你的 GitHub 外观自动切换「日校 Day」与「夜校 Night」双主题视图。</sub>

</div>

---

## 界面实景与核心交互

### 01 · 朱砂校样室双主题（Day 日校 / Night 夜校）

采用首帧同步脚本实现 **Zero-FOUC 零闪烁明暗主题持久化**，统一语义色彩令牌（`src/styles/tokens.css`），全站动效严格遵循 `@media (prefers-reduced-motion: reduce)` 与零布局跳动（CLS = 0）。

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/hero-day.png" alt="日校浅色主题首屏" width="100%" />
      <br />
      <sub><strong>日校 · Day</strong>（默认纸感浅色主题，适合白天审稿与印前对照）</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/hero-night.png" alt="夜校深色主题首屏" width="100%" />
      <br />
      <sub><strong>夜校 · Night</strong>（炭黑底色配朱砂高亮，专注长时校样）</sub>
    </td>
  </tr>
</table>

---

### 02 · 4× 光学卡尺与「3.0 mm 字框缩水」实证

在 Adobe Illustrator 或 CorelDRAW 中把字框设为 `3.0 mm`，实际油墨落纸往往只有 `2.18 mm`。页面内置可接管的 **4× 光学卡尺放大镜** 与印前分色实验台，直观呈现字框高度与实印墨迹高度的物理差距。

<p align="center">
  <img src="docs/screenshots/case-loupe.png" alt="4x 光学卡尺放大镜与实印字高对照" width="100%" />
</p>

---

### 03 · 浏览器本机字体轮廓实测与配料快筛

集成 `@pdf-lib/fontkit`，支持直接拖入本地 `.ttf / .otf / .woff / .woff2` 字体文件，纯前端解析数字与汉字字形轮廓（UPM 与下四分位 p25），自动反算安全字号（含 `+3%` 印前冗余），**字体与配料文案 0 KB 上传服务器**。

<p align="center">
  <img src="docs/screenshots/toolbox-caliper.png" alt="免费食品标签自查工具：实心字高反算与配料预检" width="100%" />
</p>

---

### 04 · 单屏编译工作台与六大国标硬阻断演示

三栏交互式工作台实时演示「多 SKU 配方列表 → 矢量校样预览 → 六大国标逐条核验与正式印前 PDF/X-1a 硬阻断门禁」，支持自动巡检与点击接管。

<p align="center">
  <img src="docs/screenshots/workbench-studio.png" alt="食标尺桌面客户端单屏编译工作台实时演示" width="100%" />
</p>

---

### 05 · 可直接核验的 3 份真实 A4 样单 PDF 与换版清单

本仓库直接附带 3 份由食标尺离线引擎生成的真实 A4 合规样单与 1 份换版避坑核对清单，免登录即可直接在 GitHub 预览或下载：

<p align="center">
  <img src="docs/screenshots/samples-reports.png" alt="3 份真实整改与签字确认单 PDF 展示区" width="100%" />
</p>

- [网红曲奇「零添加」与八大致敏原整改单 (PDF)](public/samples/snack-zero-add-audit.pdf) — `11 项必改`，拦截零添加红线、脱氢乙酸钠禁令与隐蔽致敏原酪蛋白酸钠
- [代工坚果「市监令 113 号」委托标示整改单 (PDF)](public/samples/oem-nuts-order113-audit.pdf) — `4 项必改`，直击「监制 / 荣誉出品」违禁称谓与受托方 14 位 SC 编号缺失
- [小包装 2.0mm 实印字高补偿达标 · 客户签字确认单 (PDF)](public/samples/small-pack-compliant-signoff.pdf) — `0 项必改`，含实印字高对照、8 项法定摘要与双签字留档栏
- [GB 7718-2025 / GB 28050-2025 换版与印前避坑核对清单 (Markdown)](public/downloads/gb7718-2025-label-prepress-checklist.md)

---

## 工程架构亮点

| 维度 | 实现细节 |
| :--- | :--- |
| **构建期 React SSR 预渲染** | 自定义 Vite 插件（`vite.config.ts`）在 `closeBundle` 阶段预渲染首页 HTML，首屏直出完整内容，兼顾首屏速度与搜索引擎抓取。 |
| **SEO / GEO 专题站自动生成** | 构建期同步生成 `/guides/` 索引页及 4 篇国标与印前专题指南、自动产出 `sitemap.xml`、`robots.txt`、`JSON-LD`（`SoftwareApplication` + `FAQPage`）与 `llms.txt`。 |
| **子路径无缝兼容** | 统一通过 `BASE_PATH` 与 `src/lib/assetPath.ts`（`withBase`）拼接字体、样单、清单与指南链接，同时兼容根域名 `/` 与 GitHub Pages 子路径 `/nutrilint-website/`。 |
| **零硬编码隐私解耦** | 联系邮箱、QQ、ICP 备案号与安装包分发配置全部收口至 `.env.example`，他人 Fork 部署不会继承原仓库个人信息。 |
| **零依赖原生单测** | 动效与卡尺几何计算纯函数（`src/lib/motionMath.ts`）直接使用 Node.js 22 原生 `node:test` 运行，并在 CI 中每次 PR 强制校验。 |

---

## 快速开始

环境要求：**Node.js >= 22**、**pnpm >= 8**。

```bash
# 1. 安装依赖
pnpm install --frozen-lockfile

# 2. 启动本地开发（默认监听 127.0.0.1:4174）
pnpm dev

# 3. 类型检查与单元测试
pnpm typecheck
pnpm test

# 4. 构建生产产物（根域名 /）
pnpm build

# 5. 构建 GitHub Pages 子路径产物（/nutrilint-website/）
pnpm build:pages
```

---

## 一键部署

### GitHub Pages（推荐用于开源预览与 Fork）

1. Fork 或推送本仓库后，打开 `Settings → Pages`，将 **Source** 切换为 **GitHub Actions**。
2. 推送至 `main` 或在 Actions 手动触发 **Deploy to GitHub Pages**。
3. 工作流 `.github/workflows/deploy-pages.yml` 会自动注入 `BASE_PATH`、完成预渲染并写入 `.nojekyll`。

### 腾讯云 EdgeOne Pages（主域名生产部署）

仓库已包含 `edgeone.json` 与 `.github/workflows/deploy-edgeone.yml`（默认在 Fork 仓库跳过，需配置 `ENABLE_EDGEONE_DEPLOY=true` 与 `EDGEONE_API_TOKEN` 启用）。完整步骤见 [部署与发布入口指南](docs/RELEASE_ENTRY.md)。

---

## 环境变量说明

复制 `.env.example` 为 `.env.local` 即可按需定制，所有变量在本地预览与开源 Fork 场景下均为可选：

| 变量名 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `BASE_PATH` | `/` | Vite 构建基路径；GitHub Pages 项目子路径构建时设为 `/nutrilint-website/` |
| `SITE_URL` | `https://nutrilint.cn` | 用于生成 `canonical`、`og:url`、`sitemap.xml` 与 JSON-LD |
| `VITE_CONTACT_EMAIL` | *(空)* | 可选公开联系邮箱（留空时自动隐藏） |
| `VITE_CONTACT_QQ` | *(空)* | 可选公开联系 QQ（留空时自动隐藏） |
| `VITE_CONTACT_URL` | *(空)* | 可选外部反馈或采购表单链接 |
| `VITE_ICP_RECORD` | *(空)* | 可选中国大陆 ICP 备案号，填写后自动显示在页脚 |
| `VITE_DOWNLOAD_BASE_URL` | *(空)* | 桌面端签名安装包下载基址（HTTPS） |
| `VITE_BUYOUT_URL` | *(空)* | 桌面版买断授权入口链接（HTTPS） |
| `VITE_RELEASE_VERSION` | `1.0.0` | 弹窗展示的桌面端版本号 |
| `VITE_SHA256_*` | *(空)* | macOS ARM64 / x64 与 Windows x64 安装包校验值 |

---

## 项目结构

```text
nutrilint-website/
├── .github/
│   ├── ISSUE_TEMPLATE/          # Bug 反馈与功能/指南建议模板
│   ├── workflows/
│   │   ├── ci.yml               # PR & Push 校验（typecheck / test / root & subpath build）
│   │   ├── deploy-pages.yml     # GitHub Pages 自动构建与发布
│   │   └── deploy-edgeone.yml   # 腾讯云 EdgeOne Pages 生产发布（按需开启）
│   └── pull_request_template.md
├── docs/
│   ├── screenshots/             # README 高清实景截图（日校 / 夜校 / 卡尺 / 工具箱 / 工作台 / 样单）
│   └── RELEASE_ENTRY.md         # GitHub Pages 与 EdgeOne Pages 部署手册
├── public/
│   ├── downloads/               # 免登录换版避坑核对清单 (.md)
│   ├── fonts/                   # 子集化 Noto Serif SC 标题字体
│   ├── samples/                 # 3 份真实 A4 合规整改/签字样单 PDF
│   ├── icon.svg / og-card.png   # 品牌印章图标与社交分享图
│   └── llms.txt / llms-full.txt # 面向 AI 搜索与 Agent 的站点事实索引
├── scripts/
│   ├── seo-guides.ts            # 构建期预渲染 4 篇国标与印前专题指南
│   └── check-release-env.mjs    # 正式发布环境变量门禁
├── src/
│   ├── components/              # 校样台、光学卡尺、样单区、场景与弹窗组件
│   ├── data/samplesManifest.ts  # 样单元数据与实测指标清单
│   ├── lib/
│   │   ├── assetPath.ts         # BASE_PATH 子路径统一拼接工具
│   │   ├── fontCaliper.ts       # 浏览器本地 fontkit 字体轮廓实心系数测量
│   │   ├── motionMath.ts        # 动效与卡尺几何纯函数（含 Node 原生单测）
│   │   ├── contactInfo.ts       # 环境变量驱动的联系方式配置
│   │   └── releaseConfig.ts     # 安装包与买断入口配置
│   ├── styles/                  # 朱砂校样室设计令牌与移动端响应式样式
│   ├── App.tsx                  # 主页面与免费工具箱
│   └── entry-server.tsx         # 构建期 SSR 入口
├── vite.config.ts               # Vite + 自定义 SEO/GEO 静态预渲染插件
├── edgeone.json                 # EdgeOne Pages 缓存与安全响应头配置
└── LICENSE                      # MIT License
```

---

## 技术栈

- **框架与构建**：Vite 6 · React 19 · TypeScript 5.7
- **样式系统**：Tailwind CSS v4 · CSS Custom Properties 设计令牌（Day / Night）
- **本地字形解析**：`@pdf-lib/fontkit`
- **图标与测试**：`lucide-react` · Node.js 22 原生 `node:test`

---

## 开源协议与使用边界

- 本仓库源代码基于 **[MIT License](LICENSE)** 开源，欢迎学习、Fork 与二次开发。
- **品牌与样单边界**：`食标尺`、`NutriLint` 品牌名称、印章图形以及 `public/samples/` 下的合规样单 PDF 仅用于功能演示与效果核验，不授予第三方用于仿冒官网或冒名商业宣传的权利。
