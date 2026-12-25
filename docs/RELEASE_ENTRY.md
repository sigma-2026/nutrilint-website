# 发布入口与腾讯云 EdgeOne Pages 部署说明

## 桌面安装包发布状态

桌面安装包未发布时，官网默认提供网页示例和发布状态，不收集联系方式。如已有可用的订阅表单，可在构建时提供 `VITE_RELEASE_SIGNUP_URL`（HTTPS），页面将显示「订阅首发通知」，由该表单负责实际登记。

## 腾讯云 EdgeOne Pages 上线清单

项目已配置好 `edgeone.json` 与 `.github/workflows/deploy-edgeone.yml`，后续在控制台完成以下 3 步即可自动上线：

1. **配置 GitHub Secret**：在仓库 `Settings → Secrets and variables → Actions → Secrets` 添加 `EDGEONE_API_TOKEN`（来自腾讯云中国站 EdgeOne 控制台 API Token）。
2. **按需配置 GitHub Variables**（`Settings → Secrets and variables → Actions → Variables`，均为可选）：
   - `SITE_URL`：默认 `https://nutrilint.cn`
   - `VITE_ICP_RECORD`：填写已获批的 ICP 备案号后，页脚会自动展示并链接至 `https://beian.miit.gov.cn/`
   - `VITE_RELEASE_SIGNUP_URL`：首发预约表单链接（HTTPS）
3. **触发部署并绑定域名**：推送 `main` 或在 Actions 手动触发 `Deploy NutriLint Website to EdgeOne Pages`；随后在 EdgeOne 控制台为项目 `nutrilint-website` 绑定自定义域名、配置 CNAME 解析并开启 HTTPS 证书。
