import React, { useMemo, useState } from "react";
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
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  Crosshair,
  FileCheck2,
  Lock,
  Ruler,
  ScanSearch,
  ShieldCheck,
  Ticket,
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

const APP_BASE = (import.meta.env.VITE_APP_URL ?? "").replace(/\/+$/, "");
const appHref = (path: string) => `${APP_BASE}${path}`;

const BANNED_121 = ["监制", "总经销", "经销", "推广", "荣誉出品", "出品", "品牌运营商"];
const ZERO_ADD = ["零添加", "0添加", "不添加", "无添加", "未添加"];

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
  return {
    safe: hits.length === 0,
    hit_count: hits.length,
    hits,
    detected_allergens: text.includes("酪蛋白酸钠") ? ["乳及乳制品（包括乳糖）"] : [],
  };
}

export function HomePage() {
  const [activeTool, setActiveTool] = useState<"none" | "caliper" | "screener">("none");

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

  const handleImportToStudio = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("nutrilint_quick_screen_text", screenInput);
      window.location.href = appHref("/studio");
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--nl-bg)", color: "var(--nl-text)" }}
    >
      <header
        className="sticky top-0 z-30 backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--nl-bg) 92%, transparent)",
          borderBottom: "1px solid var(--nl-faint)",
        }}
      >
        <div className="max-w-[1328px] mx-auto px-4 sm:px-6 h-[72px] sm:h-[80px] flex items-center justify-between gap-2 sm:gap-6">
          <a href="/" className="flex items-center gap-2 sm:gap-3 shrink-0">
            <BrandSeal size={36} />
            <div className="flex items-baseline gap-2.5">
              <span className="text-[19px] font-bold tracking-tight" style={{ color: "var(--nl-text)" }}>
                食标尺
              </span>
              <span
                className="hidden sm:inline nl-mono text-[11px] tracking-[0.14em]"
                style={{ color: "var(--nl-muted)" }}
              >
                NUTRILINT
              </span>
            </div>
          </a>

          <nav
            className="hidden md:flex items-center gap-9 text-[14px] font-medium"
            style={{ color: "var(--nl-second)" }}
          >
            <a href="#case" className="hover:opacity-80 transition-opacity">
              校样案例
            </a>
            <a href="#toolbox" className="hover:opacity-80 transition-opacity">
              免费工具
            </a>
            <a href="#pricing" className="hover:opacity-80 transition-opacity">
              按款定价
            </a>
          </nav>

          <div className="flex items-center gap-1 sm:gap-5 min-w-0">
            <ThemeToggle />
            <a
              href={appHref("/login")}
              className="px-2 text-[14px] font-medium hover:opacity-80 transition-opacity"
              style={{ color: "var(--nl-second)" }}
            >
              登录
            </a>
            <a
              href={appHref("/studio")}
              className="inline-flex items-center gap-2 px-3 sm:px-5 h-[44px] rounded-[6px] text-[14px] font-semibold nl-press hover:opacity-90 shrink-0"
              style={{
                backgroundColor: "var(--nl-button)",
                color: "var(--nl-on-button)",
              }}
            >
              <span>打开工作台</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      <section className="max-w-[1328px] w-full mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-8 nl-fade-up">
            <div className="flex items-center gap-4 text-[13px]">
              <span className="nl-mono tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
                NL / 01
              </span>
              <span style={{ color: "var(--nl-muted)" }}>食品包材印前预检</span>
            </div>

            <h1
              className="nl-serif text-[46px] sm:text-[62px] xl:text-[70px] font-semibold leading-[1.16] tracking-[-0.02em]"
              style={{ color: "var(--nl-text)" }}
            >
              发印之前，
              <br />
              看清每一毫米。
            </h1>

            <p className="text-[17px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
              本地预检，把问题标在原稿上。
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href={appHref("/studio")}
                className="inline-flex items-center gap-2 px-6 h-[46px] rounded-[6px] text-[14px] font-semibold nl-press hover:opacity-90"
                style={{
                  backgroundColor: "var(--nl-button)",
                  color: "var(--nl-on-button)",
                }}
              >
                <span>免费预检一款</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={appHref("/studio?mode=copilot")}
                className="inline-flex items-center justify-center px-6 h-[46px] rounded-[6px] text-[14px] font-medium nl-press hover:opacity-85"
                style={{
                  border: "1px solid var(--nl-line)",
                  color: "var(--nl-text)",
                  backgroundColor: "transparent",
                }}
              >
                查看小窗助手模式
              </a>
            </div>

            <div className="flex items-center gap-7 pt-4 text-[13px]" style={{ color: "var(--nl-muted)" }}>
              <span className="inline-flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span>原稿不上传</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Crosshair className="w-4 h-4" />
                <span>标明每一处必改</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <PackagingDielineCard />
          </div>
        </div>
      </section>

      <section className="max-w-[1328px] w-full mx-auto px-6 pb-14">
        <div
          className="rounded-[10px] p-6 sm:p-7 grid grid-cols-1 md:grid-cols-3 gap-6"
          style={{
            backgroundColor: "var(--nl-panel)",
            border: "1px solid var(--nl-faint)",
          }}
        >
          {[
            {
              step: "01",
              title: "导入你的标签",
              desc: "填品名和配料表，或传局部照片自动识字；原稿留在本地不上传。",
            },
            {
              step: "02",
              title: "逐项改掉必改红线",
              desc: "自动查出实印字高不够、禁用添加剂、违禁宣称与委托方标示问题，支持一键补正字高。",
            },
            {
              step: "03",
              title: "拿到 3 样成品直接开工",
              desc: "免费导出《合规体检报告 PDF》，按需生成可印刷 PDF/EPS 终稿，或发微信让甲方签字确认。",
            },
          ].map((item) => (
            <div key={item.step} className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="nl-mono text-[12px] font-semibold px-2 py-0.5 rounded-[4px]"
                  style={{ backgroundColor: "var(--nl-wash)", color: "var(--nl-accent)" }}
                >
                  第 {item.step} 步
                </span>
                <h2 className="text-[16px] font-semibold">{item.title}</h2>
              </div>
              <p className="text-[13px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-[1328px] w-full mx-auto px-6">
        <div className="h-px w-full" style={{ backgroundColor: "var(--nl-faint)" }} />
      </div>

      <section id="case" className="max-w-[1328px] w-full mx-auto px-6 py-14 lg:py-16 space-y-8">
        <div className="space-y-3">
          <div className="flex items-center gap-4 text-[13px]">
            <span className="nl-mono tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
              CASE 01
            </span>
            <span style={{ color: "var(--nl-muted)" }}>真实读数 / 示例校样</span>
          </div>
          <h2
            className="nl-serif text-[32px] sm:text-[42px] font-semibold tracking-[-0.015em]"
            style={{ color: "var(--nl-text)" }}
          >
            这 0.82 mm，肉眼很容易错过。
          </h2>
        </div>

        <div
          className="rounded-[10px] p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          style={{
            backgroundColor: "var(--nl-panel)",
            border: "1px solid var(--nl-faint)",
          }}
        >
          <div
            className="lg:col-span-6 rounded-[6px] p-6 sm:p-8"
            style={{
              backgroundColor: "var(--nl-paper)",
              color: "var(--nl-paper-ink)",
            }}
          >
            <div className="h-px w-full mb-6" style={{ backgroundColor: "var(--nl-paper-rule)" }} />
            <div className="grid grid-cols-2 items-end">
              <div className="pr-6 space-y-5" style={{ borderRight: "1px solid var(--nl-paper-rule)" }}>
                <div className="h-[132px] flex items-end justify-start">
                  <div className="w-full pb-1" style={{ borderBottom: "1.5px solid var(--nl-ink-red)" }}>
                    <span className="nl-serif text-[74px] sm:text-[84px] leading-none font-semibold block">
                      净
                    </span>
                  </div>
                </div>
                <div className="nl-mono text-[13px]" style={{ color: "var(--nl-paper-sub)" }}>
                  01 原稿
                </div>
              </div>

              <div className="pl-6 space-y-5">
                <div className="h-[132px] flex items-end justify-start">
                  <div className="w-full pb-1" style={{ borderBottom: "1.5px solid var(--nl-ink-red)" }}>
                    <span className="nl-serif text-[104px] sm:text-[116px] leading-none font-semibold block">
                      净
                    </span>
                  </div>
                </div>
                <div className="nl-mono text-[13px]" style={{ color: "var(--nl-paper-sub)" }}>
                  02 建议校样
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 px-3 sm:px-6 py-4 flex flex-col justify-between gap-10">
            <div className="space-y-4">
              <h3 className="text-[24px] sm:text-[26px] font-semibold tracking-tight">
                同一基线，比较实印高度。
              </h3>
              <div
                className="inline-flex items-center gap-2.5 nl-mono text-[20px] font-medium"
                style={{ color: "var(--nl-accent)" }}
              >
                <Ruler className="w-5 h-5" />
                <span>Δ 0.82 mm</span>
              </div>
            </div>

            <div className="pt-6 grid grid-cols-2 gap-6" style={{ borderTop: "1px solid var(--nl-faint)" }}>
              <div>
                <div className="nl-mono text-[28px] sm:text-[32px] font-medium" style={{ color: "var(--nl-accent)" }}>
                  2.18 mm
                </div>
                <div className="text-[13px] mt-1" style={{ color: "var(--nl-muted)" }}>
                  当前实印
                </div>
              </div>
              <div>
                <div className="nl-mono text-[28px] sm:text-[32px] font-medium" style={{ color: "var(--nl-text)" }}>
                  3.00 mm
                </div>
                <div className="text-[13px] mt-1" style={{ color: "var(--nl-muted)" }}>
                  本例目标
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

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
            <h2
              className="nl-serif text-[34px] sm:text-[42px] font-semibold tracking-[-0.015em]"
              style={{ color: "var(--nl-text)" }}
            >
              免费印前工具
            </h2>
            <span className="text-[12px]" style={{ color: "var(--nl-muted)" }}>
              ● 本机离线计算 · 原稿不上传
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
                    TARGET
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
                    <span>6</span>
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
                  <h3 className="text-[22px] font-semibold">标签用词快筛</h3>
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
                  <div className="text-[12px] font-bold">营养成分表</div>
                  <div className="h-px w-full" style={{ backgroundColor: "var(--nl-paper-rule)" }} />
                  <div
                    className="h-4 w-[76%] rounded-[2px] flex items-center px-1.5"
                    style={{ backgroundColor: "#F3C7BE" }}
                  >
                    <div className="h-1 w-[62%] rounded-full" style={{ backgroundColor: "#963E2B" }} />
                  </div>
                  <div className="h-1.5 w-[88%] rounded-full bg-[#D1D5DB]" />
                  <div className="h-1.5 w-[64%] rounded-full bg-[#D1D5DB]" />
                </div>
                <div className="flex justify-end pt-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{
                      border: "2px solid var(--nl-seal)",
                      color: "var(--nl-seal)",
                    }}
                  >
                    <span className="nl-mono text-sm font-bold leading-none">+</span>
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
                  <span className="text-[15px] font-semibold">违禁词与委托标示快筛</span>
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
                    <span>未检出 12.1 违禁称谓与 GB 7718 零添加红线词。</span>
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
                            命中违禁词「{h.term}」— {h.category}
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

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleImportToStudio}
                  className="inline-flex items-center gap-2 px-5 h-[42px] rounded-[6px] text-[13px] font-semibold cursor-pointer nl-press hover:opacity-90"
                  style={{
                    backgroundColor: "var(--nl-button)",
                    color: "var(--nl-on-button)",
                  }}
                >
                  <span>带入工作台深度核验</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </MotionCollapse>
        </div>
      </section>

      <section id="pricing" className="max-w-[1328px] w-full mx-auto px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-3">
              <div className="nl-mono text-[12px] tracking-[0.14em]" style={{ color: "var(--nl-accent)" }}>
                03 / SIGN-OFF
              </div>
              <h2
                className="nl-serif text-[36px] sm:text-[42px] font-semibold tracking-[-0.015em]"
                style={{ color: "var(--nl-text)" }}
              >
                签发按需选。
              </h2>
            </div>

            <div className="flex items-center gap-6 text-[13px]" style={{ color: "var(--nl-muted)" }}>
              <span className="inline-flex items-center gap-2">
                <Ticket className="w-4 h-4" />
                <span>按款交付</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <FileCheck2 className="w-4 h-4" />
                <span>签收存证</span>
              </span>
            </div>

            <div className="pt-2 flex flex-wrap gap-4 text-[13px]">
              <a
                href={appHref("/approve/demo-cookie-2026")}
                className="underline underline-offset-4 hover:opacity-80"
                style={{ color: "var(--nl-second)" }}
              >
                预览微信电子签收页 →
              </a>
              <a
                href={appHref("/verify/NL26CERT0001")}
                className="underline underline-offset-4 hover:opacity-80"
                style={{ color: "var(--nl-muted)" }}
              >
                签收存证查验 →
              </a>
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
                <span className="col-span-4 nl-mono tracking-[0.1em]">PLAN</span>
                <span className="col-span-5">适用范围</span>
                <span className="col-span-3 text-right">价格</span>
              </div>

              <div className="divide-y" style={{ borderColor: "var(--nl-faint)" }}>
                {[
                  { plan: "免费预检", scope: "查看样稿与检验结果", price: "¥0", featured: false },
                  { plan: "单款签发", scope: "一款终稿与签收存证", price: "¥69", featured: true },
                  { plan: "五款套餐", scope: "五款签发额度，可分次使用", price: "¥199", featured: false },
                  { plan: "工作室年卡", scope: "连续审校与批量输出", price: "¥599 / 年", featured: false },
                ].map((row) => (
                  <div
                    key={row.plan}
                    className={`grid grid-cols-12 items-center px-4 py-5 relative ${row.featured ? "rounded-[6px] my-1" : ""}`}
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
                    <span className="col-span-4 text-[16px] font-semibold">{row.plan}</span>
                    <span className="col-span-5 text-[14px]" style={{ color: "var(--nl-second)" }}>
                      {row.scope}
                    </span>
                    <span
                      className="col-span-3 text-right nl-mono text-[18px] font-medium"
                      style={{ color: row.featured ? "var(--nl-accent)" : "var(--nl-text)" }}
                    >
                      {row.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1328px] w-full mx-auto px-6 pb-16">
        <div
          className="rounded-[10px] px-7 py-8 sm:px-10 sm:py-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          style={{
            backgroundColor: "var(--nl-panel)",
            border: "1px solid var(--nl-faint)",
          }}
        >
          <h2 className="nl-serif text-[28px] sm:text-[36px] font-semibold tracking-[-0.015em]">
            开工之前，先过一尺。
          </h2>
          <a
            href={appHref("/studio")}
            className="inline-flex items-center gap-2 px-6 h-[46px] rounded-[6px] text-[14px] font-semibold shrink-0 transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--nl-button)",
              color: "var(--nl-on-button)",
            }}
          >
            <span>免费预检一款</span>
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
          <span className="nl-mono tracking-[0.12em]">ED. 10 / 02</span>
          <div className="flex flex-wrap items-center gap-6">
            <a href={appHref("/studio")} className="hover:opacity-80">
              印前工作台
            </a>
            <a href={appHref("/studio?mode=copilot")} className="hover:opacity-80">
              桌面副驾
            </a>
            <a href={appHref("/approve/demo-cookie-2026")} className="hover:opacity-80">
              微信签收演示
            </a>
            <a href={appHref("/verify/NL26CERT0001")} className="hover:opacity-80">
              存证查验
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
