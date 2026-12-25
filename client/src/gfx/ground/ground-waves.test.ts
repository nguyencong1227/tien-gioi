// Nước động (#2886): bọt bám đúng bờ đã vẽ, nối liền giữa hai mảnh, chỉ ở phía nước; tắt ở bậc Thấp / giảm chuyển động / nước đóng băng.
import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { getMap } from "@tien-gioi/shared";
import { wavesWanted } from "./ground-gate";
import { GROUND_CHUNK, GROUND_PAD, GroundPainter, Mat } from "./ground-paint";
import { GROUND_PALETTES } from "./ground-palette";
import { foamAt, GroundWaves, WAVE_MAX_LINES, WAVE_STEP_MS, waterMarks } from "./ground-waves";

const map = getMap("trieu_khu")!;
const painter = new GroundPainter(
  map.tiles,
  map.def.w,
  map.def.h,
  map.def.seed,
  GROUND_PALETTES.trieu_khu!,
);
const S = GROUND_CHUNK + GROUND_PAD * 2;
/** Vẽ thật một mảnh ở (cx, cy) rồi dò bờ. */
function chunk(cx: number, cy: number) {
  const x = cx * GROUND_CHUNK;
  const y = cy * GROUND_CHUNK;
  const job = painter.begin(x, y, GROUND_CHUNK, new Uint8ClampedArray(GROUND_CHUNK ** 2 * 4));
  job.step(() => false);
  const marks = waterMarks(job.mats, S, GROUND_PAD, x, y, GROUND_CHUNK);
  const wetAt = (px: number, py: number) =>
    (job.mats[(Math.round(py) - y + GROUND_PAD) * S + Math.round(px) - x + GROUND_PAD]! & 7) ===
    Mat.Water;
  return { x, y, marks, wetAt };
}
// bờ tây của hồ quanh ô (50, 16) ở Triều Khư, xem ảnh DH-07
const A = chunk(6, 1);
const B = chunk(6, 2);
const all = { x: 0, y: 0, width: 1e5, height: 1e5 };

function fakeScene() {
  const calls = { line: 0, clear: 0, destroyed: 0 };
  const g = {
    setDepth: () => g,
    clear: () => (calls.clear++, (calls.line = 0)),
    lineStyle: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => calls.line++,
    strokePath: () => {},
    destroy: () => calls.destroyed++,
  };
  return { calls, scene: { add: { graphics: () => g } } as never };
}

describe("waterMarks", () => {
  it("bờ bám hình đã vẽ: đi về phía pháp tuyến gặp nước, ngược lại gặp cạn (>= 97 %)", () => {
    let ok = 0;
    let n = 0;
    for (const c of [A, B])
      for (let i = 0; i < c.marks.shore.length; i += 4) {
        const [x, y, nx, ny] = c.marks.shore.subarray(i, i + 4) as unknown as number[];
        expect(Math.hypot(nx!, ny!)).toBeCloseTo(1, 3);
        n++;
        if (c.wetAt(x! + nx! * 7, y! + ny! * 7) && !c.wetAt(x! - nx! * 7, y! - ny! * 7)) ok++;
      }
    expect(n).toBeGreaterThan(80);
    expect(ok / n).toBeGreaterThanOrEqual(0.97);
  });

  it("bờ không đứt: mọi đầu mút trong mảnh đều có đúng hai đoạn, đầu mút ở mép chung gặp lại nguyên vẹn (kể cả pháp tuyến) ở mảnh bên", () => {
    const ends = (m: Float32Array) => {
      const out = new Map<string, number>();
      for (let i = 0; i < m.length; i += 4) {
        const k = Array.from(m.subarray(i, i + 4), (v) => v.toFixed(2)).join(",");
        out.set(k, (out.get(k) ?? 0) + 1);
      }
      return out;
    };
    const a = ends(A.marks.shore);
    const b = ends(B.marks.shore);
    let seam = 0;
    for (const [k, n] of a) {
      const [x, y] = k.split(",").map(Number) as [number, number];
      if (y === B.y) {
        seam++;
        expect(b.get(k), k).toBe(1);
      } else if (x > A.x && x < A.x + GROUND_CHUNK && y > A.y) expect(n, k).toBe(2);
    }
    expect(seam).toBeGreaterThan(0);
  });

  it("lăn tăn chỉ ở chỗ nước, cách bờ", () => {
    let n = 0;
    for (const c of [A, B, chunk(7, 1)])
      for (let i = 0; i < c.marks.ripples.length; i += 3) {
        n++;
        for (const d of [-8, 0, 8])
          expect(c.wetAt(c.marks.ripples[i]! + d, c.marks.ripples[i + 1]!)).toBe(true);
      }
    expect(n).toBeGreaterThan(5);
  });
});

