import React, { useCallback, useEffect, useState } from "react";
import {
  NUTRILINT_THEME_STORAGE_KEY,
  type NutriLintTheme,
} from "../tokens.ts";

export function useNutriLintTheme(defaultTheme: NutriLintTheme = "night") {
  const [theme, setThemeState] = useState<NutriLintTheme>(defaultTheme);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(NUTRILINT_THEME_STORAGE_KEY);
    const initial: NutriLintTheme =
      saved === "day" || saved === "night"
        ? saved
        : (document.documentElement.getAttribute("data-theme") as NutriLintTheme) || defaultTheme;
    setThemeState(initial);
    document.documentElement.setAttribute("data-theme", initial);

    const onThemeSync = (e: Event) => {
      const detail = (e as CustomEvent<NutriLintTheme>).detail;
      if (detail === "night" || detail === "day") {
        setThemeState(detail);
      }
    };
    window.addEventListener("nutrilint-theme-change", onThemeSync);
    return () => window.removeEventListener("nutrilint-theme-change", onThemeSync);
  }, [defaultTheme]);

  const setTheme = useCallback((next: NutriLintTheme) => {
    setThemeState(next);
    if (typeof window !== "undefined") {
      document.documentElement.setAttribute("data-theme", next);
      window.localStorage.setItem(NUTRILINT_THEME_STORAGE_KEY, next);
      window.dispatchEvent(new CustomEvent("nutrilint-theme-change", { detail: next }));
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "night" ? "day" : "night");
  }, [setTheme, theme]);

  return { theme, setTheme, toggleTheme };
}

/** 宣纸 × 尺框 — NutriLint Geometric Seal Mark */
export const BrandSeal: React.FC<{ size?: number; className?: string }> = ({
  size = 34,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 88 88"
    fill="none"
    className={`inline-block shrink-0 select-none ${className}`}
    aria-hidden="true"
  >
    <rect
      x="0.75"
      y="0.75"
      width="86.5"
      height="86.5"
      rx="20"
      fill="#F5F1E6"
      stroke="#DFD8C8"
      strokeWidth="1.5"
    />
    <path d="M16 24H24V64H64V72H16V24Z" fill="#A63426" />
    <rect x="32" y="32" width="24" height="8" fill="#A63426" />
    <rect x="32" y="48" width="24" height="8" fill="#A63426" />
    <rect x="64" y="16" width="8" height="8" fill="#1C1917" />
  </svg>
);

/** ◐ 外观 — Night (夜校) / Day (日校) Dual-Theme Toggle */
export const ThemeToggle: React.FC<{
  className?: string;
  compact?: boolean;
}> = ({ className = "", compact = false }) => {
  const { theme, toggleTheme } = useNutriLintTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={theme === "night" ? "当前：夜校主题，点击切换日校" : "当前：日校主题，点击切换夜校"}
      className={`inline-flex items-center gap-1.5 text-[13px] nl-press cursor-pointer select-none hover:opacity-85 ${className}`}
      style={{ color: "var(--nl-second)" }}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        className="shrink-0 nl-chevron"
        style={{ transform: theme === "day" ? "rotate(180deg)" : "rotate(0deg)" }}
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M8 1.75A6.25 6.25 0 0 0 8 14.25V1.75Z"
          fill="currentColor"
        />
      </svg>
      {!compact && <span>外观</span>}
    </button>
  );
};

