export interface GuideFaq {
  q: string;
  a: string;
}

export interface GuidePage {
  slug: string;
  badge: string;
  title: string;
  metaTitle: string;
  description: string;
  published: string;
  summary: string;
  highlights: string[];
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
  sampleLink?: { label: string; href: string };
  faqs: GuideFaq[];
}

export const GUIDE_PAGES: GuidePage[] = [
  {
    slug: "gb-7718-2025-zero-additive",
    badge: "GB 7718-2025",
    title: "「零添加 / 不添加」红线与 2025→2027 换标核查清单",
    metaTitle: "GB 7718-2025「零添加/不添加」红线与 2025→2027 换标核查清单 — 食标尺 NutriLint",
    description:
      "详解 GB 7718-2025 对「零添加」「不添加」「无蔗糖」等绝对化用语的合规红线、致敏原强制标示、字体实心高度及 2025→2027 批量换标核查步骤。",
    published: "2026-12-26",
    summary:
      "GB 7718-2025 进一步收紧了食品标签上「零添加」「不添加」等易引发消费者误导的宣称用语，同时强化了致敏原、营养成分表与文字高度要求。面对多 SKU 换标，建议先区分版式补正与须人工签发的法定实质项。",
    highlights: [
      "严格排查「零添加」「不添加」「0 添加」「无添加」等绝对化宣称",
      "同步核查隐蔽致敏原（如酪蛋白酸钠、乳清粉、大豆卵磷脂、坚果仁）",
      "核对 2027-03-16 新国标实施节点的过渡期与老 SKU 换标清单",
    ],
    sections: [
      {
        heading: "一、哪些常见包装文案会触发「零添加」阻断？",
        paragraphs: [
          "在烘焙、零食、调味品与饮品包装中，正面主展示面（PDP）常用大字突出「零添加」「不添加防腐剂」「0 添加蔗糖」等文案，若与配料表、生产工艺或标准要求冲突，极易在换标抽检或职业打假中被判不合规。",
        ],
        bullets: [
          "正面宣称「零添加」「不添加」，但配料或复合配料中存在同类物质或带入成分",
          "宣称「低糖 / 少糖」，但营养成分表碳水/糖含量超出 5g/100g(mL) 红线",
          "配料含氢化或部分氢化油脂时，未按规定强制标示「反式脂肪酸」含量",
          "复合配料（<25%）中隐匿工艺添加剂或八大致敏原未显式标出",
        ],
      },
      {
        heading: "二、50–300 个老 SKU 如何稳妥完成 2025→2027 换标？",
        paragraphs: [
          "不建议靠人工逐个打开 AI / CorelDRAW 源文件肉眼排查。更稳妥的流程是把配方与文本结构化，由工具批量扫描换标差距，并把修改项分成「版式自动补正」与「法定实质人工签发」两类。",
        ],
        bullets: [
          "第 1 步：使用离线工具导出每个 SKU 的合规整改单 PDF，明确阻断项与依据条款",
          "第 2 步：对必须调整配方或法定宣称的条目，由品控/法规专员人工确认并签发",
          "第 3 步：对字高、排版、K100 纯黑防重影等印前项统一生成 PDF/X-1a 与 EPS 终稿",
        ],
      },
    ],
    sampleLink: {
      label: "查看真实样单：网红曲奇「零添加」与八大致敏原整改单 (PDF)",
      href: "/samples/snack-zero-add-audit.pdf",
    },
    faqs: [
      {
        q: "包装正面还可以写「零添加」「不添加」吗？",
        a: "GB 7718-2025 对「零添加」「不添加」等易造成误导的用语设有严格限制。下印前应结合具体产品类别、配料与执行标准逐条核验，避免直接保留历史旧包装宣称。",
      },
      {
        q: "如何避免换标时把秘密配方上传到在线审标网站？",
        a: "可使用纯本机离线的食标尺 NutriLint 桌面软件完成核验与整改单导出，配方比例与包装刀版原稿 0 KB 上传云端。",
      },
    ],
  },
  {
    slug: "order-113-oem-labeling",
    badge: "市监令 113 号",
    title: "代工贴牌「监制 / 总经销」禁用称谓与委托标示指南",
    metaTitle: "市场监管总局令第 113 号：代工贴牌「监制/总经销」禁用称谓与委托标示指南 — 食标尺 NutriLint",
    description:
      "针对代工贴牌（OEM）与品牌商高频踩雷点：详解市场监管总局令第 113 号对「监制、总经销、荣誉出品」等违禁称谓、受托方 SC 编号与紧邻标示要求。",
    published: "2026-12-26",
    summary:
      "委托生产（OEM 贴牌）是食品标签稽查与职业打假的重灾区。市场监管总局令第 113 号明确规范了委托方与受托方的标示责任，历史包装上常见的「监制」「总经销」「荣誉出品」等模糊称谓需要重点整改。",
    highlights: [
      "拦截「监制、总经销、经销、荣誉出品、品牌运营商」等违禁称谓",
      "校验受托方 14 位食品生产许可证编号（SC）格式完整性",
      "检查委托方与受托方名称、地址是否按要求紧邻标示",
    ],
    sections: [
      {
        heading: "一、代工贴牌包装最常见的 4 个阻断项",
        paragraphs: [
          "很多品牌方沿用多年前的设计模板，仅替换产品名与净含量，导致新一批包材在委托标示上直接触发必改阻断。",
        ],
        bullets: [
          "仍使用「监制」「总经销」「荣誉出品」「品牌运营商」等不规范称谓替代「委托方 / 受托方」",
          "委托方与受托方信息分散在不同版面区域，未紧邻标示",
          "受托方 14 位 SC 许可证编号缺失、位数错误或未按规范格式录入",
          "净含量或生产日期实印字高低于法定底线（例如小包装实印 2.55mm < 4.0mm）",
        ],
      },
      {
        heading: "二、印前厂与品牌方如何留存定责证据？",
        paragraphs: [
          "在接单打样阶段，包装印刷厂常面临「按客户原稿印还是帮客户改」的责任纠纷。建议在开机前先跑一遍离线检错，输出带规则版本与 SHA-256 指纹的甲方整改与签字确认单 PDF，由双方确认签字后留档下印。",
        ],
      },
    ],
    sampleLink: {
      label: "查看真实样单：代工坚果「市监令 113 号」委托标示整改单 (PDF)",
      href: "/samples/oem-nuts-order113-audit.pdf",
    },
    faqs: [
      {
        q: "OEM 贴牌包装上的「监制」「荣誉出品」要怎么改？",
        a: "应删除模糊或误导性的旧称谓，明确规范标示委托方与受托方的真实名称、地址及受托方 14 位 SC 许可证编号，并保持紧邻排版。",
      },
      {
        q: "印刷厂怎么免费出整改签字单避免印后担责？",
        a: "食标尺 NutriLint 的免费入门版支持自有配方 30 秒离线检错，并一键生成带规则版本与 SHA-256 指纹的甲方整改与签字确认单 PDF。",
      },
    ],
  },
  {
    slug: "gb-2760-2024-dehydroacetic-acid",
    badge: "GB 2760-2024",
    title: "烘焙与糕点类禁用脱氢乙酸钠核查要点",
    metaTitle: "GB 2760-2024 烘焙与糕点类禁用脱氢乙酸钠核查要点 — 食标尺 NutriLint",
    description:
      "聚焦 GB 2760-2024 实施后烘焙、糕点、面包、黄油曲奇等品类的脱氢乙酸钠禁用核查，含表 A.1 食品分类、复合配料带入原则 3.4.1(a) 排查建议。",
    published: "2026-12-26",
    summary:
      "GB 2760-2024 调整了脱氢乙酸及其钠盐的使用范围，烘焙食品（面包、糕点、饼干等常见品类）成为重点核查对象。除了直接添加项，还必须同步排查复合配料与原料带入情况。",
    highlights: [
      "对照 GB 2760-2024 表 A.1 食品分类系统自动核对限量与禁用项",
      "重点排查糕点/面包/曲奇中是否仍残留「脱氢乙酸钠」",
      "结合带入原则 3.4.1(a) 核查复合夹心、果酱等二级配料",
    ],
    sections: [
      {
        heading: "一、为什么配料表里「没直接加」仍可能踩雷？",
        paragraphs: [
          "不少工厂在主配方中已经替换掉脱氢乙酸钠，但忽略了上游采购的复合配料（如人造奶油复合夹心、果馅、调味酱）中可能隐匿该添加剂。若直接沿用旧配料表文字，极易造成标示与实际不符或超范围使用风险。",
        ],
        bullets: [
          "同步向原料供应商索取最新批次规格书（COA / 配料展开表）",
          "按 GB 2760-2024 带入原则 3.4.1(a) 判定是否属于合法带入",
          "在印前核验阶段一次性把禁用添加剂、致敏原与营养成分表关联复核",
        ],
      },
      {
        heading: "二、配合法规工具做确定性核算",
        paragraphs: [
          "依赖通用聊天 AI 核查食品添加剂标准容易产生幻觉（引用过期版本或错配食品分类代码）。食标尺 NutriLint 直接基于现行国标规则库与公式确定性核算，每条阻断都附带清晰依据与建议。",
        ],
      },
    ],
    sampleLink: {
      label: "查看真实样单：含脱氢乙酸钠禁令拦截的烘焙整改单 (PDF)",
      href: "/samples/snack-zero-add-audit.pdf",
    },
    faqs: [
      {
        q: "GB 2760-2024 下烘焙类还能使用脱氢乙酸钠吗？",
        a: "GB 2760-2024 已在面包、糕点等烘焙类食品中删除了脱氢乙酸及其钠盐的使用规定，企业须核查主配方及上游复合配料并及时完成替换与换标。",
      },
      {
        q: "为什么不建议只用通用大模型查添加剂限量？",
        a: "通用大模型可能混淆 2014 旧版与 2024 新版国标条款或误判食品分类号。法规与印前核验应使用基于现行规则库确定性核算的专用工具。",
      },
    ],
  },
  {
    slug: "solid-font-height-3mm",
    badge: "印前字高反算",
    title: "食品标签 3.0mm / 1.8mm 实印字高反算指南",
    metaTitle: "食品标签 3.0mm / 1.8mm 实印字高反算指南（为什么字框 3mm 印出来只有 2.18mm）— 食标尺 NutriLint",
    description:
      "拆穿 Adobe Illustrator 与 CorelDRAW 中「标称 3.0mm 字号实印缩水至 2.18mm」的字框陷阱，详解按字体实心系数反算安全字号与 +3% 印前冗余方法。",
    published: "2026-12-26",
    summary:
      "在包装设计师常用的 Adobe Illustrator 或 CorelDRAW 中，软件界面显示的字号高度是「字框高度（em-box）」，而不是印刷油墨实际落纸后的「实心字高」。这也是大量标称 3.0mm 的生产日期印出来用游标卡尺一量只有 2.18mm 的根本原因。",
    highlights: [
      "拆穿「标称 3.0mm → 实印 2.18mm」的 em-box 字框陷阱",
      "按实际印刷字体（.ttf / .otf / .woff）字形轮廓测算保守实心系数",
      "自动预留 +3% 印前冗余，导出 K=100% 纯黑叠印防套印重影矢量稿",
    ],
    sections: [
      {
        heading: "一、为什么软件里设了 3.0mm，卡尺实测还是不达标？",
        paragraphs: [
          "每套中英文字体在 em-box 上下都留有不等量的空白（升部/降部留白与字面率差异）。常见黑体与宋体标称 3.0mm（约 8.5 pt）时，实际墨迹高度往往只有 2.18mm 左右，远低于法定底线。",
        ],
        bullets: [
          "不同字体的实心系数（墨迹高度 ÷ em-box）差异很大，不能只靠经验固定放大",
          "按 3.0mm 法定底线反算并预留 +3% 印前冗余后，通常需设到更高磅值（实印 ≥ 3.09mm）",
          "深底反白字与多色叠印小字更容易因套印偏差变糊，建议小字采用纯黑单色 K=100%",
        ],
      },
      {
        heading: "二、免费在线实测你手头的印刷字体",
        paragraphs: [
          "打开食标尺 NutriLint 官网主页的「光学卡尺」工具，可直接上传本地的 .ttf / .otf / .woff 字体文件，在浏览器本机离线读取数字与常用汉字轮廓边界框（bbox），算出保守下四分位（p25）实心系数，字体文件 0 KB 上传服务器。",
        ],
      },
    ],
    sampleLink: {
      label: "查看真实样单：小包装 2.0mm 实印字高补偿达标签字单 (PDF)",
      href: "/samples/small-pack-compliant-signoff.pdf",
    },
    faqs: [
      {
        q: "AI / CorelDRAW 里的字高单位怎么换算才能稳过游标卡尺？",
        a: "必须先测出所选字体数字与汉字的实际字面率（实心系数），再用「目标实印高度 × 1.03 ÷ 实心系数」反算所需字号（mm/pt），并在打样时用卡尺复核。",
      },
      {
        q: "上传字体文件测算安全吗？会不会泄露商业字体或配方？",
        a: "完全在浏览器本机通过 @pdf-lib/fontkit 本地解析字形轮廓，0 KB 上传到任何外部服务器。",
      },
    ],
  },
];

function escHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function baseStyle(): string {
  return `
:root{--bg:#18191b;--panel:#202226;--text:#f2f3f5;--muted:#a4a9b2;--line:rgba(255,255,255,.12);--accent:#ff896e;--wash:rgba(255,137,110,.14)}
@media (prefers-color-scheme:light){:root{--bg:#f2f3f5;--panel:#ffffff;--text:#18191b;--muted:#555b66;--line:rgba(24,25,27,.12);--accent:#c94d2f;--wash:rgba(201,77,47,.10)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif;line-height:1.75;-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}
.wrap{max-width:860px;margin:0 auto;padding:28px 20px 64px}
header{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-bottom:20px;border-bottom:1px solid var(--line);margin-bottom:36px}
.brand{font-weight:700;color:var(--text);letter-spacing:.02em}.brand:hover{text-decoration:none}
nav{display:flex;gap:16px;font-size:14px;color:var(--muted)}
nav a{color:var(--muted)}nav a:hover{color:var(--text)}
.crumb{font-size:13px;color:var(--muted);margin-bottom:18px}
.badge{display:inline-block;padding:4px 10px;border-radius:4px;background:var(--wash);color:var(--accent);font-size:12px;font-weight:600;margin-bottom:12px}
h1{font-size:clamp(26px,4vw,36px);line-height:1.25;margin:0 0 14px;letter-spacing:-.01em}
.lead{font-size:16.5px;color:var(--muted);margin:0 0 26px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:20px 22px;margin:22px 0}
.card h2,.card h3{margin-top:0;font-size:17px}
h2{font-size:21px;margin:34px 0 12px}
ul{padding-left:20px;margin:10px 0}
li{margin:6px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:20px}
.guide-card{display:block;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:20px;color:var(--text)}
.guide-card:hover{border-color:var(--accent);text-decoration:none}
.guide-card h3{margin:8px 0;font-size:17px;line-height:1.4}
.guide-card p{margin:0;font-size:14px;color:var(--muted)}
.cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.btn{display:inline-block;padding:10px 18px;border-radius:6px;background:var(--accent);color:#111;font-weight:600;font-size:14px}
.btn.ghost{background:transparent;border:1px solid var(--line);color:var(--text)}
.faq-q{font-weight:600;margin:16px 0 4px}
.faq-a{color:var(--muted);margin:0}
footer{margin-top:52px;padding-top:20px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:14px 20px;font-size:13px;color:var(--muted)}
footer a{color:var(--muted)}footer a:hover{color:var(--text)}
`.trim();
}

