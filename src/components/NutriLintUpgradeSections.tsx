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
    tab: "食品厂法规与品控",
    kicker: "品控审核 · 发印前最后一道防线",
    title: "发印前先把待复核的条目标出来。",
    desc: "面对新品上市与年度换标，输入配方表或导入现有包装刀版，立即拦截 GB 7718-2025 零添加红线、GB 2760-2024 烘焙禁用添加剂、市监令 113 号委托称谓与隐蔽致敏原，每条结论附带精确国标条款。",
    metrics: [
      { label: "单款标签合规审核耗时", value: "从 2 小时缩至 3 分钟" },
      { label: "规则库覆盖范围", value: "2026 六大现行国标全覆盖" },
      { label: "配方保密边界", value: "100% 本机离线，0 上传" },
    ],
  },
  {
    id: "designer",
    tab: "包装平面设计师",
    kicker: "印前排版 · AI / CorelDRAW 一键直连",
    title: "算好安全字号，一键放进 AI / CDR 独立图层，不破坏原版面。",
    desc: "告别对着法规手册反复改营养成分表框线和日期字高：食标尺自动反算字体实心字高、纯黑防套印重影、深底白墨铺底与条码静区，确认后直接推送到当前打开的 Illustrator / CorelDRAW，支持 Ctrl+Z 一步撤销。",
    metrics: [
      { label: "8 个口味系列同步出稿", value: "1 秒内批量生成终稿" },
      { label: "支持设计软件", value: "Illustrator & CorelDRAW" },
      { label: "印厂返工率", value: "字高与分色一步达标" },
    ],
  },
  {
    id: "oem",
    tab: "代工厂与品牌方",
    kicker: "委托生产 · 规避 12.1 违禁称谓与高额索赔",
    title: "统一规范委托方 / 受托方标示，批量管好几十个 SKU。",
    desc: "委托加工、贴牌生产时，先明确双方身份和适用标示要求。食标尺自动核查委托双方的名称、地址、生产许可证编号排版规范，一次买断即可长期离线管理全线产品包装。",
    metrics: [
      { label: "违禁称谓自动拦截", value: "市监令 113 号专项检查" },
      { label: "企业多机与对公支持", value: "支持合同、专票与多席位" },
      { label: "授权模式", value: "一次买断，无按款续费" },
    ],
  },
] as const;

