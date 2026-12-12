import React, { useEffect, useMemo, useState } from "react";
import {
  FONT_PRESETS_PUBLIC_COEFFICIENTS,
  STATUTORY_HEIGHT_TARGETS_MM,
} from "./tokens.ts";
import {
  BrandSeal,
  PackagingDielineCard,
  ThemeToggle,
} from "./components/V10Primitives.tsx";
import { MotionCollapse } from "./components/MotionPrimitives.tsx";
import {
  BatchCompilerRace,
  EngineMiniGraphic,
  OpticalCaliperProof,
  PrepressPlateLab,
  RevealBlock,
  ScrollProgressHairline,
  SpotlightPanel,
  TightInkPreflightScanner,
  TiltProofFrame,
} from "./components/NutriLintShowcase.tsx";
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileCheck2,
  KeyRound,
  Layers,
  Lock,
  Ruler,
  ScanSearch,
  ShieldCheck,
  Terminal,
} from "lucide-react";

interface QuickScreenHit {
  term: string;
  category: string;
  severity: "block" | "warn";
  legal_ref: string;
  fix_hint: string;
}

interface QuickScreenResult {
  safe: boolean;
  hit_count: number;
  hits: QuickScreenHit[];
  detected_allergens: string[];
}

const BANNED_121 = ["监制", "总经销", "经销", "推广", "荣誉出品", "出品", "品牌运营商"];
const ZERO_ADD = ["零添加", "0添加", "不添加", "无添加", "未添加"];
const GB2760_BAKERY_BANNED = ["脱氢乙酸钠", "脱氢乙酸"];

function quickScreenText(text: string): QuickScreenResult {
  const hits: QuickScreenHit[] = [];
  for (const t of BANNED_121) {
    if (text.includes(t)) {
      hits.push({
        term: t,
        category: "12.1 委托生产违禁称谓",
        severity: "block",
        legal_ref: "市监令 113 号（2026-12-01 已正式施行）",
        fix_hint: "删除该称谓，紧邻同等清晰标示「委托方」与「受托方」。",
      });
    }
  }
  for (const t of ZERO_ADD) {
    if (text.includes(t)) {
      hits.push({
        term: t,
        category: "GB 7718-2025 零添加红线",
        severity: "block",
        legal_ref: "GB 7718-2025 第 4.4.2 条",
        fix_hint: "立即清理品名与卖点中的“零添加/不添加”绝对化用语。",
      });
    }
  }
  for (const t of GB2760_BAKERY_BANNED) {
    if (text.includes(t)) {
      hits.push({
        term: t,
        category: "GB 2760-2024 烘焙类禁用添加剂",
        severity: "block",
        legal_ref: "GB 2760-2024 表 A.1（糕点/面包/饼干等类别已删除）",
        fix_hint: "核对食品分类号与配方，若属烘焙/糕点类须移除该防腐剂并核查带入原则 3.4.1(a)。",
      });
    }
  }
  return {
    safe: hits.length === 0,
    hit_count: hits.length,
    hits,
    detected_allergens: text.includes("酪蛋白酸钠") ? ["乳及乳制品（包括乳糖）"] : [],
  };
}

const ENGINE_CAPABILITIES = [
  {
    code: "01 / RULES",
    icon: ShieldCheck,
    title: "六大现行国标确定性引擎",
    tag: "Rust 0-I/O · GB/T 8170",
    desc: "表 A.1 添加剂、带入原则 3.4.1(a) 与 QID 零误差核算。",
  },
  {
    code: "02 / PREPRESS",
    icon: Layers,
    title: "单组件 + FullLabel 全标签印前编译",
    tag: "PDF/X-1a:2001 · EPS Level 2",
    desc: "CFF 实心字高反算 + 专色白墨版 + -0.02mm BWR 二维码。",
  },
  {
    code: "03 / BRIDGE",
    icon: Cpu,
    title: "本地 600 DPI 预检与 AI / CDR 直连桥",
    tag: "零上传 · 一步撤销",
    desc: "本地扫描印前 PDF，一键回填 AI / CorelDRAW 独立图层。",
  },
  {
    code: "04 / AGENT",
    icon: Terminal,
    title: "35 项统一 CLI + 本地 MCP 双壳",
    tag: "自动安装 PATH · Agent 就绪",
    desc: "桌面、终端与外部 AI Agent 共用同一套离线国标内核。",
  },
];