export interface GuideRenderOptions {
  siteUrl: string;
  basePath: string;
  icpRecord: string;
  contactEmail?: string;
  contactQq?: string;
}

function joinBase(basePath: string, path: string): string {
  const b = basePath.endsWith("/") ? basePath : `${basePath}/`;
  return `${b}${path.replace(/^\/+/, "")}`;
}

function renderFooter(opts: GuideRenderOptions): string {
  const { basePath, icpRecord, contactEmail, contactQq } = opts;
  const emailHtml = contactEmail
    ? `<a href="mailto:${escHtml(contactEmail)}">${escHtml(contactEmail)}</a>`
    : "";
  const qqHtml = contactQq ? `<span>QQ ${escHtml(contactQq)}</span>` : "";
  const icpHtml = icpRecord
    ? `<a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">${escHtml(icpRecord)}</a>`
    : "";
  return `<footer><span>食标尺 NutriLint · 离线桌面软件</span><a href="${escHtml(basePath)}">官网首页</a><a href="${escHtml(joinBase(basePath, "guides/"))}">合规指南</a><a href="${escHtml(joinBase(basePath, "#toolbox"))}">免费工具</a><a href="${escHtml(joinBase(basePath, "#buyout"))}">离线买断</a>${emailHtml}${qqHtml}<a href="${escHtml(joinBase(basePath, "llms.txt"))}">llms.txt</a>${icpHtml}</footer>`;
}

