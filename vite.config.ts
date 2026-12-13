import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

function nutrilintSeoPlugin(): Plugin {
  const siteUrl = (process.env.SITE_URL || "").trim().replace(/\/+$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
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
        description:
          "专为食品厂法规、品控与包装设计师打造的离线预包装食品标签合规审核与印前终稿软件，覆盖 GB 7718-2025、GB 28050-2025、GB 2760-2024 与市监令 113 号六大现行国标，自动反算实印字高防职业打假，一键生成印刷厂可用矢量终稿并回填 AI / CorelDRAW。",
        featureList: [
          "覆盖 GB 7718-2025、GB 28050-2025、GB 2760-2024 与市监令 113 号六大现行国标",
          "实心字高反算（拆穿 3.0mm 标称缩水至 2.18mm 陷阱），含 +3% 印前冗余",
          "直出印刷厂可用矢量终稿（PDF/EPS），纯黑防套印重影、思源黑体零版权风险",
          "一键推送到 Adobe Illustrator / CorelDRAW 独立图层（支持 Ctrl+Z 撤销）",
          "支持接入 WorkBuddy / Codex / Claude / Cursor（MCP / CLI）",
        ],
        offers: {
          "@type": "AggregateOffer",
          lowPrice: "0",
          highPrice: "1680",
          priceCurrency: "CNY",
          offerCount: 3,
          description:
            "免费预检体验 ¥0；V1.0 桌面离线买断版 ¥399 一次买断（含 2 台设备与 1 年国标更新）；包装工作室与企业多机版 ¥1,680/年起（5 席位）。",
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
              text: "可以彻底断网使用。食标尺是纯本机离线桌面软件，所有配方比例、营养检测数据、刀版原稿都在本机计算，0 KB 传到外部服务器。",
            },
          },
          {
            "@type": "Question",
            name: "为什么在 AI / CorelDRAW 里设了 3.0mm 字号，印出来还会被职业打假判不达标？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "设计软件显示的是字框高度而非油墨实心高度，常见字体标称 3.0mm 实印常缩水至 2.18mm。食标尺会按实心系数反算安全字号并预留 +3% 印前冗余。",
            },
          },
          {
            "@type": "Question",
            name: "支持哪些版本的 Adobe Illustrator 和 CorelDRAW？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "支持 macOS 与 Windows 上的 Adobe Illustrator（CC 2019+）和 Windows 版 CorelDRAW（2019+），也可直接导出印刷厂通用矢量 PDF/EPS 终稿。",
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
      const htmlPath = path.resolve(rootDir, outDir, "index.html");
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
        const sitemapNs = ["http://", "www.sitemaps.org/schemas/sitemap/0.9"].join("");
        const baseLoc = siteUrl || "";
        const sitemapXml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          `<urlset xmlns="${sitemapNs}">`,
          `  <url><loc>${baseLoc}/</loc><lastmod>2026-12-12</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
          `  <url><loc>${baseLoc}/llms.txt</loc><lastmod>2026-12-12</lastmod><changefreq>weekly</changefreq><priority>0.6</priority></url>`,
          `  <url><loc>${baseLoc}/llms-full.txt</loc><lastmod>2026-12-12</lastmod><changefreq>weekly</changefreq><priority>0.6</priority></url>`,
          "</urlset>",
          "",
        ].join("\n");
        fs.writeFileSync(path.resolve(rootDir, outDir, "sitemap.xml"), sitemapXml, "utf8");
        if (siteUrl) {
          fs.writeFileSync(
            path.resolve(rootDir, outDir, "robots.txt"),
            `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
            "utf8"
          );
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
