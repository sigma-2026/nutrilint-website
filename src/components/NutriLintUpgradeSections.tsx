import { releaseSignup } from "../lib/releaseSignup";
import { CONTACT_INFO } from "../lib/contactInfo";
import {
  BUYOUT_URL,
  HAS_LIVE_DOWNLOADS,
  RELEASE_ARTIFACTS,
  RELEASE_VERSION,
} from "../lib/releaseConfig";
import React, { useState, useEffect, useRef } from "react";
import { ArrowRight, Check, Copy, Download, KeyRound, Mail, MessageCircle, ShieldCheck, X } from "lucide-react";

const SCENARIOS = [
  {
    id: "qa",
    tab: "食品厂品控",
    kicker: "发印前复核",
    title: "先把待复核的条目标出来。",
    desc: "导入配方表或包装刀版，逐条核查 GB 7718-2025、GB 2760-2024、市监令 113 号相关要求与致敏原标注，每条结论附对应条款。",
    metrics: [
      { label: "单款核查", value: "约 3 分钟" },
      { label: "覆盖标准", value: "6 项现行标准与规定" },
      { label: "数据处理", value: "本机离线，不上传" },
    ],
  },
  {
    id: "designer",
    tab: "包装设计师",
    kicker: "印前排版",
    title: "算好字号，放进独立图层。",
    desc: "按字体实心系数反算字高，处理纯黑单色与白墨铺底，确认后写入当前打开的 Illustrator 或 Windows 版 CorelDRAW 独立图层，不改动原刀线。",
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
    title: "统一委托方与受托方标示。",
    desc: "按市监令 113 号核对委托双方名称、地址、SC 编号与紧邻排版，减少贴牌产品因历史模板导致的返工。",
    metrics: [
      { label: "称谓检查", value: "核对监制、总经销等用语" },
      { label: "企业采购", value: "支持合同、专票与多席位" },
      { label: "授权方式", value: "个人买断，按需选配" },
    ],
  },
] as const;

const FAQS = [
  {
    q: "断网可以用吗？配方和原稿会上传吗？",
    a: "可以。桌面版在本地完成所有计算，配方、检测数据与刀版原稿不上传服务器，激活码也在本机校验。",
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
    a: "买断版包含当前覆盖的六项标准与规定，并附 1 年规则库更新和小版本升级；满 1 年后当前版本可继续离线使用。",
  },
  {
    q: "能装几台电脑？企业可以走对公和开票吗？",
    a: "个人买断版（¥399）支持绑定 2 台本人设备，兼容 macOS 13+ 与 Windows 10/11。企业多机版支持对公转账、签订合同与开具增值税专用发票。",
  },
] as const;

const DOWNLOAD_PKGS = [
  {
    id: "mac-arm",
    label: "macOS · Apple Silicon（M1 / M2 / M3 / M4）",
    file: "NutriLint-1.0.0-aarch64.dmg",
    size: "待发布",
    req: "macOS 13.0 及以上",
    cmd: "shasum -a 256 NutriLint-1.0.0-aarch64.dmg",
  },
  {
    id: "mac-x64",
    label: "macOS · Intel 芯片（x86_64）",
    file: "NutriLint-1.0.0-x64.dmg",
    size: "待发布",
    req: "macOS 13.0 及以上",
    cmd: "shasum -a 256 NutriLint-1.0.0-x64.dmg",
  },
  {
    id: "win-x64",
    label: "Windows 10 / 11（64 位安装包）",
    file: "NutriLint-1.0.0-x64-setup.exe",
    size: "待发布",
    req: "Windows 10 / 11 64-bit · 支持 AI & CorelDRAW 直连",
    cmd: "certutil -hashfile NutriLint-1.0.0-x64-setup.exe SHA256",
  },
] as const;