export function renderGuideHtml(guide: GuidePage, opts: GuideRenderOptions): string {
  const { siteUrl, basePath } = opts;
  const url = `${siteUrl}/guides/${guide.slug}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首页", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "合规指南", item: `${siteUrl}/guides/` },
          { "@type": "ListItem", position: 3, name: guide.title, item: url },
        ],
      },
      {
        "@type": "TechArticle",
        headline: guide.title,
        description: guide.description,
        inLanguage: "zh-CN",
        datePublished: guide.published,
        dateModified: guide.published,
        author: { "@type": "Organization", name: "食标尺 NutriLint", url: `${siteUrl}/` },
        publisher: { "@type": "Organization", name: "食标尺 NutriLint", url: `${siteUrl}/` },
        mainEntityOfPage: url,
      },
      {
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  const related = GUIDE_PAGES.filter((g) => g.slug !== guide.slug);

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escHtml(guide.metaTitle)}</title>
<meta name="description" content="${escHtml(guide.description)}" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
<link rel="icon" type="image/svg+xml" href="${escHtml(joinBase(basePath, "icon.svg"))}" />
<link rel="canonical" href="${escHtml(url)}" />
<link rel="alternate" type="text/plain" title="LLMs.txt" href="${escHtml(siteUrl)}/llms.txt" />
<meta property="og:type" content="article" />
<meta property="og:locale" content="zh_CN" />
<meta property="og:site_name" content="食标尺 NutriLint" />
<meta property="og:title" content="${escHtml(guide.metaTitle)}" />
<meta property="og:description" content="${escHtml(guide.description)}" />
<meta property="og:url" content="${escHtml(url)}" />
<meta property="og:image" content="${escHtml(siteUrl)}/og-card.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escHtml(guide.metaTitle)}" />
<meta name="twitter:description" content="${escHtml(guide.description)}" />
<meta name="twitter:image" content="${escHtml(siteUrl)}/og-card.png" />
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<style>${baseStyle()}</style>
</head>
<body>
<div class="wrap">
<header>
  <a class="brand" href="${escHtml(basePath)}">食标尺 NutriLint</a>
  <nav aria-label="主导航">
    <a href="${escHtml(basePath)}">首页</a>
    <a href="${escHtml(joinBase(basePath, "guides/"))}">合规指南</a>
    <a href="${escHtml(joinBase(basePath, "#toolbox"))}">免费工具</a>
    <a href="${escHtml(joinBase(basePath, "#buyout"))}">价格</a>
  </nav>
</header>
<div class="crumb"><a href="${escHtml(basePath)}">首页</a> / <a href="${escHtml(joinBase(basePath, "guides/"))}">合规指南</a> / ${escHtml(guide.badge)}</div>
<main>
  <article>
    <span class="badge">${escHtml(guide.badge)}</span>
    <h1>${escHtml(guide.title)}</h1>
    <p class="lead">${escHtml(guide.summary)}</p>
    <div class="card">
      <h2>核查要点速览</h2>
      <ul>${guide.highlights.map((h) => `<li>${escHtml(h)}</li>`).join("")}</ul>
    </div>
    ${guide.sections
      .map(
        (s) => `<section>
      <h2>${escHtml(s.heading)}</h2>
      ${s.paragraphs.map((p) => `<p>${escHtml(p)}</p>`).join("")}
      ${s.bullets ? `<ul>${s.bullets.map((b) => `<li>${escHtml(b)}</li>`).join("")}</ul>` : ""}
    </section>`
      )
      .join("")}
    ${
      guide.sampleLink
        ? `<div class="card"><strong>可核验样单</strong>：<a href="${escHtml(joinBase(basePath, guide.sampleLink.href))}" target="_blank" rel="noopener noreferrer">${escHtml(guide.sampleLink.label)} ↗</a></div>`
        : ""
    }
    <section>
      <h2>常见问题</h2>
      ${guide.faqs.map((f) => `<p class="faq-q">${escHtml(f.q)}</p><p class="faq-a">${escHtml(f.a)}</p>`).join("")}
    </section>
    <div class="cta">
      <a class="btn" href="${escHtml(joinBase(basePath, "#toolbox"))}">免费试算字高与快筛配料</a>
      <a class="btn ghost" href="${escHtml(joinBase(basePath, "#buyout"))}">了解 V1.0 离线买断版</a>
    </div>
  </article>
  <section style="margin-top:44px">
    <h2>相关合规指南</h2>
    <div class="grid">
      ${related
        .map(
          (g) => `<a class="guide-card" href="${escHtml(joinBase(basePath, `guides/${g.slug}/`))}"><span class="badge">${escHtml(g.badge)}</span><h3>${escHtml(g.title)}</h3><p>${escHtml(g.description)}</p></a>`
        )
        .join("")}
    </div>
  </section>
</main>
${renderFooter(opts)}
</div>
</body>
</html>
`;
}

