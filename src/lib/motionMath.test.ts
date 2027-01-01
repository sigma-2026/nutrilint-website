import test from "node:test";
import assert from "node:assert/strict";
import {
  clamp,
  computeDialGaugeGeometry,
  computeOpticalWipePercent,
  computeScrollSplitProgress,
  easeInOutSine,
  easeOutCubic,
  getNextAutoIndex,
  interpolateNumber,
} from "./motionMath.ts";

test("clamp bounds values and handles NaN safely", () => {
  assert.equal(clamp(1.5, 0, 1), 1);
  assert.equal(clamp(-2, 0, 1), 0);
  assert.equal(clamp(0.4, 0, 1), 0.4);
  assert.equal(clamp(Number.NaN, 0, 1), 0);
});

test("easing curves map endpoints accurately and stay monotonic", () => {
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.ok(easeOutCubic(0.5) > 0.5);

  assert.equal(easeInOutSine(0), 0);
  assert.equal(easeInOutSine(1), 1);
  assert.ok(Math.abs(easeInOutSine(0.5) - 0.5) < 1e-6);
});

test("interpolateNumber transitions smoothly from 2.18 to 3.09", () => {
  assert.equal(interpolateNumber(2.18, 3.09, 0), 2.18);
  assert.equal(interpolateNumber(2.18, 3.09, 1), 3.09);
  const mid = interpolateNumber(2.18, 3.09, 0.5);
  assert.ok(mid > 2.63 && mid < 3.09);
});

test("computeScrollSplitProgress peaks when centered and collapses at far edges", () => {
  const vh = 900;
  const centered = computeScrollSplitProgress(300, 300, vh);
  assert.equal(centered.spread, 1);
  assert.equal(centered.tilt, 0);

  const farBelow = computeScrollSplitProgress(1100, 300, vh);
  assert.equal(farBelow.spread, 0);
  assert.equal(farBelow.tilt, 1);

  const farAbove = computeScrollSplitProgress(-500, 300, vh);
  assert.equal(farAbove.spread, 0);
  assert.equal(farAbove.tilt, -1);

  const entering = computeScrollSplitProgress(650, 300, vh);
  assert.ok(entering.spread > 0 && entering.spread < 1);
  assert.ok(entering.tilt > 0);
});

test("computeOpticalWipePercent stays within [minPct, maxPct] and oscillates smoothly", () => {
  const start = computeOpticalWipePercent(0, 6000, 14, 86);
  const mid = computeOpticalWipePercent(3000, 6000, 14, 86);
  const quarter = computeOpticalWipePercent(1500, 6000, 14, 86);
  const end = computeOpticalWipePercent(6000, 6000, 14, 86);

  assert.equal(start, 14);
  assert.equal(mid, 86);
  assert.ok(Math.abs(quarter - 50) < 1e-6);
  assert.equal(end, 14);
});

test("computeDialGaugeGeometry scales strictly with target mm and computes nominal shrinkage", () => {
  const small = computeDialGaugeGeometry(1.8, 0.728);
  const mid = computeDialGaugeGeometry(3.0, 0.728);
  const large = computeDialGaugeGeometry(6.0, 0.728);

  // Higher mm means smaller Y coordinate (closer to top of SVG track)
  assert.ok(small.inkTopY > mid.inkTopY);
  assert.ok(mid.inkTopY > large.inkTopY);
  // Naive nominal top is always below target ink top (shorter height => larger Y)
  assert.ok(mid.nominalTopY > mid.inkTopY);
  assert.equal(mid.displayLabel, "3");
  assert.equal(small.displayLabel, "1.8");
  assert.equal(large.displayLabel, "6");
});

test("getNextAutoIndex cycles safely across array bounds", () => {
  assert.equal(getNextAutoIndex(0, 3), 1);
  assert.equal(getNextAutoIndex(2, 3), 0);
  assert.equal(getNextAutoIndex(0, 0), 0);
});