const AGENT_TABS = [
  {
    id: "audit",
    label: "国标合规核算 CLI",
    caption: "在终端或脚本中直接执行 0-I/O 确定性六大国标核验，返回 JSON Pointer 字段定位与修约轨迹。",
    code: "nutrilint audit-label --input ./cookie_spec.json --json\nnutrilint calc-solid-height --font source_han_sans_regular --target-mm 3.0",
    simLatency: "4.6 ms · 0-I/O",
    simLines: [
      '{ "blocks": 3, "warns": 1, "rules": ["GB7718_ZERO_ADD", "GB2760_TABLE_A1", "SAMR113_ENTRUSTED"] }',
      '{ "recommended_pt": 12.11, "solid_height_mm": 3.09, "safety_margin": "+3%" }',
    ],
  },
  {
    id: "preflight",
    label: "本地印前预检与桥接",
    caption: "零上传检查印前 PDF 的实印字高与转曲空白页，并一键推送到当前打开的 Illustrator 文档。",
    code: "nutrilint preflight-pdf --file ./dieline_v3.pdf --json\nnutrilint bridge-push-illustrator --spec ./cookie_spec.json --full-label",
    simLatency: "17 ms · local-bridge",
    simLines: [
      "✓ Tight-Ink 600 DPI: solid_date=3.09mm, solid_text=2.06mm, .notdef=0",
      "✓ Illustrator Bridge: embedded 1 FullLabel layer (Ctrl+Z undo ready)",
    ],
  },
  {
    id: "mcp",
    label: "本地 MCP Server（35 项工具）",
    caption: "对接 Claude Desktop / Cursor 等外部 Agent 客户端，把食标尺变成你的专属食品法规与印前副驾。",
    code: "nutrilint mcp\n# 暴露 35 项本地工具：合规审计、字高反算、PDF 预检、AI/CDR 桥接等",
    simLatency: "1.9 ms · stdio",
    simLines: [
      "← tools/list: 35 unified NutriLint tools ready",
      '→ call audit_label({ "sku": "butter-cookie-250g" })',
      '← { "verdict": "BLOCK", "fixable_auto": true, "coverage": "FullLabel" }',
    ],
  },
] as const;

type AgentTabId = (typeof AGENT_TABS)[number]["id"];