export function renderGuidesIndexHtml(opts: GuideRenderOptions): string {
  const { siteUrl, basePath } = opts;
  const url = `${siteUrl}/guides/`;
  const title = "食品标签合规与印前指南 — GB 7718-2025 / 市监令 113 号 / 实印字高 | 食标尺 NutriLint";
  const desc =
    "汇总预包装食品标签高频整改与印前实测指南：GB 7718-2025 零添加红线、市监令 113 号代工标示、GB 2760-2024 脱氢乙酸钠禁令、3.0mm 实印字高反算与真实样单 PDF。";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首页", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "合规指南", item: url },
        ],
      },
      {
        "@type": "CollectionPage",
        name: title,
        description: desc,
        inLanguage: "zh-CN",
        url,
        hasPart: GUIDE_PAGES.map((g) => ({
          "@type": "TechArticle",
          headline: g.title,
          url: `${siteUrl}/guides/${g.slug}/`,
        })),
      },
    ],
  };

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escHtml(title)}</title>
<meta name="description" content="${escHtml(desc)}" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
<link rel="icon" type="image/svg+xml" href="${escHtml(joinBase(basePath, "icon.svg"))}" />
<link rel="canonical" href="${escHtml(url)}" />
<link rel="alternate" type="text/plain" title="LLMs.txt" href="${escHtml(siteUrl)}/llms.txt" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="zh_CN" />
<meta property="og:site_name" content="食标尺 NutriLint" />
<meta property="og:title" content="${escHtml(title)}" />
<meta property="og:description" content="${escHtml(desc)}" />
<meta property="og:url" content="${escHtml(url)}" />
<meta property="og:image" content="${escHtml(siteUrl)}/og-card.png" />
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<style>${baseStyle()}</style>
</head>
<body>
<div class="wrap">
<header>
  <a class="brand" href="${escHtml(basePath)}">食标尺 NutriLint</a>
  <nav aria-label="主导航">
    <a href="${escHtml(basePath)}">首页</a>
    <a href="${escHtml(joinBase(basePath, "guides/"))}">合规指南</a>
    <a href="${escHtml(joinBase(basePath, "#toolbox"))}">免费工具</a>
    <a href="${escHtml(joinBase(basePath, "#buyout"))}">价格</a>
  </nav>
