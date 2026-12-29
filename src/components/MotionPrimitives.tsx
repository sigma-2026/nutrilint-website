import React, { useEffect, useRef, useState } from "react";
import { NUTRILINT_MOTION_TOKENS } from "../tokens.ts";
import { interpolateNumber } from "../lib/motionMath.ts";

/**
 * Reactive prefers-reduced-motion hook shared across Desktop, Web, and H5.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/**
 * Tracks whether a ref element is currently intersecting the viewport.
 * Supports `once` mode (for one-shot reveals) or continuous mode (for ambient demos that pause off-screen).
 */
export function useInViewport<T extends Element>(
  ref: React.RefObject<T | null>,
  options: { threshold?: number; rootMargin?: string; once?: boolean } = {}
): boolean {
  const { threshold = 0.2, rootMargin = "0px 0px -32px 0px", once = false } = options;
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const hit = Boolean(entries[0]?.isIntersecting);
        if (hit) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, rootMargin, once]);

  return inView;
}

/**
 * Smoothly rolls numeric instrument readouts (mm / pt) using cubic ease-out.
 * Snaps immediately under SSR or prefers-reduced-motion.
 */
export function useAnimatedNumber(target: number, durationMs: number = 460): number {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const from = currentRef.current;
    if (reduced || Math.abs(target - from) < 1e-4) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / Math.max(1, durationMs));
      const next = interpolateNumber(from, target, progress);
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [target, durationMs, reduced]);

  return display;
}

/**
 * Interruptible enter/exit presence controller.
 * Keeps DOM mounted during exit transitions so modals, drawers, and toasts
 * animate smoothly in both directions without external runtime libraries.
 */
export function useAnimatedPresence(
  open: boolean,
  exitDurationMs: number = NUTRILINT_MOTION_TOKENS.durationMs.snappy
): { mounted: boolean; state: "open" | "closed" } {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(open);
  const [state, setState] = useState<"open" | "closed">(open ? "open" : "closed");

  useEffect(() => {
    if (open) {
      setMounted(true);
      if (reduced) {
        setState("open");
        return;
      }
      // Double rAF guarantees the browser paints the initial closed frame before transitioning to open
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setState("open");
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2) window.cancelAnimationFrame(raf2);
      };
    }

    setState("closed");
    if (reduced) {
      setMounted(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, exitDurationMs);
    return () => window.clearTimeout(timer);
  }, [open, exitDurationMs, reduced]);

  return { mounted, state };
}

/**
 * Zero-reflow collapsible panel using CSS grid-template-rows (0fr <-> 1fr).
 * Ideal for expandable tool panels, spec editors, and H5 proof disclosures.
 */
export const MotionCollapse: React.FC<{
  open: boolean;
  className?: string;
  children: React.ReactNode;
}> = ({ open, className = "", children }) => {
  const { mounted, state } = useAnimatedPresence(open, NUTRILINT_MOTION_TOKENS.durationMs.smooth);
  if (!mounted) return null;

  return (
    <div className={`nl-collapse ${className}`} data-state={state} aria-hidden={!open}>
      <div className="nl-collapse-inner">{children}</div>
    </div>
  );
};

/**
 * Unified critically-damped Modal with backdrop blur fade, scale+Y settle,
 * backdrop click dismissal, and Escape key handling.
 */
export const MotionModal: React.FC<{
  open: boolean;
  onClose: () => void;
  ariaLabel?: string;
  panelRef?: React.RefObject<HTMLDivElement | null>;
  backdropClassName?: string;
  panelClassName?: string;
  panelStyle?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  open,
  onClose,
  ariaLabel,
  panelRef,
  backdropClassName = "bg-black/60",
  panelClassName = "",
  panelStyle,
  children,
}) => {
  const { mounted, state } = useAnimatedPresence(open, NUTRILINT_MOTION_TOKENS.durationMs.snappy);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 nl-backdrop ${backdropClassName}`}
      data-state={state}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className={`nl-modal-panel ${panelClassName}`}
        data-state={state}
        style={panelStyle}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
      >
        {children}
      </div>
    </div>
  );
};

/**
 * Unified right-side Drawer with smooth slide-in/out and backdrop fade.
 */
export const MotionDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  panelClassName?: string;
  panelStyle?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ open, onClose, panelClassName = "", panelStyle, children }) => {
  const { mounted, state } = useAnimatedPresence(open, NUTRILINT_MOTION_TOKENS.durationMs.smooth);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex justify-end nl-backdrop"
      data-state={state}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`nl-drawer-right ${panelClassName}`}
        data-state={state}
        style={panelStyle}
        role="dialog"
        aria-modal="true"
      >
        {children}
      </div>
    </div>
  );
};

/**
 * Interruptible Toast / Banner container with enter/exit micro-slide.
 */
export const MotionToast: React.FC<{
  open: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ open, className = "", style, children }) => {
  const { mounted, state } = useAnimatedPresence(open, NUTRILINT_MOTION_TOKENS.durationMs.snappy);
  if (!mounted) return null;

  return (
    <div className={`nl-toast ${className}`} data-state={state} style={style}>
      {children}
    </div>
  );
};

/**
 * Subtle view transition wrapper for tabs, step flows, and panel swaps.
 */
export const MotionStepView: React.FC<{
  activeKey: string;
  className?: string;
  children: React.ReactNode;
}> = ({ activeKey, className = "", children }) => (
  <div key={activeKey} className={`nl-fade-up ${className}`}>
    {children}
  </div>
);

/**
 * Calm shimmer loading indicator for compiling, local parsing, and async fetches.
 */
export const MotionShimmer: React.FC<{
  className?: string;
  height?: number;
}> = ({ className = "", height = 12 }) => (
  <div
    className={`nl-shimmer rounded-[4px] ${className}`}
    style={{ height }}
    aria-hidden="true"
  />
);

/**
 * 1px editorial registration rule that cleanly draws left-to-right when entering viewport.
 */
export const EditorialHairline: React.FC<{
  className?: string;
  strong?: boolean;
}> = ({ className = "", strong = true }) => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInViewport(ref, { threshold: 0.05, rootMargin: "0px 0px -10px 0px", once: true });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`nl-hairline-draw ${strong ? "is-strong" : ""} ${visible ? "is-visible" : ""} ${className}`}
    />
  );
};

