import { releaseSignup } from "../lib/releaseSignup";
import { CONTACT_INFO, HAS_DIRECT_CONTACT } from "../lib/contactInfo";
import {
  BUYOUT_URL,
  HAS_LIVE_DOWNLOADS,
  RELEASE_ARTIFACTS,
  RELEASE_VERSION,
} from "../lib/releaseConfig";
import React, { useState, useEffect, useRef } from "react";
import { ArrowRight, Check, CheckCircle2, Copy, Download, KeyRound, Lock, X } from "lucide-react";
import {
  EditorialHairline,
  MotionCollapse,
  MotionModal,
  useInViewport,
  useReducedMotion,
} from "./MotionPrimitives";
import { RevealBlock } from "./NutriLintShowcase";
import { getNextAutoIndex } from "../lib/motionMath";

const SCENARIOS = [
  {
    id: "qa",
    tab: "食品厂品控",
    kicker: "发印前复核",
    title: "发印前列出待复核条目",
    desc: "导入配方表或包装刀版，逐条核查 GB 7718-2025、GB 28050-2025、GB 2760-2024、市监令 113 号相关要求与致敏原标注，每条结论附对应条款。",
    metrics: [
      { label: "单款核查", value: "单屏编译 · 约 3 分钟" },
      { label: "覆盖标准", value: "6 项现行标准与规定" },
      { label: "数据处理", value: "本机离线，零上传" },
    ],
  },
  {
    id: "designer",
    tab: "包装设计师",
    kicker: "印前排版",
    title: "算好字高(mm)，放进独立图层",
    desc: "按确定性规则引擎反算字体实心系数，处理纯黑单色与白墨铺底，确认后写入当前打开的 Illustrator 或 Windows 版 CorelDRAW 独立图层，不改动原刀线。",
    metrics: [
      { label: "系列出稿", value: "支持多口味批量生成" },
      { label: "设计软件", value: "AI · Win CDR (X7–2026)" },
      { label: "导出格式", value: "PDF/X-1a · EPS" },
    ],
  },
  {
    id: "oem",
    tab: "代工与品牌",
    kicker: "委托生产",
    title: "统一委托方与受托方标示",
    desc: "按市监令 113 号核对委托双方名称、地址、SC 编号与紧邻排版，减少贴牌产品因历史模板导致的返工。",
    metrics: [
      { label: "称谓检查", value: "核对监制、总经销等用语" },
      { label: "企业采购", value: "支持合同、专票与多席位" },
      { label: "授权方式", value: "V1.0 离线买断制，按需选配" },
    ],
  },
] as const;

const FAQS = [
  {
    q: "断网可以用吗？配方和原稿会上传吗？",
    a: "可以。桌面版在本地完成所有计算，配方、检测数据与刀版原稿零上传，离线激活码也在本机校验。",
  },
  {
    q: "为什么字框设为 3.0 mm，实际印出来的字会变矮？",
    a: "设计软件显示的是字框高度，不是油墨落纸后的实际高度。不同字体的字面率差异很大，标称 3.0 mm 实印有时只有 2.18 mm。工具会按字体轮廓系数反算字号，并预留 3% 余量。",
  },
  {
    q: "支持哪些版本的 Illustrator 和 CorelDRAW？",
    a: "支持 macOS / Windows 上的 Adobe Illustrator（CC 2019 及以上），以及 Windows 版 CorelDRAW（X7–2026）。不装设计软件也可以直接导出 PDF/X-1a 与 EPS 文件。",
  },
  {
    q: "导出的文件可以直接发给印刷厂吗？",
    a: "按常见印前规范生成（思源黑体、小字 K=100% 单黑、可选白墨铺底与条码静区），正式上机前仍建议由印厂做常规印前检查并打样确认。",
  },
  {
    q: "标准更新后还能升级规则库吗？",
    a: "V1.0 离线买断版包含当前覆盖的六项标准与规定，并附 1 年规则库更新和小版本升级；满 1 年后当前版本可继续离线使用。",
  },
  {
    q: "能装几台电脑？企业可以走对公和开票吗？",
    a: "工作室 V1.0 离线买断版（¥499）为单机永久离线授权，兼容 macOS 13+ 与 Windows 10/11（另备 ¥69/¥199 按次体验包，自签发起 180 天内有效）。企业多席位 V1.0 买断版（¥1,699）支持对公转账、签订合同与开具增值税专用发票。",
  },
] as const;

interface WorkbenchSku {
  id: string;
  listLabel: string;
  statusTag: string;
  passed: boolean;
  productTitle: string;
  heightBadge: string;
  ingredientLead: string;
  ingredientHighlight: string;
  ingredientTail: string;
  energy: string;
  protein: string;
  netWeight: string;
  layerName: string;
  summaryTag: string;
  findings: ReadonlyArray<{
    kind: "block" | "ok";
    title: string;
    detail: string;
  }>;
  exportLabel: string;
}