export const NutriLintDesktopWindow: React.FC<{ onOpenDownload: () => void }> = ({
  onOpenDownload,
}) => (
  <div className="space-y-4">
    <div
      className="rounded-[12px] overflow-hidden"
      style={{
        backgroundColor: "#14161A",
        color: "#F3F4F6",
        border: "1px solid rgba(255,255,255,0.12)",
        boxShadow: "0 28px 64px -24px rgba(0,0,0,0.48)",
      }}
      role="region"
      aria-label="食标尺桌面客户端三栏工作台界面预览"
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
          <span className="hidden sm:inline opacity-60">— 黄油曲奇饼干 250g（8 口味系列）</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline text-[10.5px] px-2 py-0.5 rounded bg-white/5 text-[#C6C9CE]">
            AI / CDR 桥接就绪
          </span>
          <span style={{ color: "#9BC8BA" }}>● 本机离线 · 0 KB 上传</span>
        </div>
      </div>

      {/* Three-pane studio shell */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
        {/* Left pane: SKU & Recipe */}
        <div className="lg:col-span-3 p-4 space-y-3" style={{ backgroundColor: "#111317" }}>
          <div className="flex items-center justify-between nl-mono text-[10px] tracking-[0.08em] text-[#8B95A7]">
            <span>配方与系列 SKU</span>
            <span>8 口味</span>
          </div>
          <div className="space-y-1.5 text-[12px]">
            {[
              { name: "01 原味黄油曲奇 · 250g", status: "2 处必改", active: true },
              { name: "02 海盐芝士曲奇 · 250g", status: "待核对", active: false },
              { name: "03 可可榛子曲奇 · 220g", status: "已通过", active: false },
              { name: "04 抹茶杏仁曲奇 · 200g", status: "已通过", active: false },
            ].map((sku) => (
              <div
                key={sku.name}
                className="px-2.5 py-2 rounded-[6px] flex items-center justify-between gap-2"
                style={{
                  backgroundColor: sku.active ? "rgba(255,137,110,0.12)" : "rgba(255,255,255,0.03)",
                  border: sku.active ? "1px solid rgba(255,137,110,0.35)" : "1px solid transparent",
                }}
              >
                <span className="truncate text-[#E5E7EB]">{sku.name}</span>
                <span
                  className="nl-mono text-[10px] shrink-0"
                  style={{ color: sku.status === "已通过" ? "#9BC8BA" : "#FFB09C" }}
                >
                  {sku.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Center pane: Physical Proof Paper */}
        <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col justify-between gap-4" style={{ backgroundColor: "#17191E" }}>
          <div className="flex items-center justify-between nl-mono text-[10px] tracking-[0.08em] text-[#8B95A7]">
            <span>印前矢量校样（全标签终稿）</span>
            <span className="text-[#9BC8BA]">K=100% 纯黑 · 思源黑体</span>
          </div>
          <div
            className="rounded-[6px] p-4 space-y-2.5 text-[#202226]"
            style={{ backgroundColor: "#FAFAFB", border: "1px solid #CFD4DC" }}
          >
            <div className="flex items-baseline justify-between border-b border-[#202226] pb-1.5">
              <span className="nl-serif text-[16px] font-bold">黄油曲奇饼干</span>
              <span className="nl-mono text-[10px] px-1.5 py-0.5 rounded bg-[#E6F2EE] text-[#285445]">
                实印 3.09 mm ✓
              </span>
            </div>
            <div className="text-[11px] leading-relaxed text-[#333840]">
              <strong>配料：</strong>小麦粉、稀奶油、白砂糖、
              <span className="px-1 rounded bg-[#FDE8E4] text-[#963E2B] font-medium">
                酪蛋白酸钠（含乳制品）
              </span>
              、食用盐
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-[#D8DCE2] nl-mono text-[10px] text-[#535961]">
              <div>
                <div>能量</div>
                <strong className="text-[#202226]">2140 kJ / 25%</strong>
              </div>
              <div>
                <div>蛋白质</div>
                <strong className="text-[#202226]">6.8 g / 11%</strong>
              </div>
              <div>
                <div>净含量</div>
                <strong className="text-[#202226]">250 g (12.11 pt)</strong>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11.5px] text-[#9AA4B6]">
            <span>独立图层：NL_Proof_250g · 支持 Ctrl+Z 一步撤销</span>
            <span className="nl-mono text-[#E5E7EB]">PDF / EPS</span>
          </div>
        </div>

        {/* Right pane: Compliance Diagnostics */}
        <div className="lg:col-span-4 p-4 space-y-2.5" style={{ backgroundColor: "#111317" }}>
          <div className="flex items-center justify-between nl-mono text-[10px] tracking-[0.08em] text-[#8B95A7]">
            <span>六大国标逐条核验</span>
            <span className="text-[#FFB09C]">2 必改 · 1 提示</span>
          </div>
          <div
            className="p-2.5 rounded-[6px] text-[12px] space-y-0.5"
            style={{ backgroundColor: "rgba(255,137,110,0.13)", color: "#FFB09C" }}
          >
            <div className="font-semibold">✕ 市监令 113 号 · 违禁称谓「监制」</div>
            <div className="text-[11px] opacity-85">须改为同等清晰标示「委托方 / 受托方」</div>
          </div>
          <div
            className="p-2.5 rounded-[6px] text-[12px] space-y-0.5"
            style={{ backgroundColor: "rgba(255,137,110,0.13)", color: "#FFB09C" }}
          >
            <div className="font-semibold">✕ GB 2760-2024 · 烘焙禁用脱氢乙酸钠</div>
            <div className="text-[11px] opacity-85">糕点/饼干类别已删除，请核查原料带入</div>
          </div>
          <div
            className="p-2.5 rounded-[6px] text-[12px] space-y-0.5"
            style={{ backgroundColor: "rgba(155,200,186,0.13)", color: "#9BC8BA" }}
          >
            <div className="font-semibold">✓ 字高与营养表修约已自动修正</div>
            <div className="text-[11px] opacity-85">生产日期 3.09 mm · 正文 2.06 mm</div>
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
          <strong style={{ color: "var(--nl-text)" }}>法规库时效：</strong>已对齐 2026 现行六大国标（含市监令 113 号）
        </span>
      </div>
      <button
        type="button"
        onClick={onOpenDownload}
        className="inline-flex items-center gap-1.5 font-medium cursor-pointer hover:opacity-80"
        style={{ color: "var(--nl-accent)" }}
      >
        <span>查看桌面版进度</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
);

export const NutriLintScenarios: React.FC = () => {
  const [selected, setSelected] = useState<(typeof SCENARIOS)[number]["id"]>("qa");
  const current = SCENARIOS.find((s) => s.id === selected) ?? SCENARIOS[0];

  return (
    <section id="scenarios" className="max-w-[1328px] w-full mx-auto px-6 pb-16 lg:pb-20 space-y-6">
      <div className="space-y-2">
        <p className="text-[12.5px]" style={{ color: "var(--nl-muted)" }}>
          适用角色
        </p>
        <h2
          className="nl-serif text-[26px] sm:text-[34px] font-semibold tracking-[-0.015em]"
          style={{ color: "var(--nl-text)" }}
        >
          按你的工作方式切入。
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
              className="pb-3.5 text-[14.5px] font-medium cursor-pointer transition-colors -mb-[1px]"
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
        role="tabpanel"
        className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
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
    </section>
  );
};

export const NutriLintFaq: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <>
      <section id="faq" className="max-w-[1328px] w-full mx-auto px-6 pb-16 space-y-6">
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
              className="rounded-[10px] overflow-hidden"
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
                <span className="nl-mono text-[18px] shrink-0" style={{ color: "var(--nl-accent)" }}>
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <p
                  className="px-5 pb-4 text-[14px] leading-relaxed"
                  style={{ color: "var(--nl-second)" }}
                >
                  {item.a}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
    </>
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
  if (!open) return null;
  const pkg = RELEASE_ARTIFACTS.find((p) => p.id === selectedId) ?? RELEASE_ARTIFACTS[0];

  const handleCopy = () => {
    void navigator.clipboard?.writeText(pkg.cmd).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}
      role="dialog"
      aria-modal="true"
      aria-label="食标尺桌面版发布进度" ref={panel}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[640px] max-h-[90vh] overflow-y-auto rounded-[14px] p-6 sm:p-7 space-y-5"
        style={{
          backgroundColor: "var(--nl-panel)",
          border: "1px solid var(--nl-line)",
          color: "var(--nl-text)",
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="nl-mono text-[11px]" style={{ color: HAS_LIVE_DOWNLOADS ? "var(--nl-ok)" : "var(--nl-accent)" }}>
              {HAS_LIVE_DOWNLOADS
                ? `DESKTOP V${RELEASE_VERSION} · 离线安装包已就绪`
                : `DESKTOP V${RELEASE_VERSION} · 签名公证收尾中`}
            </div>
            <h3 className="nl-serif text-[24px] font-semibold mt-1">
              {HAS_LIVE_DOWNLOADS ? `下载食标尺桌面版 v${RELEASE_VERSION}` : "食标尺桌面版发布进度"}
            </h3>
            <p className="text-[13px] mt-1" style={{ color: "var(--nl-second)" }}>
              {HAS_LIVE_DOWNLOADS
                ? "免注册安装即用：永久免费核验与带水印体检报告，每台设备另赠 3 次单款无水印印刷终稿体验（不限天数），配方 0 上传。"
                : `v${RELEASE_VERSION} 正式安装包正在完成苹果公证与 COS/CDN 校验。安装后永久免费核验并赠送 3 次单款无水印终稿体验；你可先下载下方 3 份真实引擎直出 PDF 样本。`}
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭发布进度"
            onClick={onClose}
            className="p-1.5 rounded-[6px] cursor-pointer"
            style={{ border: "1px solid var(--nl-line)", color: "var(--nl-second)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid gap-2.5" role="radiogroup" aria-label="选择系统安装包">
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
                className="w-full px-4 py-3 rounded-[8px] text-left flex items-center justify-between gap-3 cursor-pointer"
                style={{
                  backgroundColor: active ? "var(--nl-level)" : "var(--nl-well)",
                  border: active ? "1px solid var(--nl-accent)" : "1px solid var(--nl-faint)",
                }}
              >
                <div>
                  <div className="text-[14px] font-semibold">{item.label}</div>
                  <div className="text-[12px] mt-0.5" style={{ color: "var(--nl-muted)" }}>
                    {item.req}
                  </div>
                </div>
                <span className="nl-mono text-[12px] shrink-0" style={{ color: "var(--nl-second)" }}>
                  {item.size}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {HAS_LIVE_DOWNLOADS && pkg.downloadUrl ? (
            <a
              href={pkg.downloadUrl}
              download={pkg.filename}
              className="inline-flex items-center gap-2 px-5 h-[42px] rounded-[6px] text-[13.5px] font-semibold nl-press"
              style={{ backgroundColor: "var(--nl-button)", color: "var(--nl-on-button)" }}
            >
              <Download className="w-4 h-4" />
              <span>下载 {pkg.filename}</span>
            </a>
          ) : (
            <a
              href="#samples"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 h-[40px] rounded-[6px] text-[13px] font-semibold nl-press"
              style={{ backgroundColor: "var(--nl-button)", color: "var(--nl-on-button)" }}
            >
              <span>先看 3 份真实 PDF 样本 →</span>
            </a>
          )}
          {BUYOUT_URL && (
            <a
              href={BUYOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 h-[40px] rounded-[6px] text-[13px] font-medium"
              style={{ border: "1px solid var(--nl-line)", color: "var(--nl-text)" }}
            >
              <KeyRound className="w-3.5 h-3.5" style={{ color: "var(--nl-accent)" }} />
              <span>获取 ¥399 买断激活码 ↗</span>
            </a>
          )}
          <a href="#toolbox" onClick={onClose} className="text-[13px] font-medium underline" style={{ color: "var(--nl-second)" }}>
            免费网页试算 →
          </a>
          {!HAS_LIVE_DOWNLOADS && releaseSignup && (
            <a href={releaseSignup} target="_blank" rel="noopener noreferrer" className="text-[13px] underline" style={{ color: "var(--nl-accent)" }}>
              订阅首发通知 ↗
            </a>
          )}
        </div>

        <div
          className="rounded-[8px] px-4 py-3 text-[12px] space-y-1.5"
          style={{ backgroundColor: "var(--nl-well)", border: "1px solid var(--nl-faint)", color: "var(--nl-second)" }}
        >
          <div className="font-semibold" style={{ color: "var(--nl-text)" }}>
            买断激活流程（全程无需联网验证）
          </div>
          <p className="leading-relaxed">
            1. 免注册安装并拖入旧标 → 永久免费核验与带水印体检，每台设备自带 3 次单款无水印印刷终稿体验（不限天数）；2. 用完 3 次后按需购买 ¥399 买断版获取 <code className="nl-mono">NL4-</code> 离线激活码（支持 2 台设备）；3. 在桌面端粘贴激活码，即刻解锁不限次无水印 PDF/X-1a、AI/CDR 一键回填与批量套版。
          </p>
        </div>
        <details
          className="rounded-[8px] px-4 py-3 text-[12px]"
          style={{ backgroundColor: "var(--nl-well)", border: "1px solid var(--nl-faint)", color: "var(--nl-muted)" }}
        >
          <summary className="cursor-pointer font-medium" style={{ color: "var(--nl-second)" }}>
            安全签名与进阶校验说明（Apple 公证 / Windows 签名 / SHA-256）
          </summary>
          <div className="mt-2.5 space-y-2">
            <p>正式安装包均经苹果 Developer ID 公证（macOS Hardened Runtime）与代码签名（Windows），全程支持断网运行。若 Windows 首次下载新版本触发 SmartScreen 蓝屏提示，核对下方 SHA-256 一致后点击「更多信息 → 仍要运行」即可。完整性校验命令：</p>
            {pkg.sha256 && (
              <div className="nl-mono text-[11px] break-all p-2 rounded bg-black/20">
                SHA-256: {pkg.sha256}
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <code className="block nl-mono text-[11px] p-2 rounded bg-black/20 overflow-x-auto flex-1">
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

        <div
          className="pt-4 text-[12.5px] flex items-start gap-2.5"
          style={{ borderTop: "1px solid var(--nl-faint)", color: "var(--nl-muted)" }}
        >
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--nl-ok)" }} />
          <span>
            免费体验版内置示例配方，安装即用无需注册账号；商业买断版（¥399，含 2 台设备与 1 年国标免费更新，期满旧版永久离线可用）在软件内输入离线激活码即可解锁全量印前导出与 AI / CDR 直连。买断咨询或对公采购请联系{" "}
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              className="underline underline-offset-2"
              style={{ color: "var(--nl-text)" }}
            >
              {CONTACT_INFO.email}
            </a>{" "}
            / QQ{" "}
            <span className="nl-mono" style={{ color: "var(--nl-text)" }}>
              {CONTACT_INFO.qq}
            </span>
            。
          </span>
        </div>
      </div>
    </div>
  );
};

export const NutriLintContactModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const [copied, setCopied] = useState<"email" | "qq" | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const copy = (kind: "email" | "qq", value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(kind);
    window.setTimeout(() => setCopied((cur) => (cur === kind ? null : cur)), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.62)", backdropFilter: "blur(6px)" }}
      role="dialog"
      aria-modal="true"
      aria-label="联系我们"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[520px] rounded-[14px] p-6 sm:p-7 space-y-5"
        style={{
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
        </div>

        <p className="text-[12.5px] leading-relaxed" style={{ color: "var(--nl-muted)" }}>
          无需发送保密配方或未上市原稿，描述问题或脱敏截图即可。
        </p>
      </div>
    </div>
  );
};

export const NutriLintPrivacyModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}
      role="dialog"
      aria-modal="true"
      aria-label="隐私与离线运行说明"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[560px] rounded-[14px] p-6 sm:p-7 space-y-4"
        style={{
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
      </div>
    </div>
  );
};