/** 实印字高光学对比图 — Shared Baseline Caliper Comparison (Paper Substrate) */
export const OpticalGlyphCompare: React.FC<{
  actualMm: number;
  targetMm: number;
  glyph?: string;
  compact?: boolean;
  showCaptions?: boolean;
}> = ({
  actualMm,
  targetMm,
  glyph = "净",
  compact = false,
  showCaptions = false,
}) => {
  const ratio = Math.max(0.45, Math.min(1.05, actualMm / Math.max(0.5, targetMm)));
  const rightSize = compact ? 52 : 66;
  const leftSize = Math.round(rightSize * ratio);
  const svgH = compact ? 84 : 112;
  const baseY = compact ? 64 : 84;
  const rightTopY = baseY - rightSize * 0.78;
  const leftTopY = baseY - leftSize * 0.78;

  return (
    <div
      className="w-full rounded-[6px] overflow-hidden select-none"
      style={{
        backgroundColor: "var(--nl-paper)",
        border: "1px solid var(--nl-faint)",
      }}
    >
      <svg
        viewBox={`0 0 280 ${svgH}`}
        className="w-full h-auto block"
        role="img"
        aria-label={`实印 ${actualMm.toFixed(2)}mm 与目标 ${targetMm.toFixed(2)}mm 对比`}
      >
        {/* Left: Actual */}
        <line x1="20" y1={leftTopY} x2="122" y2={leftTopY} stroke="#D1D5DB" strokeWidth="1" />
        <line x1="20" y1={baseY} x2="122" y2={baseY} stroke="#B85342" strokeWidth="1" />
        <line x1="106" y1={leftTopY} x2="106" y2={baseY} stroke="#B85342" strokeWidth="1" />
        <line x1="102" y1={leftTopY} x2="110" y2={leftTopY} stroke="#B85342" strokeWidth="1" />
        <line x1="102" y1={baseY} x2="110" y2={baseY} stroke="#B85342" strokeWidth="1" />
        <text
          x="56"
          y={baseY - 3}
          textAnchor="middle"
          fill="#202226"
          style={{
            fontFamily: "var(--nl-font-serif)",
            fontSize: `${leftSize}px`,
            fontWeight: 600,
          }}
        >
          {glyph}
        </text>

        {/* Right: Target */}
        <line x1="146" y1={rightTopY} x2="262" y2={rightTopY} stroke="#D1D5DB" strokeWidth="1" />
        <line x1="146" y1={baseY} x2="262" y2={baseY} stroke="#B85342" strokeWidth="1" />
        <line x1="246" y1={rightTopY} x2="246" y2={baseY} stroke="#B85342" strokeWidth="1" />
        <line x1="242" y1={rightTopY} x2="250" y2={rightTopY} stroke="#B85342" strokeWidth="1" />
        <line x1="242" y1={baseY} x2="250" y2={baseY} stroke="#B85342" strokeWidth="1" />
        <text
          x="192"
          y={baseY - 3}
          textAnchor="middle"
          fill="#202226"
          style={{
            fontFamily: "var(--nl-font-serif)",
            fontSize: `${rightSize}px`,
            fontWeight: 600,
          }}
        >
          {glyph}
        </text>

        {showCaptions && (
          <>
            <text
              x="30"
              y={svgH - 8}
              fill="#963E2B"
              style={{ fontFamily: "var(--nl-font-mono)", fontSize: "12px", fontWeight: 500 }}
            >
              {actualMm.toFixed(2)} mm
            </text>
            <text
              x="154"
              y={svgH - 8}
              fill="#202226"
              style={{ fontFamily: "var(--nl-font-mono)", fontSize: "12px", fontWeight: 500 }}
            >
              {targetMm.toFixed(2)} mm
            </text>
          </>
        )}
      </svg>
    </div>
  );
};

