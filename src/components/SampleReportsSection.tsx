import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  Lock,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { WEBSITE_SAMPLE_REPORTS } from "../data/samplesManifest";

export const SampleReportsSection: React.FC<{
  onOpenPrivacy: () => void;
  onOpenDownload: () => void;
}> = ({ onOpenPrivacy, onOpenDownload }) => {
  return (
    <section
      id="samples"
      className="max-w-[1328px] w-full mx-auto px-6 py-14 lg:py-18 space-y-10"
      aria-labelledby="nl-samples-heading"
    >
      {/* Offline zero-upload trust banner */}
      <div
        className="rounded-[12px] p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
        style={{
          backgroundColor: "var(--nl-panel)",
          border: "1px solid var(--nl-line)",
        }}
      >
        <div className="space-y-2 max-w-[780px]">
          <div className="inline-flex items-center gap-2 nl-mono text-[11.5px] tracking-[0.12em]" style={{ color: "var(--nl-ok)" }}>
            <WifiOff className="w-3.5 h-3.5" />
            <span>ZERO-UPLOAD OFFLINE ARCHITECTURE</span>
          </div>
          <h2 className="nl-serif text-[22px] sm:text-[26px] font-semibold leading-snug">
            断网可用，配方与未上市包装稿 100% 留在你本机。
          </h2>
          <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
            所有配料占比、营养检测报告、代工合同主体与未上市新品刀模都在本地 Rust 引擎内完成核验与排版，0 KB 上传云端；离线激活码本机验证，彻底打消食品厂与代工厂的配方泄密顾虑。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="inline-flex items-center gap-2 px-4 h-[40px] rounded-[6px] text-[13px] font-medium cursor-pointer"
            style={{ border: "1px solid var(--nl-line)", color: "var(--nl-text)" }}
          >
            <Lock className="w-3.5 h-3.5" style={{ color: "var(--nl-ok)" }} />
            <span>查看断网与保密说明</span>
          </button>
          <button
            type="button"
            onClick={onOpenDownload}
            className="inline-flex items-center gap-2 px-4 h-[40px] rounded-[6px] text-[13px] font-semibold cursor-pointer nl-press"
            style={{ backgroundColor: "var(--nl-button)", color: "var(--nl-on-button)" }}
          >
            <span>下载 / 查看桌面版</span>
          </button>
        </div>
      </div>

      {/* Real engine-generated sample PDFs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-[13px]">
            <span className="nl-mono tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
              REAL OUTPUTS / 真实引擎直出样本
            </span>
            <span style={{ color: "var(--nl-muted)" }}>
              无需安装，先下载看清规则深度与版面精度
            </span>
          </div>
          <span className="nl-mono text-[11.5px]" style={{ color: "var(--nl-muted)" }}>
            均由食标尺 Rust 编译器实时生成 · 矢量轮廓嵌入字体
          </span>
        </div>

        <h3 id="nl-samples-heading" className="nl-serif text-[26px] sm:text-[32px] font-semibold leading-tight">
          3 份真实新标体检与客户签字确认单 PDF，直接打开核验。
        </h3>
        <p className="text-[14px] max-w-[760px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
          每份 PDF 都包含 8 项核心法定信息摘要、实测字高对照、按必改/复核/2027 新标/通过分组的整改勾选清单，以及甲方与承印厂双签字留档栏——可直接转发给甲方、质检或印厂审签。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {WEBSITE_SAMPLE_REPORTS.map((sample) => {
          const isPass = sample.can_export_final;
          const accentColor = isPass ? "var(--nl-ok)" : "var(--nl-accent)";
          return (
            <article
              key={sample.id}
              className="rounded-[10px] p-5 flex flex-col justify-between gap-4"
              style={{
                backgroundColor: "var(--nl-panel)",
                border: "1px solid var(--nl-faint)",
              }}
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] nl-mono text-[11px] font-medium"
                    style={{
                      backgroundColor: isPass ? "rgba(15, 118, 110, 0.12)" : "var(--nl-wash)",
                      color: accentColor,
                    }}
                  >
                    {isPass ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    <span>{sample.badge}</span>
                  </span>
                  <span className="nl-mono text-[11px]" style={{ color: "var(--nl-muted)" }}>
                    PDF · {sample.file_size_kb} KB
                  </span>
                </div>

                <div>
                  <h4 className="text-[16px] font-semibold leading-snug">{sample.title}</h4>
                  <p className="text-[12.5px] leading-relaxed mt-1.5" style={{ color: "var(--nl-second)" }}>
                    {sample.subtitle}
                  </p>
                </div>

                {/* Real engine metrics strip */}
                <div
                  className="rounded-[6px] px-3 py-2.5 grid grid-cols-2 gap-2 text-[11.5px]"
                  style={{
                    backgroundColor: "var(--nl-well)",
                    border: "1px solid var(--nl-faint)",
                  }}
                >
                  <div>
                    <div style={{ color: "var(--nl-muted)" }}>核验统计</div>
                    <div className="nl-mono font-medium mt-0.5" style={{ color: "var(--nl-text)" }}>
                      {isPass
                        ? `0 必改 · ${sample.pass_count} 项通过`
                        : `${sample.block_count} 必改 · ${sample.upcoming_count} 项2027预警`}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: "var(--nl-muted)" }}>常规实印字高</div>
                    <div
                      className="nl-mono font-medium mt-0.5"
                      style={{
                        color:
                          sample.actual_solid_text_mm >= sample.min_text_height_mm
                            ? "var(--nl-ok)"
                            : "var(--nl-accent)",
                      }}
                    >
                      {sample.actual_solid_text_mm.toFixed(2)} mm / 下限 {sample.min_text_height_mm.toFixed(1)}
                    </div>
                  </div>
                </div>

                {/* Top 3 real findings */}
                <div className="space-y-1.5">
                  <div className="nl-mono text-[10.5px] tracking-[0.08em]" style={{ color: "var(--nl-muted)" }}>
                    {isPass ? "已通过核心核验（节选）" : "检出必改阻断项（节选）"}
                  </div>
                  <ul className="space-y-1.5 text-[12px]" style={{ color: "var(--nl-second)" }}>
                    {sample.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 leading-snug">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5"
                          style={{ backgroundColor: accentColor }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-2.5 pt-2" style={{ borderTop: "1px solid var(--nl-faint)" }}>
                <div className="flex items-center justify-between nl-mono text-[10.5px]" style={{ color: "var(--nl-muted)" }}>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" style={{ color: "var(--nl-ok)" }} />
                    <span>SHA-256: {sample.sha256_short}</span>
                  </span>
                  <span>联名抬头示例</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={sample.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-[36px] rounded-[6px] text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5"
                    style={{
                      border: "1px solid var(--nl-line)",
                      color: "var(--nl-text)",
                    }}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>在线预览</span>
                  </a>
                  <a
                    href={sample.href}
                    download={sample.filename}
                    className="h-[36px] rounded-[6px] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 nl-press"
                    style={{
                      backgroundColor: "var(--nl-button)",
                      color: "var(--nl-on-button)",
                    }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>下载 PDF</span>
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-3 text-[12.5px] px-4 py-3 rounded-[8px]"
        style={{
          backgroundColor: "var(--nl-well)",
          border: "1px solid var(--nl-faint)",
          color: "var(--nl-second)",
        }}
      >
        <span className="inline-flex items-center gap-2">
          <FileCheck2 className="w-4 h-4 shrink-0" style={{ color: "var(--nl-accent)" }} />
          <span>
            免费桌面版永久不限次数核验并导出带水印《印前合规与签字确认单 PDF》，且每台设备永久赠送 3 次单款无水印印刷终稿体验（不限天数、免注册）；用完 3 次后再激活 ¥399 买断码解锁不限次终稿与批量套版。
          </span>
        </span>
        <a href="#buyout" className="font-semibold underline shrink-0" style={{ color: "var(--nl-text)" }}>
          查看买断说明 →
        </a>
      </div>
    </section>
  );
};
