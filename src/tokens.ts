export type NutriLintTheme = "night" | "day";

export const NUTRILINT_THEME_STORAGE_KEY = "nutrilint-theme-v10";

export const V10_THEME_TOKENS = {
  night: {
    bg: "#18191B",
    panel: "#222427",
    well: "#101113",
    level: "#2D2F33",
    line: "#41444A",
    faint: "#323439",
    text: "#F3F4F5",
    second: "#C6C9CE",
    muted: "#A6ABB2",
    accent: "#FF896E",
    button: "#FF896E",
    onButton: "#261714",
    wash: "#392727",
    ok: "#9BC8BA",
    warn: "#B6C5E4",
    paper: "#FAFAFB",
    paperInk: "#202226",
    paperSub: "#535961",
    paperRule: "#ADB2B9",
    inkRed: "#963E2B",
    seal: "#AB3C2B",
    ivory: "#FFFFFF",
  },
  day: {
    bg: "#F2F3F5",
    panel: "#FFFFFF",
    well: "#E4E6E9",
    level: "#E9EBED",
    line: "#C5C9CF",
    faint: "#DBDDE1",
    text: "#1B1D20",
    second: "#40454B",
    muted: "#59616B",
    accent: "#AA3E2D",
    button: "#A83A2A",
    onButton: "#FFFFFF",
    wash: "#F8E9E8",
    ok: "#376453",
    warn: "#4C5C80",
    paper: "#FAFAFB",
    paperInk: "#202226",
    paperSub: "#535961",
    paperRule: "#ADB2B9",
    inkRed: "#963E2B",
    seal: "#AB3C2B",
    ivory: "#FFFFFF",
  },
} as const;

export const SWISS_TOKENS = {
  canvasWarm: "#F2F3F5",
  canvasCarbon: "#18191B",
  panel: "#FFFFFF",
  panelSubtle: "#E9EBED",
  border: "#DBDDE1",
  borderStrong: "#C5C9CF",
  inkK100: "#1B1D20",
  inkSecondary: "#40454B",
  inkMuted: "#59616B",
  blockRed: "#AA3E2D",
  blockBg: "#F8E9E8",
  warnAmber: "#4C5C80",
  warnBg: "#E9EBED",
  passEmerald: "#376453",
  passBg: "#E9EBED",
  engBlue: "#4C5C80",
  engBlueBg: "#E9EBED",
} as const;

export const FONT_PRESETS_PUBLIC_COEFFICIENTS = [
  {
    id: "source_han_sans_regular",
    label: "思源黑体 Regular（SIL OFL 1.1 开源）",
    kCjk: 0.855,
    kDigit: 0.728,
    commercial: false,
  },
  {
    id: "source_han_sans_bold",
    label: "思源黑体 Bold（SIL OFL 1.1 开源）",
    kCjk: 0.868,
    kDigit: 0.742,
    commercial: false,
  },
  {
    id: "ms_yahei_ref",
    label: "微软雅黑（仅公开实测系数参考）",
    kCjk: 0.84,
    kDigit: 0.72,
    commercial: true,
  },
  {
    id: "fz_lanting_ref",
    label: "方正兰亭黑（仅公开实测系数参考）",
    kCjk: 0.85,
    kDigit: 0.73,
    commercial: true,
  },
] as const;

export const STATUTORY_HEIGHT_TARGETS_MM = [1.8, 2.0, 2.5, 3.0, 4.0, 6.0] as const;

/**
 * NutriLint Unified Motion Tokens (Desktop · Web · H5)
 * Critically-damped, interruptible curves shared across all surfaces.
 */
export const NUTRILINT_MOTION_TOKENS = {
  scale: {
    desktop: 1,
    web: 1,
    h5: 0.85,
  },
  durationMs: {
    instant: 110,
    snappy: 200,
    smooth: 300,
    gentle: 420,
  },
  easing: {
    emphasized: "cubic-bezier(0.16, 1, 0.3, 1)",
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    exit: "cubic-bezier(0.4, 0, 1, 1)",
    spring: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  springPhysics: {
    snappy: { stiffness: 420, damping: 36, mass: 1 },
    smooth: { stiffness: 320, damping: 32, mass: 1 },
    gentle: { stiffness: 220, damping: 28, mass: 1 },
  },
  distancePx: {
    xs: 4,
    sm: 8,
    md: 14,
  },
} as const;
