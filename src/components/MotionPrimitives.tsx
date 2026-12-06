import React, { useEffect, useState } from "react";
import { NUTRILINT_MOTION_TOKENS } from "../tokens.ts";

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
  backdropClassName?: string;
  panelClassName?: string;
  panelStyle?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  open,
  onClose,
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
        className={`nl-modal-panel ${panelClassName}`}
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
 * Calm shimmer loading indicator for compiling, WASM/OCR, and async fetches.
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
