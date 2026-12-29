import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowRight, RotateCcw, ScanLine } from "lucide-react";
import { DielineLoupe } from "./ProofBench";
import { useAnimatedNumber, useInViewport, useReducedMotion } from "./MotionPrimitives";
import "./press-studio.css";

// Single display glyph outlined on a 200-unit ink box; the guides share its coordinates.
const inkPath =
  "M75.16 67.64Q67.85 74.95 58.04 84.13L54.70 81.00Q82.88 45.72 98.12 0.00Q108.77 4.18 114.30 6.78Q119.83 9.39 119.83 11.06Q119.83 12.73 116.91 13.36Q115.45 13.78 114.41 14.82Q113.36 15.87 106.26 27.77L134.45 27.77L139.67 21.29Q141.13 19.42 142.38 19.42Q144.47 19.42 154.28 26.83Q164.09 34.24 164.09 36.12Q164.09 37.16 160.23 37.16Q156.37 37.16 154.07 38.41Q151.77 39.67 143.53 45.93Q135.28 52.19 124.43 62.21L150.10 62.21L153.86 56.37Q155.11 54.28 157.10 54.28Q159.08 54.28 168.58 59.60Q178.08 64.93 178.08 66.70Q178.08 68.48 170.56 72.23L170.56 96.24L178.08 85.80Q179.33 83.92 180.79 83.92Q182.25 83.92 185.80 86.74Q189.35 89.56 193.95 94.05Q198.54 98.54 198.54 100.00Q198.54 102.51 193.32 102.51L170.56 102.51L170.56 131.52L170.98 141.96Q170.98 144.05 169.00 145.41Q167.01 146.76 161.06 148.96Q155.11 151.15 153.55 151.15Q151.98 151.15 151.98 148.85L151.98 138.00L125.05 138.00L125.05 174.74Q125.05 182.25 122.76 185.91Q120.46 189.56 110.54 194.78Q100.63 200.00 98.33 200.00Q96.03 200.00 95.82 196.66Q95.41 190.40 93.84 187.37Q92.28 184.34 86.95 182.15Q81.63 179.96 69.31 177.24L69.31 172.65Q89.14 174.95 95.93 174.95Q102.71 174.95 104.38 173.70Q106.05 172.44 106.05 169.10L106.05 138.00L71.40 138.00Q67.22 138.00 64.30 139.25L61.38 130.90Q65.14 131.73 69.73 131.73L106.05 131.73L106.05 102.51L60.75 102.51Q56.37 102.51 53.65 103.55L50.73 95.41Q54.49 96.24 59.08 96.24L106.05 96.24L106.05 69.10L82.88 69.10Q78.29 69.10 75.99 70.15ZM101.88 34.66Q91.65 50.10 80.17 62.21L116.91 62.21Q124.84 49.90 132.57 34.66ZM151.98 96.24L151.98 69.10L125.05 69.10L125.05 96.24ZM151.98 131.73L151.98 102.51L125.05 102.51L125.05 131.73ZM12.73 20.25Q30.27 29.65 36.53 35.28Q42.80 40.92 42.80 47.08Q42.80 53.24 39.98 59.39Q37.16 65.55 30.69 65.55Q28.39 65.55 26.62 63.67Q24.84 61.80 24.63 58.46Q23.38 45.93 20.35 38.83Q17.33 31.73 11.06 23.38ZM60.54 45.72L41.75 98.33Q35.28 116.28 35.28 127.56Q35.28 138.83 38.00 154.28Q40.71 169.73 40.71 174.95Q40.71 184.34 35.07 184.34Q25.47 184.34 20.35 180.69Q15.24 177.04 15.24 170.35Q15.24 167.85 15.87 165.14Q19.83 149.90 19.83 135.07Q19.83 127.97 16.39 124.95Q12.94 121.92 0.00 118.37L0.63 114.41Q7.52 114.82 12.63 114.82Q17.75 114.82 20.25 112.94Q22.76 111.06 26.30 104.38L57.62 44.05Z";

const HERO_PILLARS = [
  { label: "现行国标", value: "GB 7718-2025 / 28050-2025 / 2760-2024 / 113号" },
  { label: "实印字高(mm)", value: "确定性规则引擎反算 +3% 冗余" },
  { label: "配方保密", value: "本机离线 · 零上传" },
  { label: "V1.0 离线买断制", value: "¥399 买断 · Win / macOS" },
] as const;

