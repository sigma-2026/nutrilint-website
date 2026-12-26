import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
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
      className="max-w-[1328px] w-full mx-auto px-6 py-20 lg:py-28 space-y-14"
      aria-labelledby="nl-samples-heading"
    >
      {/* Offline zero-upload trust banner */}
      <div
        className="rounded-[12px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
        style={{
          backgroundColor: "var(--nl-panel)",
          border: "1px solid var(--nl-faint)",
        }}
      >
        <div className="space-y-2.5 max-w-[680px]">
          <div className="inline-flex items-center gap-2 nl-mono text-[11px] tracking-[0.12em]" style={{ color: "var(--nl-ok)" }}>
            <WifiOff className="w-3.5 h-3.5" />
            <span>ZERO-UPLOAD OFFLINE</span>
          </div>
          <h2 className="nl-serif text-[22px] sm:text-[26px] font-semibold leading-snug">
            断网可用，配方与原稿 100% 留在本机。
          </h2>
          <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
            所有核验与排版均在本地离线引擎完成，0 KB 上传云端。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="inline-flex items-center gap-2 px-4 h-[40px] rounded-[6px] text-[13px] font-medium cursor-pointer"
            style={{ border: "1px solid var(--nl-line)", color: "var(--nl-text)" }}
          >
            <Lock className="w-3.5 h-3.5" style={{ color: "var(--nl-ok)" }} />
            <span>保密说明</span>
          </button>
          <button
            type="button"
            onClick={onOpenDownload}
            className="inline-flex items-center gap-2 px-4 h-[40px] rounded-[6px] text-[13px] font-semibold cursor-pointer nl-press"
            style={{ backgroundColor: "var(--nl-button)", color: "var(--nl-on-button)" }}
          >
            <span>查看桌面版</span>
          </button>
        </div>
      </div>

      {/* Real engine-generated sample PDFs */}
      <div className="space-y-3">
        <div className="nl-mono text-[11.5px] tracking-[0.12em]" style={{ color: "var(--nl-accent)" }}>
          REAL OUTPUTS / 真实样单 PDF
        </div>
        <h3 id="nl-samples-heading" className="nl-serif text-[26px] sm:text-[34px] font-semibold leading-tight">
          3 份真实整改与签字确认单，直接打开核验。
        </h3>
        <p className="text-[14px] max-w-[620px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
          由本机引擎实时生成，含法定摘要、字高对照与双签字留档栏。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {WEBSITE_SAMPLE_REPORTS.map((sample) => {
          const isPass = sample.can_export_final;
          const accentColor = isPass ? "var(--nl-ok)" : "var(--nl-accent)";
          return (
            <article
              key={sample.id}
              className="rounded-[12px] p-6 flex flex-col justify-between gap-6"
              style={{
                backgroundColor: "var(--nl-panel)",
                border: "1px solid var(--nl-faint)",
              }}
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] nl-mono text-[11px] font-medium whitespace-nowrap"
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
                  <span className="nl-mono text-[11px] whitespace-nowrap" style={{ color: "var(--nl-muted)" }}>
                    {sample.file_size_kb} KB
                  </span>
                </div>

                <div>
                  <h4 className="text-[16.5px] font-semibold leading-snug">{sample.title}</h4>
                  <p className="text-[13px] leading-relaxed mt-2" style={{ color: "var(--nl-second)" }}>
                    {sample.subtitle}
                  </p>
                </div>

                {/* Clean hairline stats row (no nested dark box) */}
                <div
                  className="py-3.5 grid grid-cols-2 gap-3 text-[12px]"
                  style={{
                    borderTop: "1px solid var(--nl-faint)",
                    borderBottom: "1px solid var(--nl-faint)",
                  }}
                >
                  <div>
                    <div style={{ color: "var(--nl-muted)" }}>核验统计</div>
                    <div className="nl-mono font-medium mt-1 whitespace-nowrap" style={{ color: "var(--nl-text)" }}>
                      {isPass
                        ? `0 必改 · ${sample.pass_count} 通过`
                        : `${sample.block_count} 必改 · ${sample.upcoming_count} 预警`}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: "var(--nl-muted)" }}>实印字高</div>
                    <div
                      className="nl-mono font-medium mt-1 whitespace-nowrap"
                      style={{
                        color:
                          sample.actual_solid_text_mm >= sample.min_text_height_mm
                            ? "var(--nl-ok)"
                            : "var(--nl-accent)",
                      }}
                    >
                      {sample.actual_solid_text_mm.toFixed(2)} / {sample.min_text_height_mm.toFixed(1)} mm
                    </div>
                  </div>
                </div>

                {/* Top 2 concise highlights */}
                <ul className="space-y-2 text-[12.5px]" style={{ color: "var(--nl-second)" }}>
                  {sample.highlights.slice(0, 2).map((item) => (
                    <li key={item} className="flex items-start gap-2.5 leading-snug">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5"
                        style={{ backgroundColor: accentColor }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-1">
                <div className="inline-flex items-center gap-1.5 nl-mono text-[10.5px]" style={{ color: "var(--nl-muted)" }}>
                  <ShieldCheck className="w-3 h-3" style={{ color: "var(--nl-ok)" }} />
                  <span>SHA-256: {sample.sha256_short}</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={sample.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-[40px] rounded-[6px] text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5"
                    style={{
                      border: "1px solid var(--nl-line)",
                      color: "var(--nl-text)",
                    }}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>预览</span>
                  </a>
                  <a
                    href={sample.href}
                    download={sample.filename}
                    className="h-[40px] rounded-[6px] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 nl-press"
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

      <p className="text-[13px] leading-relaxed" style={{ color: "var(--nl-muted)" }}>
        免费版支持无限次核验并导出带水印确认单；每台设备含 3 次无水印终稿体验，按需买断{" "}
        <a href="#buyout" className="underline underline-offset-2" style={{ color: "var(--nl-text)" }}>
          ¥399 离线版 →
        </a>
      </p>
    </section>
  );
};
