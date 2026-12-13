import React, { useState } from "react";
import { ArrowRight, ShieldCheck, X } from "lucide-react";

const SCENARIOS = [
  {
    id: "qa",
    tab: "食品厂法规与品控",
    kicker: "品控审核 · 发印前最后一道防线",
    title: "六大现行国标逐条死算，发印前把打假风险清零。",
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
    desc: "市监令 113 号施行后，“监制”“总经销”“荣誉出品”成为职业打假重灾区。食标尺自动核查委托双方的名称、地址、生产许可证编号排版规范，一次买断即可长期离线管理全线产品包装。",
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
    q: "为什么在 AI / CorelDRAW 里设了 3.0mm 字号，印出来还会被职业打假判不达标？",
    a: "设计软件显示的字号是“字框高度”，不是油墨实际印出来的“实心字高”。常见黑体/宋体标称 3.0mm，印出来用游标卡尺一量往往只有 2.18mm。食标尺会根据字体实心系数反算安全字号，并自动预留 +3% 印前冗余。",
  },
  {
    q: "支持哪些版本的 Adobe Illustrator 和 CorelDRAW？",
    a: "支持 macOS 与 Windows 上的 Adobe Illustrator（CC 2019 及以上）以及 Windows 版 CorelDRAW（2019 及以上）；同时可直接导出印刷厂通用的标准矢量 PDF / EPS 终稿，不装设计软件也能独立出稿。",
  },
  {
    q: "导出的标签终稿，可以直接发给印刷厂开机印刷吗？",
    a: "导出终稿按印刷厂印前标准生成，下印前仍应由印厂做一次印前检查并打样确认：文字全部采用开源可商用思源黑体（无字体版权纠纷）、小字纯黑单色 K=100% 防套印重影、支持深底白墨铺底与条码安全静区。",
  },
  {
    q: "以后国家标准更新了，买断版还能升级规则库吗？",
    a: "V1.0 离线买断版已同步 2026 现行六大国标（GB 7718-2025、GB 28050-2025、GB 2760-2024、市监令 113 号等），并免费包含 1 年内全部法规规则库更新与小版本升级；满 1 年后旧版本依然永久离线可用。",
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
    size: "48.2 MB",
    req: "macOS 13.0 及以上 · Apple 官方公证签名",
    cmd: "shasum -a 256 NutriLint-1.0.0-aarch64.dmg",
  },
  {
    id: "mac-x64",
    label: "macOS · Intel 芯片（x86_64）",
    file: "NutriLint-1.0.0-x64.dmg",
    size: "50.6 MB",
    req: "macOS 13.0 及以上 · Apple 官方公证签名",
    cmd: "shasum -a 256 NutriLint-1.0.0-x64.dmg",
  },
  {
    id: "win-x64",
    label: "Windows 10 / 11（64 位安装包）",
    file: "NutriLint-1.0.0-x64-setup.exe",
    size: "44.9 MB",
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
        backgroundColor: "#111317",
        color: "#F3F4F6",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 24px 56px -20px rgba(0,0,0,0.4)",
      }}
      role="region"
      aria-label="食标尺桌面客户端三栏工作台界面预览"
    >
      <div
        className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 nl-mono text-[11px]"
        style={{
          backgroundColor: "#0B0D11",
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
          <span>食标尺 NutriLint v1.0.0 — 黄油曲奇饼干 250g（8 口味系列）</span>
        </div>
        <span style={{ color: "#9BC8BA" }}>● 本机离线核算 · 原稿 0 上传</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">
        <div className="p-4 sm:p-5 space-y-2.5">
          <div className="nl-mono text-[10.5px] tracking-[0.08em]" style={{ color: "#8B95A7" }}>
            六大国标红线预检
          </div>
          <div
            className="p-2.5 rounded-[6px] text-[12px]"
            style={{ backgroundColor: "rgba(255,137,110,0.14)", color: "#FFB09C" }}
          >
            ✕ 命中市监令 113 号：禁用称谓「监制」
          </div>
          <div
            className="p-2.5 rounded-[6px] text-[12px]"
            style={{ backgroundColor: "rgba(255,137,110,0.14)", color: "#FFB09C" }}
          >
            ✕ 命中 GB 2760：烘焙类禁用脱氢乙酸钠
          </div>
          <div
            className="p-2.5 rounded-[6px] text-[12px]"
            style={{ backgroundColor: "rgba(155,200,186,0.14)", color: "#9BC8BA" }}
          >
            ✓ 营养成分表修约与 NRV% 计算通过
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-2.5">
          <div className="nl-mono text-[10.5px] tracking-[0.08em]" style={{ color: "#8B95A7" }}>
            实印字高与刀版安全区
          </div>
          <div className="text-[13px] leading-relaxed" style={{ color: "#E5E7EB" }}>
            生产日期目标实印 ≥ 3.00mm → 已自动反算安全字号 <strong>12.11 pt</strong>（实印 3.09mm）。
          </div>
          <div className="text-[12px]" style={{ color: "#9AA4B6" }}>
            常规配料表正文实印 2.06mm（≥ 1.80mm 标线），小字纯黑 K=100% 防套印重影。
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-2.5">
          <div className="nl-mono text-[10.5px] tracking-[0.08em]" style={{ color: "#8B95A7" }}>
            印前终稿与设计软件直连
          </div>
          <div
            className="p-2.5 rounded-[6px] text-[12px]"
            style={{ backgroundColor: "rgba(155,200,186,0.14)", color: "#9BC8BA" }}
          >
            ✓ 已生成 8 个口味矢量终稿（PDF / EPS）
          </div>
          <div
            className="p-2.5 rounded-[6px] text-[12px]"
            style={{ backgroundColor: "rgba(255,255,255,0.05)", color: "#D1D5DB" }}
          >
            → 一键回填 Illustrator 独立图层（可 Ctrl+Z 撤销）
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
          <strong style={{ color: "var(--nl-text)" }}>系统支持：</strong>macOS 13+（Apple Silicon / Intel）· Windows 10/11
        </span>
        <span>
          <strong style={{ color: "var(--nl-text)" }}>当前版本：</strong>v1.0.0（约 48 MB）
        </span>
        <span>
          <strong style={{ color: "var(--nl-text)" }}>法规库时效：</strong>已同步 2026 六大现行国标
        </span>
      </div>
      <button
        type="button"
        onClick={onOpenDownload}
        className="inline-flex items-center gap-1.5 font-medium cursor-pointer hover:opacity-80"
        style={{ color: "var(--nl-accent)" }}
      >
        <span>下载安装包与 SHA-256 校验</span>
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

        <div className="lg:col-span-5 grid gap-2.5">
          {current.metrics.map((m) => (
            <div
              key={m.label}
              className="px-4 py-3 rounded-[8px] flex items-center justify-between gap-3 text-[13px]"
              style={{
                backgroundColor: "var(--nl-well)",
                border: "1px solid var(--nl-faint)",
              }}
            >
              <span style={{ color: "var(--nl-muted)" }}>{m.label}</span>
              <strong style={{ color: "var(--nl-text)" }}>{m.value}</strong>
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
      <section id="compare" className="max-w-[1328px] w-full mx-auto px-6 pb-16 space-y-6" aria-labelledby="nl-compare-heading">
        <div className="space-y-2">
          <div className="nl-mono text-[12.5px] tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
            方案对比
          </div>
          <h2
            id="nl-compare-heading"
            className="nl-serif text-[28px] sm:text-[36px] font-semibold tracking-[-0.015em]"
            style={{ color: "var(--nl-text)" }}
          >
            相比人工翻国标与在线审标网站，食标尺把法规核验与印前终稿一次打通。
          </h2>
        </div>

        <div
          className="rounded-[10px] overflow-x-auto"
          style={{ backgroundColor: "var(--nl-panel)", border: "1px solid var(--nl-faint)" }}
        >
          <table className="w-full text-left border-collapse text-[13.5px]">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--nl-faint)" }}>
                <th className="py-3.5 px-4 font-semibold">核心维度</th>
                <th className="py-3.5 px-4 font-semibold">人工翻国标 + AI 手排</th>
                <th className="py-3.5 px-4 font-semibold">在线云端审标网站</th>
                <th className="py-3.5 px-4 font-bold" style={{ color: "var(--nl-accent)" }}>
                  食标尺 NutriLint（离线桌面买断版）
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                ["配方与刀版保密性", "本地保存，外包协作易泄露", "必须上传配方与原稿到云端", "100% 本机离线核算，配方与刀版 0 KB 外传"],
                ["字高实印防打假", "按字框设 3.0mm，实印常缩水至 2.18mm", "仅审文字，不校验印刷实印字高", "按实心系数反算安全字号 + 3% 冗余，卡尺必过线"],
                ["国标核验确定性", "人工易漏查新国标与隐蔽致敏原", "部分依赖通用 AI，易出现法规幻觉", "2026 六大现行国标逐条公式死算，零幻觉"],
                ["印前与设计衔接", "审完还要手动改回 AI / CorelDRAW", "仅出文字报告，不出印前稿", "直出矢量终稿，一键回填 AI / CDR 独立图层"],
                ["收费与授权方式", "返工或包材报废动辄损失数万元", "按次 / 按款 / 按年持续收费", "¥399 一次买断永久离线可用（含 2 台设备）"],
              ].map(([dim, manual, online, nl]) => (
                <tr key={dim} style={{ borderBottom: "1px solid var(--nl-faint)" }}>
                  <td className="py-3.5 px-4 font-semibold">{dim}</td>
                  <td className="py-3.5 px-4" style={{ color: "var(--nl-muted)" }}>{manual}</td>
                  <td className="py-3.5 px-4" style={{ color: "var(--nl-muted)" }}>{online}</td>
                  <td className="py-3.5 px-4 font-semibold">{nl}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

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
  const [selectedId, setSelectedId] = useState<(typeof DOWNLOAD_PKGS)[number]["id"]>("mac-arm");
  const [triggered, setTriggered] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!open) return null;
  const pkg = DOWNLOAD_PKGS.find((p) => p.id === selectedId) ?? DOWNLOAD_PKGS[0];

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
      aria-label="下载食标尺桌面离线版"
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
            <div className="nl-mono text-[11px]" style={{ color: "var(--nl-accent)" }}>
              DESKTOP V1.0.0 · 离线桌面版
            </div>
            <h3 className="nl-serif text-[24px] font-semibold mt-1">下载食标尺桌面离线安装包</h3>
          </div>
          <button
            type="button"
            aria-label="关闭下载弹窗"
            onClick={onClose}
            className="p-1.5 rounded-[6px] cursor-pointer"
            style={{ border: "1px solid var(--nl-line)", color: "var(--nl-second)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid gap-2.5" role="radiogroup" aria-label="选择系统安装包">
          {DOWNLOAD_PKGS.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setSelectedId(item.id);
                  setTriggered(false);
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

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setTriggered(true)}
            className="inline-flex items-center gap-2 px-5 h-[44px] rounded-[6px] text-[13.5px] font-semibold cursor-pointer nl-press"
            style={{ backgroundColor: "var(--nl-button)", color: "var(--nl-on-button)" }}
          >
            <span>下载 {pkg.file}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 h-[44px] rounded-[6px] text-[13px] font-medium cursor-pointer"
            style={{ border: "1px solid var(--nl-line)", color: "var(--nl-text)" }}
          >
            {copied ? "已复制 SHA-256 校验命令" : "复制 SHA-256 校验命令"}
          </button>
        </div>

        {triggered && (
          <div
            className="p-4 rounded-[8px] space-y-1.5 text-[12.5px]"
            style={{ backgroundColor: "var(--nl-well)", border: "1px solid var(--nl-line)" }}
            role="status"
          >
            <div className="font-semibold" style={{ color: "var(--nl-text)" }}>
              {pkg.file} 尚未开放下载
            </div>
            <div style={{ color: "var(--nl-second)" }}>
              正式发布时，这里会给出下载链接和与安装包逐一对应的 SHA-256 校验值；届时可在终端运行以下命令校验文件完整性：
            </div>
            <code className="block nl-mono text-[11.5px] p-2 rounded bg-black/20 overflow-x-auto">
              {pkg.cmd}
            </code>
          </div>
        )}

        <div
          className="pt-4 text-[12.5px] flex items-start gap-2.5"
          style={{ borderTop: "1px solid var(--nl-faint)", color: "var(--nl-muted)" }}
        >
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--nl-ok)" }} />
          <span>
            免费体验版内置示例配方，安装即用无需注册账号；商业买断版（¥399，含 2 台设备）在软件内输入离线激活码即可解锁全量印前导出与 AI / CDR 直连。
          </span>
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
