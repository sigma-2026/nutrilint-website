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
  OpticalCaliperProof,
  PrepressPlateLab,
  RevealBlock,
  ScrollProgressHairline,
  TightInkPreflightScanner,
  TiltProofFrame,
} from "./components/NutriLintShowcase.tsx";
import {
  NutriLintDesktopWindow,
  NutriLintDownloadModal,
  NutriLintFaq,
  NutriLintPrivacyModal,
  NutriLintScenarios,
} from "./components/NutriLintUpgradeSections.tsx";
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileCheck2,
  KeyRound,
  Layers,
  Lock,
  Menu,
  Ruler,
  ScanSearch,
  ShieldCheck,
  Terminal,
  X,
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
    code: "01 / 法规核验",
    icon: ShieldCheck,
    title: "六大现行国标逐条死算",
    tag: "按公式精算 · 逐条给依据",
    desc: "自动拦截禁用添加剂、违禁称谓、零添加红线与隐蔽致敏原。",
  },
  {
    code: "02 / 印前直出",
    icon: Layers,
    title: "直接生成印刷厂可用的矢量终稿",
    tag: "印前标准 PDF / EPS",
    desc: "实心字高自动反算、纯黑防重影、白墨铺底、扫码不糊码一步到位。",
  },
  {
    code: "03 / 设计师桥接",
    icon: Cpu,
    title: "本地预检与 AI / CDR 一键回填",
    tag: "原稿不上传 · 可一步撤销",
    desc: "本地扫描刀版字高，改好后一键放进 Illustrator / CorelDRAW 独立图层。",
  },
  {
    code: "04 / 批量制版",
    icon: Terminal,
    title: "多口味系列一键批量出稿",
    tag: "8 个口味 1 秒内出齐",
    desc: "一次维护基础配方，全系列口味同步合规检查并输出印前终稿。",
  },
];

const AGENT_TABS = [
  {
    id: "mcp",
    label: "接入 WorkBuddy / Codex / Claude (MCP)",
    caption: "不用切换到新软件，也不用手动抄配方：把食标尺接入你常用的 WorkBuddy、Codex、Claude 或 Cursor，直接读取现有产品配方表与包装文件夹，自动跑完国标核验并生成标签终稿。",
    code: "nutrilint mcp\n# 添加到 WorkBuddy / Codex / Claude 的 MCP 配置，直接复用本地配方与刀版目录",
    simLatency: "1.9 ms · 本机直连",
    simLines: [
      "← 已接入本地食标尺能力：支持六大国标核验、字高反算、AI/CDR 推送",
      '→ call audit_label({ "sku": "butter-cookie-250g" })',
      '← { "verdict": "BLOCK", "fixable_auto": true, "scope": "全标签终稿" }',
    ],
  },
  {
    id: "audit",
    label: "命令行国标核验 (CLI)",
    caption: "习惯在 Codex 或终端里处理配方表？一行命令直接对本地产品文件完成六大国标核验与字高反算，无需打开界面重复录入。",
    code: "nutrilint audit-label --input ./cookie_spec.json --json\nnutrilint calc-solid-height --font source_han_sans_regular --target-mm 3.0",
    simLatency: "4.6 ms · 本机离线",
    simLines: [
      '{ "blocks": 3, "warns": 1, "rules": ["GB7718_ZERO_ADD", "GB2760_TABLE_A1", "SAMR113_ENTRUSTED"] }',
      '{ "recommended_pt": 12.11, "solid_height_mm": 3.09, "safety_margin": "+3%" }',
    ],
  },
  {
    id: "preflight",
    label: "印前预检与 AI / CDR 回填",
    caption: "直接对现有包装刀版 PDF 查实印字高，确认无误后一键推送到当前打开的 Illustrator / CorelDRAW 独立图层。",
    code: "nutrilint preflight-pdf --file ./dieline_v3.pdf --json\nnutrilint bridge-push-illustrator --spec ./cookie_spec.json --full-label",
    simLatency: "17 ms · 本地直连",
    simLines: [
      "✓ 实印字高核验通过：生产日期 3.09mm · 正文 2.06mm · 缺字 0 处",
      "✓ 已推送到 Illustrator 独立图层（支持 Ctrl+Z 一步撤销）",
    ],
  },
] as const;

type AgentTabId = (typeof AGENT_TABS)[number]["id"];

