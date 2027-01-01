# 部署与发布入口指南（GitHub Pages & EdgeOne Pages）

本项目为纯静态预渲染站点，同时支持 **GitHub Pages**（零配置一键上线）与 **腾讯云 EdgeOne Pages**（国内加速与自定义域名）。

## 方式一：GitHub Pages（推荐用于开源预览与 Fork）

仓库已内置 `.github/workflows/deploy-pages.yml`，并完整适配项目子路径（`/nutrilint-website/`）：

1. 打开仓库 `Settings → Pages`，将 **Source** 设置为 **GitHub Actions**。
2. 推送至 `main` 分支或在 Actions 中手动触发 **Deploy to GitHub Pages**。
3. 工作流会自动读取 Pages 的 `base_path` 与 `origin`，完成类型检查、单测、预渲染构建并发布（自动写入 `.nojekyll`）。
4. 如需为 GitHub Pages 绑定自定义域名，可在 `Settings → Secrets and variables → Actions → Variables` 设置 `PAGES_BASE_PATH=/` 与 `PAGES_SITE_URL=https://你的域名`。

## 方式二：腾讯云 EdgeOne Pages（主域名生产部署）

项目已配置 `edgeone.json` 与 `.github/workflows/deploy-edgeone.yml`：

1. **配置 GitHub Secret**：在 `Settings → Secrets and variables → Actions → Secrets` 添加 `EDGEONE_API_TOKEN`。
2. **开启自动部署与按需配置 Variables**（`Settings → Secrets and variables → Actions → Variables`）：
   - `ENABLE_EDGEONE_DEPLOY`：设为 `true` 后，推送 `main` 会自动触发 EdgeOne 部署（Fork 仓库默认跳过，不会报错）
   - `SITE_URL`：生产域名（默认 `https://nutrilint.cn`）
   - `VITE_CONTACT_EMAIL` / `VITE_CONTACT_QQ`：页面展示的公开联系邮箱与 QQ
   - `VITE_ICP_RECORD`：已获批的 ICP 备案号（页脚自动展示并链接至工信部查询页）
   - `VITE_DOWNLOAD_BASE_URL` / `VITE_BUYOUT_URL` / `VITE_RELEASE_VERSION` / `VITE_SHA256_*`：桌面端正式安装包发布配置
3. 推送 `main` 或手动触发 **Deploy NutriLint Website to EdgeOne Pages**，随后在控制台绑定域名与 HTTPS 证书。