const WORKBENCH_SKUS: readonly WorkbenchSku[] = [
  {
    id: "sku-01",
    listLabel: "01 原味黄油曲奇 · 250g",
    statusTag: "2 处必改",
    passed: false,
    productTitle: "黄油曲奇饼干",
    heightBadge: "实印 2.18 mm ✕",
    ingredientLead: "小麦粉、稀奶油、白砂糖、",
    ingredientHighlight: "脱氢乙酸钠（GB 2760 禁用）",
    ingredientTail: "、食用盐 · XX公司 监制",
    energy: "2140 kJ / 25%",
    protein: "6.8 g / 11%",
    netWeight: "250 g (标称 3.0 mm)",
    layerName: "NL_Proof_250g · 已拦截",
    summaryTag: "2 必改 · 硬阻断",
    findings: [
      {
        kind: "block",
        title: "✕ 市监令 113 号 · 违禁称谓「监制」",
        detail: "须删除称谓，紧邻同等清晰标示「委托方 / 受托方」",
      },
      {
        kind: "block",
        title: "✕ GB 2760-2024 · 烘焙禁用脱氢乙酸钠",
        detail: "糕点/饼干类别已删除，请移除或核查原料带入",
      },
      {
        kind: "ok",
        title: "✓ 字高(mm)与营养表修约已预算",
        detail: "建议字号 12.11 pt，实印可达 3.09 mm",
      },
    ],
    exportLabel: "未通过国标校验 · 已硬阻断正式印前 PDF/X-1a 导出",
  },
  {
    id: "sku-02",
    listLabel: "02 海盐芝士曲奇 · 250g",
    statusTag: "1 处必改",
    passed: false,
    productTitle: "海盐芝士曲奇饼干",
    heightBadge: "实印 3.09 mm ✓",
    ingredientLead: "小麦粉、干酪粉、食用海盐、",
    ingredientHighlight: "酪蛋白酸钠（未加粗致敏原）",
    ingredientTail: "、白砂糖",
    energy: "2095 kJ / 25%",
    protein: "7.4 g / 12%",
    netWeight: "250 g (12.11 pt)",
    layerName: "NL_Cheese_250g · 已拦截",
    summaryTag: "1 必改 · 硬阻断",
    findings: [
      {
        kind: "block",
        title: "✕ GB 7718-2025 · 隐蔽致敏原未加粗提示",
        detail: "「酪蛋白酸钠」属乳制品，须在配料表或紧邻处加粗标示",
      },
      {
        kind: "ok",
        title: "✓ GB 28050-2025 · 钠与能量 NRV% 核验通过",
        detail: "修约间隔与“0”界限值已按现行国标校验",
      },
      {
        kind: "ok",
        title: "✓ 生产日期实印字高 3.09 mm 达标",
        detail: "含 +3% 印前余量 · 思源黑体 K100 单色印",
      },
    ],
    exportLabel: "致敏原未补全 · 已硬阻断正式印前 PDF/X-1a 导出",
  },
  {
    id: "sku-03",
    listLabel: "03 可可榛子曲奇 · 220g",
    statusTag: "已通过",
    passed: true,
    productTitle: "可可榛子曲奇饼干",
    heightBadge: "实印 3.09 mm ✓",
    ingredientLead: "小麦粉、可可粉、",
    ingredientHighlight: "榛子仁（含坚果，已加粗）",
    ingredientTail: "、稀奶油、白砂糖",
    energy: "2180 kJ / 26%",
    protein: "7.9 g / 13%",
    netWeight: "220 g (12.11 pt)",
    layerName: "NL_Cocoa_220g · 可放行",
    summaryTag: "0 必改 · 全项通过",
    findings: [
      {
        kind: "ok",
        title: "✓ GB 7718-2025 / 市监令 113 号全项通过",
        detail: "委托方与受托方信息、SC 编号及致敏原标注规范",
      },
      {
        kind: "ok",
        title: "✓ GB 2760-2024 / GB 28050-2025 核验通过",
        detail: "无烘焙禁用添加剂，营养成分表数值修约无误",
      },
      {
        kind: "ok",
        title: "✓ 印前物理精度达标（K100 纯黑单色）",
        detail: "净含量 3.09 mm · 正文 2.06 mm · 防重影就绪",
      },
    ],
    exportLabel: "国标全项通过 · 已放行正式印前 PDF/X-1a / EPS",
  },
  {
    id: "sku-04",
    listLabel: "04 抹茶杏仁曲奇 · 200g",
    statusTag: "已通过",
    passed: true,
    productTitle: "抹茶杏仁曲奇饼干",
    heightBadge: "实印 3.09 mm ✓",
    ingredientLead: "小麦粉、抹茶粉、",
    ingredientHighlight: "巴旦木仁（含坚果，已加粗）",
    ingredientTail: "、无水奶油、白砂糖",
    energy: "2050 kJ / 24%",
    protein: "7.2 g / 12%",
    netWeight: "200 g (12.11 pt)",
    layerName: "NL_Matcha_200g · 可放行",
    summaryTag: "0 必改 · 全项通过",
    findings: [
      {
        kind: "ok",
        title: "✓ GB 7718-2025 净含量与字符高度达标",
        detail: "反算字号 12.11 pt，印前冗余 +3% 达标",
      },
      {
        kind: "ok",
        title: "✓ 隐蔽致敏原（麸质、乳、坚果）全部加粗",
        detail: "已生成带 SHA-256 指纹的签字确认单 PDF",
      },
      {
        kind: "ok",
        title: "✓ AI / Win CDR 独立矢量图层已就绪",
        detail: "原包装刀线无损保留 · 支持 Ctrl+Z 一步撤销",
      },
    ],
    exportLabel: "国标全项通过 · 已放行正式印前 PDF/X-1a / EPS",
  },
];

