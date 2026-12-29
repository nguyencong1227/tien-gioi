import { describe, expect, it } from "vitest";
import { bodyInBeam, bodyInSector, type HitBody } from "./hit-shape";

// #3511: `touches` loại sớm hình ở xa. Đối chiếu với bản quét đủ mép (không loại sớm): kết quả phải y hệt.
const STEP = 3;
const EPS = 1.5;

type Dist = (x: number, y: number) => number;

const inside = (b: HitBody, x: number, y: number) =>
  x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;

function quetDu(b: HitBody, ox: number, oy: number, dist: Dist) {
  if (inside(b, ox, oy)) return true;
  const w = b.x1 - b.x0;
  const h = b.y1 - b.y0;
  const nx = Math.max(1, Math.ceil(w / STEP));
  const ny = Math.max(1, Math.ceil(h / STEP));
  for (let i = 0; i <= nx; i++) {
    const x = b.x0 + (w * i) / nx;
    if (dist(x, b.y0) <= EPS || dist(x, b.y1) <= EPS) return true;
  }
  for (let j = 1; j < ny; j++) {
    const y = b.y0 + (h * j) / ny;
    if (dist(b.x0, y) <= EPS || dist(b.x1, y) <= EPS) return true;
  }
  return false;
}

const ray = (x: number, y: number, a: number, len: number) => {
  const t = Math.max(0, Math.min(len, x * Math.cos(a) + y * Math.sin(a)));
  return Math.hypot(x - Math.cos(a) * t, y - Math.sin(a) * t);
};

const sector =
  (angle: number, range: number, arc: number): Dist =>
  (x, y) => {
    const d = Math.hypot(x, y);
    if (d === 0 || x * Math.cos(angle) + y * Math.sin(angle) >= d * Math.cos(arc / 2))
      return Math.max(0, d - range);
    return Math.min(ray(x, y, angle - arc / 2, range), ray(x, y, angle + arc / 2, range));
  };

const beam =
  (angle: number, range: number, width: number): Dist =>
  (x, y) => {
    const along = x * Math.cos(angle) + y * Math.sin(angle);
    const perp = Math.abs(x * Math.sin(angle) - y * Math.cos(angle));
    return Math.hypot(Math.max(0, -along, along - range), Math.max(0, perp - width / 2));
  };

describe("hit-shape: loại sớm không đổi kết quả", () => {
  it("quạt và luồng khớp bản quét đủ mép trên 20000 thế ngẫu nhiên có seed", () => {
    let s = 12345;
    const rnd = (lo: number, hi: number) => {
      s = (Math.imul(s, 1103515245) + 12345) >>> 0;
      return lo + (s / 4294967296) * (hi - lo);
    };
    let trung = 0;
    for (let k = 0; k < 20000; k++) {
      const x = rnd(-200, 200);
      const y = rnd(-200, 200);
      const b: HitBody = { x0: x, x1: x + rnd(2, 90), y0: y, y1: y + rnd(2, 110) };
      const angle = rnd(-Math.PI, Math.PI);
      const range = rnd(5, 200);
      const arc = rnd(0.05, Math.PI * 2);
      const width = rnd(2, 80);
      const q = quetDu(b, 0, 0, sector(angle, range, arc));
      const l = quetDu(b, 0, 0, beam(angle, range, width));
      expect(bodyInSector(b, 0, 0, angle, range, arc), `quạt #${k}`).toBe(q);
      expect(bodyInBeam(b, 0, 0, angle, range, width), `luồng #${k}`).toBe(l);
      trung += Number(q) + Number(l);
    }
    // Phải có đủ cả trúng lẫn hụt, không thì phép đối chiếu rỗng.
    expect(trung).toBeGreaterThan(2000);
    expect(trung).toBeLessThan(38000);
  });
});
