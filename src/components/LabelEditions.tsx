import { useState } from "react";
import "./label-editions.css";

const source = [
  {
    word: "小麦粉",
    flag: "含麸质的谷物",
    note: "小麦粉来自小麦。核对配方与供应商规格书，再确认标签上的提示。",
  },
  {
    word: "脱脂乳粉",
    flag: "乳及乳制品",
    note: "乳粉来自牛乳。品名写着「原味」，并不能省去这项核对。",
  },
  {
    word: "大豆磷脂",
    flag: "大豆及其制品",
    note: "这里的配方明确标注了大豆来源；只有「磷脂」时，应先核对来源。",
  },
];
const runs = [
  { name: "原味", id: "01", add: "—", weight: "250 g" },
  { name: "可可", id: "02", add: "可可粉", weight: "220 g" },
  { name: "海苔", id: "03", add: "海苔粉", weight: "200 g" },
];
function Cap({
  n,
  children,
  link,
  full,
}: {
  n: string;
  children: string;
  link: string;
  full: boolean;
}) {
  return (
    <div className="nl-ed-cap">
      <span>
        {n}　/　{children}
      </span>
      <a href={full ? "#" : link}>{full ? "返回校样台 ←" : "单独查看 ↗"}</a>
    </div>
  );
}
export function IngredientProof({ full = false }: { full?: boolean }) {
  const [i, setI] = useState(1),
    row = source[i]!,
    Title = full ? "h1" : "h2";
  return (
    <section className="nl-ed" aria-labelledby="nl-source-name">
      <Cap n="04" link="#ingredient-proof" full={full}>
        配料复核
      </Cap>
      <Title id="nl-source-name">配料表里，哪几个词需要复核？</Title>
      <div className="nl-ed-proof">
        <div className="nl-typeset">
          <small>背标摘录　/　配方示例 024</small>
          <p>
            配料：
            {source.map((r, n) => (
              <span key={r.word}>
                <button aria-pressed={n === i} onClick={() => setI(n)}>
                  {r.word}
                </button>
                {n === 0 ? "、白砂糖、植物油、" : n === 1 ? "、" : "、食用盐。"}
              </span>
            ))}
          </p>
          <div className="nl-ed-rule" />
          <span>点选带下划线的配料</span>
        </div>
        <div className="nl-ed-comment" aria-live="polite">
          <small>复核批注　/　0{i + 1}</small>
          <strong>{row.flag}</strong>
          <p>{row.note}</p>
        </div>
      </div>
    </section>
  );
}
export function FlavorPress({ full = false }: { full?: boolean }) {
  const [i, setI] = useState(0);
  const r = runs[i]!,
    Title = full ? "h1" : "h2";
  return (
    <section className="nl-ed" aria-labelledby="nl-run-name">
      <Cap n="05" link="#flavor-press" full={full}>
        系列换版
      </Cap>
      <Title id="nl-run-name">换个口味，哪些字段也要换？</Title>
      <div className="nl-run">
        <div className="nl-run-index" role="group" aria-label="选择饼干口味">
          {runs.map((f, n) => (
            <button key={f.id} onClick={() => setI(n)} aria-pressed={i === n}>
              <i>{f.id}</i>
              <span>{f.name}饼干</span>
              <b>→</b>
            </button>
          ))}
        </div>
        <div className="nl-run-slip" aria-live="polite">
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
      </div>
    </section>
  );
}