// Show BLOCK -> PASS immediately on first auto transition for maximum narrative clarity
const AUTO_SKU_SEQUENCE = [0, 2, 1, 3] as const;
const WORKBENCH_CYCLE_MS = 4500;

export const NutriLintDesktopWindow: React.FC<{ onOpenDownload: () => void }> = ({
  onOpenDownload,
}) => {
  const [seqPos, setSeqPos] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [scanTick, setScanTick] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInViewport(containerRef, { threshold: 0.22 });
  const reduced = useReducedMotion();

  const runningAuto = autoPlay && inView && !hovered && !reduced;

  useEffect(() => {
    if (!runningAuto) return;
    const timer = window.setTimeout(() => {
      const nextPos = getNextAutoIndex(seqPos, AUTO_SKU_SEQUENCE.length);
      setSeqPos(nextPos);
      setSelectedIdx(AUTO_SKU_SEQUENCE[nextPos]!);
      setScanTick((t) => t + 1);
    }, WORKBENCH_CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [runningAuto, seqPos]);

  const sku = WORKBENCH_SKUS[selectedIdx] ?? WORKBENCH_SKUS[0]!;

  const handleSelectSku = (idx: number) => {
    setAutoPlay(false);
    setSelectedIdx(idx);
    setScanTick((t) => t + 1);
  };

  return (
    <div ref={containerRef} className="space-y-4">
      <div
        className="rounded-[12px] overflow-hidden"
        style={{
          backgroundColor: "#14161A",
          color: "#F3F4F6",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 28px 64px -24px rgba(0,0,0,0.48)",
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        role="region"
        aria-label="食标尺桌面客户端单屏编译工作台实时演示"
      >
        {/* Window chrome */}
        <div
          className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 nl-mono text-[11px]"
          style={{
            backgroundColor: "#0D0F13",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            color: "#9AA4B6",
          }}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
            </span>
            <span className="text-[#E5E7EB]">食标尺 NutriLint v1.0</span>
            <span className="hidden sm:inline opacity-60">— 单屏编译 · 确定性规则引擎</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-[10.5px] text-[#C6C9CE]">
              {runningAuto ? "自动巡检演示中 · 点击左侧 SKU 可接管" : "手动检视模式"}
            </span>
            <span style={{ color: "#9BC8BA" }}>本机离线 · 零上传</span>
          </div>
        </div>

        {/* Three-pane studio shell */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          {/* Left pane: Interactive SKU & Recipe List */}
          <div className="lg:col-span-3 p-4 space-y-3 flex flex-col justify-between" style={{ backgroundColor: "#111317" }}>
            <div className="space-y-3">
              <div className="flex items-center justify-between nl-mono text-[10px] tracking-[0.08em] text-[#8B95A7]">
                <span>配方与系列 SKU</span>
                <span>点击切换</span>
              </div>
              <div className="space-y-1.5 text-[12px]" role="group" aria-label="选择演示 SKU">
                {WORKBENCH_SKUS.map((item, idx) => {
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectSku(idx)}
                      className="w-full px-2.5 py-2.5 rounded-[6px] flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active
                          ? item.passed
                            ? "rgba(155,200,186,0.14)"
                            : "rgba(255,137,110,0.14)"
                          : "rgba(255,255,255,0.025)",
                        border: active
                          ? item.passed
                            ? "1px solid rgba(155,200,186,0.42)"
                            : "1px solid rgba(255,137,110,0.42)"
                          : "1px solid transparent",
                      }}
                    >
                      <span className="truncate text-[#E5E7EB]">{item.listLabel}</span>
                      <span
                        className="nl-mono text-[10px] shrink-0"
                        style={{ color: item.passed ? "#9BC8BA" : "#FFB09C" }}
                      >
                        {item.statusTag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between nl-mono text-[10px] text-[#8B95A7]">
                <span>导出门禁</span>
                <span style={{ color: sku.passed ? "#9BC8BA" : "#FFB09C" }}>
                  {sku.passed ? "已放行" : "硬阻断"}
                </span>
              </div>
              <div className="nl-tour-bar" style={{ background: "rgba(255,255,255,0.08)" }}>
                {runningAuto && (
                  <div
                    key={`wb-prog-${scanTick}`}
                    className={`nl-tour-bar-fill ${sku.passed ? "is-ok" : ""}`}
                    style={{ "--nl-tour-ms": `${WORKBENCH_CYCLE_MS}ms` } as React.CSSProperties}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Center pane: Physical Proof Paper with Optical Scanline */}
          <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col justify-between gap-4 min-h-[268px]" style={{ backgroundColor: "#17191E" }}>
            <div className="flex items-center justify-between nl-mono text-[10px] tracking-[0.08em] text-[#8B95A7]">
              <span>印前矢量校样（单屏编译）</span>
              <span className="text-[#9BC8BA]">K=100% 纯黑 · 思源黑体</span>
            </div>
            <div
              className="rounded-[6px] p-4 space-y-2.5 text-[#202226] relative overflow-hidden"
              style={{
                backgroundColor: "#FAFAFB",
                border: `1.5px solid ${sku.passed ? "#376453" : "#AA3E2D"}`,
                transition: "border-color 260ms ease",
              }}
            >
              {!reduced && inView && (
                <div
                  key={`wb-beam-${scanTick}`}
                  className={`nl-laser-beam is-once ${sku.passed ? "is-ok" : "is-fail"}`}
                  aria-hidden="true"
                />
              )}
              <div key={sku.id} className="space-y-2.5 nl-fade-up">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#202226] pb-1.5">
                  <span className="nl-serif text-[16px] font-bold">{sku.productTitle}</span>
                  <span
                    className="nl-mono text-[10px] px-1.5 py-0.5 rounded font-semibold shrink-0"
                    style={{
                      backgroundColor: sku.passed ? "#E6F2EE" : "#FDE8E4",
                      color: sku.passed ? "#285445" : "#963E2B",
                    }}
                  >
                    {sku.heightBadge}
                  </span>
                </div>
                <div className="text-[11px] leading-relaxed text-[#333840]">
                  <strong>配料：</strong>
                  {sku.ingredientLead}
                  <span
                    className="px-1 rounded font-medium"
                    style={{
                      backgroundColor: sku.passed ? "#E6F2EE" : "#FDE8E4",
                      color: sku.passed ? "#285445" : "#963E2B",
                    }}
                  >
                    {sku.ingredientHighlight}
                  </span>
                  {sku.ingredientTail}
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-[#D8DCE2] nl-mono text-[10px] text-[#535961]">
                  <div>
                    <div>能量</div>
                    <strong className="text-[#202226]">{sku.energy}</strong>
                  </div>
                  <div>
                    <div>蛋白质</div>
                    <strong className="text-[#202226]">{sku.protein}</strong>
                  </div>
                  <div>
                    <div>净含量</div>
                    <strong className="text-[#202226]">{sku.netWeight}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Hard-block / pass gate bar directly inside the studio */}
            <div
              key={`gate-${sku.id}`}
              className="nl-stamp-pop rounded-[6px] px-3 py-2 flex items-center justify-between gap-2 text-[11px] nl-mono"
              style={{
                backgroundColor: sku.passed ? "rgba(55, 100, 83, 0.24)" : "rgba(170, 62, 45, 0.22)",
                border: `1px solid ${sku.passed ? "rgba(155, 200, 186, 0.45)" : "rgba(255, 137, 110, 0.45)"}`,
                color: sku.passed ? "#BFE3D7" : "#FFB8A6",
              }}
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                {sku.passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="truncate">{sku.exportLabel}</span>
              </span>
              <span className="shrink-0 opacity-85">PDF/X-1a</span>
            </div>
          </div>

          {/* Right pane: Deterministic Compliance Diagnostics */}
          <div className="lg:col-span-4 p-4 space-y-2.5 min-h-[268px]" style={{ backgroundColor: "#111317" }}>
            <div className="flex items-center justify-between nl-mono text-[10px] tracking-[0.08em] text-[#8B95A7]">
              <span>六大国标逐条核验</span>
              <span style={{ color: sku.passed ? "#9BC8BA" : "#FFB09C" }}>{sku.summaryTag}</span>
            </div>
            <div key={`findings-${sku.id}`} className="space-y-2.5">
              {sku.findings.map((finding, idx) => (
                <div
                  key={finding.title}
                  className="p-2.5 rounded-[6px] text-[12px] space-y-0.5 nl-stagger-item"
                  style={
                    {
                      "--nl-stagger-index": idx,
                      backgroundColor:
                        finding.kind === "ok"
                          ? "rgba(155,200,186,0.13)"
                          : "rgba(255,137,110,0.13)",
                      color: finding.kind === "ok" ? "#9BC8BA" : "#FFB09C",
                    } as React.CSSProperties
                  }
                >
                  <div className="font-semibold">{finding.title}</div>
                  <div className="text-[11px] opacity-85">{finding.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div
        className="rounded-[10px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[12.5px]"
        style={{
          backgroundColor: "var(--nl-panel)",
          border: "1px solid var(--nl-faint)",
          color: "var(--nl-second)",
        }}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span>
            <strong style={{ color: "var(--nl-text)" }}>系统支持：</strong>Windows 10/11（支持 AI & CDR）· macOS 13+
          </span>
          <span>
            <strong style={{ color: "var(--nl-text)" }}>当前状态：</strong>v1.0 打包与公证收尾中，即将开放下载
          </span>
          <span>
            <strong style={{ color: "var(--nl-text)" }}>法规库时效：</strong>已对齐现行六大国标（含市监令 113 号）
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenDownload}
          className="inline-flex items-center gap-1.5 font-medium cursor-pointer hover:opacity-80 whitespace-nowrap"
          style={{ color: "var(--nl-accent)" }}
        >
          <span>查看桌面版进度</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const NutriLintScenarios: React.FC = () => {
  const [selected, setSelected] = useState<(typeof SCENARIOS)[number]["id"]>("qa");
  const current = SCENARIOS.find((s) => s.id === selected) ?? SCENARIOS[0];

  return (
    <section id="scenarios" className="max-w-[1328px] w-full mx-auto px-6 pb-16 lg:pb-20 space-y-6">
      <EditorialHairline />
      <RevealBlock className="pt-8 space-y-6">
        <div className="space-y-2">
          <p className="text-[12.5px]" style={{ color: "var(--nl-muted)" }}>
            适用角色
          </p>
          <h2
            className="nl-serif text-[26px] sm:text-[34px] font-semibold tracking-[-0.015em]"
            style={{ color: "var(--nl-text)" }}
          >
            适用场景
          </h2>
        </div>

        <div
          className="flex flex-wrap gap-6"
          role="tablist"
          aria-label="适用角色切换"
          style={{ borderBottom: "1px solid var(--nl-faint)" }}
        >
          {SCENARIOS.map((item) => {
            const active = item.id === selected;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(item.id)}
                className="pb-3.5 text-[14.5px] font-medium cursor-pointer transition-colors -mb-[1px] whitespace-nowrap"
                style={{
                  borderBottom: active ? "2px solid var(--nl-text)" : "2px solid transparent",
                  color: active ? "var(--nl-text)" : "var(--nl-muted)",
                }}
              >
                {item.tab}
              </button>
            );
          })}
        </div>

        <div
          key={current.id}
          role="tabpanel"
          className="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start min-h-[196px] nl-fade-up"
        >
          <div className="lg:col-span-7 space-y-3.5">
            <p className="text-[12.5px]" style={{ color: "var(--nl-muted)" }}>
              {current.kicker}
            </p>
            <h3 className="nl-serif text-[24px] sm:text-[28px] font-semibold leading-snug tracking-[-0.015em]">
              {current.title}
            </h3>
            <p className="text-[14.5px] leading-[1.75] max-w-[540px]" style={{ color: "var(--nl-second)" }}>
              {current.desc}
            </p>
          </div>

          <dl
            className="lg:col-span-5 divide-y"
            style={{
              borderTop: "1px solid var(--nl-faint)",
              borderBottom: "1px solid var(--nl-faint)",
              borderColor: "var(--nl-faint)",
            }}
          >
            {current.metrics.map((m) => (
              <div
                key={m.label}
                className="py-4 flex flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 text-[13.5px]"
                style={{ borderColor: "var(--nl-faint)" }}
              >
                <dt style={{ color: "var(--nl-muted)" }}>{m.label}</dt>
                <dd className="font-medium sm:text-right" style={{ color: "var(--nl-text)" }}>{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </RevealBlock>
    </section>
  );
};

export const NutriLintFaq: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <section id="faq" className="max-w-[1328px] w-full mx-auto px-6 pb-16 space-y-6">
      <EditorialHairline />
      <RevealBlock className="pt-8 space-y-6">
        <div className="space-y-2">
          <div className="nl-mono text-[12.5px] tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
            05 / 常见问题
          </div>
          <h2
            className="nl-serif text-[28px] sm:text-[36px] font-semibold tracking-[-0.015em]"
            style={{ color: "var(--nl-text)" }}
          >
            购买和使用前最常问的 6 个问题
          </h2>
        </div>

        <div className="grid gap-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <article
                key={item.q}
                className="rounded-[10px] overflow-hidden transition-colors duration-200"
                style={{
                  backgroundColor: "var(--nl-panel)",
                  border: isOpen ? "1px solid var(--nl-line)" : "1px solid var(--nl-faint)",
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-[15px] font-semibold cursor-pointer"
                  style={{ color: "var(--nl-text)" }}
                >
                  <span>{item.q}</span>
                  <span
                    className="nl-mono text-[18px] shrink-0 transition-transform duration-200"
                    style={{
                      color: "var(--nl-accent)",
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                <MotionCollapse open={isOpen}>
                  <p
                    className="px-5 pb-4 text-[14px] leading-relaxed"
                    style={{ color: "var(--nl-second)" }}
                  >
                    {item.a}
                  </p>
                </MotionCollapse>
              </article>
            );
          })}
        </div>
      </RevealBlock>
    </section>
  );
};

export const NutriLintDownloadModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const [selectedId, setSelectedId] = useState<(typeof RELEASE_ARTIFACTS)[number]["id"]>("mac-arm64");
  const [copied, setCopied] = useState(false);

  const panel=useRef<HTMLDivElement>(null);
  const close=useRef(onClose);close.current=onClose;
  useEffect(()=>{
    if(!open)return;
    const prev=document.activeElement instanceof HTMLElement?document.activeElement:null;
    const old=document.body.style.overflow;document.body.style.overflow="hidden";
    const controls=()=>Array.from(panel.current?.querySelectorAll<HTMLElement>("button,a[href],summary")??[]).filter(el=>el.getClientRects().length);
    controls()[0]?.focus();
    function key(e:KeyboardEvent){
      if(e.key==="Escape"){close.current();return}
      const nodes=controls(); if(e.key!=="Tab"||!nodes.length)return;
      if(e.shiftKey && document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1)?.focus()}
      else if(!e.shiftKey && document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}
    }
    document.addEventListener("keydown",key);
    return ()=>{document.removeEventListener("keydown",key);document.body.style.overflow=old;prev?.focus({preventScroll:true})};
  },[open]);
  const pkg = RELEASE_ARTIFACTS.find((p) => p.id === selectedId) ?? RELEASE_ARTIFACTS[0];

  const handleCopy = () => {
    void navigator.clipboard?.writeText(pkg.cmd).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };


  return (
    <MotionModal
      open={open}
      onClose={onClose}
      ariaLabel="食标尺桌面版发布进度"
      panelRef={panel}
      backdropClassName="bg-black/60 backdrop-blur-[6px]"
      panelClassName="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-[10px] p-6 sm:p-8 space-y-6"
      panelStyle={{
        backgroundColor: "var(--nl-panel)",
        border: "1px solid var(--nl-line)",
        color: "var(--nl-text)",
      }}
    >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[12px]" style={{ color: "var(--nl-muted)" }}>
              {HAS_LIVE_DOWNLOADS
                ? `v${RELEASE_VERSION} · 可下载`
                : `v${RELEASE_VERSION} · 签名公证收尾中`}
            </p>
            <h3 className="nl-serif text-[24px] font-semibold leading-tight">
              {HAS_LIVE_DOWNLOADS ? "下载桌面版" : "桌面版发布进度"}
            </h3>
            <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
              {HAS_LIVE_DOWNLOADS
                ? "离线运行，无需注册；每台设备含 3 次无水印终稿体验。"
                : "正式安装包正在完成公证与校验，可先预览样单 PDF 或使用网页工具。"}
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭发布进度"
            onClick={onClose}
            className="p-1.5 rounded-[4px] cursor-pointer shrink-0"
            style={{ border: "1px solid var(--nl-line)", color: "var(--nl-second)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="divide-y"
          style={{
            borderTop: "1px solid var(--nl-faint)",
            borderBottom: "1px solid var(--nl-faint)",
            borderColor: "var(--nl-faint)",
          }}
          role="radiogroup"
          aria-label="选择系统安装包"
        >
          {RELEASE_ARTIFACTS.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setSelectedId(item.id);
                  setCopied(false);
                }}
                className="w-full py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                style={{ borderColor: "var(--nl-faint)" }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 flex items-center justify-center"
                    style={{
                      border: active ? "4px solid var(--nl-text)" : "1px solid var(--nl-line)",
                    }}
                  />
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-medium truncate">{item.label}</div>
                    <div className="text-[12px] mt-0.5 truncate" style={{ color: "var(--nl-muted)" }}>
                      {item.req}
                    </div>
                  </div>
                </div>
                <span className="nl-mono text-[12px] shrink-0" style={{ color: "var(--nl-muted)" }}>
                  {item.size}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {HAS_LIVE_DOWNLOADS && pkg.downloadUrl ? (
            <a
              href={pkg.downloadUrl}
              download={pkg.filename}
              className="inline-flex items-center gap-2 px-5 h-[42px] rounded-[4px] text-[13.5px] font-medium nl-press"
              style={{ backgroundColor: "var(--nl-button)", color: "var(--nl-on-button)" }}
            >
              <Download className="w-4 h-4" />
              <span>下载 {pkg.filename}</span>
            </a>
          ) : (
            <a
              href="#samples"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-5 h-[42px] rounded-[4px] text-[13.5px] font-medium nl-press"
              style={{ backgroundColor: "var(--nl-button)", color: "var(--nl-on-button)" }}
            >
              <span>查看样单 PDF</span>
            </a>
          )}
          {BUYOUT_URL && (
            <a
              href={BUYOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 h-[42px] rounded-[4px] text-[13px] font-medium"
              style={{ border: "1px solid var(--nl-line)", color: "var(--nl-text)" }}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>获取买断码 ↗</span>
            </a>
          )}
          <a href="#toolbox" onClick={onClose} className="text-[13px] underline underline-offset-4" style={{ color: "var(--nl-second)" }}>
            免费网页试算
          </a>
          {!HAS_LIVE_DOWNLOADS && releaseSignup && (
            <a href={releaseSignup} target="_blank" rel="noopener noreferrer" className="text-[13px] underline underline-offset-4" style={{ color: "var(--nl-text)" }}>
              首发通知 ↗
            </a>
          )}
        </div>

        <details className="text-[12.5px]" style={{ color: "var(--nl-muted)" }}>
          <summary className="cursor-pointer select-none hover:opacity-80" style={{ color: "var(--nl-second)" }}>
            签名与 SHA-256 校验
          </summary>
          <div className="mt-3 space-y-2.5">
            <p className="leading-relaxed">
              正式包经 Apple 公证与 Windows 代码签名，支持离线安装。完整性校验：
            </p>
            {pkg.sha256 && (
              <div className="nl-mono text-[11px] break-all p-2.5 rounded-[4px]" style={{ backgroundColor: "var(--nl-well)" }}>
                SHA-256: {pkg.sha256}
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <code className="block nl-mono text-[11px] p-2.5 rounded-[4px] overflow-x-auto flex-1 nl-subtle-scroll" style={{ backgroundColor: "var(--nl-well)" }}>
                {pkg.cmd}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-[4px] text-[11.5px] cursor-pointer shrink-0"
                style={{ border: "1px solid var(--nl-line)", color: "var(--nl-text)" }}
              >
                {copied ? "已复制" : "复制"}
              </button>
            </div>
          </div>
        </details>

        {HAS_DIRECT_CONTACT && (
          <div
            className="pt-4 text-[12.5px] flex flex-wrap items-center justify-between gap-2"
            style={{ borderTop: "1px solid var(--nl-faint)", color: "var(--nl-muted)" }}
          >
            <span>买断与对公咨询</span>
            <span>
              {CONTACT_INFO.email && (
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="nl-mono underline underline-offset-4"
                  style={{ color: "var(--nl-text)" }}
                >
                  {CONTACT_INFO.email}
                </a>
              )}
              {CONTACT_INFO.email && CONTACT_INFO.qq && <span className="mx-2">·</span>}
              {CONTACT_INFO.qq && (
                <span className="nl-mono" style={{ color: "var(--nl-text)" }}>
                  QQ {CONTACT_INFO.qq}
                </span>
              )}
            </span>
          </div>
        )}
    </MotionModal>
  );
};

export const NutriLintContactModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const [copied, setCopied] = useState<"email" | "qq" | null>(null);

  const copy = (kind: "email" | "qq", value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(kind);
    window.setTimeout(() => setCopied((cur) => (cur === kind ? null : cur)), 1800);
  };

  return (
    <MotionModal
      open={open}
      onClose={onClose}
      ariaLabel="联系我们"
      backdropClassName="bg-black/62 backdrop-blur-[6px]"
      panelClassName="w-full max-w-[520px] rounded-[14px] p-6 sm:p-7 space-y-5"
      panelStyle={{
        backgroundColor: "var(--nl-panel)",
        border: "1px solid var(--nl-line)",
        color: "var(--nl-text)",
        boxShadow: "0 24px 64px rgba(0,0,0,0.35)",
      }}
    >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="nl-serif text-[24px] font-semibold leading-tight">联系我们</h3>
            <p className="text-[13.5px]" style={{ color: "var(--nl-second)" }}>
              买断咨询、企业对公与开票、问题反馈
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭联系我们"
            onClick={onClose}
            className="p-1.5 rounded-[4px] cursor-pointer shrink-0"
            style={{ border: "1px solid var(--nl-line)", color: "var(--nl-second)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y" style={{ borderTop: "1px solid var(--nl-faint)", borderBottom: "1px solid var(--nl-faint)", borderColor: "var(--nl-faint)" }}>
          {CONTACT_INFO.qq && (
            <div className="py-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[12px]" style={{ color: "var(--nl-muted)" }}>
                  QQ
                </div>
                <div className="nl-mono text-[17px] font-semibold tracking-wide mt-0.5">
                  {CONTACT_INFO.qq}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copy("qq", CONTACT_INFO.qq)}
                className="inline-flex items-center gap-1.5 px-4 h-[36px] rounded-[4px] text-[13px] font-medium cursor-pointer nl-press shrink-0"
                style={{
                  backgroundColor: copied === "qq" ? "var(--nl-ok)" : "var(--nl-button)",
                  color: copied === "qq" ? "#0b1411" : "var(--nl-on-button)",
                }}
              >
                {copied === "qq" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied === "qq" ? "已复制" : "复制 QQ"}</span>
              </button>
            </div>
          )}

          {CONTACT_INFO.email && (
            <div className="py-5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[12px]" style={{ color: "var(--nl-muted)" }}>
                  邮箱
                </div>
                <div className="nl-mono text-[15px] font-semibold truncate mt-0.5">
                  {CONTACT_INFO.email}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => copy("email", CONTACT_INFO.email)}
                  className="text-[13px] cursor-pointer underline underline-offset-4 hover:opacity-75 transition-opacity"
                  style={{ color: copied === "email" ? "var(--nl-ok)" : "var(--nl-second)" }}
                >
                  {copied === "email" ? "已复制" : "复制"}
                </button>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="inline-flex items-center gap-1 px-4 h-[36px] rounded-[4px] text-[13px] font-medium"
                  style={{
                    border: "1px solid var(--nl-line)",
                    color: "var(--nl-text)",
                  }}
                >
                  <span>发邮件</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {CONTACT_INFO.feedbackUrl && (
            <div className="py-5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[12px]" style={{ color: "var(--nl-muted)" }}>
                  在线反馈
                </div>
                <div className="text-[14px] font-medium mt-0.5">
                  提交问题或采购需求
                </div>
              </div>
              <a
                href={CONTACT_INFO.feedbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-4 h-[36px] rounded-[4px] text-[13px] font-medium"
                style={{
                  border: "1px solid var(--nl-line)",
                  color: "var(--nl-text)",
                }}
              >
                <span>打开链接</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {!HAS_DIRECT_CONTACT && (
            <div className="py-5 text-[13.5px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
              当前为开源预览实例，尚未配置专属客服邮箱或 QQ。如需部署自有版本，可在环境变量中设置 <code className="nl-mono">VITE_CONTACT_EMAIL</code> 与 <code className="nl-mono">VITE_CONTACT_QQ</code>。
            </div>
          )}
        </div>

        <p className="text-[12.5px] leading-relaxed" style={{ color: "var(--nl-muted)" }}>
          无需发送保密配方或未上市原稿，描述问题或脱敏截图即可。
        </p>
    </MotionModal>
  );
};

export const NutriLintPrivacyModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => (
  <MotionModal
    open={open}
    onClose={onClose}
    ariaLabel="隐私与离线运行说明"
    backdropClassName="bg-black/60 backdrop-blur-[6px]"
    panelClassName="w-full max-w-[560px] rounded-[14px] p-6 sm:p-7 space-y-4"
    panelStyle={{
      backgroundColor: "var(--nl-panel)",
      border: "1px solid var(--nl-line)",
      color: "var(--nl-text)",
    }}
  >
        <div className="flex items-start justify-between gap-4">
          <h3 className="nl-serif text-[22px] font-semibold">隐私与断网运行说明</h3>
          <button
            type="button"
            aria-label="关闭隐私说明"
            onClick={onClose}
            className="p-1.5 rounded-[6px] cursor-pointer"
            style={{ border: "1px solid var(--nl-line)", color: "var(--nl-second)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <ul className="space-y-3 text-[13.5px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
          <li>
            <strong style={{ color: "var(--nl-text)" }}>配方与刀版原稿零上传：</strong>
            无论是在线免费自查工具还是桌面端，所有合规运算均在你的本机浏览器或电脑内完成，不向外部服务器传输任何配方、配料或包装图稿。
          </li>
          <li>
            <strong style={{ color: "var(--nl-text)" }}>全程断网离线可用：</strong>
            桌面端内置完整六大国标规则库与印前矢量排版引擎，不依赖云端接口，离线激活码也在本机直接验证。
          </li>
          <li>
            <strong style={{ color: "var(--nl-text)" }}>开源字体导出：</strong>
            终稿默认采用开源可商用的思源黑体（SIL OFL 1.1），不捆绑商业字库。
          </li>
        </ul>
  </MotionModal>
);
