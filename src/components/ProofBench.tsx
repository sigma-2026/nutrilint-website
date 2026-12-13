import { useId, useRef, useState, type PointerEvent } from "react";
import { DielineArtwork } from "./V10Primitives.tsx";
import "./proof-bench.css";

const home = { x: 350, y: 209 };
export function DielineLoupe({
  corrected,
  setCorrected,
}: {
  corrected: boolean;
  setCorrected: (v: boolean) => void;
}) {
  const id = useId().replace(/:/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const [pos, setPos] = useState(home);
  const [held, setHeld] = useState(false);
  const proof = held ? !corrected : corrected;
  function inspect(e: PointerEvent<SVGSVGElement>) {
    const m = svg.current?.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    setPos(
      Math.hypot(p.x - home.x, p.y - home.y) < 28
        ? home
        : {
            x: Math.max(52, Math.min(508, p.x)),
            y: Math.max(52, Math.min(286, p.y)),
          },
    );
  }
  const target = pos === home;
  return (
    <figure className="nl-bench-art">
      <div className="nl-bench-paper">
        <div className="nl-proof-imprint">
          <b>FIG. 01</b>
          <span>平面刀版 / 苏打饼干</span>
          <span>NL–024</span>
        </div>
        <svg
          ref={svg}
          viewBox="20 12 520 307"
          className="nl-bench-svg"
          role="img"
          aria-label="苏打饼干刀版，移动指针可放大检查，底部按钮切换校样"
          onPointerMove={inspect}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setPos(home);
            setHeld(true);
          }}
          onPointerUp={() => setHeld(false)}
          onPointerCancel={() => setHeld(false)}
          onLostPointerCapture={() => setHeld(false)}
          onPointerLeave={() => {
            if (!held) setPos(home);
          }}
        >
          <defs>
            <g id={id + "-art"}>
              <DielineArtwork corrected={proof} />
            </g>
            <clipPath id={id + "-lens"}>
              <circle cx={pos.x} cy={pos.y} r="48" />
            </clipPath>
          </defs>
          <use href={"#" + id + "-art"} />
          <g clipPath={"url(#" + id + "-lens)"}>
            <circle cx={pos.x} cy={pos.y} r="48" fill="var(--nl-paper)" />
            <g
              transform={`translate(${pos.x} ${pos.y}) scale(4) translate(${-pos.x} ${-pos.y})`}
            >
              <use href={"#" + id + "-art"} />
            </g>
            {target && (
              <g
                stroke="var(--nl-ink-red)"
                strokeWidth=".9"
                strokeDasharray="3 2"
              >
                <path d={`M304 ${proof ? 185 : 194}h91 M304 216h91`} />
              </g>
            )}
          </g>
          <circle
            cx={pos.x}
            cy={pos.y}
            r="49"
            fill="none"
            stroke="var(--nl-ink-red)"
            strokeWidth="1.7"
          />
          <g transform={`translate(${pos.x} ${pos.y + 48})`}>
            <rect
              x="-30"
              y="-7"
              width="60"
              height="14"
              rx="1"
              fill="var(--nl-ink-red)"
            />
            <text
              textAnchor="middle"
              y="3"
              fill="white"
              fontSize="8"
              fontFamily="monospace"
            >
              {target ? (proof ? "3.09 mm" : "2.18 mm") : "4× LOUPE"}
            </text>
          </g>
        </svg>
        <div className="nl-proof-scale" aria-hidden="true" />
        <div className="nl-proof-units">
          <span>0</span>
          <span>测量示意　/　mm</span>
        </div>
      </div>
      <figcaption>
        <span>
          <b>04×</b> 移动放大 · 按住对照
        </span>
        <div aria-label="字高校样版本">
          {["原稿", "校样"].map((s, i) => (
            <button
              key={s}
              aria-pressed={Number(corrected) === i}
              onClick={() => {
                setCorrected(!!i);
                setPos(home);
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