/** 包装立体小盒缩略图 — Used in Studio Left Sidebar & WeChat Approval Card */
export const PackagingBoxMockup: React.FC<{
  size?: "sm" | "md";
  title?: string;
  netWeight?: string;
}> = ({ size = "md", title = "苏打饼干", netWeight = "100 g" }) => {
  const isSm = size === "sm";
  if (isSm) {
    return (
      <div
        className="w-11 h-14 rounded-[4px] shrink-0 overflow-hidden flex flex-col justify-between p-1 select-none"
        style={{
          backgroundColor: "var(--nl-paper)",
          border: "1px solid var(--nl-paper-rule)",
          color: "var(--nl-paper-ink)",
        }}
      >
        <div className="text-[5px] nl-mono text-center opacity-70 leading-none">NL / 024</div>
        <div className="text-[7px] nl-serif font-semibold text-center leading-tight truncate">
          {title}
        </div>
        <div
          className="flex-1 my-0.5 rounded-[2px] flex items-center justify-center"
          style={{ backgroundColor: "var(--nl-seal)" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 19C12 19 6 14 6 9C6 6 9 4 12 4C15 4 18 6 18 9C18 14 12 19 12 19Z"
              fill="#FFFFFF"
              fillOpacity="0.9"
            />
            <path d="M12 5V19" stroke="#AB3C2B" strokeWidth="1.2" />
          </svg>
        </div>
        <div className="text-[5px] nl-mono text-right opacity-70 leading-none">{netWeight}</div>
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 116 144"
      className="w-[96px] h-[120px] shrink-0 select-none"
      role="img"
      aria-label={`${title} 包装立体示意`}
    >
      {/* Top flap */}
      <polygon points="10,16 32,6 106,22 84,32" fill="#ECEEF1" stroke="#CBD0D7" strokeWidth="1" />
      {/* Right side nutrition panel */}
      <polygon points="84,32 106,22 106,126 84,136" fill="#DFE2E7" stroke="#CBD0D7" strokeWidth="1" />
      {/* Mini nutrition lines on side */}
      <line x1="88" y1="42" x2="102" y2="36" stroke="#6B7280" strokeWidth="1.5" />
      <line x1="88" y1="49" x2="102" y2="43" stroke="#9CA3AF" strokeWidth="1" />
      <line x1="88" y1="56" x2="102" y2="50" stroke="#9CA3AF" strokeWidth="1" />
      <line x1="88" y1="63" x2="102" y2="57" stroke="#9CA3AF" strokeWidth="1" />
      <line x1="88" y1="70" x2="102" y2="64" stroke="#9CA3AF" strokeWidth="1" />
      {/* Mini barcode on side */}
      <g transform="translate(88, 95) skewY(-24)">
        {[0, 3, 5, 8, 10, 13].map((x) => (
          <rect key={x} x={x} y="0" width={x % 2 === 0 ? 1.8 : 1} height="18" fill="#374151" />
        ))}
      </g>
      {/* Front face */}
      <polygon points="10,16 84,32 84,136 10,120" fill="#FAFAFB" stroke="#CBD0D7" strokeWidth="1" />
      {/* Vermilion header stripe */}
      <line x1="14" y1="22" x2="80" y2="36" stroke="#AB3C2B" strokeWidth="1.6" />
      <text
        x="16"
        y="34"
        fill="#535961"
        transform="skewY(12)"
        style={{ fontFamily: "var(--nl-font-mono)", fontSize: "6px" }}
      >
        NL / 024
      </text>
      <text
        x="16"
        y="42"
        fill="#202226"
        transform="skewY(12)"
        style={{ fontFamily: "var(--nl-font-sans)", fontSize: "6.5px", fontWeight: 600 }}
      >
        SODA CRACKERS
      </text>
      <text
        x="16"
        y="55"
        fill="#202226"
        transform="skewY(12)"
        style={{ fontFamily: "var(--nl-font-serif)", fontSize: "13px", fontWeight: 600 }}
      >
        {title.slice(0, 4)}
      </text>
      {/* Vermilion artwork block */}
      <polygon points="16,66 78,79 78,120 16,107" fill="#B63E2C" />
      {/* Wheat stalk illustration */}
      <path
        d="M47 110 C47 98 54 88 62 82 M47 104 C43 101 41 96 42 92 M49 98 C45 95 44 90 46 86 M52 92 C49 89 49 84 52 81 M50 103 C55 102 59 99 61 95 M53 96 C58 95 61 92 63 88"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <text
        x="16"
        y="117"
        fill="#535961"
        transform="skewY(12)"
        style={{ fontFamily: "var(--nl-font-mono)", fontSize: "5.5px" }}
      >
        ORIGINAL
      </text>
      <text
        x="58"
        y="117"
        fill="#202226"
        transform="skewY(12)"
        style={{ fontFamily: "var(--nl-font-mono)", fontSize: "7.5px", fontWeight: 600 }}
      >
        {netWeight}
      </text>
    </svg>
  );
};

/** 展开刀版 · 标签定位卡片 — Landing Page Hero Right Visual */
export const DielineArtwork = ({corrected = false}: {corrected?: boolean}) => (
        <g transform="rotate(-5 280 175)">
          {/* Left Side Panel */}
          <rect x="64" y="74" width="60" height="196" fill="#DDE1E7" stroke="#A8B0BA" strokeWidth="1" strokeDasharray="4 3" />
          <polygon points="64,74 72,48 116,48 124,74" fill="#D5DAE1" stroke="#A8B0BA" strokeWidth="1" />
          <text x="74" y="218" fill="#202226" style={{ fontFamily: "var(--nl-font-mono)", fontSize: "14px", fontWeight: 600 }}>250 g</text>
          <text x="74" y="234" fill="#535961" style={{ fontFamily: "var(--nl-font-mono)", fontSize: "7.5px", letterSpacing: "0.14em" }}>ORIGINAL</text>

          {/* Front Panel */}
          <rect x="124" y="74" width="144" height="196" fill="#FAFAFB" stroke="#A8B0BA" strokeWidth="1" />
          <polygon points="124,74 132,38 260,38 268,74" fill="#F4F5F7" stroke="#A8B0BA" strokeWidth="1" />
          <polygon points="124,270 132,302 260,302 268,270" fill="#ECEEF2" stroke="#A8B0BA" strokeWidth="1" />
          <text x="166" y="60" fill="#535961" style={{ fontFamily: "var(--nl-font-mono)", fontSize: "10px" }}>NL / 024</text>
          <line x1="124" y1="74" x2="268" y2="74" stroke="#AB3C2B" strokeWidth="2.5" />
          <text x="134" y="92" fill="#535961" style={{ fontFamily: "var(--nl-font-mono)", fontSize: "8.5px" }}>NL / 024</text>
          <text x="134" y="106" fill="#202226" style={{ fontFamily: "var(--nl-font-sans)", fontSize: "11px", fontWeight: 600 }}>SODA CRACKERS</text>
          <text x="134" y="136" fill="#202226" style={{ fontFamily: "var(--nl-font-serif)", fontSize: "26px", fontWeight: 600 }}>苏打饼干</text>
          {/* Vermilion graphic block */}
          <rect x="134" y="148" width="124" height="82" fill="#B53E2C" />
          {/* Wheat stalk */}
          <path
            d="M196 222 C198 200 208 180 222 166 M195 212 C188 206 184 198 186 190 M199 200 C193 194 190 186 193 179 M204 188 C199 183 198 176 202 170 M201 208 C209 206 216 200 220 192 M206 196 C214 194 220 188 224 180"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <text x="134" y="248" fill="#535961" style={{ fontFamily: "var(--nl-font-mono)", fontSize: "8px", letterSpacing: "0.18em" }}>ORIGINAL</text>
          <text x="220" y="248" fill="#202226" style={{ fontFamily: "var(--nl-font-mono)", fontSize: "13px", fontWeight: 600 }}>250 g</text>
          <line x1="134" y1="255" x2="258" y2="255" stroke="#CBD0D7" strokeWidth="0.8" />
          <text x="134" y="264" fill="#535961" style={{ fontFamily: "var(--nl-font-sans)", fontSize: "7.5px" }}>食标尺</text>
          <text x="224" y="264" fill="#535961" style={{ fontFamily: "var(--nl-font-mono)", fontSize: "7.5px" }}>NL / 024</text>

          {/* Spine / Ingredients Panel */}
          <rect x="268" y="74" width="60" height="196" fill="#DDE1E7" stroke="#A8B0BA" strokeWidth="1" strokeDasharray="4 3" />
          <polygon points="268,74 276,48 320,48 328,74" fill="#D5DAE1" stroke="#A8B0BA" strokeWidth="1" />
          <text x="275" y="96" fill="#202226" style={{ fontFamily: "var(--nl-font-sans)", fontSize: "11px", fontWeight: 600 }}>配料表</text>
          {[108, 117, 126, 135, 144, 153].map((y, i) => (
            <rect key={y} x="275" y={y} width={i % 2 === 0 ? 44 : 36} height="2.2" fill="#8A929E" rx="1" />
          ))}
          <text x="275" y="182" fill="#535961" style={{ fontFamily: "var(--nl-font-mono)", fontSize: "8.5px" }}>NL / 024</text>
          <rect x="275" y="192" width="44" height="16" fill="#C7CDD6" rx="1" />
          <g transform="translate(275, 224)">
            {[0, 4, 7, 11, 14, 17, 22, 25, 29, 32, 36, 40].map((x, idx) => (
              <rect key={x} x={x} y="0" width={idx % 3 === 0 ? 2.4 : 1.2} height="24" fill="#374151" />
            ))}
          </g>

          {/* Back Panel (Nutrition Table — Highlighted) */}
          <rect x="328" y="74" width="144" height="196" fill="#FFFFFF" stroke="#A8B0BA" strokeWidth="1" />
          <polygon points="328,74 336,38 464,38 472,74" fill="#E6E9EE" stroke="#A8B0BA" strokeWidth="1" />
          <polygon points="328,270 336,302 464,302 472,270" fill="#DDE1E7" stroke="#A8B0BA" strokeWidth="1" />
          <polygon points="472,82 486,92 486,252 472,262" fill="#CFD4DC" stroke="#A8B0BA" strokeWidth="1" />
          <text x="340" y="98" fill="#202226" style={{ fontFamily: "var(--nl-font-sans)", fontSize: "12px", fontWeight: 700 }}>营养成分表</text>
          <line x1="340" y1="106" x2="460" y2="106" stroke="#202226" strokeWidth="1.4" />
          {[116, 127, 138, 149, 160, 171, 182, 193, 204].map((y, idx) => (
            <g key={y}>
              <rect x="340" y={y} width={idx % 2 === 0 ? 52 : 38} height="2.4" fill="#6B7280" rx="1" />
              <rect x="442" y={y} width="18" height="2.4" fill="#6B7280" rx="1" />
              <line x1="340" y1={y + 6} x2="460" y2={y + 6} stroke="#E5E7EB" strokeWidth="0.7" />
            </g>
          ))}
          {/* Back barcode */}
          <g transform="translate(340, 228)">
            {[0, 4, 7, 12, 15, 19, 24, 28, 31, 36, 40, 43, 48, 52, 56, 60, 64, 68].map((x, idx) => (
              <rect key={x} x={x} y="0" width={idx % 3 === 0 ? 2.6 : 1.3} height="22" fill="#202226" />
            ))}
          </g>

          <text x="340" y="219" fill="#202226" fontSize={corrected ? 9.3 : 6.6} fontFamily="var(--nl-font-sans)">净含量 250 g</text>
          {/* Red Callout Target */}
          <circle cx="436" cy="218" r="4" fill="#FFFFFF" stroke="#AB3C2B" strokeWidth="2" />
          <polyline points="440,218 492,218 492,276 456,276" fill="none" stroke="#AB3C2B" strokeWidth="1.6" />
          <text x="454" y="292" fill="#202226" style={{ fontFamily: "var(--nl-font-mono)", fontSize: "9.5px", fontWeight: 600 }}>NL / 024</text>
        </g>
);

export const PackagingDielineCard: React.FC = () => (
  <div
    className="rounded-[10px] p-5 flex flex-col gap-4"
    style={{
      backgroundColor: "var(--nl-well)",
      border: "1px solid var(--nl-faint)",
    }}
  >
    <div
      className="flex items-center gap-3 nl-mono text-[11px] tracking-[0.14em]"
      style={{ color: "var(--nl-muted)" }}
    >
      <span>FIG. 02</span>
      <span>/</span>
      <span>DIELINE</span>
    </div>

    {/* Paper Dieline Stage */}
    <div
      className="relative rounded-[4px] p-5 flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: "var(--nl-paper)" }}
    >
      {/* Registration crop marks */}
      <span className="absolute top-3 left-3 text-[#ADB2B9] nl-mono text-xs leading-none">+</span>
      <span className="absolute top-3 right-3 text-[#ADB2B9] nl-mono text-xs leading-none">+</span>
      <span className="absolute bottom-3 left-3 text-[#ADB2B9] nl-mono text-xs leading-none">+</span>
      <span className="absolute bottom-3 right-3 text-[#ADB2B9] nl-mono text-xs leading-none">+</span>

      <svg
        viewBox="0 0 560 350"
        className="w-full max-w-[520px] h-auto block select-none"
        role="img"
        aria-label="包装展开刀版图，背标位于右侧面板"
      >
        <DielineArtwork />
      </svg>
    </div>

    {/* Bottom Caption Card */}
    <div
      className="rounded-[6px] px-4 py-3.5 flex items-center justify-between gap-3"
      style={{
        backgroundColor: "var(--nl-panel)",
        border: "1px solid var(--nl-faint)",
      }}
    >
      <div className="flex items-center gap-3">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          style={{ color: "var(--nl-muted)" }}
          aria-hidden="true"
        >
          <path d="M3 6.5L9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z" />
          <path d="M9 4v13.5M15 6.5V20" />
        </svg>
        <div>
          <div className="text-[15px] font-semibold" style={{ color: "var(--nl-text)" }}>
            包装展开图
          </div>
          <div className="text-[12px]" style={{ color: "var(--nl-muted)" }}>
            背标位于右侧面板
          </div>
        </div>
      </div>
      <span className="nl-mono text-[13px]" style={{ color: "var(--nl-muted)" }}>
        NL-024
      </span>
    </div>
  </div>
);