export function HomePage() {
  const [activeTool, setActiveTool] = useState<"none" | "caliper" | "screener">("caliper");
  const [agentTab, setAgentTab] = useState<AgentTabId>("mcp");
  const [copiedCmd, setCopiedCmd] = useState<boolean>(false);
  const [simLines, setSimLines] = useState<number>(0);
  const [downloadOpen, setDownloadOpen] = useState<boolean>(false);
  const [privacyOpen, setPrivacyOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-[6px] focus:text-[13px] focus:font-semibold"
        style={{ backgroundColor: "var(--nl-button)", color: "var(--nl-on-button)" }}
      >
        跳至主要内容
      </a>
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
                className="hidden sm:inline nl-mono text-[11px] tracking-[0.1em]"
                style={{ color: "var(--nl-muted)" }}
              >
                NUTRILINT · 食品标签合规与印前软件
              </span>
            </div>
          </a>

          <nav
            aria-label="主导航"
            className="hidden lg:flex items-center gap-7 text-[14px] font-medium"
            style={{ color: "var(--nl-second)" }}
          >
            <a href="#case" className="hover:opacity-80 transition-opacity">
              光学卡尺
            </a>
            <a href="#engine" className="hover:opacity-80 transition-opacity">
              核心能力
            </a>
            <a href="#scenarios" className="hover:opacity-80 transition-opacity">
              适用场景
            </a>
            <a href="#toolbox" className="hover:opacity-80 transition-opacity">
              免费工具
            </a>
            <a href="#buyout" className="hover:opacity-80 transition-opacity">
              桌面买断
            </a>
            <a href="#faq" className="hover:opacity-80 transition-opacity">
              常见问题
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setDownloadOpen(true)}
              className="inline-flex items-center gap-2 px-3 sm:px-5 h-[42px] rounded-[6px] text-[13.5px] font-semibold nl-press hover:opacity-90 shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--nl-button)",
                color: "var(--nl-on-button)",
              }}
            >
              <span>获取桌面离线版</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="lg:hidden inline-flex items-center justify-center w-[42px] h-[42px] rounded-[6px] cursor-pointer"
              style={{ border: "1px solid var(--nl-line)", color: "var(--nl-text)" }}
              aria-label={mobileMenuOpen ? "关闭导航菜单" : "打开导航菜单"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="移动端导航"
            className="lg:hidden px-6 py-4 flex flex-col gap-3 text-[14.5px] font-medium"
            style={{
              backgroundColor: "var(--nl-panel)",
              borderTop: "1px solid var(--nl-faint)",
              color: "var(--nl-text)",
            }}
          >
            {[
              { href: "#case", label: "光学卡尺" },
              { href: "#engine", label: "核心能力" },
              { href: "#scenarios", label: "适用场景" },
              { href: "#toolbox", label: "免费工具" },
              { href: "#buyout", label: "桌面买断" },
              { href: "#faq", label: "常见问题" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="py-1.5"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="main-content">
      {/* Hero */}
      <section className="max-w-[1328px] w-full mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-7 nl-fade-up">
            <div className="flex flex-wrap items-center gap-3 text-[12.5px]">
              <span
                className="nl-mono px-2.5 py-1 rounded-[4px] font-medium"
                style={{ backgroundColor: "var(--nl-wash)", color: "var(--nl-accent)" }}
              >
                食品标签合规与印前软件 · 离线桌面版
              </span>
              <span style={{ color: "var(--nl-muted)" }}>
                依据 GB 7718 / 28050 / 2760 · 市监令 113 号
              </span>
            </div>

            <h1
              className="nl-serif text-[38px] sm:text-[50px] xl:text-[56px] font-semibold leading-[1.18] tracking-[-0.02em]"
              style={{ color: "var(--nl-text)" }}
            >
              食品标签合规审核，
              <br />
              直出印刷可用终稿。
            </h1>

            <p className="text-[15.5px] leading-relaxed max-w-[540px]" style={{ color: "var(--nl-second)" }}>
              专为食品厂法规、品控与包装设计师打造：自动核查配料表、营养成分表、零添加与禁用添加剂红线，反算实印字高防职业打假，一键生成标准矢量标签放进 AI / CorelDRAW。
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#toolbox"
                className="inline-flex items-center gap-2 px-6 h-[46px] rounded-[6px] text-[14px] font-semibold nl-press hover:opacity-90"
                style={{
                  backgroundColor: "var(--nl-button)",
                  color: "var(--nl-on-button)",
                }}
              >
                <span>免费自查食品标签</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#case"
                className="inline-flex items-center justify-center px-6 h-[46px] rounded-[6px] text-[14px] font-medium nl-press hover:opacity-85"
                style={{
                  border: "1px solid var(--nl-line)",
                  color: "var(--nl-text)",
                  backgroundColor: "transparent",
                }}
              >
                看字高实测与印前检查
              </a>
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5"
              style={{ borderTop: "1px solid var(--nl-faint)" }}
            >
              {[
                { k: "6 大现行国标", v: "按公式死算，绝不瞎猜" },
                { k: "实印字高兜底", v: "游标卡尺怎么量都过线" },
                { k: "AI / CDR 一键直连", v: "独立图层，可一步撤销" },
                { k: "一次买断永久用", v: "断网离线可用，无年费" },
              ].map((m) => (
                <div key={m.k}>
                  <div className="text-[13.5px] font-semibold" style={{ color: "var(--nl-text)" }}>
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
              { step: "01", title: "导入配方或包装刀版", tag: "本地扫描 · 0 上传" },
              { step: "02", title: "拦截六大国标红线", tag: "逐条精算 · 给出条款依据" },
              { step: "03", title: "出印前终稿或回填 AI / CDR", tag: "印刷标准 · 一步撤销" },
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
                01 / 食品标签字高与印前检查
              </span>
              <span style={{ color: "var(--nl-muted)" }}>4× 光学放大镜实测 · 防套印重影 · 印前分色</span>
            </div>
            <h2
              className="nl-serif text-[28px] sm:text-[38px] font-semibold tracking-[-0.015em]"
              style={{ color: "var(--nl-text)" }}
            >
              包装上设了 3.0mm 字号，印出来却被判字高不达标？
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
                <h3 className="text-[21px] sm:text-[24px] font-semibold tracking-tight">
                  按印刷实印字高反算，避开职业打假高发雷区。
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
                02 / 食品标签核验与印前交付
              </div>
              <h2
                className="nl-serif text-[28px] sm:text-[38px] font-semibold tracking-[-0.015em]"
                style={{ color: "var(--nl-text)" }}
              >
                不止查配料与国标错漏，直接生成印刷厂可用的标签终稿。
              </h2>
            </div>
            <span className="text-[13px]" style={{ color: "var(--nl-muted)" }}>
              100% 本机离线核算 · 无需上传配方与包装原稿
            </span>
          </div>

          <div
            className="mt-8 divide-y"
            style={{
              borderTop: "1px solid var(--nl-faint)",
              borderBottom: "1px solid var(--nl-faint)",
              borderColor: "var(--nl-faint)",
            }}
          >
            {ENGINE_CAPABILITIES.map((cap) => (
              <div
                key={cap.code}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
                style={{ borderColor: "var(--nl-faint)" }}
              >
                <span
                  className="md:col-span-2 nl-mono text-[12px] font-medium"
                  style={{ color: "var(--nl-accent)" }}
                >
                  {cap.code}
                </span>
                <h3 className="md:col-span-4 text-[17px] font-semibold tracking-tight">
                  {cap.title}
                </h3>
                <p className="md:col-span-4 text-[13.5px]" style={{ color: "var(--nl-second)" }}>
                  {cap.desc}
                </p>
                <span
                  className="md:col-span-2 md:text-right nl-mono text-[11.5px]"
                  style={{ color: "var(--nl-muted)" }}
                >
                  {cap.tag}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <NutriLintDesktopWindow onOpenDownload={() => setDownloadOpen(true)} />
          </div>
        </RevealBlock>
      </section>

      <NutriLintScenarios />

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
                03 / 在线免费试测
              </div>
              <h2
                className="nl-serif text-[28px] sm:text-[38px] font-semibold tracking-[-0.015em]"
                style={{ color: "var(--nl-text)" }}
              >
                免费食品标签自查工具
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

      {/* V1.0 Offline Buyout Licensing */}
      <section id="buyout" className="max-w-[1328px] w-full mx-auto px-6 py-16 lg:py-20 space-y-10">
        <RevealBlock>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-5">
              <div className="space-y-2.5">
                <div className="nl-mono text-[12px] tracking-[0.14em]" style={{ color: "var(--nl-accent)" }}>
                  04 / 桌面离线买断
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
                  <span>配方与原稿零上传</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <KeyRound className="w-4 h-4" />
                  <span>断网离线永久激活</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4" />
                  <span>macOS 官方签名公证</span>
                </span>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDownloadOpen(true)}
                  className="inline-flex items-center gap-2 px-5 h-[44px] rounded-[6px] text-[13.5px] font-semibold cursor-pointer nl-press"
                  style={{ backgroundColor: "var(--nl-button)", color: "var(--nl-on-button)" }}
                >
                  <span>下载桌面安装包</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="inline-flex items-center gap-2 px-4 h-[44px] rounded-[6px] text-[13px] font-medium cursor-pointer"
                  style={{ border: "1px solid var(--nl-line)", color: "var(--nl-text)" }}
                >
                  查看隐私与断网说明
                </button>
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
                  <span className="col-span-4 nl-mono tracking-[0.1em]">版本</span>
                  <span className="col-span-5">核心能力与交付范围</span>
                  <span className="col-span-3 text-right">透明价格</span>
                </div>

                <div className="divide-y" style={{ borderColor: "var(--nl-faint)" }}>
                  {[
                    {
                      plan: "免费预检体验",
                      scope: "六大国标核验 · 实心字高反算 · 红线快筛（内置示例配方）",
                      mode: "¥0 · 免费使用",
                      featured: false,
                    },
                    {
                      plan: "V1.0 桌面离线买断版",
                      scope: "全标签印前终稿 · AI/CDR 一键回填 · 多口味批量出稿 · 含 2 台设备与 1 年国标更新",
                      mode: "¥399 一次买断",
                      featured: true,
                    },
                    {
                      plan: "包装工作室 / 企业多机",
                      scope: "5 席位起 · 统一印前模板 · 工作流对接 · 支持对公合同与增值税专票",
                      mode: "¥1,680 / 年起",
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

      {/* AI Workspace Integration (MCP & CLI) */}
      <section className="max-w-[1328px] w-full mx-auto px-6 pb-12">
        <details
          id="agent"
          open
          className="rounded-[10px] overflow-hidden"
          style={{
            backgroundColor: "var(--nl-panel)",
            border: "1px solid var(--nl-faint)",
          }}
        >
          <summary
            className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer list-none select-none text-[13.5px]"
            style={{ color: "var(--nl-second)" }}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="nl-mono text-[11px] px-2.5 py-0.5 rounded-[4px] font-medium"
                style={{ backgroundColor: "var(--nl-wash)", color: "var(--nl-accent)" }}
              >
                接入你常用的 AI 工具
              </span>
              <span>支持接入 WorkBuddy、Codex、Claude、Cursor（MCP / CLI），不用换软件，复用原有配方表直接出标签</span>
            </div>
            <span className="nl-mono text-[11.5px]" style={{ color: "var(--nl-muted)" }}>
              收起 / 展开
            </span>
          </summary>

          <div
            className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            style={{ borderTop: "1px solid var(--nl-faint)" }}
          >
            <div className="lg:col-span-5 space-y-4">
              <div className="nl-mono text-[12px] tracking-[0.14em]" style={{ color: "var(--nl-accent)" }}>
                免切换环境 · 复用现有配方与刀版
              </div>
              <h3 className="nl-serif text-[24px] sm:text-[28px] font-semibold leading-snug">
                接入 WorkBuddy / Codex，直接拿手头配方表出标签终稿。
              </h3>
              <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
                {currentAgent.caption}
              </p>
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
        </details>
      </section>

      <NutriLintFaq />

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
            <h2 className="nl-serif text-[26px] sm:text-[34px] font-semibold tracking-[-0.015em]">
              食品包装发印前，先用食标尺把关国标与字高。
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDownloadOpen(true)}
              className="inline-flex items-center gap-2 px-6 h-[46px] rounded-[6px] text-[14px] font-semibold cursor-pointer nl-press hover:opacity-90"
              style={{
                backgroundColor: "var(--nl-button)",
                color: "var(--nl-on-button)",
              }}
            >
              <span>下载桌面离线版</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#toolbox"
              className="inline-flex items-center justify-center px-5 h-[46px] rounded-[6px] text-[14px] font-medium hover:opacity-85"
              style={{
                border: "1px solid var(--nl-line)",
                color: "var(--nl-text)",
              }}
            >
              在线免费试测
            </a>
          </div>
        </div>
      </section>
      </main>

      <footer className="max-w-[1328px] w-full mx-auto px-6 pb-10">
        <div
          className="pt-5 flex flex-wrap items-center justify-between gap-4 text-[12px]"
          style={{
            borderTop: "1px solid var(--nl-faint)",
            color: "var(--nl-muted)",
          }}
        >
          <span className="nl-mono tracking-[0.06em]">
            食标尺 NUTRILINT · v1.0.0 · 已同步 2026 六大现行国标 · macOS 13+ / Windows 10+
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#case" className="hover:opacity-80">
              光学卡尺
            </a>
            <a href="#engine" className="hover:opacity-80">
              核心能力
            </a>
            <a href="#scenarios" className="hover:opacity-80">
              适用场景
            </a>
            <a href="#toolbox" className="hover:opacity-80">
              免费工具
            </a>
            <a href="#buyout" className="hover:opacity-80">
              桌面买断
            </a>
            <a href="#faq" className="hover:opacity-80">
              常见问题
            </a>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="hover:opacity-80 cursor-pointer"
            >
              隐私与断网说明
            </button>
          </div>
        </div>
      </footer>

      <NutriLintDownloadModal open={downloadOpen} onClose={() => setDownloadOpen(false)} />
      <NutriLintPrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}