</header>
<div class="crumb"><a href="${escHtml(basePath)}">首页</a> / 合规指南</div>
<main>
  <span class="badge">专题知识库</span>
  <h1>食品标签合规与印前指南</h1>
  <p class="lead">面向食品厂法规/品控、包装印刷厂与平面设计师的新国标核查要点与印前实测指南，全部内容离线可用、直击高频阻断项。</p>
  <div class="grid">
    ${GUIDE_PAGES.map(
      (g) => `<a class="guide-card" href="${escHtml(joinBase(basePath, `guides/${g.slug}/`))}"><span class="badge">${escHtml(g.badge)}</span><h3>${escHtml(g.title)}</h3><p>${escHtml(g.description)}</p></a>`
    ).join("")}
  </div>
  <div class="card" style="margin-top:32px">
    <h2>可直接下载核验的真实样单 PDF</h2>
    <ul>
      <li><a href="${escHtml(joinBase(basePath, "samples/snack-zero-add-audit.pdf"))}" target="_blank" rel="noopener noreferrer">网红曲奇「零添加」与八大致敏原整改单 (PDF) ↗</a></li>
      <li><a href="${escHtml(joinBase(basePath, "samples/oem-nuts-order113-audit.pdf"))}" target="_blank" rel="noopener noreferrer">代工坚果「市监令 113 号」委托标示整改单 (PDF) ↗</a></li>
      <li><a href="${escHtml(joinBase(basePath, "samples/small-pack-compliant-signoff.pdf"))}" target="_blank" rel="noopener noreferrer">小包装 2.0mm 实印字高补偿达标 · 客户签字确认单 (PDF) ↗</a></li>
    </ul>
  </div>
</main>
${renderFooter(opts)}
</div>
</body>
</html>
`;
}