const FAQS = [
  {
    q: "电脑彻底断网能用吗？配方表和包装原稿会上传云端吗？",
    a: "可以彻底断网使用。食标尺是纯本机离线桌面软件，所有配方比例、营养检测数据、刀版原稿都在你自己的电脑里计算，0 KB 传到外部服务器，连激活授权也是离线验证的。",
  },
  {
    q: "为什么字框设为 3.0 mm，墨迹高度会不同？",
    a: "设计软件显示的字号是“字框高度”，不是油墨实际印出来的“实心字高”。常见黑体/宋体标称 3.0mm，印出来用游标卡尺一量往往只有 2.18mm。食标尺会根据字体实心系数反算安全字号，并自动预留 +3% 印前冗余。",
  },
  {
    q: "支持哪些版本的 Adobe Illustrator 和 CorelDRAW？",
    a: "支持 macOS 与 Windows 上的 Adobe Illustrator（CC 2019 及以上）以及 Windows 版 CorelDRAW（仅限 Windows X7–2026）；同时可直接导出印刷厂通用的标准矢量 PDF/X-1a 与 EPS 终稿，不装设计软件也能独立出稿。",
  },
  {
    q: "导出的标签终稿，可以直接发给印刷厂开机印刷吗？",
    a: "导出终稿按印刷厂印前标准生成，下印前仍应由印厂做一次印前检查并打样确认：文字全部采用开源可商用思源黑体（无字体版权纠纷）、小字纯黑单色 K=100% 防套印重影、支持深底白墨铺底与条码安全静区。",
  },
  {
    q: "以后国家标准更新了，买断版还能升级规则库吗？",
    a: "V1.0 的规则范围包含标签与添加剂标准及标识规定（GB 7718-2025、GB 28050-2025、GB 2760-2024、市监令 113 号等），并免费包含 1 年内全部法规规则库更新与小版本升级；满 1 年后旧版本依然永久离线可用。",
  },
  {
    q: "支持几台电脑使用？企业采购可以走对公和开增值税发票吗？",
    a: "个人 V1.0 桌面离线买断版（¥399）支持绑定 2 台本人设备（如公司 + 家里电脑，兼容 macOS 13+ 与 Windows 10/11）。工作室与食品厂多机版支持对公转账、签订正式合同与开具增值税专用发票。",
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
        <div className="nl-mono text-[12.5px] tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
          适用角色与场景
        </div>
        <h2
          className="nl-serif text-[28px] sm:text-[36px] font-semibold tracking-[-0.015em]"
          style={{ color: "var(--nl-text)" }}
        >
          无论是品控审稿、包装设计还是代工贴牌，一套软件直接打通。
        </h2>
      </div>

      <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="适用角色切换">
        {SCENARIOS.map((item) => {
          const active = item.id === selected;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(item.id)}
              className="px-4 py-2.5 rounded-[8px] text-[13.5px] font-medium cursor-pointer nl-press"
              style={{
                border: "1px solid var(--nl-line)",
                backgroundColor: active ? "var(--nl-button)" : "var(--nl-panel)",
                color: active ? "var(--nl-on-button)" : "var(--nl-text)",
              }}
            >
              {item.tab}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        className="rounded-[10px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center lg:min-h-[228px]"
        style={{
          backgroundColor: "var(--nl-panel)",
          border: "1px solid var(--nl-faint)",
        }}
      >
        <div className="lg:col-span-7 space-y-3">
          <div className="nl-mono text-[11.5px]" style={{ color: "var(--nl-accent)" }}>
            {current.kicker}
          </div>
          <h3 className="nl-serif text-[22px] sm:text-[26px] font-semibold leading-snug">
            {current.title}
          </h3>
          <p className="text-[14px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
            {current.desc}
          </p>
        </div>

        <div className="lg:col-span-5 grid gap-3">
          {current.metrics.map((m) => (
            <div
              key={m.label}
              className="px-4 py-3.5 rounded-[8px] flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3 text-[13px]"
              style={{
                backgroundColor: "var(--nl-well)",
                border: "1px solid var(--nl-faint)",
              }}
            >
              <span className="text-[12px] sm:text-[13px]" style={{ color: "var(--nl-muted)" }}>{m.label}</span>
              <strong className="sm:text-right" style={{ color: "var(--nl-text)" }}>{m.value}</strong>
            </div>
          ))}
        </div>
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
            <div className="nl-mono text-[11px] tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
              CONTACT
            </div>
            <h3 className="nl-serif text-[24px] font-semibold leading-tight">联系我们</h3>
            <p className="text-[13.5px]" style={{ color: "var(--nl-second)" }}>
              买断咨询、企业对公合同与开票、功能建议或问题反馈
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭联系我们"
            onClick={onClose}
            className="p-1.5 rounded-[6px] cursor-pointer shrink-0"
            style={{ border: "1px solid var(--nl-line)", color: "var(--nl-second)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div
            className="rounded-[10px] p-4 flex flex-wrap items-center justify-between gap-3"
            style={{ backgroundColor: "var(--nl-level)", border: "1px solid var(--nl-line)" }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-[8px] flex items-center justify-center shrink-0"
                style={{ backgroundColor: "var(--nl-wash)", color: "var(--nl-accent)" }}
              >
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[12px]" style={{ color: "var(--nl-muted)" }}>
                  QQ 联系（推荐，响应更快）
                </div>
                <div className="nl-mono text-[16px] font-semibold tracking-wide truncate">
                  {CONTACT_INFO.qq}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copy("qq", CONTACT_INFO.qq)}
              className="inline-flex items-center gap-1.5 px-3.5 h-[36px] rounded-[6px] text-[13px] font-semibold cursor-pointer nl-press shrink-0"
              style={{
                backgroundColor: copied === "qq" ? "var(--nl-ok)" : "var(--nl-button)",
                color: copied === "qq" ? "#0b1411" : "var(--nl-on-button)",
              }}
            >
              {copied === "qq" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied === "qq" ? "已复制" : "复制 QQ"}</span>
            </button>
          </div>

          <div
            className="rounded-[10px] p-4 flex flex-wrap items-center justify-between gap-3"
            style={{ backgroundColor: "var(--nl-level)", border: "1px solid var(--nl-line)" }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-[8px] flex items-center justify-center shrink-0"
                style={{ backgroundColor: "var(--nl-wash)", color: "var(--nl-accent)" }}
              >
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[12px]" style={{ color: "var(--nl-muted)" }}>
                  电子邮箱
                </div>
                <div className="nl-mono text-[14.5px] font-semibold truncate">
                  {CONTACT_INFO.email}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => copy("email", CONTACT_INFO.email)}
                className="inline-flex items-center gap-1.5 px-3 h-[36px] rounded-[6px] text-[12.5px] font-medium cursor-pointer nl-press"
                style={{
                  border: "1px solid var(--nl-line)",
                  color: copied === "email" ? "var(--nl-ok)" : "var(--nl-text)",
                }}
              >
                {copied === "email" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied === "email" ? "已复制" : "复制"}</span>
              </button>
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="inline-flex items-center gap-1 px-3.5 h-[36px] rounded-[6px] text-[12.5px] font-semibold"
                style={{
                  backgroundColor: "var(--nl-button)",
                  color: "var(--nl-on-button)",
                }}
              >
                <span>发邮件</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div
          className="pt-3.5 text-[12.5px] flex items-start gap-2"
          style={{ borderTop: "1px solid var(--nl-faint)", color: "var(--nl-muted)" }}
        >
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--nl-ok)" }} />
          <span>咨询无需发送保密配方或未上市包装原稿，描述问题或脱敏截图即可获得协助。</span>
        </div>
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
            <strong style={{ color: "var(--nl-text)" }}>零字体版权隐患：</strong>
            终稿导出 100% 采用开源可商用的思源黑体（SIL OFL 1.1），不捆绑或分发任何商业字库。
          </li>
        </ul>
      </div>
    </div>
  );
};
