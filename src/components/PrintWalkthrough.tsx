import { IngredientProof, FlavorPress } from "./LabelEditions";
import { PrepressPlateLab } from "./NutriLintShowcase";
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
  return (
    <div className="nl-walk">
      <section className="nl-walk-band" aria-labelledby="nl-dial-title">
        <div className="nl-walk-note">
          <small>字高换算</small>
          <h2 id="nl-dial-title">目标字高对应的安全字号</h2>
          <p>选择目标实心字高，查看预留 3% 余量后的建议字号。</p>
          <a href="#toolbox" onClick={showTool}>
            换字体测算 ↗
          </a>
        </div>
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
                onClick={() => setTarget(h)}
              >
                {h.toFixed(1)}
              </button>
            ))}
          </div>
          <div className="nl-dial-output">
            <div>
              <small>建议设置字号</small>
              <output aria-live="polite">
                {pt.toFixed(2)} <span>pt</span>
              </output>
            </div>
            <svg viewBox="0 0 92 82" aria-hidden="true">
              <path d="M6 10v60h80" fill="none" stroke="currentColor" />
              <path d="M4 28h82M4 43h82" stroke="currentColor" strokeDasharray="2 3" />
              <text x="48" y="65" textAnchor="middle" fontSize="59" fill="currentColor">
                3
              </text>
            </svg>
          </div>
          <div className="nl-dial-foot">
            {fontLabel} · 系数 {factor.toFixed(3)} · 预留 3% 余量
          </div>
        </div>
      </section>
      <section className="nl-walk-plates" aria-labelledby="nl-plates-title">
        <small>印前分色</small>
        <h2 id="nl-plates-title">印前四层分色示意</h2>
        <PrepressPlateLab />
      </section>
      <IngredientProof />
      <FlavorPress />
    </div>
  );
}
