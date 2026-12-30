import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { HomePage } from "./App.tsx";
import "./styles/mobile-layout.css";

if (!document.getElementById("nl-jsonld")) {
  const ld = document.createElement("script");
  ld.id = "nl-jsonld";
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "食标尺 NutriLint",
        applicationCategory: "BusinessApplication",
        operatingSystem: "macOS 13+, Windows 10/11",
        softwareVersion: "1.0.0",
        description:
          "专为食品厂法规、品控与包装设计师打造的离线食品标签合规审核与印前终稿软件，覆盖 GB 7718-2025、GB 28050-2025、GB 2760-2024 与市监令 113 号，支持实印字高反算与 AI / CorelDRAW 一键直连。",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "CNY",
          description: "免费预检体验 ¥0，工作室 V1.0 离线买断版 ¥499 一次买断（单机永久离线），企业多席位 V1.0 买断版 ¥1,699。",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "电脑彻底断网能用吗？配方和包装原稿会上传云端吗？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "可以彻底断网使用。食标尺是纯本机离线桌面软件，配方表、营养数据与包装刀版原稿 0 KB 上传到任何外部服务器。",
            },
          },
          {
            "@type": "Question",
            name: "为什么在 AI / CorelDRAW 里设了 3.0mm 字号，印出来还会被职业打假判字高不达标？",
            acceptedAnswer: {
              "@type": "Answer",
              text: "设计软件里的字号是字框高度而非油墨实心高度，常见字体实印往往缩水到 2.18mm 左右。食标尺会按字体实心系数反算安全字号并预留 +3% 印前冗余。",
            },
          },
        ],
      },
    ],
  });
  document.head.appendChild(ld);
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <React.StrictMode>
      <HomePage />
    </React.StrictMode>
  );
}