export function HomePage() {
  const [activeTool, setActiveTool] = useState<"none" | "caliper" | "screener">("caliper");
  const [agentTab, setAgentTab] = useState<AgentTabId>("audit");
  const [copiedCmd, setCopiedCmd] = useState<boolean>(false);
  const [simLines, setSimLines] = useState<number>(0);

  const [fontPreset, setFontPreset] = useState<string>("source_han_sans_regular");
  const [targetMm, setTargetMm] = useState<number>(3.0);
  const [charKind, setCharKind] = useState<"digit" | "cjk">("digit");

  const [screenInput, setScreenInput] = useState(
    "零添加黄油曲奇饼干 · 杭州食尚品牌管理有限公司 监制 总经销 · 配料：小麦粉、稀奶油、酪蛋白酸钠、脱氢乙酸钠"
  );

  const fontCalc = useMemo(() => {
    const presetObj =
      FONT_PRESETS_PUBLIC_COEFFICIENTS.find((f) => f.id === fontPreset) ??
      FONT_PRESETS_PUBLIC_COEFFICIENTS[0];
    const k = charKind === "digit" ? presetObj.kDigit : presetObj.kCjk;
    const naiveActual = Math.round(targetMm * k * 100) / 100;
    const recMm = Math.round((targetMm / k) * 1.03 * 100) / 100;
    const recPt = Math.round(((recMm * 72) / 25.4) * 100) / 100;
    return {
      font_preset: fontPreset,
      solid_factor_k: k,
      target_solid_mm: targetMm,
      naive_nominal_actual_mm: naiveActual,
      recommended_nominal_mm: recMm,
      recommended_pt: recPt,
      safety_margin_percent: 3.0,
      disclaimer:
        "本反算器仅内置公开实测比例系数，绝不存储或分发任何商业字库；印前终稿 100% 采用开源 SIL OFL 1.1 思源黑体。",
    };
  }, [fontPreset, targetMm, charKind]);

  const screenResult = useMemo(() => quickScreenText(screenInput), [screenInput]);
  const currentAgent = AGENT_TABS.find((t) => t.id === agentTab) ?? AGENT_TABS[0];

  useEffect(() => {
    setSimLines(0);
  }, [agentTab]);

  const handleCopyAgentCmd = () => {
    void navigator.clipboard?.writeText(currentAgent.code).then(() => {
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    });
  };

  const handleRunSim = () => {
    setSimLines(1);
    currentAgent.simLines.forEach((_, idx) => {
      if (idx === 0) return;
      window.setTimeout(() => setSimLines(idx + 1), idx * 170);
    });
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--nl-bg)", color: "var(--nl-text)" }}
    >
      <ScrollProgressHairline />
      <header
        className="sticky top-0 z-30 backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--nl-bg) 92%, transparent)",
          borderBottom: "1px solid var(--nl-faint)",
        }}
      >
        <div className="max-w-[1328px] mx-auto px-4 sm:px-6 h-[72px] sm:h-[80px] flex items-center justify-between gap-2 sm:gap-6">
          <a href="#" className="flex items-center gap-2 sm:gap-3 shrink-0">
            <BrandSeal size={36} />
            <div className="flex items-baseline gap-2.5">
              <span className="text-[19px] font-bold tracking-tight" style={{ color: "var(--nl-text)" }}>
                食标尺
              </span>
              <span
                className="hidden sm:inline nl-mono text-[11px] tracking-[0.14em]"
                style={{ color: "var(--nl-muted)" }}
              >
                NUTRILINT · V1.0 桌面离线版
              </span>
            </div>
          </a>

          <nav
            className="hidden md:flex items-center gap-8 text-[14px] font-medium"
            style={{ color: "var(--nl-second)" }}
          >
            <a href="#case" className="hover:opacity-80 transition-opacity">
              光学卡尺
            </a>
            <a href="#engine" className="hover:opacity-80 transition-opacity">
              核心引擎
            </a>
            <a href="#toolbox" className="hover:opacity-80 transition-opacity">
              免费工具
            </a>
            <a href="#agent" className="hover:opacity-80 transition-opacity">
              CLI & MCP
            </a>
            <a href="#buyout" className="hover:opacity-80 transition-opacity">
              桌面买断
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <ThemeToggle />
            <a
              href="#buyout"
              className="inline-flex items-center gap-2 px-3 sm:px-5 h-[42px] rounded-[6px] text-[13.5px] font-semibold nl-press hover:opacity-90 shrink-0"
              style={{
                backgroundColor: "var(--nl-button)",
                color: "var(--nl-on-button)",
              }}
            >
              <span>获取桌面离线版</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-[1328px] w-full mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-7 nl-fade-up">
            <div className="flex flex-wrap items-center gap-3 text-[12.5px]">
              <span
                className="nl-mono px-2.5 py-1 rounded-[4px] font-medium"
                style={{ backgroundColor: "var(--nl-wash)", color: "var(--nl-accent)" }}
              >
                V1.0 桌面离线买断版
              </span>
              <span style={{ color: "var(--nl-muted)" }}>
                GB 7718 / 28050 / 2760 · 市监令 113 号
              </span>
            </div>

            <h1
              className="nl-serif text-[44px] sm:text-[58px] xl:text-[66px] font-semibold leading-[1.16] tracking-[-0.02em]"
              style={{ color: "var(--nl-text)" }}
            >
              发印之前，
              <br />
              看清每一毫米。
            </h1>

            <p className="text-[15.5px] leading-relaxed max-w-[540px]" style={{ color: "var(--nl-second)" }}>
              六大国标核验 · 实印字高反算 · FullLabel PDF/X-1a 直出 · AI / CDR 直连。
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#case"
                className="inline-flex items-center gap-2 px-6 h-[46px] rounded-[6px] text-[14px] font-semibold nl-press hover:opacity-90"
                style={{
                  backgroundColor: "var(--nl-button)",
                  color: "var(--nl-on-button)",
                }}
              >
                <span>体验 4× 光学卡尺与套印模拟</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#buyout"
                className="inline-flex items-center justify-center px-6 h-[46px] rounded-[6px] text-[14px] font-medium nl-press hover:opacity-85"
                style={{
                  border: "1px solid var(--nl-line)",
                  color: "var(--nl-text)",
                  backgroundColor: "transparent",
                }}
              >
                了解离线买断授权
              </a>
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5"
              style={{ borderTop: "1px solid var(--nl-faint)" }}
            >
              {[
                { k: "6 大现行国标", v: "Rust 0-I/O 确定性核验" },
                { k: "FullLabel + AI/CDR", v: "全标签直出 PDF/X-1a" },
                { k: "35 项 CLI / MCP", v: "原生接入 AI Agent" },
                { k: "ML-DSA-65 买断", v: "NL4- 离线激活零订阅" },
              ].map((m) => (
                <div key={m.k}>
                  <div className="nl-mono text-[13px] font-semibold" style={{ color: "var(--nl-text)" }}>
                    {m.k}
                  </div>
                  <div className="text-[11.5px] mt-0.5" style={{ color: "var(--nl-muted)" }}>
                    {m.v}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <TiltProofFrame>
              <PackagingDielineCard />
            </TiltProofFrame>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section className="max-w-[1328px] w-full mx-auto px-6 pb-14">
        <RevealBlock>
          <div
            className="rounded-[10px] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
            style={{
              backgroundColor: "var(--nl-panel)",
              border: "1px solid var(--nl-faint)",
            }}
          >
            {[
              { step: "01", title: "导入配方或刀版 PDF", tag: "600 DPI · 0 上传" },
              { step: "02", title: "拦截六大国标红线", tag: "Rust 0-I/O" },
              { step: "03", title: "直出印前或回填 AI / CDR", tag: "PDF/X-1a · Ctrl+Z" },
            ].map((item) => (
              <div key={item.step} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="nl-mono text-[12px] font-semibold px-2 py-0.5 rounded-[4px]"
                    style={{ backgroundColor: "var(--nl-wash)", color: "var(--nl-accent)" }}
                  >
                    {item.step}
                  </span>
                  <h2 className="text-[15px] font-semibold">{item.title}</h2>
                </div>
                <span
                  className="nl-mono text-[11px] px-2 py-0.5 rounded-[4px] shrink-0"
                  style={{ backgroundColor: "var(--nl-well)", color: "var(--nl-muted)" }}
                >
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        </RevealBlock>
      </section>

      <div className="max-w-[1328px] w-full mx-auto px-6">
        <div className="h-px w-full" style={{ backgroundColor: "var(--nl-faint)" }} />
      </div>

      {/* Case 01: 4x Optical Caliper Loupe + CMYK/3D Plate Lab */}
      <section id="case" className="max-w-[1328px] w-full mx-auto px-6 py-14 lg:py-16 space-y-8">
        <RevealBlock>
          <div className="space-y-3">
            <div className="flex items-center gap-4 text-[13px]">
              <span className="nl-mono tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
                01 / OPTICAL CALIPER & PREPRESS LAB
              </span>
              <span style={{ color: "var(--nl-muted)" }}>真实读数 / 4× 游标卡尺放大镜 · 套印重影 · 3D 分层</span>
            </div>
            <h2
              className="nl-serif text-[32px] sm:text-[42px] font-semibold tracking-[-0.015em]"
              style={{ color: "var(--nl-text)" }}
            >
              这 0.82 mm，肉眼很容易错过。
            </h2>
          </div>

          <div
            className="mt-8 rounded-[10px] p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
            style={{
              backgroundColor: "var(--nl-panel)",
              border: "1px solid var(--nl-faint)",
            }}
          >
            <OpticalCaliperProof />

            <div className="lg:col-span-5 px-3 sm:px-5 py-4 flex flex-col justify-between gap-7">
              <div className="space-y-3.5">
                <h3 className="text-[23px] sm:text-[25px] font-semibold tracking-tight">
                  4× 光学卡尺直测实印墨水。
                </h3>
                <div
                  className="inline-flex items-center gap-2.5 nl-mono text-[20px] font-medium"
                  style={{ color: "var(--nl-accent)" }}
                >
                  <Ruler className="w-5 h-5" />
                  <span>Δ 0.82 mm</span>
                </div>
              </div>

              <div className="pt-5 grid grid-cols-2 gap-5" style={{ borderTop: "1px solid var(--nl-faint)" }}>
                <div>
                  <div className="nl-mono text-[26px] sm:text-[30px] font-medium" style={{ color: "var(--nl-accent)" }}>
                    2.18 mm
                  </div>
                  <div className="text-[12.5px] mt-1" style={{ color: "var(--nl-muted)" }}>
                    标称 3.0mm 实印
                  </div>
                </div>
                <div>
                  <div className="nl-mono text-[26px] sm:text-[30px] font-medium" style={{ color: "var(--nl-text)" }}>
                    ≥ 3.09 mm
                  </div>
                  <div className="text-[12.5px] mt-1" style={{ color: "var(--nl-muted)" }}>
                    反算实印保障
                  </div>
                </div>
              </div>
            </div>
          </div>
        </RevealBlock>

        <RevealBlock delayMs={70}>
          <TightInkPreflightScanner />
        </RevealBlock>

        <RevealBlock delayMs={110}>
          <PrepressPlateLab />
        </RevealBlock>

        <RevealBlock delayMs={140}>
          <BatchCompilerRace />
        </RevealBlock>
      </section>

      {/* Core Engine & Prepress */}
      <section id="engine" className="max-w-[1328px] w-full mx-auto px-6 pb-16 lg:pb-20 space-y-8">
        <RevealBlock>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2.5">
              <div className="nl-mono text-[12.5px] tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
                02 / CORE ENGINE & PREPRESS
              </div>
              <h2
                className="nl-serif text-[32px] sm:text-[40px] font-semibold tracking-[-0.015em]"
                style={{ color: "var(--nl-text)" }}
              >
                不止于查错，直接交付可付印的矢量终稿。
              </h2>
            </div>
            <span className="text-[13px]" style={{ color: "var(--nl-muted)" }}>
              100% 本地 Rust 确定性内核 · 单款编译 17ms
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {ENGINE_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <SpotlightPanel
                  key={cap.code}
                  className="rounded-[10px] p-6 sm:p-7 space-y-3.5"
                  style={{
                    backgroundColor: "var(--nl-panel)",
                    border: "1px solid var(--nl-faint)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 nl-mono text-[11.5px]" style={{ color: "var(--nl-muted)" }}>
                      <Icon className="w-4 h-4" style={{ color: "var(--nl-accent)" }} />
                      <span>{cap.code}</span>
                    </span>
                    <span
                      className="nl-mono text-[11px] px-2.5 py-0.5 rounded-[4px]"
                      style={{ backgroundColor: "var(--nl-well)", color: "var(--nl-second)" }}
                    >
                      {cap.tag}
                    </span>
                  </div>
                  <EngineMiniGraphic code={cap.code} />
                  <h3 className="text-[18px] font-semibold tracking-tight">{cap.title}</h3>
                </SpotlightPanel>
              );
            })}
          </div>
        </RevealBlock>
      </section>

      {/* Free Interactive Toolbox */}
      <section
        id="toolbox"
        className="w-full py-16 lg:py-20"
        style={{
          backgroundColor: "var(--nl-well)",
          borderTop: "1px solid var(--nl-faint)",
          borderBottom: "1px solid var(--nl-faint)",
        }}
      >
        <div className="max-w-[1328px] mx-auto px-6 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="nl-mono text-[12.5px] tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
                03 / FREE LOCAL TOOLS
              </div>
              <h2
                className="nl-serif text-[32px] sm:text-[40px] font-semibold tracking-[-0.015em]"
                style={{ color: "var(--nl-text)" }}
              >
                免费印前体验工具
              </h2>
            </div>
            <span className="text-[12px]" style={{ color: "var(--nl-muted)" }}>
              ● 浏览器本机计算 · 原稿不上传
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div
              className="rounded-[10px] p-6 sm:p-7 flex flex-col sm:flex-row items-stretch justify-between gap-6 nl-card-interactive"
              style={{
                backgroundColor: "var(--nl-panel)",
                border: activeTool === "caliper" ? "1px solid var(--nl-accent)" : "1px solid var(--nl-faint)",
              }}
            >
              <div className="flex flex-col justify-between gap-8">
                <div className="space-y-3">
                  <Ruler className="w-5 h-5" style={{ color: "var(--nl-muted)" }} />
                  <h3 className="text-[22px] font-semibold">实心字高反算</h3>
                  <p className="text-[13px]" style={{ color: "var(--nl-second)" }}>
                    根据常见印刷字体实心系数，立即反算 AI / CDR 安全字号。
                  </p>
                </div>
                <button
                  type="button"
                  aria-expanded={activeTool === "caliper"}
                  onClick={() => setActiveTool((cur) => (cur === "caliper" ? "none" : "caliper"))}
                  className="inline-flex items-center gap-2 px-5 h-[42px] rounded-[6px] text-[13px] font-medium w-fit cursor-pointer nl-press"
                  style={{
                    border: "1px solid var(--nl-line)",
                    backgroundColor: activeTool === "caliper" ? "var(--nl-button)" : "transparent",
                    color: activeTool === "caliper" ? "var(--nl-on-button)" : "var(--nl-text)",
                  }}
                >
                  <span>{activeTool === "caliper" ? "收起反算器" : "打开反算器"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div
                className="sm:w-[236px] rounded-[8px] p-5 flex flex-col justify-between gap-6 shrink-0"
                style={{
                  backgroundColor: "var(--nl-well)",
                  border: "1px solid var(--nl-faint)",
                }}
              >
                <div className="space-y-2">
                  <div className="nl-mono text-[11px] tracking-[0.14em]" style={{ color: "var(--nl-muted)" }}>
                    TARGET SOLID HEIGHT
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="nl-mono text-[38px] font-medium leading-none">{targetMm.toFixed(2)}</span>
                    <span className="nl-mono text-[13px]" style={{ color: "var(--nl-muted)" }}>
                      mm
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-end justify-between h-5">
                    {Array.from({ length: 13 }).map((_, idx) => {
                      const isTarget = idx === Math.round((targetMm / 6) * 12);
                      const isMajor = idx % 3 === 0;
                      return (
                        <span
                          key={idx}
                          className="w-[1.5px] rounded-full transition-all"
                          style={{
                            height: isTarget ? 18 : isMajor ? 10 : 5,
                            backgroundColor: isTarget ? "var(--nl-accent)" : "var(--nl-muted)",
                          }}
                        />
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between nl-mono text-[10px]" style={{ color: "var(--nl-muted)" }}>
                    <span>0</span>
                    <span>6 mm</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="rounded-[10px] p-6 sm:p-7 flex flex-col sm:flex-row items-stretch justify-between gap-6 nl-card-interactive"
              style={{
                backgroundColor: "var(--nl-panel)",
                border: activeTool === "screener" ? "1px solid var(--nl-accent)" : "1px solid var(--nl-faint)",
              }}
            >
              <div className="flex flex-col justify-between gap-8">
                <div className="space-y-3">
                  <ScanSearch className="w-5 h-5" style={{ color: "var(--nl-muted)" }} />
                  <h3 className="text-[22px] font-semibold">红线用词与添加剂快筛</h3>
                  <p className="text-[13px]" style={{ color: "var(--nl-second)" }}>
                    快检市监令 113 号委托称谓、GB 7718 零添加、GB 2760 禁用防腐剂与隐蔽致敏原。
                  </p>
                </div>
                <button
                  type="button"
                  aria-expanded={activeTool === "screener"}
                  onClick={() => setActiveTool((cur) => (cur === "screener" ? "none" : "screener"))}
                  className="inline-flex items-center gap-2 px-5 h-[42px] rounded-[6px] text-[13px] font-medium w-fit cursor-pointer nl-press"
                  style={{
                    border: "1px solid var(--nl-line)",
                    backgroundColor: activeTool === "screener" ? "var(--nl-button)" : "transparent",
                    color: activeTool === "screener" ? "var(--nl-on-button)" : "var(--nl-text)",
                  }}
                >
                  <span>{activeTool === "screener" ? "收起快筛台" : "检查标签文字"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div
                className="sm:w-[216px] rounded-[6px] p-4 flex flex-col justify-between relative shrink-0"
                style={{
                  backgroundColor: "var(--nl-paper)",
                  color: "var(--nl-paper-ink)",
                }}
              >
                <div className="space-y-2.5">
                  <div className="text-[12px] font-bold">标签红线预检</div>
                  <div className="h-px w-full" style={{ backgroundColor: "var(--nl-paper-rule)" }} />
                  <div
                    className="h-4 w-[82%] rounded-[2px] flex items-center px-1.5"
                    style={{ backgroundColor: "#F3C7BE" }}
                  >
                    <div className="h-1 w-[68%] rounded-full" style={{ backgroundColor: "#963E2B" }} />
                  </div>
                  <div className="h-1.5 w-[88%] rounded-full bg-[#D1D5DB]" />
                  <div className="h-1.5 w-[64%] rounded-full bg-[#D1D5DB]" />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="nl-mono text-[10px]" style={{ color: "#963E2B" }}>
                    命中 {screenResult.hit_count} 项
                  </span>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{
                      border: "2px solid var(--nl-seal)",
                      color: "var(--nl-seal)",
                    }}
                  >
                    <span className="nl-mono text-sm font-bold leading-none">!</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <MotionCollapse open={activeTool === "caliper"}>
            <div
              className="rounded-[10px] p-6 space-y-5"
              style={{
                backgroundColor: "var(--nl-panel)",
                border: "1px solid var(--nl-line)",
              }}
            >
              <div
                className="flex flex-wrap items-center justify-between gap-2 pb-4"
                style={{ borderBottom: "1px solid var(--nl-faint)" }}
              >
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4" style={{ color: "var(--nl-accent)" }} />
                  <span className="text-[15px] font-semibold">国标实心字高反算器（公开实测系数）</span>
                </div>
                <span
                  className="nl-mono text-[11px] px-2.5 py-1 rounded-[4px]"
                  style={{ backgroundColor: "var(--nl-wash)", color: "var(--nl-accent)" }}
                >
                  拆穿 3.0mm → 2.18mm 标称陷阱
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] mb-1.5" style={{ color: "var(--nl-muted)" }}>
                    字体实心系数
                  </label>
                  <select
                    value={fontPreset}
                    onChange={(e) => setFontPreset(e.target.value)}
                    className="w-full px-3 py-2 rounded-[6px] text-[13px]"
                    style={{
                      backgroundColor: "var(--nl-well)",
                      border: "1px solid var(--nl-line)",
                      color: "var(--nl-text)",
                    }}
                  >
                    {FONT_PRESETS_PUBLIC_COEFFICIENTS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] mb-1.5" style={{ color: "var(--nl-muted)" }}>
                    测量字符类型
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["digit", "cjk"] as const).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setCharKind(kind)}
                        className="py-2 rounded-[6px] text-[12px] font-medium cursor-pointer"
                        style={{
                          border: "1px solid var(--nl-line)",
                          backgroundColor: charKind === kind ? "var(--nl-button)" : "var(--nl-well)",
                          color: charKind === kind ? "var(--nl-on-button)" : "var(--nl-text)",
                        }}
                      >
                        {kind === "digit" ? "数字（日期/净含量）" : "汉字（常规项）"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] mb-1.5" style={{ color: "var(--nl-muted)" }}>
                    法定目标实心字高 (mm)
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {STATUTORY_HEIGHT_TARGETS_MM.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setTargetMm(h)}
                        className="nl-mono py-2 rounded-[6px] text-[12px] font-medium cursor-pointer"
                        style={{
                          border: "1px solid var(--nl-line)",
                          backgroundColor: targetMm === h ? "var(--nl-button)" : "var(--nl-well)",
                          color: targetMm === h ? "var(--nl-on-button)" : "var(--nl-text)",
                        }}
                      >
                        {h.toFixed(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  className="p-4 rounded-[8px]"
                  style={{
                    backgroundColor: "var(--nl-wash)",
                    border: "1px solid var(--nl-faint)",
                  }}
                >
                  <div className="text-[12px]" style={{ color: "var(--nl-second)" }}>
                    若在 AI / CDR 直接设 {targetMm.toFixed(1)} mm：
                  </div>
                  <div className="nl-mono text-[28px] font-semibold mt-1" style={{ color: "var(--nl-accent)" }}>
                    {fontCalc.naive_nominal_actual_mm.toFixed(2)} mm
                  </div>
                  <div className="text-[12px] mt-1" style={{ color: "var(--nl-muted)" }}>
                    游标卡尺实印缩水（k={fontCalc.solid_factor_k.toFixed(3)}），低于法定底线。
                  </div>
                </div>

                <div
                  className="p-4 rounded-[8px]"
                  style={{
                    backgroundColor: "var(--nl-ok-wash)",
                    border: "1px solid var(--nl-faint)",
                  }}
                >
                  <div className="text-[12px]" style={{ color: "var(--nl-second)" }}>
                    反算安全字号（含 +3% 印前冗余）：
                  </div>
                  <div className="nl-mono text-[28px] font-semibold mt-1" style={{ color: "var(--nl-ok)" }}>
                    {fontCalc.recommended_pt.toFixed(2)} pt
                  </div>
                  <div className="nl-mono text-[12px] mt-1" style={{ color: "var(--nl-muted)" }}>
                    字框 {fontCalc.recommended_nominal_mm.toFixed(2)} mm → 实印 ≥ {(targetMm * 1.03).toFixed(2)} mm
                  </div>
                </div>
              </div>

              <p className="text-[11px]" style={{ color: "var(--nl-muted)" }}>
                {fontCalc.disclaimer}
              </p>
            </div>
          </MotionCollapse>

          <MotionCollapse open={activeTool === "screener"}>
            <div
              className="rounded-[10px] p-6 space-y-4"
              style={{
                backgroundColor: "var(--nl-panel)",
                border: "1px solid var(--nl-line)",
              }}
            >
              <div
                className="flex flex-wrap items-center justify-between gap-2 pb-4"
                style={{ borderBottom: "1px solid var(--nl-faint)" }}
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" style={{ color: "var(--nl-ok)" }} />
                  <span className="text-[15px] font-semibold">违禁词、委托标示与 GB 2760 添加剂快筛</span>
                </div>
                <span className="text-[11px]" style={{ color: "var(--nl-muted)" }}>
                  仅在本地检查 · 不上传原稿
                </span>
              </div>

              <textarea
                rows={3}
                value={screenInput}
                onChange={(e) => setScreenInput(e.target.value)}
                className="w-full p-3.5 rounded-[6px] text-[13px] focus:outline-none"
                style={{
                  backgroundColor: "var(--nl-well)",
                  border: "1px solid var(--nl-line)",
                  color: "var(--nl-text)",
                }}
              />

              <div className="space-y-2">
                {screenResult.safe ? (
                  <div
                    className="p-3.5 rounded-[6px] text-[13px] flex items-center gap-2"
                    style={{ backgroundColor: "var(--nl-ok-wash)", color: "var(--nl-ok)" }}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>未检出 12.1 违禁称谓、GB 7718 零添加或烘焙类脱氢乙酸钠红线。</span>
                  </div>
                ) : (
                  screenResult.hits.map((h, i) => (
                    <div
                      key={`${h.term}-${i}`}
                      className="p-3.5 rounded-[6px] space-y-1 text-[13px]"
                      style={{
                        backgroundColor: "var(--nl-wash)",
                        border: "1px solid var(--nl-faint)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold flex items-center gap-1.5" style={{ color: "var(--nl-accent)" }}>
                          <AlertOctagon className="w-4 h-4 shrink-0" />
                          <span>
                            命中红线「{h.term}」— {h.category}
                          </span>
                        </span>
                        <span className="nl-mono text-[11px]" style={{ color: "var(--nl-accent)" }}>
                          必改
                        </span>
                      </div>
                      <div className="text-[12px]" style={{ color: "var(--nl-second)" }}>
                        {h.fix_hint}
                      </div>
                      <div className="nl-mono text-[11px]" style={{ color: "var(--nl-muted)" }}>
                        {h.legal_ref}
                      </div>
                    </div>
                  ))
                )}

                {screenResult.detected_allergens.length > 0 && (
                  <div
                    className="p-3 rounded-[6px] text-[12px]"
                    style={{
                      backgroundColor: "var(--nl-warn-wash)",
                      color: "var(--nl-warn)",
                    }}
                  >
                    隐蔽致敏原提示：{screenResult.detected_allergens.join("、")}
                  </div>
                )}
              </div>
            </div>
          </MotionCollapse>
        </div>
      </section>

      {/* CLI & MCP Dual-Shell */}
      <section id="agent" className="max-w-[1328px] w-full mx-auto px-6 py-16 lg:py-20">
        <RevealBlock>
          <div
            className="rounded-[12px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            style={{
              backgroundColor: "var(--nl-panel)",
              border: "1px solid var(--nl-faint)",
            }}
          >
            <div className="lg:col-span-5 space-y-4">
              <div className="nl-mono text-[12px] tracking-[0.14em]" style={{ color: "var(--nl-accent)" }}>
                04 / CLI + MCP DUAL-SHELL
              </div>
              <h2 className="nl-serif text-[28px] sm:text-[34px] font-semibold leading-snug">
                35 项统一工具，桌面与 Agent 同核。
              </h2>
              <div className="flex flex-wrap gap-2 pt-2">
                {AGENT_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setAgentTab(tab.id);
                      setCopiedCmd(false);
                    }}
                    className="px-3.5 py-2 rounded-[6px] text-[12.5px] font-medium cursor-pointer nl-press"
                    style={{
                      border: "1px solid var(--nl-line)",
                      backgroundColor: agentTab === tab.id ? "var(--nl-button)" : "transparent",
                      color: agentTab === tab.id ? "var(--nl-on-button)" : "var(--nl-text)",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="lg:col-span-7 rounded-[8px] p-5 space-y-3"
              style={{
                backgroundColor: "#111317",
                color: "#ECEEF2",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div className="flex items-center justify-between gap-2 text-[12px]" style={{ color: "#9AA4B6" }}>
                <span className="nl-mono">{currentAgent.label}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRunSim}
                    className="px-2.5 py-1 rounded-[4px] text-[11.5px] cursor-pointer"
                    style={{
                      border: "1px solid rgba(255,137,110,0.45)",
                      backgroundColor: "rgba(255,137,110,0.18)",
                      color: "#FFFFFF",
                    }}
                  >
                    ▶ 模拟运行
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyAgentCmd}
                    className="px-2.5 py-1 rounded-[4px] text-[11.5px] cursor-pointer"
                    style={{
                      border: "1px solid rgba(255,255,255,0.2)",
                      color: "#FFFFFF",
                    }}
                  >
                    {copiedCmd ? "已复制" : "复制命令"}
                  </button>
                </div>
              </div>

              <pre
                className="nl-mono text-[12.5px] leading-relaxed p-4 rounded-[6px] overflow-x-auto"
                style={{ backgroundColor: "#0B0D11", color: "#E6EDF3" }}
              >
                <code>{currentAgent.code}</code>
              </pre>
              {simLines > 0 && (
                <div
                  className="rounded-[6px] p-3 space-y-1.5 nl-fade-up"
                  style={{
                    backgroundColor: "rgba(18, 30, 26, 0.92)",
                    border: "1px solid rgba(155, 200, 186, 0.3)",
                  }}
                  role="status"
                >
                  <div className="flex items-center justify-between nl-mono text-[10.5px]" style={{ color: "#9BC8BA" }}>
                    <span>STDOUT</span>
                    <span>{currentAgent.simLatency}</span>
                  </div>
                  <pre className="nl-mono text-[11.5px] leading-relaxed overflow-x-auto" style={{ color: "#D6F5E8" }}>
                    <code>{currentAgent.simLines.slice(0, simLines).join("\n")}</code>
                  </pre>
                </div>
              )}
            </div>
          </div>
        </RevealBlock>
      </section>

      {/* V1.0 Offline Buyout Licensing */}
      <section id="buyout" className="max-w-[1328px] w-full mx-auto px-6 pb-16 lg:pb-20">
        <RevealBlock>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-5">
              <div className="space-y-2.5">
                <div className="nl-mono text-[12px] tracking-[0.14em]" style={{ color: "var(--nl-accent)" }}>
                  05 / V1.0 OFFLINE BUYOUT
                </div>
                <h2
                  className="nl-serif text-[34px] sm:text-[40px] font-semibold tracking-[-0.015em]"
                  style={{ color: "var(--nl-text)" }}
                >
                  一次买断，本机离线终生可用。
                </h2>
              </div>



              <div className="flex flex-wrap items-center gap-5 text-[13px]" style={{ color: "var(--nl-muted)" }}>
                <span className="inline-flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  <span>原稿零上传</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <KeyRound className="w-4 h-4" />
                  <span>NL4- 离线验签</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4" />
                  <span>macOS 签名公证</span>
                </span>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div
                className="rounded-[10px] p-4 sm:p-6"
                style={{
                  backgroundColor: "var(--nl-panel)",
                  border: "1px solid var(--nl-faint)",
                }}
              >
                <div className="grid grid-cols-12 px-4 pb-3 text-[12px]" style={{ color: "var(--nl-muted)" }}>
                  <span className="col-span-4 nl-mono tracking-[0.1em]">EDITION</span>
                  <span className="col-span-5">核心能力与交付范围</span>
                  <span className="col-span-3 text-right">授权模式</span>
                </div>

                <div className="divide-y" style={{ borderColor: "var(--nl-faint)" }}>
                  {[
                    {
                      plan: "免费预检体验",
                      scope: "六大国标核验 · 实心字高反算 · 红线快筛",
                      mode: "免费使用",
                      featured: false,
                    },
                    {
                      plan: "V1.0 桌面离线买断版",
                      scope: "FullLabel PDF/X-1a · AI/CDR 桥 · 8 口味批量 · 35 项 CLI/MCP",
                      mode: "一次买断 · NL4- 离线码",
                      featured: true,
                    },
                    {
                      plan: "包装工作室 / 企业多机",
                      scope: "多席位离线码 · 统一印前模板 · 工作流对接",
                      mode: "按席位买断",
                      featured: false,
                    },
                  ].map((row) => (
                    <div
                      key={row.plan}
                      className={`grid grid-cols-12 items-center gap-2 px-4 py-5 relative ${row.featured ? "rounded-[6px] my-1" : ""}`}
                      style={{
                        backgroundColor: row.featured ? "var(--nl-level)" : "transparent",
                        borderColor: "var(--nl-faint)",
                      }}
                    >
                      {row.featured && (
                        <span
                          className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full"
                          style={{ backgroundColor: "var(--nl-accent)" }}
                        />
                      )}
                      <span className="col-span-4 text-[15.5px] font-semibold">{row.plan}</span>
                      <span className="col-span-5 text-[13.5px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
                        {row.scope}
                      </span>
                      <span
                        className="col-span-3 text-right nl-mono text-[13px] font-medium"
                        style={{ color: row.featured ? "var(--nl-accent)" : "var(--nl-text)" }}
                      >
                        {row.mode}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </RevealBlock>
      </section>

      {/* Closing CTA */}
      <section className="max-w-[1328px] w-full mx-auto px-6 pb-16">
        <div
          className="rounded-[10px] px-7 py-8 sm:px-10 sm:py-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          style={{
            backgroundColor: "var(--nl-panel)",
            border: "1px solid var(--nl-faint)",
          }}
        >
          <div>
            <h2 className="nl-serif text-[28px] sm:text-[36px] font-semibold tracking-[-0.015em]">
              开工之前，先过一尺。
            </h2>
          </div>
          <a
            href="#toolbox"
            className="inline-flex items-center gap-2 px-6 h-[46px] rounded-[6px] text-[14px] font-semibold shrink-0 transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--nl-button)",
              color: "var(--nl-on-button)",
            }}
          >
            <span>立即免费试测</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      <footer className="max-w-[1328px] w-full mx-auto px-6 pb-10">
        <div
          className="pt-5 flex flex-wrap items-center justify-between gap-4 text-[12px]"
          style={{
            borderTop: "1px solid var(--nl-faint)",
            color: "var(--nl-muted)",
          }}
        >
          <span className="nl-mono tracking-[0.12em]">NUTRILINT · V1.0 OFFLINE EDITION</span>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#case" className="hover:opacity-80">
              光学卡尺
            </a>
            <a href="#engine" className="hover:opacity-80">
              核心引擎
            </a>
            <a href="#toolbox" className="hover:opacity-80">
              免费工具
            </a>
            <a href="#agent" className="hover:opacity-80">
              CLI & MCP
            </a>
            <a href="#buyout" className="hover:opacity-80">
              桌面买断
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
