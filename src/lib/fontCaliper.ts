import type { Font } from "@pdf-lib/fontkit";

export interface MeasuredFontMetrics {
  fileName: string;
  fontName: string;
  unitsPerEm: number;
  kDigit: number | null;
  kCjk: number | null;
  sampleDigitCount: number;
  sampleCjkCount: number;
  warnings: string[];
  subfontSelected?: string;
}

const DIGIT_SAMPLES = "0123456789";
const CJK_SAMPLES = "国标净含量生产日期保质期配料表";
const MAX_FONT_BYTES = 35 * 1024 * 1024; // 35 MB safety cap for CJK OTF/TTF

interface FontkitRuntime {
  create(buffer: Uint8Array, postscriptName?: string): Font & { fonts?: Font[] };
}

function measureSampleSolidFactor(font: Font, sample: string): { factor: number | null; count: number } {
  const upm = font.unitsPerEm;
  if (!upm || upm <= 0) return { factor: null, count: 0 };

  const ratios: number[] = [];
  for (const ch of sample) {
    const cp = ch.codePointAt(0);
    if (cp === undefined) continue;
    try {
      if (typeof font.hasGlyphForCodePoint === "function" && !font.hasGlyphForCodePoint(cp)) {
        continue;
      }
      const glyph = font.glyphForCodePoint(cp);
      if (!glyph || glyph.id === 0) continue;
      const bbox = glyph.bbox ?? glyph.path?.bbox;
      if (!bbox) continue;
      const h = Number.isFinite(bbox.height) && bbox.height > 0
        ? bbox.height
        : bbox.maxY - bbox.minY;
      if (Number.isFinite(h) && h > 0) {
        const ratio = h / upm;
        if (ratio > 0.25 && ratio <= 1.25) {
          ratios.push(ratio);
        }
      }
    } catch {
      continue;
    }
  }

  if (ratios.length === 0) return { factor: null, count: 0 };
  ratios.sort((a, b) => a - b);
  // Conservative lower-quartile (p25) solid factor so shorter digits/glyphs still clear statutory floors.
  const idx = Math.floor((ratios.length - 1) * 0.25);
  return {
    factor: Math.round(ratios[idx] * 1000) / 1000,
    count: ratios.length,
  };
}

/**
 * Pure browser-local OpenType/TrueType/WOFF/WOFF2 glyph bbox solid-ink factor measurement via
 * dynamically imported @pdf-lib/fontkit. Never uploads the font file to any server.
 */
export async function measureUploadedFontFile(file: File): Promise<MeasuredFontMetrics> {
  if (file.size === 0) {
    throw new Error("字体文件为空，请选择有效的 .ttf / .otf / .woff 字体文件。");
  }
  if (file.size > MAX_FONT_BYTES) {
    throw new Error("字体文件超过 35 MB，请选择单个 .ttf / .otf 字体文件（暂不支持超大字体合集）。");
  }

  const buf = new Uint8Array(await file.arrayBuffer());
  const mod = (await import("@pdf-lib/fontkit")) as unknown as {
    default?: FontkitRuntime;
    create?: FontkitRuntime["create"];
  };
  const fk = mod.default && typeof mod.default.create === "function" ? mod.default : (mod as FontkitRuntime);
  if (!fk || typeof fk.create !== "function") {
    throw new Error("本地字体解析引擎初始化失败，请刷新页面后重试。");
  }

  const isWoff2 = file.name.toLowerCase().endsWith(".woff2");
  let raw: Font & { fonts?: Font[] };
  try {
    raw = fk.create(buf);
  } catch {
    if (isWoff2) {
      throw new Error("当前浏览器内解析引擎暂不支持该 .woff2 压缩字形表，请优先上传原始 .ttf 或 .otf 印刷字体文件。");
    }
    throw new Error("无法解析该字体文件，请确认文件未损坏且为标准 .ttf / .otf / .woff 字体。");
  }

  const warnings: string[] = [];
  let subfontSelected: string | undefined;
  let font: Font;
  if (Array.isArray(raw.fonts) && raw.fonts.length > 0) {
    font = raw.fonts[0];
    subfontSelected =
      font.fullName?.trim() ||
      font.familyName?.trim() ||
      font.postscriptName?.trim() ||
      "#1";
    warnings.push(`检测到多字重字体合集（共 ${raw.fonts.length} 个子字体），已默认测量首个子字体「${subfontSelected}」。`);
  } else {
    font = raw;
  }

  if (!font || typeof font.unitsPerEm !== "number" || font.unitsPerEm <= 0) {
    throw new Error("无法解析该字体文件的字形轮廓表，请确认是未损坏的 .ttf / .otf / .woff 字体。");
  }

  const digits = measureSampleSolidFactor(font, DIGIT_SAMPLES);
  const cjk = measureSampleSolidFactor(font, CJK_SAMPLES);

  if (digits.factor === null && cjk.factor === null) {
    throw new Error("该字体未包含可测量的数字或常用汉字轮廓，请更换标准正文/数字字体。");
  }

  if (digits.factor === null) {
    warnings.push("该字体不含数字字形，数字实心系数将回退至当前预设。");
  }
  if (cjk.factor === null) {
    warnings.push("该字体不含常用汉字字形，汉字实心系数将回退至当前预设。");
  }

  const fontName =
    font.fullName?.trim() ||
    font.familyName?.trim() ||
    font.postscriptName?.trim() ||
    file.name.replace(/\.[^.]+$/, "");

  return {
    fileName: file.name,
    fontName,
    unitsPerEm: font.unitsPerEm,
    kDigit: digits.factor,
    kCjk: cjk.factor,
    sampleDigitCount: digits.count,
    sampleCjkCount: cjk.count,
    warnings,
    subfontSelected,
  };
}
