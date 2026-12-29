import { useEffect, useRef, useState } from "react";
import { EditorialHairline, useInViewport, useReducedMotion } from "./MotionPrimitives";
import { RevealBlock } from "./NutriLintShowcase";
import { getNextAutoIndex } from "../lib/motionMath";
import "./label-editions.css";

const source = [
  {
    word: "小麦粉",
    flag: "含麸质的谷物",
    note: "小麦粉来自小麦。核对配方与供应商规格书，再确认标签上的致敏原加粗提示。",
  },
  {
    word: "脱脂乳粉",
    flag: "乳及乳制品",
    note: "乳粉来自牛乳。品名写着「原味」，并不能省去 GB 7718-2025 致敏原核对。",
  },
  {
    word: "大豆磷脂",
    flag: "大豆及其制品",
    note: "这里的配方明确标注了大豆来源；只有「磷脂」时，应先向原料方核对来源。",
  },
];

const runs = [
  { name: "原味", id: "01", add: "—", weight: "250 g" },
  { name: "可可", id: "02", add: "可可粉", weight: "220 g" },
  { name: "海苔", id: "03", add: "海苔粉", weight: "200 g" },
];

const TOUR_INTERVAL_MS = 3800;

function Cap({
  children,
  link,
  full,
}: {
  children: string;
  link: string;
  full: boolean;
}) {
  return (
    <div className="nl-ed-cap">
      <span>{children}</span>
      <a href={full ? "#" : link}>{full ? "返回首页 ←" : "单独查看 ↗"}</a>
    </div>
  );
}

export function IngredientProof({ full = false }: { full?: boolean }) {
  const [i, setI] = useState(1);
  const [autoTour, setAutoTour] = useState(true);
  const [hovered, setHovered] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInViewport(sectionRef, { threshold: 0.25 });
  const reduced = useReducedMotion();

  const activeAuto = autoTour && inView && !hovered && !reduced;

  useEffect(() => {
    if (!activeAuto) return;
    const timer = window.setTimeout(() => {
      setI((cur) => getNextAutoIndex(cur, source.length));
    }, TOUR_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [activeAuto, i]);

  const row = source[i]!;
  const Title = full ? "h1" : "h2";

  return (
    <>
      {!full && <EditorialHairline />}
      <section ref={sectionRef} className="nl-ed" aria-labelledby="nl-source-name">
        <RevealBlock>
          <Cap link="#ingredient-proof" full={full}>
            配料复核
          </Cap>
          <Title id="nl-source-name">常见致敏原配料核对</Title>
        </RevealBlock>
        <RevealBlock delayMs={80}>
          <div
            className="nl-ed-proof"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <div className="nl-typeset">
              <small>背标摘录　/　配方示例 024</small>
              <p>
                配料：
                {source.map((r, n) => (
                  <span key={r.word}>
                    <button
                      type="button"
                      aria-pressed={n === i}
                      onClick={() => {
                        setAutoTour(false);
                        setI(n);
                      }}
                    >
                      {r.word}
                    </button>
                    {n === 0 ? "、白砂糖、植物油、" : n === 1 ? "、" : "、食用盐。"}
                  </span>
                ))}
              </p>
              <div className="nl-ed-rule" />
              <span>
                {activeAuto
                  ? "自动巡检配料致敏原中 · 移入或点选可手动核对"
                  : "点选带下划线的配料切换批注"}
              </span>
            </div>
            <div className="nl-ed-comment" aria-live="polite">
              <div key={row.word} className="nl-ed-comment-body nl-fade-up">
                <small>复核批注　/　0{i + 1}</small>
                <strong>{row.flag}</strong>
                <p>{row.note}</p>
              </div>
              <div className="nl-ed-tour-track" aria-hidden="true">
                {activeAuto && (
                  <div
                    key={`ing-bar-${i}`}
                    className="nl-tour-bar"
                  >
                    <div
                      className="nl-tour-bar-fill"
                      style={{ "--nl-tour-ms": `${TOUR_INTERVAL_MS}ms` } as React.CSSProperties}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </RevealBlock>
      </section>
    </>
  );
}

export function FlavorPress({ full = false }: { full?: boolean }) {
  const [i, setI] = useState(0);
  const [autoTour, setAutoTour] = useState(true);
  const [hovered, setHovered] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInViewport(sectionRef, { threshold: 0.25 });
  const reduced = useReducedMotion();

  const activeAuto = autoTour && inView && !hovered && !reduced;

  useEffect(() => {
    if (!activeAuto) return;
    const timer = window.setTimeout(() => {
      setI((cur) => getNextAutoIndex(cur, runs.length));
    }, TOUR_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [activeAuto, i]);

  const r = runs[i]!;
  const Title = full ? "h1" : "h2";

  return (
    <>
      {!full && <EditorialHairline />}
      <section ref={sectionRef} className="nl-ed" aria-labelledby="nl-run-name">
        <RevealBlock>
          <Cap link="#flavor-press" full={full}>
            系列换版
          </Cap>
          <Title id="nl-run-name">同系列多口味字段对照</Title>
        </RevealBlock>
        <RevealBlock delayMs={80}>
          <div
            className="nl-run"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <div className="nl-run-index" role="group" aria-label="选择饼干口味">
              {runs.map((f, n) => (
                <button
                  type="button"
                  key={f.id}
                  onClick={() => {
                    setAutoTour(false);
                    setI(n);
                  }}
                  aria-pressed={i === n}
                >
                  <i>{f.id}</i>
                  <span>{f.name}饼干</span>
                  <b>→</b>
                </button>
              ))}
            </div>
            <div className="nl-run-slip" aria-live="polite">
              <div key={r.id} className="nl-run-slip-body nl-fade-up">
                <div className="nl-slip-head">
                  <small>变体校样　/　024–{r.id}</small>
                  <i aria-hidden="true" />
                </div>
                <strong>{r.name}饼干</strong>
                <div className="nl-slip-data">
                  <span>
                    基础配方<b>苏打饼干</b>
                  </span>
                  <span>
                    追加配料<b>{r.add}</b>
                  </span>
                  <span>
                    净含量<b>{r.weight}</b>
                  </span>
                </div>
              </div>
              <div className="nl-ed-tour-track" aria-hidden="true">
                {activeAuto && (
                  <div key={`flv-bar-${i}`} className="nl-tour-bar">
                    <div
                      className="nl-tour-bar-fill"
                      style={{ "--nl-tour-ms": `${TOUR_INTERVAL_MS}ms` } as React.CSSProperties}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </RevealBlock>
      </section>
    </>
  );
}
