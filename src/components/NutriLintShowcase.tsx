import React, { useEffect, useRef, useState } from "react";
import { Cpu, Layers, Ruler, ScanLine, Sparkles, Zap } from "lucide-react";
import { computeOpticalWipePercent, computeScrollSplitProgress } from "../lib/motionMath.ts";
import { useInViewport, useReducedMotion } from "./MotionPrimitives.tsx";

/**
 * 2px GPU-composited hairline scroll progress bar pinned to the top edge.
 */
export const ScrollProgressHairline: React.FC = () => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${pct})`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="nl-scroll-progress" aria-hidden="true">
      <div ref={barRef} className="nl-scroll-progress-bar" />
    </div>
  );
};

export const RevealBlock: React.FC<{
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}> = ({ children, className = "", delayMs = 0 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`nl-reveal ${visible ? "is-visible" : ""} ${className}`}
      style={delayMs ? ({ "--nl-delay": `${delayMs}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </div>
  );
};

export const SpotlightPanel: React.FC<{
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}> = ({ children, className = "", style }) => {
  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div className={`nl-spotlight-panel ${className}`} style={style} onMouseMove={handleMove}>
      {children}
    </div>
  );
};

/**
 * 3D Tactile Mouse-Tilt Wrapper for Hero Dieline Proof Sheet.
 */
export const TiltProofFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 30, op: 0 });
  const curRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 30, op: 0 });

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let raf = 0;
    const loop = () => {
      const c = curRef.current;
      const t = targetRef.current;
      c.rx += (t.rx - c.rx) * 0.085;
      c.ry += (t.ry - c.ry) * 0.085;
      c.gx += (t.gx - c.gx) * 0.085;
      c.gy += (t.gy - c.gy) * 0.085;
      c.op += (t.op - c.op) * 0.085;
      if (ref.current) {
        ref.current.style.transform = `perspective(1200px) rotateX(${c.rx.toFixed(3)}deg) rotateY(${c.ry.toFixed(3)}deg)`;
      }
      if (sheenRef.current) {
        sheenRef.current.style.opacity = c.op.toFixed(3);
        sheenRef.current.style.background = `radial-gradient(360px circle at ${c.gx.toFixed(1)}% ${c.gy.toFixed(1)}%, rgba(255,255,255,0.16), transparent 65%)`;
      }
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    targetRef.current = {
      rx: -ny * 5.5,
      ry: nx * 6.5,
      gx: (nx + 0.5) * 100,
      gy: (ny + 0.5) * 100,
      op: 1,
    };
  };

  const onLeave = () => {
    targetRef.current = { rx: 0, ry: 0, gx: 50, gy: 30, op: 0 };
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative"
      style={{ willChange: "transform" }}
    >
      {children}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[12px] z-20"
        style={{ opacity: 0 }}
      />
    </div>
  );
};

/**
 * Bespoke Food-Packaging & Prepress Specimens matching FIG.02 DIELINE & TARGET SOLID HEIGHT.
 */