describe("foamAt", () => {
  it("bọt trôi VÀO bờ, luôn ở phía nước, trong suốt lúc bắt đầu và lúc tan nên không nháy", () => {
    let wraps = 0;
    let p = foamAt(1500, 600, 0, 0);
    for (let t = 20; t < 20000; t += 20) {
      const q = foamAt(1500, 600, t, 0);
      expect(q.d).toBeGreaterThan(0);
      expect(q.a).toBeGreaterThanOrEqual(0);
      expect(q.a).toBeLessThanOrEqual(1);
      if (q.d > p.d + 1e-9) {
        wraps++;
        expect(p.a).toBeLessThan(0.05);
        expect(q.a).toBeLessThan(0.05);
      }
      p = q;
    }
    expect(wraps).toBeGreaterThanOrEqual(3);
  });
});

describe("GroundWaves", () => {
  it("vẽ theo nhịp, bỏ nét ngoài khung nhìn, có trần số nét", () => {
    const { calls, scene } = fakeScene();
    const w = new GroundWaves(scene, 0xffffff);
    const marks = vi.fn(() => [A.marks, B.marks]);
    w.draw(1000, all, marks);
    expect(w.lines).toBeGreaterThan(20);
    expect(calls.line).toBe(w.lines);
    w.draw(1000 + WAVE_STEP_MS - 1, all, marks);
    expect(marks).toHaveBeenCalledTimes(1);
    w.draw(1000 + WAVE_STEP_MS, { x: -5000, y: 0, width: 100, height: 100 }, marks);
    expect(marks).toHaveBeenCalledTimes(2);
    expect(w.lines).toBe(0);
    w.draw(5000, all, () => Array.from({ length: 200 }, () => A.marks));
    expect(w.lines).toBe(WAVE_MAX_LINES);
    w.destroy();
    expect(calls.destroyed).toBe(1);
  });
});

describe("wavesWanted", () => {
  const q = (tier: "low" | "mid" | "high", reducedMotion = false) => ({ tier, reducedMotion });
  it("đã duyệt nên mặc định hiện, `?songbo=0` tắt; bậc Thấp và giảm chuyển động không bao giờ", () => {
    expect(wavesWanted("?songbo=1", q("mid"))).toBe(true);
    expect(wavesWanted("", q("mid"))).toBe(true);
    expect(wavesWanted("", q("low"))).toBe(false);
    expect(wavesWanted("", q("mid", true))).toBe(false);
    expect(wavesWanted("?songbo=0", q("high"))).toBe(false);
    expect(wavesWanted("?songbo=1", q("low"))).toBe(false);
    expect(wavesWanted("?songbo=1", q("high", true))).toBe(false);
  });
  it("cảnh hỏi công tắc MỖI khung (đổi tuỳ chọn giữa chừng có tác dụng ngay)", () => {
    const src = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(src).toMatch(
      /this\.ground\?\.step\(\);\s*this\.ground\?\.stepWaves\(\s*this\.time\.now,\s*wavesWanted\(window\.location\.search, getQuality\(\)\),?\s*\);/,
    );
  });
});
