import React from "react";
import { Download, ExternalLink } from "lucide-react";
import { WEBSITE_SAMPLE_REPORTS } from "../data/samplesManifest";
import { withBase } from "../lib/assetPath";
import { EditorialHairline } from "./MotionPrimitives";
import { RevealBlock } from "./NutriLintShowcase";

export const SampleReportsSection: React.FC<{
  onOpenPrivacy: () => void;
  onOpenDownload: () => void;
}> = ({ onOpenPrivacy, onOpenDownload }) => {
  return (
    <section
      id="samples"
      className="max-w-[1328px] w-full mx-auto px-6 py-14 lg:py-20 space-y-14"
      aria-labelledby="nl-samples-heading"
    >
      {/* Calm offline statement — open layout, editorial hairline draw */}
      <div>
        <EditorialHairline />
        <RevealBlock>
          <div className="pt-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="space-y-2.5 max-w-[640px]">
              <p className="text-[12.5px]" style={{ color: "var(--nl-muted)" }}>
                离线架构 · 零上传
              </p>
              <h2 className="nl-serif text-[26px] sm:text-[32px] font-semibold leading-[1.28] tracking-[-0.015em]">
                断网可用，配方与原稿留在本机
              </h2>
              <p className="text-[14.5px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
                确定性规则引擎核验、字高(mm)反算与印前排版全部在本地执行，零上传配方表与包装源文件。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-[13.5px] shrink-0">
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="cursor-pointer underline underline-offset-4 hover:opacity-75 transition-opacity"
                style={{ color: "var(--nl-second)" }}
              >
                保密说明
              </button>
              <button
                type="button"
                onClick={onOpenDownload}
                className="inline-flex items-center gap-2 px-5 h-[42px] rounded-[4px] font-medium cursor-pointer nl-press"
                style={{ backgroundColor: "var(--nl-button)", color: "var(--nl-on-button)" }}
              >
                <span>查看桌面版</span>
              </button>
            </div>
          </div>
        </RevealBlock>
      </div>

      {/* Specimen index — unboxed 3-column typographic layout with staggered reveal */}
      <div className="space-y-12">
        <RevealBlock>
          <div className="space-y-2.5 max-w-[620px]">
            <p className="text-[12.5px]" style={{ color: "var(--nl-muted)" }}>
              直出样单
            </p>
            <h3 id="nl-samples-heading" className="nl-serif text-[26px] sm:text-[34px] font-semibold leading-[1.25] tracking-[-0.015em]">
              3 份真实整改与签字确认单 PDF
            </h3>
            <p className="text-[14px] leading-relaxed" style={{ color: "var(--nl-second)" }}>
              含法定摘要、实印字高(mm)对照与双签字留档栏，免登录直链打开或下载核对版面与规则深度。
            </p>
          </div>
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-10">
          {WEBSITE_SAMPLE_REPORTS.map((sample, idx) => {
            const isPass = sample.can_export_final;
            const statusText = isPass ? "已通过 · 可下印" : "阻断整改单";
            const statusColor = isPass ? "var(--nl-ok)" : "var(--nl-accent)";
            return (
              <RevealBlock key={sample.id} delayMs={idx * 75} className="flex">
                <article
                  className="pt-6 flex flex-col justify-between gap-7 w-full transition-transform duration-200 hover:-translate-y-0.5"
                  style={{ borderTop: "1px solid var(--nl-line)" }}
                >
                  <div className="space-y-4">
                    <div className="flex items-baseline justify-between gap-3 text-[12px]">
                      <span className="font-medium whitespace-nowrap" style={{ color: statusColor }}>
                        {statusText}
                      </span>
                      <span className="nl-mono whitespace-nowrap" style={{ color: "var(--nl-muted)" }}>
                        PDF · {sample.file_size_kb} KB
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-[17.5px] font-semibold leading-snug tracking-[-0.01em]">
                        {sample.title}
                      </h4>
                      <p className="text-[13.5px] leading-[1.7]" style={{ color: "var(--nl-second)" }}>
                        {sample.subtitle}
                      </p>
                    </div>

                    <dl
                      className="pt-4 grid grid-cols-2 gap-4 text-[12.5px]"
                      style={{ borderTop: "1px solid var(--nl-faint)" }}
                    >
                      <div>
                        <dt style={{ color: "var(--nl-muted)" }}>核验结果</dt>
                        <dd className="nl-mono font-medium mt-1 whitespace-nowrap" style={{ color: "var(--nl-text)" }}>
                          {isPass
                            ? `0 必改 · ${sample.pass_count} 通过`
                            : `${sample.block_count} 必改 · ${sample.upcoming_count} 预警`}
                        </dd>
                      </div>
                      <div>
                        <dt style={{ color: "var(--nl-muted)" }}>实印字高</dt>
                        <dd
                          className="nl-mono font-medium mt-1 whitespace-nowrap"
                          style={{ color: isPass ? "var(--nl-ok)" : "var(--nl-text)" }}
                        >
                          {sample.actual_solid_text_mm.toFixed(2)} / {sample.min_text_height_mm.toFixed(1)} mm
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div
                    className="pt-4 flex items-center justify-between gap-4 text-[13px]"
                    style={{ borderTop: "1px solid var(--nl-faint)" }}
                  >
                    <div className="flex items-center gap-5">
                      <a
                        href={withBase(sample.href)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4 hover:opacity-75 transition-opacity"
                        style={{ color: "var(--nl-text)" }}
                      >
                        <span>预览</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={withBase(sample.href)}
                        download={sample.filename}
                        className="inline-flex items-center gap-1.5 hover:opacity-75 transition-opacity"
                        style={{ color: "var(--nl-second)" }}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>下载</span>
                      </a>
                    </div>
                    <span className="nl-mono text-[11px] truncate" style={{ color: "var(--nl-muted)" }}>
                      #{sample.sha256_short.slice(0, 8)}
                    </span>
                  </div>
                </article>
              </RevealBlock>
            );
          })}
        </div>

        <RevealBlock delayMs={120}>
          <div className="flex flex-wrap items-center justify-between gap-4 text-[13px]" style={{ color: "var(--nl-muted)" }}>
            <p>
              免费版支持无限次核验与带水印确认单，每台设备含 3 次无水印终稿体验。{" "}
              <a href="#buyout" className="underline underline-offset-4" style={{ color: "var(--nl-text)" }}>
                查看 V1.0 离线买断定价
              </a>
            </p>
            <a
              href={withBase("downloads/gb7718-2025-label-prepress-checklist.md")}
              download="GB7718-2025_GB28050-2025_预包装食品标签换版与印前避坑核对清单.md"
              className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:opacity-75 transition-opacity"
              style={{ color: "var(--nl-text)" }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>免登录下载：2025 新标换版与印前避坑核对清单 (.md)</span>
            </a>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
};
