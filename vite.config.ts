import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { GUIDE_PAGES, renderGuideHtml, renderGuidesIndexHtml } from "./scripts/seo-guides";

function nutrilintSeoPlugin(): Plugin {
  const siteUrl = (process.env.SITE_URL || "https://nutrilint.cn").trim().replace(/\/+$/, "");
  const icpRecord = (process.env.VITE_ICP_RECORD || "粤ICP备2026017745号").trim();
  const description =
    "覆盖 GB 7718-2025、GB 28050-2025、GB 2760-2024 与市监令 113 号的离线食品标签审核与印前终稿软件。实心字高反算防职业打假，免费出带 SHA-256 指纹的整改签字单，直出 PDF/X-1a 与 EPS 矢量稿，配方留在本机。";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "食标尺 NutriLint",
        url: `${siteUrl}/`,
        logo: `${siteUrl}/icon.svg`,
        email: "2534004904@qq.com",
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: "2534004904@qq.com",
          availableLanguage: "zh-CN",
        },
      },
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
          "企业多机版支持接入 WorkBuddy / Codex / Claude / Cursor（nutrilint-mcp / CLI）与 2025→2027 批量换标矩阵",
        ],
        offers: {
          "@type": "AggregateOffer",
          lowPrice: "0",
          highPrice: "1680",
          priceCurrency: "CNY",
          offerCount: 3,
          description:
            "包装印刷厂/印前美工免费入门 ¥0；食品厂/品控 QA V1.0 桌面离线买断版 ¥399 一次买断（含 2 台设备与 1 年国标更新）；品牌合规团队/大型 OEM 企业多机版 ¥1,680/年起（5 席位起）。",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "电脑彻底断网能用吗？配方表和包装原稿会上传云端吗？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "可以彻底断网使用。食标尺是纯本机离线桌面软件，所有配方比例、营养检测数据、刀版原稿都在你自己的电脑里计算，0 KB 传到外部服务器，连激活授权也是离线验证的。",
            },
          },
          {
            "@type": "Question",
            name: "为什么字框设为 3.0 mm，墨迹高度会不同？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "设计软件显示的字号是“字框高度”，不是油墨实际印出来的“实心字高”。常见黑体/宋体标称 3.0mm，印出来用游标卡尺一量往往只有 2.18mm。食标尺会根据字体实心系数反算安全字号，并自动预留 +3% 印前冗余。",
            },
          },
          {
            "@type": "Question",
            name: "支持哪些版本的 Adobe Illustrator 和 CorelDRAW？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "支持 macOS 与 Windows 上的 Adobe Illustrator（CC 2019 及以上）以及 Windows 版 CorelDRAW（仅限 Windows X7–2026）；同时可直接导出印刷厂通用的标准矢量 PDF/X-1a 与 EPS 终稿，不装设计软件也能独立出稿。",
            },
          },
          {
            "@type": "Question",
            name: "导出的标签终稿，可以直接发给印刷厂开机印刷吗？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "导出终稿按印刷厂印前标准生成，下印前仍应由印厂做一次印前检查并打样确认：文字全部采用开源可商用思源黑体（无字体版权纠纷）、小字纯黑单色 K=100% 防套印重影、支持深底白墨铺底与条码安全静区。",
            },
          },
          {
            "@type": "Question",
            name: "以后国家标准更新了，买断版还能升级规则库吗？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "V1.0 的规则范围包含标签与添加剂标准及标识规定（GB 7718-2025、GB 28050-2025、GB 2760-2024、市监令 113 号等），并免费包含 1 年内全部法规规则库更新与小版本升级；满 1 年后旧版本依然永久离线可用。",
            },
          },
          {
            "@type": "Question",
            name: "支持几台电脑使用？企业采购可以走对公和开增值税发票吗？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "个人 V1.0 桌面离线买断版（¥399）支持绑定 2 台本人设备（如公司 + 家里电脑，兼容 macOS 13+ 与 Windows 10/11）。工作室与食品厂多机版支持对公转账、签订正式合同与开具增值税专用发票。",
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
      let nextHtml = html;
      if (siteUrl) {
        nextHtml = nextHtml
          .replaceAll('content="/og-card.png"', `content="${siteUrl}/og-card.png"`)
          .replaceAll('href="/llms.txt"', `href="${siteUrl}/llms.txt"`);
      }
      const tags: HtmlTagDescriptor[] = [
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

        // Emit static prerendered SEO/GEO topic guide pages
        const guidesDir = path.resolve(outRoot, "guides");
        fs.mkdirSync(guidesDir, { recursive: true });
        fs.writeFileSync(
          path.resolve(guidesDir, "index.html"),
          renderGuidesIndexHtml(siteUrl, icpRecord),
          "utf8"
        );
        for (const guide of GUIDE_PAGES) {
          const dir = path.resolve(guidesDir, guide.slug);
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(
            path.resolve(dir, "index.html"),
            renderGuideHtml(guide, siteUrl, icpRecord),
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

export default defineConfig({
  plugins: [react(), nutrilintSeoPlugin()],
  build: {
    target: "es2022",
  },
});
