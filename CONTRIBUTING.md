# 贡献指南 · Contributing to NutriLint Website

感谢关注 **食标尺（NutriLint）** 官网项目！欢迎提交 Issue、文案/法规指南勘误、无障碍与性能优化，以及前端交互改进。

## 本地开发

环境要求：**Node.js >= 22**、**pnpm >= 8**。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

开发服务默认监听本地 `127.0.0.1:4174`。

## 提交前检查

请确保以下命令全部通过：

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm build:pages
```

## 关键开发约定

1. **子路径兼容**：站内指向 `public/` 下的静态资源或 `/guides/` 路由，统一通过 `src/lib/assetPath.ts` 中的 `withBase(...)` 拼接，确保同时兼容根域名 `/` 与 GitHub Pages 子路径部署。
2. **禁止硬编码私密信息**：联系邮箱、QQ、ICP 备案号与安装包下载基址一律通过环境变量注入（见 `.env.example`），切勿写入源码或提交 `.env`。
3. **明暗双主题与无障碍**：新增样式请优先使用 `src/styles/tokens.css` 中的 `--nl-*` 语义令牌，并保持 `@media (prefers-reduced-motion: reduce)` 降级生效。
4. **保持纯本机离线计算**：网页端字高反算与配料快筛严禁引入外部上传或第三方埋点脚本。

## 提交流程

1. Fork 本仓库并从 `main` 切出特性分支（如 `feat/guide-gb28050` 或 `fix/caliper-mobile`）。
2. 提交清晰、原子化的 Commit。
3. 发起 Pull Request，并简要说明改动背景与明暗主题/移动端自测结果。
