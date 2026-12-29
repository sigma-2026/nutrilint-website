import { useEffect, useRef, useState } from "react";
import { IngredientProof, FlavorPress } from "./LabelEditions";
import { PrepressPlateLab, RevealBlock } from "./NutriLintShowcase";
import {
  EditorialHairline,
  useAnimatedNumber,
  useInViewport,
  useReducedMotion,
} from "./MotionPrimitives";
import { computeDialGaugeGeometry } from "../lib/motionMath";
import { STATUTORY_HEIGHT_TARGETS_MM } from "../tokens";
import "./print-walkthrough.css";

type Props = {
  target: number;
  setTarget: (mm: number) => void;
  pt: number;
  factor: number;
  fontLabel: string;
  showTool: () => void;
};

export function PrintWalkthrough({ target, setTarget, pt, factor, fontLabel, showTool }: Props) {
  const bandRef = useRef<HTMLElement>(null);
  const inView = useInViewport(bandRef, { threshold: 0.35, once: true });
  const reduced = useReducedMotion();
  const [userTouched, setUserTouched] = useState(false);
  const demoRanRef = useRef(false);

  const animatedPt = useAnimatedNumber(pt, 420);
  const gauge = computeDialGaugeGeometry(target, factor);

  // One-shot crisp scroll arrival demonstration: briefly steps 2.0mm -> 3.0mm so the dial & SVG visibly respond
  useEffect(() => {
    if (!inView || reduced || userTouched || demoRanRef.current) return;
    demoRanRef.current = true;
    const t1 = window.setTimeout(() => {
      setTarget(2.0);
    }, 260);
    const t2 = window.setTimeout(() => {
      setTarget(3.0);
    }, 1080);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [inView, reduced, userTouched, setTarget]);

  const handleSelectTarget = (mm: number) => {
    setUserTouched(true);
    setTarget(mm);
  };

  return (
    <div className="nl-walk">
      <EditorialHairline />
      <section ref={bandRef} className="nl-walk-band" aria-labelledby="nl-dial-title">
        <RevealBlock className="nl-walk-note">
          <small>字高(mm) 换算</small>
          <h2 id="nl-dial-title">目标字高对应的安全字号</h2>
          <p>按确定性规则引擎反算字体实心系数，查看预留 3% 印前余量后的建议字号。</p>
          <a href="#toolbox" onClick={showTool}>
            换字体测算 ↗
          </a>
        </RevealBlock>
        <RevealBlock delayMs={90}>
          <div className="nl-dial">
            <div className="nl-dial-meta">
              <span>目标实心字高</span>
              <b>mm</b>
            </div>
            <div className="nl-dial-steps" role="group" aria-label="选择目标实心字高">
              {STATUTORY_HEIGHT_TARGETS_MM.map((h) => (
                <button
                  type="button"
                  key={h}
                  aria-pressed={h === target}
                  onClick={() => handleSelectTarget(h)}
                >
                  {h.toFixed(1)}
                </button>
              ))}
            </div>
            <div className="nl-dial-output">
              <div>
                <small>建议设置字号</small>
                <output aria-live="polite">
                  {animatedPt.toFixed(2)} <span>pt</span>
                </output>
              </div>
              <svg viewBox="0 0 92 82" aria-hidden="true" className="nl-dial-svg">
                {/* Caliper axes */}
                <path d="M6 10v60h80" fill="none" stroke="currentColor" strokeOpacity="0.45" />
                {/* Deficit band between naive nominal height and statutory target */}
                <rect
                  className="nl-dial-band"
                  x="7"
                  y={gauge.inkTopY}
                  width="79"
                  height={Math.max(1, gauge.nominalTopY - gauge.inkTopY)}
                  fill="currentColor"
                  fillOpacity="0.12"
                />
                {/* Statutory target solid height line */}
                <line
                  className="nl-dial-guide"
                  x1="4"
                  x2="86"
                  y1={gauge.inkTopY}
                  y2={gauge.inkTopY}
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                {/* Naive nominal height line (shrunk by solid factor k) */}
                <line
                  className="nl-dial-guide"
                  x1="4"
                  x2="86"
                  y1={gauge.nominalTopY}
                  y2={gauge.nominalTopY}
                  stroke="currentColor"
                  strokeOpacity="0.55"
                  strokeDasharray="2 3"
                />
                <g
                  className="nl-dial-glyph"
                  style={{
                    transform: `translate(48px, 68px) scale(${gauge.glyphScale})`,
                  }}
                >
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fontSize={gauge.displayLabel.length > 1 ? "34" : "54"}
                    fontWeight="600"
                    fill="currentColor"
                  >
                    {gauge.displayLabel}
                  </text>
                </g>
              </svg>
            </div>
            <div className="nl-dial-foot">
              {fontLabel} · 系数 {factor.toFixed(3)} · 预留 3% 余量
            </div>
          </div>
        </RevealBlock>
      </section>

      <EditorialHairline />
      <section className="nl-walk-plates" aria-labelledby="nl-plates-title">
        <RevealBlock>
          <small>印前分色 · PDF/X-1a</small>
          <h2 id="nl-plates-title">印前四层分色示意</h2>
        </RevealBlock>
        <RevealBlock delayMs={80}>
          <PrepressPlateLab />
        </RevealBlock>
      </section>

      <IngredientProof />
      <FlavorPress />
    </div>
  );
}