export const EngineMiniGraphic: React.FC<{ code: string }> = ({ code }) => {
  if (code === "01 / RULES") {
    // Real Chinese Prepackaged Food Ingredient Red-Line Proof Slip
    return (
      <div
        className="rounded-[7px] p-3.5 space-y-2 text-[11.5px]"
        style={{
          backgroundColor: "var(--nl-paper)",
          color: "var(--nl-paper-ink)",
          border: "1px solid var(--nl-paper-rule)",
        }}
        aria-hidden="true"
      >
        <div className="flex items-center justify-between nl-mono text-[10px]" style={{ color: "var(--nl-paper-sub)" }}>
          <span>配料表实审样条</span>
          <span style={{ color: "#963E2B", fontWeight: 700 }}>GB 2760 拦截</span>
        </div>
        <div className="leading-relaxed font-medium">
          小麦粉、稀奶油、
          <span
            className="px-1.5 py-0.5 rounded-[3px] line-through mx-0.5"
            style={{ backgroundColor: "#F8E9E8", color: "#963E2B", textDecorationColor: "#963E2B" }}
          >
            脱氢乙酸钠
          </span>
          、白砂糖
        </div>
        <div className="pt-1.5 border-t flex items-center justify-between text-[10.5px]" style={{ borderColor: "var(--nl-paper-rule)", color: "var(--nl-paper-sub)" }}>
          <span>
            致敏原：<strong style={{ color: "var(--nl-paper-ink)", textDecoration: "underline" }}>含麸质、乳制品</strong>
          </span>
          <span className="nl-mono" style={{ color: "#376453", fontWeight: 600 }}>GB 7718 ✓</span>
        </div>
      </div>
    );
  }

  if (code === "02 / PREPRESS") {
    // Recessed Dark Prepress Instrument Readout (matching TARGET SOLID HEIGHT 3.00 mm)
    return (
      <div
        className="rounded-[7px] p-3.5 space-y-2.5"
        style={{ backgroundColor: "var(--nl-well)", border: "1px solid var(--nl-faint)" }}
        aria-hidden="true"
      >
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <div className="nl-mono text-[9.5px] tracking-[0.08em]" style={{ color: "var(--nl-muted)" }}>
              PREPRESS COMPILE
            </div>
            <div className="nl-mono text-[24px] font-semibold leading-tight" style={{ color: "var(--nl-text)" }}>
              17.0 <span className="text-[12px] font-normal" style={{ color: "var(--nl-muted)" }}>ms</span>
            </div>
          </div>
          <div className="text-right">
            <div className="nl-mono text-[9.5px]" style={{ color: "var(--nl-muted)" }}>8 口味并行</div>
            <div className="nl-mono text-[14px] font-semibold" style={{ color: "var(--nl-accent)" }}>24.0 ms</div>
          </div>
        </div>
        <div className="flex items-center justify-between pt-2 border-t nl-mono text-[10px]" style={{ borderColor: "var(--nl-faint)", color: "var(--nl-second)" }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#111113] border border-white/30" />
            K100
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#EAECEF]" />
            /White
          </span>
          <span style={{ color: "var(--nl-ok)" }}>-0.02mm BWR</span>
        </div>
      </div>
    );
  }

  if (code === "03 / BRIDGE") {
    // Real Illustrator / CorelDRAW Layers Panel Specimen
    return (
      <div
        className="rounded-[7px] p-3 space-y-1.5 nl-mono text-[10.5px]"
        style={{ backgroundColor: "var(--nl-well)", border: "1px solid var(--nl-faint)" }}
        aria-hidden="true"
      >
        <div className="flex items-center justify-between text-[9.5px] pb-1" style={{ color: "var(--nl-muted)" }}>
          <span>LAYERS · AI / CORELDRAW</span>
          <span style={{ color: "var(--nl-ok)" }}>Ctrl+Z 一步撤销</span>
        </div>
        <div
          className="px-2.5 py-1.5 rounded-[4px] flex items-center justify-between"
          style={{ backgroundColor: "var(--nl-panel)", borderLeft: "2.5px solid var(--nl-accent)" }}
        >
          <span style={{ color: "var(--nl-text)", fontWeight: 600 }}>👁 NutriLint_FullLabel</span>
          <span style={{ color: "var(--nl-accent)" }}>独立矢量层</span>
        </div>
        <div
          className="px-2.5 py-1.5 rounded-[4px] flex items-center justify-between opacity-70"
          style={{ backgroundColor: "var(--nl-panel)", border: "1px solid var(--nl-faint)" }}
        >
          <span>🔒 包装刀版_Dieline</span>
          <span style={{ color: "var(--nl-muted)" }}>原稿无损</span>
        </div>
      </div>
    );
  }

  // 04 / AGENT: Real CLI / MCP Live Check Specimen
  return (
    <div
      className="rounded-[7px] p-3.5 space-y-2 nl-mono text-[10.5px]"
      style={{ backgroundColor: "var(--nl-well)", border: "1px solid var(--nl-faint)" }}
      aria-hidden="true"
    >
      <div style={{ color: "var(--nl-second)" }}>
        <span style={{ color: "var(--nl-accent)" }}>$</span> nutrilint check cookie.json --mcp
      </div>
      <div
        className="px-2.5 py-1.5 rounded-[4px] flex items-center justify-between"
        style={{ backgroundColor: "var(--nl-ok-wash)", color: "var(--nl-ok)" }}
      >
        <span>✓ 6/6 GB Standards · 0 Blocks</span>
        <strong>17ms</strong>
      </div>
      <div className="flex items-center justify-between text-[9.5px]" style={{ color: "var(--nl-muted)" }}>
        <span>35 项统一工具</span>
        <span>Desktop · CLI · MCP 同核</span>
      </div>
    </div>
  );
};

const ProofPaperContent: React.FC = () => (
  <>
    <div className="h-px w-full mb-7" style={{ backgroundColor: "var(--nl-paper-rule)" }} />
    <div className="grid grid-cols-2 items-end">
      <div className="pr-6 sm:pr-8 space-y-6" style={{ borderRight: "1px solid var(--nl-paper-rule)" }}>
        <div className="h-[164px] flex items-end justify-start relative">
          <div className="w-full pb-1.5" style={{ borderBottom: "2px solid var(--nl-ink-red)" }}>
            <span className="nl-serif text-[88px] sm:text-[104px] leading-none font-semibold block">
              净
            </span>
          </div>
          <span className="nl-mono text-[11px] absolute top-2 right-0 px-2 py-0.5 rounded bg-[#F8E9E8] text-[#963E2B] font-semibold">
            2.18 mm · FAIL
          </span>
        </div>
        <div className="nl-mono text-[13px]" style={{ color: "var(--nl-paper-sub)" }}>
          01 原稿（软件标称 3.0mm）
        </div>
      </div>

      <div className="pl-6 sm:pl-8 space-y-6">
        <div className="h-[164px] flex items-end justify-start relative">
          <div className="w-full pb-1.5" style={{ borderBottom: "2px solid #376453" }}>
            <span className="nl-serif text-[122px] sm:text-[142px] leading-none font-semibold block">
              净
            </span>
          </div>
          <span className="nl-mono text-[11px] absolute top-2 right-0 px-2 py-0.5 rounded bg-[#E6F2EC] text-[#376453] font-semibold">
            3.09 mm · PASS
          </span>
        </div>
        <div className="nl-mono text-[13px]" style={{ color: "var(--nl-paper-sub)" }}>
          02 食标尺反算校样
        </div>
      </div>
    </div>
  </>
);

/**
 * Enlarged True Coordinate-Tracked 4x Optical Vernier Caliper Loupe.
 * Continuously auto-glides smoothly between 2.18mm and 3.09mm until the user hovers or clicks.
 */
export const OpticalCaliperProof: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const userTouchedRef = useRef(false);
  const [loupe, setLoupe] = useState<{
    active: boolean;
    x: number;
    y: number;
    w: number;
    h: number;
    side: "left" | "right";
  }>({
    active: false,
    x: 160,
    y: 160,
    w: 580,
    h: 310,
    side: "left",
  });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let raf = 0;
    let running = false;

    const startLoop = () => {
      if (running || userTouchedRef.current) return;
      running = true;
      const start = performance.now();
      const tick = (now: number) => {
        if (userTouchedRef.current || !el) return;
        const rect = el.getBoundingClientRect();
        const phase = ((now - start) / 2800) * Math.PI * 2;
        const t = (Math.sin(phase - Math.PI / 2) + 1) / 2;
        const curX = rect.width * (0.2 + t * 0.6);
        const curY = rect.height * (0.56 + Math.sin(phase * 2) * 0.04);
        setLoupe({
          active: true,
          x: curX,
          y: curY,
          w: rect.width,
          h: rect.height,
          side: curX < rect.width / 2 ? "left" : "right",
        });
        raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startLoop();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const updatePointer = (e: React.MouseEvent<HTMLDivElement>) => {
    userTouchedRef.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setLoupe({
      active: true,
      x,
      y,
      w: rect.width,
      h: rect.height,
      side: x < rect.width / 2 ? "left" : "right",
    });
  };

  const isRight = loupe.side === "right";
  const zoom = 2.15;
  const loupeRadius = 86;
  const mmX = ((loupe.x / Math.max(1, loupe.w)) * 42).toFixed(1);
  const mmY = ((loupe.y / Math.max(1, loupe.h)) * 24).toFixed(1);

  return (
    <div
      ref={stageRef}
      className="lg:col-span-7 rounded-[8px] p-6 sm:p-9 relative overflow-hidden cursor-crosshair select-none min-h-[320px]"
      style={{
        backgroundColor: "var(--nl-paper)",
        color: "var(--nl-paper-ink)",
      }}
      onMouseMove={updatePointer}
      onClick={updatePointer}
    >
      <div className="flex items-center justify-between text-[11.5px] nl-mono mb-5" style={{ color: "var(--nl-paper-sub)" }}>
        <span>● 4× 光学卡尺实时巡检中 · 移入光标可手动接管</span>
        <span style={{ color: isRight ? "#376453" : "#963E2B", fontWeight: 600 }}>
          {loupe.active ? `X:${mmX}mm · Y:${mmY}mm` : "4× OPTICAL LOUPE"}
        </span>
      </div>

      <ProofPaperContent />

      {loupe.active && (
        <div
          className="nl-optical-loupe nl-optical-loupe-lg"
          style={{
            left: loupe.x,
            top: loupe.y,
            borderColor: isRight ? "#376453" : "#AA3E2D",
          }}
          aria-hidden="true"
        >
          <div
            className="nl-loupe-mirror p-6 sm:p-9"
            style={{
              width: loupe.w,
              height: loupe.h,
              transform: `translate(${loupeRadius - loupe.x * zoom}px, ${loupeRadius - loupe.y * zoom}px) scale(${zoom})`,
              transformOrigin: "0 0",
            }}
          >
            <div className="h-[22px] mb-5" />
            <ProofPaperContent />
          </div>
          <div className="nl-loupe-grid" />
          <div className="nl-loupe-cross-h" style={{ backgroundColor: isRight ? "#376453" : "#AA3E2D" }} />
          <div className="nl-loupe-cross-v" style={{ backgroundColor: isRight ? "#376453" : "#AA3E2D" }} />
          <div
            className="nl-loupe-readout nl-mono"
            style={{ backgroundColor: isRight ? "#376453" : "#AA3E2D" }}
          >
            {isRight ? "实测 3.09mm PASS" : "实测 2.18mm FAIL"}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 600 DPI Tight-Ink Laser PDF Preflight Scanner.
 */
export const TightInkPreflightScanner: React.FC = () => {
  const [fixedMode, setFixedMode] = useState(false);
  const [autoToggle, setAutoToggle] = useState(true);

  useEffect(() => {
    if (!autoToggle) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setFixedMode((v) => !v);
    }, 4600);
    return () => window.clearInterval(id);
  }, [autoToggle]);

  const items = [
    { label: "生产日期实印字高", bad: "2.18 mm（低于 3.0mm）", good: "3.09 mm · 实心安全 ✓" },
    { label: "GB 2760 烘焙添加剂", bad: "检出脱氢乙酸钠（已禁用）", good: "合规配方 ✓" },
    { label: "市监令 113 委托称谓", bad: "违规使用「监制 / 总经销」", good: "委托方 / 受托方规范 ✓" },
    { label: "数字标签防糊码二维码", bad: "未做防油墨扩张处理", good: "矢量防糊码 · 扫码秒识别 ✓" },
  ];

  return (
    <div
      className="rounded-[12px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      style={{
        backgroundColor: "var(--nl-panel)",
        border: "1px solid var(--nl-faint)",
      }}
    >
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 nl-mono text-[11.5px]" style={{ color: "var(--nl-accent)" }}>
            <ScanLine className="w-4 h-4" />
            <span>本地 600 DPI 印前激光预检扫描台</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setAutoToggle(false);
                setFixedMode(false);
              }}
              className="px-3 py-1.5 rounded-[5px] text-[11.5px] font-medium cursor-pointer nl-press"
              style={{
                border: "1px solid var(--nl-line)",
                backgroundColor: !fixedMode ? "var(--nl-button)" : "transparent",
                color: !fixedMode ? "var(--nl-on-button)" : "var(--nl-text)",
              }}
            >
              违规原稿（拦截 3 项）
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoToggle(false);
                setFixedMode(true);
              }}
              className="px-3 py-1.5 rounded-[5px] text-[11.5px] font-medium cursor-pointer nl-press"
              style={{
                border: "1px solid var(--nl-line)",
                backgroundColor: fixedMode ? "var(--nl-ok)" : "transparent",
                color: fixedMode ? "#101113" : "var(--nl-text)",
              }}
            >
              食标尺终稿（全项通过）
            </button>
          </div>
        </div>

        <div
          className="nl-scan-stage rounded-[8px] p-5 sm:p-6 relative overflow-hidden"
          style={{
            backgroundColor: "var(--nl-paper)",
            color: "var(--nl-paper-ink)",
            border: `1.5px solid ${fixedMode ? "#376453" : "#AA3E2D"}`,
          }}
        >
          <div className={`nl-laser-beam ${fixedMode ? "is-ok" : "is-fail"}`} aria-hidden="true" />

          <div className="flex items-center justify-between text-[11px] nl-mono pb-3 mb-4" style={{ borderBottom: "1px solid var(--nl-paper-rule)", color: "var(--nl-paper-sub)" }}>
            <span>黄油曲奇饼干 250g · 包装刀版样张</span>
            <span style={{ color: fixedMode ? "#376453" : "#963E2B", fontWeight: 700 }}>
              {fixedMode ? "✓ 预检通过 · 无红线违规" : "✕ 预检拦截 · 发现 3 项红线"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[12.5px]">
            <div className="p-3 rounded-[6px]" style={{ backgroundColor: fixedMode ? "#EEF7F2" : "#FDF2F0", border: `1px solid ${fixedMode ? "rgba(55,100,83,0.3)" : "rgba(170,62,45,0.35)"}` }}>
              <div className="nl-mono text-[10px]" style={{ color: "var(--nl-paper-sub)" }}>品名与委托标示</div>
              <div className="font-bold mt-1">
                {fixedMode ? "黄油曲奇饼干 · 委托方 / 受托方" : "零添加黄油曲奇 · XX公司 监制"}
              </div>
            </div>
            <div className="p-3 rounded-[6px]" style={{ backgroundColor: fixedMode ? "#EEF7F2" : "#FDF2F0", border: `1px solid ${fixedMode ? "rgba(55,100,83,0.3)" : "rgba(170,62,45,0.35)"}` }}>
              <div className="nl-mono text-[10px]" style={{ color: "var(--nl-paper-sub)" }}>配料表与添加剂</div>
              <div className="font-bold mt-1">
                {fixedMode ? "小麦粉、稀奶油、白砂糖（无禁用剂）" : "小麦粉、稀奶油、脱氢乙酸钠"}
              </div>
            </div>
            <div className="p-3 rounded-[6px]" style={{ backgroundColor: fixedMode ? "#EEF7F2" : "#FDF2F0", border: `1px solid ${fixedMode ? "rgba(55,100,83,0.3)" : "rgba(170,62,45,0.35)"}` }}>
              <div className="nl-mono text-[10px]" style={{ color: "var(--nl-paper-sub)" }}>生产日期 · 实印字高真测</div>
              <div className="nl-mono font-bold mt-1">
                {fixedMode ? "2026/12/12 · 实高 3.09 mm ✓" : "2026/12/12 · 实高 2.18 mm ✕"}
              </div>
            </div>
            <div className="p-3 rounded-[6px]" style={{ backgroundColor: "#F4F5F7", border: "1px solid var(--nl-paper-rule)" }}>
              <div className="nl-mono text-[10px]" style={{ color: "var(--nl-paper-sub)" }}>数字标签二维码</div>
              <div className="nl-mono font-bold mt-1">
                {fixedMode ? "矢量单路径 · 防油墨扩张" : "普通位图 · 印前易糊码"}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="nl-mono text-[11px] tracking-[0.1em]" style={{ color: "var(--nl-muted)" }}>
            实时预检项明细
          </span>
          <span className="nl-mono text-[11px]" style={{ color: autoToggle ? "var(--nl-ok)" : "var(--nl-muted)" }}>
            {autoToggle ? "● 自动对照演示中" : "手动锁定"}
          </span>
        </div>

        <div className="space-y-2.5">
          {items.map((it) => (
            <div
              key={it.label}
              className="rounded-[8px] px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-200"
              style={{
                backgroundColor: "var(--nl-well)",
                border: `1px solid ${fixedMode ? "rgba(55,100,83,0.35)" : "rgba(170,62,45,0.32)"}`,
              }}
            >
              <span className="text-[13px] font-medium">{it.label}</span>
              <span
                className="nl-mono text-[11.5px] font-semibold text-right"
                style={{ color: fixedMode ? "var(--nl-ok)" : "var(--nl-accent)" }}
              >
                {fixedMode ? it.good : it.bad}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const FLAVORS = [
  { name: "原味黄油", swatch: "#D4A359" },
  { name: "宇治抹茶", swatch: "#5A8B5E" },
  { name: "海盐芝士", swatch: "#6889B0" },
  { name: "法式可可", swatch: "#6B4636" },
  { name: "蔓越莓干", swatch: "#B5485A" },
  { name: "伯爵红茶", swatch: "#9A6F4C" },
  { name: "黄金椰蓉", swatch: "#C8A96B" },
  { name: "焦糖海盐", swatch: "#B86B35" },
] as const;

/**
 * NEW Interactive Kinetic Demo: 17ms Single SKU -> 24ms 8-Flavor Parallel Compiler + AI/CDR Bridge.
 */
export const BatchCompilerRace: React.FC = () => {
  const [elapsed, setElapsed] = useState(24.0);
  const [doneCount, setDoneCount] = useState(8);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let raf = 0;
    const start = performance.now();
    const compileMs = 1150;
    const holdMs = 3600;

    const tick = (now: number) => {
      const dt = now - start;
      if (dt <= compileMs) {
        const p = dt / compileMs;
        const eased = 1 - Math.pow(1 - p, 3.2);
        setElapsed(eased * 24.0);
        setDoneCount(Math.min(8, Math.floor(eased * 8.6)));
        raf = window.requestAnimationFrame(tick);
      } else if (dt <= compileMs + holdMs) {
        setElapsed(24.0);
        setDoneCount(8);
        raf = window.requestAnimationFrame(tick);
      } else {
        setCycle((c) => c + 1);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [cycle]);

  return (
    <div
      className="rounded-[12px] p-6 sm:p-8 space-y-6"
      style={{
        backgroundColor: "var(--nl-panel)",
        border: "1px solid var(--nl-faint)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Zap className="w-4 h-4" style={{ color: "var(--nl-accent)" }} />
          <span className="nl-mono text-[11.5px] tracking-[0.08em]" style={{ color: "var(--nl-accent)" }}>
            多口味批量制版 · 8 个口味同时出印前终稿
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span
            className="nl-mono text-[13px] font-semibold"
            style={{ color: "var(--nl-ok)", fontVariantNumeric: "tabular-nums" }}
          >
            8 个口味同时出稿 · 耗时 {elapsed.toFixed(1)} ms
          </span>
          <button
            type="button"
            onClick={() => setCycle((c) => c + 1)}
            className="px-3 py-1.5 rounded-[5px] text-[11.5px] font-medium cursor-pointer nl-press"
            style={{
              border: "1px solid var(--nl-line)",
              backgroundColor: "var(--nl-well)",
              color: "var(--nl-text)",
            }}
          >
            ↻ 重放演示
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {FLAVORS.map((fl, idx) => {
          const compiled = idx < doneCount;
          return (
            <div
              key={fl.name}
              className="rounded-[8px] px-3.5 py-3 flex items-center justify-between gap-2 transition-[background-color,border-color,transform] duration-200 ease-out"
              style={{
                backgroundColor: compiled ? "var(--nl-ok-wash)" : "var(--nl-well)",
                border: `1px solid ${compiled ? "rgba(55,100,83,0.4)" : "var(--nl-faint)"}`,
                transform: compiled ? "translateY(0)" : "translateY(2px)",
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: fl.swatch }}
                />
                <span className="text-[12.5px] font-semibold truncate">{fl.name}</span>
              </div>
              <span
                className="nl-mono text-[10.5px] font-semibold shrink-0"
                style={{ color: compiled ? "var(--nl-ok)" : "var(--nl-muted)" }}
              >
                {compiled ? "印前终稿 ✓" : "生成中…"}
              </span>
            </div>
          );
        })}
      </div>

      {/* Live AI / CorelDRAW Bridge Pulse Bar */}
      <div
        className="rounded-[8px] px-4 py-3 flex flex-wrap items-center justify-between gap-3 nl-mono text-[11.5px]"
        style={{ backgroundColor: "var(--nl-well)", border: "1px solid var(--nl-faint)" }}
      >
        <span className="inline-flex items-center gap-2 font-semibold">
          <Cpu className="w-4 h-4" style={{ color: "var(--nl-accent)" }} />
          <span>一键回填设计软件</span>
        </span>
        <span className="hidden sm:block flex-1 h-[2px] mx-3 nl-bridge-beam" />
        <span className="px-2.5 py-0.5 rounded-[4px]" style={{ backgroundColor: "var(--nl-ok-wash)", color: "var(--nl-ok)" }}>
          Illustrator / CorelDRAW 独立图层 · Ctrl+Z 一步撤销
        </span>
      </div>
    </div>
  );
};

const PREPRESS_LAYERS = [
  { id: "L4", key: "单黑文字", name: "表层法规图文与配料表", spec: "纯黑单色印 · 实心字高 ≥ 2.06 mm", accent: "#AA3E2D" },
  { id: "L3", key: "营养表", name: "GB 28050 营养成分表矢量框", spec: "框线精准对齐 · 印前不断线", accent: "#4C5C80" },
  { id: "L2", key: "二维码", name: "数字标签防糊码二维码", spec: "防油墨扩张 · 扫码秒识别", accent: "#376453" },
  { id: "L1", key: "白墨铺底", name: "专色白墨铺底版", spec: "独立白墨通道 · 防透底", accent: "#7C8594" },
] as const;

/**
 * Interactive Optical Wiper CMYK Misregistration Comparator + Scroll-Scrubbed 3D 4-Plate Layer Stack.
 * Uses direct CSS custom property updates in rAF for silky 60fps compositor-only motion (zero React re-renders per frame).
 */
export const PrepressPlateLab: React.FC = () => {
  const [wipeMode, setWipeMode] = useState<"auto" | "misreg" | "k100">("auto");
  const [exploded, setExploded] = useState(true);
  const [activeChannels, setActiveChannels] = useState<Record<string, boolean>>({
    单黑文字: true,
    营养表: true,
    二维码: true,
    白墨铺底: true,
  });

  const labRef = useRef<HTMLDivElement>(null);
  const wiperStageRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const pointerHoverRef = useRef(false);
  const reduced = useReducedMotion();
  const inView = useInViewport(labRef, { threshold: 0.15 });

  // 1) Smooth ambient optical wiper sweeping CMYK ghosting vs crisp K100 single-black
  useEffect(() => {
    const stage = wiperStageRef.current;
    if (!stage) return;

    if (wipeMode === "misreg") {
      stage.style.setProperty("--nl-wipe", "96%");
      return;
    }
    if (wipeMode === "k100") {
      stage.style.setProperty("--nl-wipe", "4%");
      return;
    }
    if (reduced || !inView) {
      stage.style.setProperty("--nl-wipe", "50%");
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!pointerHoverRef.current && wiperStageRef.current) {
        const pct = computeOpticalWipePercent(now - start, 6400, 14, 86);
        wiperStageRef.current.style.setProperty("--nl-wipe", `${pct.toFixed(2)}%`);
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [wipeMode, inView, reduced]);

  // 2) Scroll-scrubbed 3D separation & isometric pitch for the 4 prepress plates
  useEffect(() => {
    const el = stackRef.current;
    if (!el) return;
    if (reduced) {
      el.style.setProperty("--nl-plate-spread", exploded ? "1" : "0");
      el.style.setProperty("--nl-scroll-tilt", "0");
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const target = stackRef.current;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const { spread, tilt } = computeScrollSplitProgress(rect.top, rect.height, vh);
      target.style.setProperty("--nl-plate-spread", exploded ? spread.toFixed(3) : "0");
      target.style.setProperty("--nl-scroll-tilt", tilt.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [exploded, reduced]);

  const handleWiperPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(4, Math.min(96, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100));
    pointerHoverRef.current = true;
    e.currentTarget.style.setProperty("--nl-wipe", `${pct.toFixed(2)}%`);
  };

  const handleWiperPointerLeave = () => {
    pointerHoverRef.current = false;
  };

  const toggleChannel = (key: string) => {
    setActiveChannels((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      ref={labRef}
      className="rounded-[12px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      style={{
        backgroundColor: "var(--nl-panel)",
        border: "1px solid var(--nl-faint)",
      }}
    >
      <div className="lg:col-span-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 nl-mono text-[11.5px]" style={{ color: "var(--nl-accent)" }}>
            <Sparkles className="w-4 h-4" />
            <span>小字防套印重影 · 光学分界对比</span>
          </div>
          <div className="flex items-center gap-1.5" role="group" aria-label="对比模式">
            {[
              { id: "auto", label: "光学巡扫" },
              { id: "misreg", label: "四色黑错位" },
              { id: "k100", label: "K100 纯黑" },
            ].map((btn) => {
              const active = wipeMode === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setWipeMode(btn.id as "auto" | "misreg" | "k100")}
                  className="px-2.5 py-1.5 rounded-[5px] text-[11.5px] font-medium cursor-pointer nl-press whitespace-nowrap"
                  style={{
                    border: "1px solid var(--nl-line)",
                    backgroundColor:
                      active && btn.id === "k100"
                        ? "var(--nl-ok)"
                        : active
                          ? "var(--nl-button)"
                          : "transparent",
                    color:
                      active && btn.id === "k100"
                        ? "#101113"
                        : active
                          ? "var(--nl-on-button)"
                          : "var(--nl-text)",
                  }}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          ref={wiperStageRef}
          className="nl-wiper-stage rounded-[8px] p-5 space-y-3 select-none"
          style={
            {
              "--nl-wipe": "50%",
              backgroundColor: "var(--nl-paper)",
              color: "var(--nl-paper-ink)",
              border: "1px solid var(--nl-paper-rule)",
            } as React.CSSProperties
          }
          onPointerMove={handleWiperPointerMove}
          onPointerLeave={handleWiperPointerLeave}
        >
          <div className="flex items-center justify-between text-[11px] nl-mono" style={{ color: "var(--nl-paper-sub)" }}>
            <span style={{ color: "#963E2B", fontWeight: 600 }}>← 四色黑 0.15mm 错位</span>
            <span style={{ color: "#376453", fontWeight: 600 }}>食标尺 K100 纯黑单印 →</span>
          </div>

          {/* Stacked identical proof copy clipped dynamically by optical blade (zero layout shift) */}
          <div className="nl-wiper-compare">
            {/* Right / crisp K100 single-black base */}
            <div className="nl-wiper-layer nl-wiper-crisp">
              <div className="text-[15px] font-bold tracking-tight">
                配料表：小麦粉、稀奶油、白砂糖、食用植物油、全脂乳粉、碳酸氢钠。
              </div>
              <p className="text-[12px] mt-1.5 leading-relaxed">
                致敏物质：含有<strong>含麸质的谷物及其制品、乳及乳制品</strong>。保质期 9 个月。
              </p>
            </div>

            {/* Left / CMYK misregistration overlay clipped to [0, --nl-wipe] */}
            <div className="nl-wiper-layer nl-wiper-ghost nl-k100-misreg-ghost" aria-hidden="true">
              <div className="text-[15px] font-bold tracking-tight">
                配料表：小麦粉、稀奶油、白砂糖、食用植物油、全脂乳粉、碳酸氢钠。
              </div>
              <p className="text-[12px] mt-1.5 leading-relaxed">
                致敏物质：含有<strong>含麸质的谷物及其制品、乳及乳制品</strong>。保质期 9 个月。
              </p>
            </div>

            {/* Vertical optical calibration blade */}
            <div className="nl-wiper-blade" aria-hidden="true">
              <span className="nl-wiper-knob" />
            </div>
          </div>

          <div className="pt-2 border-t flex items-center justify-between text-[11px] nl-mono" style={{ borderColor: "var(--nl-paper-rule)", color: "var(--nl-paper-sub)" }}>
            <span className="inline-flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5" />
              <span>凹版 / 柔印 0.15 mm 套印公差 · 移入光标可手动刮扫</span>
            </span>
            <span style={{ color: wipeMode === "misreg" ? "#963E2B" : "#376453", fontWeight: 600 }}>
              {wipeMode === "misreg" ? "四色套印易发虚" : "K100 锐利防重影"}
            </span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 nl-mono text-[11.5px]" style={{ color: "var(--nl-accent)" }}>
            <Layers className="w-4 h-4" />
            <span>印前四层分色透视 · 随滚动拆解</span>
          </div>
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className="px-3 py-1.5 rounded-[5px] text-[11.5px] font-medium cursor-pointer nl-press whitespace-nowrap"
            style={{
              border: "1px solid var(--nl-line)",
              backgroundColor: exploded ? "var(--nl-button)" : "transparent",
              color: exploded ? "var(--nl-on-button)" : "var(--nl-text)",
            }}
          >
            {exploded ? "收起为合成终稿" : "展开 3D 印前分层"}
          </button>
        </div>

        {/* Interactive Plate Channel Toggles */}
        <div className="nl-channel-toggles flex flex-wrap gap-1.5" role="group" aria-label="印刷图层">
          {PREPRESS_LAYERS.map((l) => {
            const on = activeChannels[l.key];
            return (
              <button
                key={l.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleChannel(l.key)}
                className="nl-mono text-[10.5px] px-2.5 py-1 rounded-[4px] cursor-pointer transition-opacity whitespace-nowrap"
                style={{
                  border: `1px solid ${on ? l.accent : "var(--nl-line)"}`,
                  backgroundColor: on ? "var(--nl-well)" : "transparent",
                  color: on ? "var(--nl-text)" : "var(--nl-muted)",
                  opacity: on ? 1 : 0.45,
                }}
              >
                {on ? "✓ " : "○ "}
                {l.key}
              </button>
            );
          })}
        </div>

        <div
          ref={stackRef}
          className={`nl-layer-stage ${exploded ? "is-exploded" : ""}`}
          style={{ "--nl-plate-spread": exploded ? "1" : "0", "--nl-scroll-tilt": "0" } as React.CSSProperties}
        >
          {PREPRESS_LAYERS.map((layer, idx) => {
            const on = activeChannels[layer.key];
            return (
              <div
                key={layer.id}
                className="nl-layer-card"
                style={
                  {
                    "--layer-idx": idx,
                    borderLeftColor: layer.accent,
                    opacity: on ? 1 : 0.16,
                  } as React.CSSProperties
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="nl-mono text-[11px] font-semibold" style={{ color: layer.accent }}>
                    {layer.id} · {layer.key}
                  </span>
                  <span className="nl-mono text-[10.5px]" style={{ color: "var(--nl-muted)" }}>
                    {layer.spec}
                  </span>
                </div>
                <div className="text-[13.5px] font-semibold mt-1" style={{ color: "var(--nl-text)" }}>
                  {layer.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
