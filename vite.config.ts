import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { GUIDE_PAGES, renderGuideHtml, renderGuidesIndexHtml } from "./scripts/seo-guides";

function normalizeBasePath(raw: string | undefined): string {
  const trimmed = (raw ?? "/").trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

function nutrilintSeoPlugin(basePath: string): Plugin {
  const siteUrl = (process.env.SITE_URL || "https://nutrilint.cn").trim().replace(/\/+$/, "");
  const icpRecord = (process.env.VITE_ICP_RECORD || "").trim();
  const contactEmail = (process.env.VITE_CONTACT_EMAIL || "").trim();
  const contactQq = (process.env.VITE_CONTACT_QQ || "").trim();
  const description =
    "面向食品厂、印前与包装设计的离线标签审核软件。依据 GB 7718-2025、GB 28050-2025、GB 2760-2024 与市监令 113 号核对配料与标识，反算实际印出字高，导出整改签字单及 PDF/X-1a、EPS 矢量稿。";

  const organizationNode: Record<string, unknown> = {
    "@type": "Organization",
    name: "食标尺 NutriLint",
    url: `${siteUrl}/`,
    logo: `${siteUrl}/icon.svg`,
  };
  if (contactEmail) {
    organizationNode.email = contactEmail;
    organizationNode.contactPoint = {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: contactEmail,
      availableLanguage: "zh-CN",
    };
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode,
      {
        "@type": "WebSite",
        name: "食标尺 NutriLint",
        inLanguage: "zh-CN",
        ...(siteUrl ? { url: `${siteUrl}/` } : {}),
      },
      {
        "@type": "SoftwareApplication",
        name: "食标尺 NutriLint",
        applicationCategory: "BusinessApplication",
        operatingSystem: "macOS 13+, Windows 10/11",
        softwareVersion: "1.0.0",
        inLanguage: "zh-CN",
        url: `${siteUrl}/`,
        description,
        featureList: [
          "覆盖 GB 7718-2025、GB 28050-2025、GB 2760-2024 与市监令 113 号六大现行国标，免费导出带 SHA-256 指纹的甲方整改与签字确认单 PDF",
          "实心字高反算（拆穿 3.0mm 标称缩水至 2.18mm 陷阱），含 +3% 印前冗余，支持浏览器本地上传 .ttf/.otf/.woff 字体实测",
          "直出印刷厂可用矢量终稿（PDF/X-1a / EPS），纯黑 K100 叠印防重影、思源黑体零版权风险",
          "非破坏性独立图层回填 Adobe Illustrator（macOS/Win CC 2019+）与 CorelDRAW（仅限 Windows X7–2026）",
          "企业多席位买断版支持接入 WorkBuddy / Codex / Claude / Cursor（nutrilint-mcp / CLI）与 2025→2027 批量换标矩阵",
        ],
        offers: {
          "@type": "AggregateOffer",
          lowPrice: "0",
          highPrice: "1699",
          priceCurrency: "CNY",
          offerCount: 3,
          description:
            "包装印刷厂/印前美工免费入门 ¥0；工作室/印厂/食品厂 V1.0 离线买断版 ¥499 一次买断；品牌合规/大型 OEM 企业多席位 V1.0 买断版 ¥1,699。",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "断网可以用吗？配方和原稿会上传吗？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "可以。桌面版在本地完成所有计算，配方、检测数据与刀版原稿不上传服务器，激活码也在本机校验。",
            },
          },
          {
            "@type": "Question",
            name: "为什么字框设为 3.0 mm，实际印出来的字会变矮？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "设计软件显示的是字框高度，不是油墨落纸后的实际高度。不同字体的字面率差异很大，标称 3.0 mm 实印有时只有 2.18 mm。工具会按字体轮廓系数反算字号，并预留 3% 余量。",
            },
          },
          {
            "@type": "Question",
            name: "支持哪些版本的 Illustrator 和 CorelDRAW？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "支持 macOS / Windows 上的 Adobe Illustrator（CC 2019 及以上），以及 Windows 版 CorelDRAW（X7–2026）。不装设计软件也可以直接导出 PDF/X-1a 与 EPS 文件。",
            },
          },
          {
            "@type": "Question",
            name: "导出的文件可以直接发给印刷厂吗？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "按常见印前规范生成（思源黑体、小字 K=100% 单黑、可选白墨铺底与条码静区），正式上机前仍建议由印厂做常规印前检查并打样确认。",
            },
          },
          {
            "@type": "Question",
            name: "标准更新后还能升级规则库吗？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "买断版包含当前覆盖的六项标准与规定，并附 1 年规则库更新和小版本升级；满 1 年后当前版本可继续离线使用。",
            },
          },
          {
            "@type": "Question",
            name: "能装几台电脑？企业可以走对公和开票吗？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "工作室 V1.0 离线买断版（¥499）为单机永久离线授权，兼容 macOS 13+ 与 Windows 10/11。企业多席位买断版支持对公转账、签订合同与开具增值税专用发票。",
            },
          },
        ],
      },
    ],
  };

  let isBuild = false;
  let outDir = "dist";
  let rootDir = process.cwd();

  return {
    name: "nutrilint-seo-geo",
    configResolved(config) {
      isBuild = config.command === "build" && !config.build.ssr;
      outDir = config.build.outDir;
      rootDir = config.root;
    },
    transformIndexHtml(html) {
      let nextHtml = html
        .replaceAll('href="/icon.svg"', `href="${basePath}icon.svg"`)
        .replaceAll(
          'href="/fonts/noto-serif-sc-bold.woff2"',
          `href="${basePath}fonts/noto-serif-sc-bold.woff2"`
        );
      if (siteUrl) {
        nextHtml = nextHtml
          .replaceAll('content="/og-card.png"', `content="${siteUrl}/og-card.png"`)
          .replaceAll('href="/llms.txt"', `href="${siteUrl}/llms.txt"`);
      } else {
        nextHtml = nextHtml
          .replaceAll('content="/og-card.png"', `content="${basePath}og-card.png"`)
          .replaceAll('href="/llms.txt"', `href="${basePath}llms.txt"`);
      }
      const tags: HtmlTagDescriptor[] = [
        {
          tag: "style",
          attrs: { id: "nl-font-face" },
          children: `@font-face{font-family:"Noto Serif SC";src:url("${basePath}fonts/noto-serif-sc-bold.woff2") format("woff2");font-weight:500 700;font-style:normal;font-display:swap;}`,
          injectTo: "head",
        },
        {
          tag: "script",
          attrs: { id: "nl-jsonld", type: "application/ld+json" },
          children: JSON.stringify(jsonLd),
          injectTo: "head",
        },
      ];
      if (siteUrl) {
        tags.unshift(
          { tag: "link", attrs: { rel: "canonical", href: `${siteUrl}/` }, injectTo: "head" },
          { tag: "meta", attrs: { property: "og:url", content: `${siteUrl}/` }, injectTo: "head" }
        );
      }
      return { html: nextHtml, tags };
    },
    async closeBundle() {
      if (!isBuild) return;
      const fs = await import("node:fs");
      const path = await import("node:path");
      const { createServer } = await import("vite");
      const outRoot = path.resolve(rootDir, outDir);
      const htmlPath = path.resolve(outRoot, "index.html");
      if (!fs.existsSync(htmlPath)) return;
      const server = await createServer({
        root: rootDir,
        base: basePath,
        configFile: false,
        plugins: [react()],
        server: { middlewareMode: true },
        appType: "custom",
        logLevel: "silent",
      });
      try {
        const mod = (await server.ssrLoadModule("/src/entry-server.tsx")) as {
          render: () => string;
        };
        const appHtml = mod.render();
        const html = fs.readFileSync(htmlPath, "utf8");
        fs.writeFileSync(
          htmlPath,
          html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`),
          "utf8"
        );

        // Ensure GitHub Pages serves underscore/dot assets cleanly without Jekyll processing
        fs.writeFileSync(path.resolve(outRoot, ".nojekyll"), "", "utf8");

        // Emit static prerendered SEO/GEO topic guide pages
        const guideRenderOpts = {
          siteUrl,
          basePath,
          icpRecord,
          contactEmail,
          contactQq,
        };
        const guidesDir = path.resolve(outRoot, "guides");
        fs.mkdirSync(guidesDir, { recursive: true });
        fs.writeFileSync(
          path.resolve(guidesDir, "index.html"),
          renderGuidesIndexHtml(guideRenderOpts),
          "utf8"
        );
        for (const guide of GUIDE_PAGES) {
          const dir = path.resolve(guidesDir, guide.slug);
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(
            path.resolve(dir, "index.html"),
            renderGuideHtml(guide, guideRenderOpts),
            "utf8"
          );
        }

        const sitemapNs = ["http://", "www.sitemaps.org/schemas/sitemap/0.9"].join("");
        const baseLoc = siteUrl || "";
        const buildDate = new Date().toISOString().slice(0, 10);
        const urls = [
          { loc: `${baseLoc}/`, freq: "weekly", priority: "1.0" },
          { loc: `${baseLoc}/guides/`, freq: "weekly", priority: "0.9" },
          ...GUIDE_PAGES.map((g) => ({
            loc: `${baseLoc}/guides/${g.slug}/`,
            freq: "monthly",
            priority: "0.85",
          })),
          { loc: `${baseLoc}/samples/snack-zero-add-audit.pdf`, freq: "monthly", priority: "0.7" },
          { loc: `${baseLoc}/samples/oem-nuts-order113-audit.pdf`, freq: "monthly", priority: "0.7" },
          { loc: `${baseLoc}/samples/small-pack-compliant-signoff.pdf`, freq: "monthly", priority: "0.7" },
          { loc: `${baseLoc}/llms.txt`, freq: "weekly", priority: "0.6" },
          { loc: `${baseLoc}/llms-full.txt`, freq: "weekly", priority: "0.6" },
        ];
        const sitemapXml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          `<urlset xmlns="${sitemapNs}">`,
          ...urls.map(
            (u) =>
              `  <url><loc>${u.loc}</loc><lastmod>${buildDate}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.priority}</priority></url>`
          ),
          "</urlset>",
          "",
        ].join("\n");
        fs.writeFileSync(path.resolve(outRoot, "sitemap.xml"), sitemapXml, "utf8");
        if (siteUrl) {
          const robotsPath = path.resolve(outRoot, "robots.txt");
          const existing = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, "utf8") : "";
          if (!existing.includes(`Sitemap: ${siteUrl}/sitemap.xml`)) {
            fs.writeFileSync(
              robotsPath,
              `${existing.trim()}\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
              "utf8"
            );
          }
        }
      } finally {
        await server.close();
      }
    },
  };
}

const basePath = normalizeBasePath(process.env.BASE_PATH);

export default defineConfig({
  base: basePath,
  plugins: [react(), nutrilintSeoPlugin(basePath)],
  build: {
    target: "es2022",
  },
});