function InkGauge({ proof }: { proof: boolean }) {
  const scale = ((proof ? 3.09 : 2.18) * 54) / 200;
  const topY = 200 - 200 * scale;
  const targetY = 38;
  const lineColor = proof ? "#376453" : "var(--nl-ink-red)";
  return (
    <svg
      className="nl-ink-gauge"
      viewBox="0 0 264 218"
      role="img"
      aria-label={proof ? "校样字高 3.09 毫米，已达标" : "原稿字高 2.18 毫米，低于 3.00 毫米目标"}
    >
      {/* Deficit / safety margin band between 3.00mm statutory dashed line and measured top */}
      <rect
        className="nl-ink-band"
        x="22"
        y={Math.min(targetY, topY)}
        width="235"
        height={Math.abs(topY - targetY)}
        fill={proof ? "rgba(55, 100, 83, 0.11)" : "rgba(150, 62, 43, 0.09)"}
      />
      <g fill="none" stroke="var(--nl-paper-rule)" strokeWidth=".9">
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M6 ${200 - i * 10.8}h${i % 5 === 0 ? 13 : 6}`} />
        ))}
        <path d="M6 13v187M6 38h251" strokeDasharray="3 3" />
      </g>
      <text
        x="24"
        y="32"
        textAnchor="start"
        fill="var(--nl-paper-sub)"
        fontSize="8.8"
        fontFamily="var(--nl-font-mono)"
      >
        国标目标 3.00 mm
      </text>
      <g transform="translate(54 200)">
        <g className="nl-ink-stroke" style={{ transform: `scale(${scale})` }}>
          <path
            transform="translate(0 -200)"
            fill="var(--nl-paper-ink)"
            d={inkPath}
          />
        </g>
      </g>
      <path d="M6 200h251" stroke="var(--nl-paper-ink)" strokeWidth="1" />
      <g
        className="nl-ink-top"
        style={{ transform: `translateY(${topY}px)` }}
        fill={lineColor}
      >
        <path d="M6 0h249" stroke={lineColor} strokeWidth="1.05" />
        <path d="m246 0 9 -3v6z" />
        <text
          x="242"
          y={proof ? -6 : 13}
          textAnchor="end"
          fontSize="8.8"
          fontFamily="var(--nl-font-mono)"
          fontWeight="600"
          fill={lineColor}
        >
          {proof ? "+0.09 mm 余量" : "缺 0.82 mm"}
        </text>
      </g>
    </svg>
  );
}

function Carton({ calibrated }: { calibrated: boolean }) {
  return (
    <svg
      viewBox="48 0 396 346"
      className="nl-carton"
      aria-label="苏打饼干纸盒，校验点标在净含量"
      role="img"
    >
      <defs>
        <linearGradient
          id="nl-stock"
          x2="1"
          y2=".6"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="#FAFAFB" />
          <stop offset=".7" stopColor="#F4F5F7" />
          <stop offset="1" stopColor="#DDE1E7" />
        </linearGradient>
        <linearGradient id="nl-side">
          <stop stopColor="#C7CDD6" />
          <stop offset="1" stopColor="#A8B0BA" />
        </linearGradient>
        <pattern
          id="nl-engrave"
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <path d="M0 0v4" stroke="#AB3C2B" strokeWidth="1" />
        </pattern>
        <filter id="nl-floor">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <g id="nl-biscuit">
          <rect
            x="-34"
            y="-29"
            width="68"
            height="58"
            rx="8"
            fill="#FAFAFB"
            stroke="#963E2B"
            strokeWidth="1.2"
          />
          <rect
            x="-29"
            y="-24"
            width="58"
            height="48"
            rx="5"
            stroke="#963E2B"
            strokeWidth=".9"
            strokeDasharray="1.5 2.5"
            fill="url(#nl-engrave)"
          />
          {[-17, 0, 17].flatMap((x) =>
            [-14, 0, 14].map((y) => (
              <circle
                key={x + ":" + y}
                cx={x}
                cy={y}
                r="2.2"
                fill="#963E2B"
                stroke="#FAFAFB"
                strokeWidth=".7"
              />
            )),
          )}
        </g>
      </defs>
      <ellipse
        className="nl-carton-shadow"
        cx="251"
        cy="318"
        rx="126"
        ry="12"
        fill="var(--nl-text)"
        opacity=".14"
        filter="url(#nl-floor)"
      />
      <g className="nl-carton-solid">
        <g transform="matrix(1,.13,0,1,107,47)">
          <path
            d="M0 0 58 -33 244 -33 186 0Z"
            fill="#F4F5F7"
            stroke="#ADB2B9"
            strokeWidth=".8"
          />
          <path d="m9 -3 45 -25 175 0" fill="none" stroke="#ADB2B9" />
          <text
            x="65"
            y="-10"
            fontSize="9"
            letterSpacing="3"
            fill="#535961"
            transform="skewX(-40)"
          >
            NUTRILINT　024
          </text>
          <g transform="matrix(1,-.57,0,1,186,0)">
            <rect
              width="58"
              height="245"
              fill="url(#nl-side)"
              stroke="#ADB2B9"
            />
            <text x="7" y="25" fontSize="9" fontWeight="700" fill="#202226">
              配料表
            </text>
            {Array.from({ length: 13 }, (_, i) => (
              <rect
                key={i}
                x="7"
                y={33 + i * 5}
                width={i % 3 ? 44 : 32}
                height="1.6"
                fill="#535961"
              />
            ))}
            <path d="M6 122h46m-46 17h46" stroke="#535961" />
            <text x="7" y="133" fontSize="7" fill="#202226">
              NL / 024
            </text>
            {Array.from({ length: 15 }, (_, i) => (
              <rect
                key={i}
                x={8 + i * 2.8}
                y="188"
                width={i % 3 ? 1.1 : 2}
                height="36"
                fill="#202226"
              />
            ))}
          </g>
          <rect
            width="186"
            height="245"
            fill="url(#nl-stock)"
            stroke="#ADB2B9"
            strokeWidth=".8"
          />
          <text
            x="13"
            y="22"
            fontFamily="monospace"
            fontSize="9"
            fill="#535961"
            letterSpacing="2"
          >
            N° 024
          </text>
          <text x="172" y="22" textAnchor="end" fontSize="8" fill="#535961">
            食标尺
          </text>
          <path d="M13 30h160" stroke="#963E2B" />
          <text
            x="13"
            y="49"
            letterSpacing="1.6"
            fill="#202226"
            fontWeight="700"
            fontSize="12"
          >
            SODA CRACKERS
          </text>
          <text
            x="10"
            y="86"
            fill="#202226"
            fontFamily="var(--nl-font-serif)"
            fontSize="36"
            fontWeight="650"
          >
            苏打饼干
          </text>
          <rect x="12" y="98" width="162" height="98" fill="#AB3C2B" />
          <g transform="translate(82 149) rotate(-23)">
            <use href="#nl-biscuit" />
          </g>
          <g transform="translate(107 146) rotate(12)">
            <use href="#nl-biscuit" />
          </g>
          <text
            x="13"
            y="219"
            fill="#202226"
            fontSize={calibrated ? 13 : 10}
            fontWeight="700"
          >
            净含量 250 g
          </text>
          <text
            x="173"
            y="219"
            textAnchor="end"
            fill="#535961"
            fontFamily="monospace"
            fontSize="8"
          >
            ORIGINAL
          </text>
          <path d="M13 227h161" stroke="#ADB2B9" />
          <text x="13" y="237" fontSize="6" fill="#535961" letterSpacing="1.2">
            PRINT PROOF / NL–024
          </text>
          <circle
            className="nl-reticle-pulse"
            cx="18"
            cy="215"
            r="12"
            fill="none"
            stroke={calibrated ? "#376453" : "#AB3C2B"}
            strokeWidth="1.1"
          />
          <circle
            cx="18"
            cy="215"
            r="12"
            fill="none"
            stroke={calibrated ? "#376453" : "#AB3C2B"}
            strokeWidth="1.4"
          />
        </g>
      </g>
    </svg>
  );
}

const HERO_FAIL_HOLD_MS = 2600;
const HERO_PASS_HOLD_MS = 3400;

export function PressStudio({ onOpenRelease }: { onOpenRelease?: () => void }) {
  const [proof, setProof] = useState(false);
  const [flat, setFlat] = useState(false);
  const [autoDemo, setAutoDemo] = useState(true);
  const [phaseKey, setPhaseKey] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const inView = useInViewport(sectionRef, { threshold: 0.25 });
  const reduced = useReducedMotion();

  const animatedMm = useAnimatedNumber(proof ? 3.09 : 2.18, 540);
  const cycleMs = proof ? HERO_PASS_HOLD_MS : HERO_FAIL_HOLD_MS;

  useEffect(() => {
    if (!autoDemo || !inView || flat || reduced) return;
    const timer = window.setTimeout(() => {
      setProof((v) => !v);
      setPhaseKey((k) => k + 1);
    }, cycleMs);
    return () => window.clearTimeout(timer);
  }, [autoDemo, inView, flat, reduced, proof, cycleMs]);

  function handleToggleProof() {
    setAutoDemo(false);
    setProof((v) => !v);
    setPhaseKey((k) => k + 1);
  }

  function handleSwitchMode(nextFlat: boolean) {
    setFlat(nextFlat);
    if (nextFlat) setAutoDemo(false);
  }

  function tilt(e: PointerEvent<HTMLDivElement>) {
    if (
      e.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const r = e.currentTarget.getBoundingClientRect();
    desk.current?.style.setProperty(
      "--tilt",
      ((e.clientX - r.left) / r.width) * 5 - 2.5 + "deg",
    );
  }

  return (
    <section
      ref={sectionRef}
      className="nl-pressroom"
      aria-label="食标尺食品标签合规审核与印前终稿"
    >
      <header className="nl-press-head nl-hero-stagger">
        <div>
          <span className="nl-index">离线桌面软件 · 单屏编译</span>
          <h1>食品标签合规审核与印前排版</h1>
        </div>
        <div className="nl-mode" aria-label="观察方式">
          {["实物校样", "刀版放大镜"].map((v, i) => (
            <button
              key={v}
              type="button"
              aria-pressed={flat === !!i}
              onClick={() => handleSwitchMode(!!i)}
            >
              {v}
            </button>
          ))}
        </div>
      </header>

      <p className="nl-product-intro nl-hero-stagger" style={{ "--nl-hero-delay": "60ms" } as React.CSSProperties}>
        按现行国标核对配料与标识，反算实际印出字高(mm)，未通过校验则硬阻断正式印前 PDF/X-1a 导出。
      </p>

      <div className="nl-hero-pillars nl-hero-stagger" style={{ "--nl-hero-delay": "110ms" } as React.CSSProperties} aria-label="核心规格与承诺">
        {HERO_PILLARS.map((item) => (
          <div key={item.label} className="nl-hero-pillar">
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>

      {flat ? (
        <div className="nl-flat-mount">
          <DielineLoupe corrected={proof} setCorrected={(v) => { setAutoDemo(false); setProof(v); }} />
        </div>
      ) : (
        <div
          className="nl-instrument"
          ref={desk}
          onPointerMove={tilt}
          onPointerLeave={() => desk.current?.style.removeProperty("--tilt")}
          data-proof={proof}
        >
          <span className="nl-fid top-left" aria-hidden="true">
            ＋
          </span>
          <span className="nl-fid bottom-right" aria-hidden="true">
            ＋
          </span>
          <div className="nl-object">
            <span className="nl-plate-id">A　/　包装原件</span>
            <Carton calibrated={proof} />
          </div>
          <div className="nl-gauge">
            <span className="nl-plate-id">B　/　实印墨迹高度</span>
            {!reduced && (
              <div
                key={`scan-${phaseKey}`}
                className={`nl-gauge-scan ${proof ? "is-ok" : "is-fail"}`}
                aria-hidden="true"
              />
            )}
            <InkGauge proof={proof} />
            <div className="nl-reading" data-ok={proof} aria-live="polite">
              <b>{animatedMm.toFixed(2)}</b>
              <span>mm</span>
              <em>{proof ? "实印达标 · 含 +3% 印前余量" : "字框 3.0 mm · 实印缺 0.82 mm"}</em>
            </div>
            {autoDemo && inView && !reduced && (
              <div className="nl-gauge-progress" aria-hidden="true">
                <div
                  key={`prog-${phaseKey}`}
                  className={`nl-gauge-progress-fill ${proof ? "is-ok" : "is-fail"}`}
                  style={{ "--nl-cycle-ms": `${cycleMs}ms` } as React.CSSProperties}
                />
              </div>
            )}
          </div>
        </div>
      )}

      <div className="nl-console">
        <div>
          <b>苏打饼干 250 g</b>
          <span>
            {autoDemo && !flat
              ? "光学卡尺自动对照中 · 点击按钮可手动锁定"
              : "已手动控制字高对照 · 所有计算留在本机零上传"}
          </span>
        </div>
        <div className="nl-console-actions">
          {!flat && (
            <button
              type="button"
              className="nl-act nl-press"
              onClick={handleToggleProof}
              aria-pressed={proof}
            >
              {proof ? <RotateCcw size={15} /> : <ScanLine size={15} />}{" "}
              {proof ? "还原原稿 (2.18 mm)" : "校准字高 (→ 3.09 mm)"}
            </button>
          )}
          <a href="#toolbox" className="nl-console-primary nl-press">
            免费自查我的标签 <ArrowRight size={14} />
          </a>
          {onOpenRelease && (
            <button type="button" className="nl-console-ghost nl-press" onClick={onOpenRelease}>
              桌面买断版 ¥399
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
