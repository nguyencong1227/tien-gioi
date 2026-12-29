/** Bản phác Hàn Giao Lĩnh (#3426) đi được: từ cổng tới trại, bốn NPC, mọi vùng quái, mọi chỗ trùm. */
import { T } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as D from "./do-giao.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { congGiao } from "./giao-toc.mjs";
import * as P from "./phac-han-giao";

const g = P.luoi();
const d = P.buocTuCong(g);
const buoc = (x: number, y: number) => d[Math.floor(y) * P.W + Math.floor(x)]!;

describe("bản phác Hàn Giao Lĩnh", () => {
  it("ít nhất 95% ô trống liền với cổng", () => {
    let [thoang, toi] = [0, 0];
    for (let y = 0; y < P.H; y++)
      for (let x = 0; x < P.W; x++)
        if (!P.chanO(g, x, y)) {
          thoang++;
          if (buoc(x, y) >= 0) toi++;
        }
    expect(toi / thoang).toBeGreaterThan(0.95);
  });

  it("không NPC nào bị tường rào hay mái nhà phía trước che: hai ô ngay dưới chân, rộng ba ô, để trống", () => {
    for (const [ten, [x, y]] of P.NPC)
      for (let b = 1; b <= 2; b++)
        for (let a = -1; a <= 1; a++) {
          const [ox, oy] = [Math.floor(x) + a, Math.floor(y) + b];
          expect(P.raoTrai(ox, oy), `${ten}: rào ở ${ox},${oy}`).toBe(false);
          const nha = P.NHA.find(([, [hx, hy, w, h]]) => ox >= hx && ox < hx + w && oy >= hy && oy < hy + h); // prettier-ignore
          expect(nha, `${ten}: nhà ở ${ox},${oy}`).toBeUndefined();
        }
  });

  it("mọi NPC, cửa nhà và chỗ trùm đều đi tới được", () => {
    for (const [ten, [x, y]] of P.NPC) expect(buoc(x, y), ten).toBeGreaterThan(0);
    for (const [ten, [x, y, w, h]] of P.NHA) expect(buoc(x + w / 2, y + h), ten).toBeGreaterThan(0);
    for (const [ten, , , , trum] of P.VUNG_QUAI)
      if (trum)
        for (const [a, b] of [
          [0, 0],
          [2, 0],
          [-2, 0],
          [0, 2],
          [0, -2],
        ] as const)
          expect(buoc(trum[0] + a, trum[1] + b), ten).toBeGreaterThan(0); // sân trùm thoáng
  });

  it("ba lối ra vào trại đi thẳng qua được: năm ô liền từ ngoài vào trong đều trống", () => {
    for (const [ten, x, y, a, b] of [
      ["nam", 104, 102, 0, -1],
      ["tây", 90, 89, 1, 0],
      ["bắc", 99, 74, 0, 1],
    ] as const)
      for (let k = 0; k < 5; k++)
        expect(buoc(x + a * k, y + b * k), `${ten} ${k}`).toBeGreaterThan(0);
  });

  it("vùng quái cách rào trại từ 5 ô, ngoài khu an toàn của cổng, còn từ 40% ô đứng được", () => {
    for (const [ten, [cx, cy], rx, ry] of P.VUNG_QUAI) {
      let [tong, trong] = [0, 0];
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
        for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
          if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1) continue;
          tong++;
          if (buoc(x, y) < 0) continue;
          trong++;
          const gan = P.TRAI.some(([a, b, w, h]) => x > a - 5 && x < a + w + 4 && y > b - 5 && y < b + h + 4); // prettier-ignore
          expect(gan, `${ten} ${x},${y}`).toBe(false);
          expect(Math.hypot(x - P.CONG[0], y - P.CONG[1]), ten).toBeGreaterThan(P.CONG_R);
        }
      expect(trong / tong, ten).toBeGreaterThan(0.4);
    }
  });

  it("đồ cảnh: sen nổi trên nước, đồ khác đứng trên cạn; không đè NPC, sân trùm hay lòng đường nam bắc của trại", () => {
    for (const [ten, [x, y]] of P.DO) {
      const nuoc = g[Math.floor(y - 0.3) * P.W + Math.floor(x)] === T.Water;
      expect(nuoc, `${ten} ${x},${y}`).toBe(ten === "senLanh");
      for (const [vai, [a, b]] of P.NPC) expect(Math.hypot(x - a, y - b), `${ten} ${vai}`).toBeGreaterThan(1.5); // prettier-ignore
      if (ten !== "suonRong")
        for (const [vung, , , , t] of P.VUNG_QUAI)
          if (t) expect(Math.hypot(x - t[0], y - t[1]), `${ten} ${vung}`).toBeGreaterThan(2.5);
      if (y > 82) expect(x > 101.5 && x < 107.5, `${ten} ${x},${y}`).toBe(false);
    }
  });

  it("chân từng món đồ (đo trên hình thật) nằm gọn trong ô đã khai, ô đó chặn đi lại và không phải cây, đá, nước hay đường đất", () => {
    type Ve = (...p: unknown[]) => { s: { w: number; h: number; alpha(x: number, y: number): number } }; // prettier-ignore
    for (const mon of P.DO) {
      const [ten, [x, y], p = []] = mon;
      if (ten === "senLanh") continue;
      const { s } = (ten === "cong" ? (congGiao as Ve) : (D as Record<string, Ve>)[ten]!)(...p);
      const khai = new Set(P.chanDo(mon).map(([a]) => a));
      const that = new Set<number>();
      for (let i = 0; i < s.w; i++)
        if ([1, 2, 3, 4].some((q) => s.alpha(i, s.h - q))) that.add(Math.floor(x + (i - s.w / 2) / 16)); // prettier-ignore
      for (const a of that) expect(khai.has(a), `${ten} ${x},${y}: ô ${a}`).toBe(true);
      expect(khai.size - that.size, `${ten} ${x},${y} khai thừa`).toBe(0);
      for (const [a, b] of P.chanDo(mon)) {
        expect(P.chanO(g, a, b), `${ten} ${a},${b}`).toBe(true);
        const cam = [T.Tree, T.Rock, T.Water, T.Dirt] as number[];
        expect(cam.includes(g[b * P.W + a]!), `${ten} ${a},${b}: ${T[g[b * P.W + a]!]}`).toBe(false); // prettier-ignore
      }
    }
  });

  it("bờ Hàn Đàm và đảo giữa hồ lồi lõm, không gần tròn (mục 127): diện tích kém hẳn bao lồi", () => {
    const loang = (x0: number, y0: number, f: (t: number) => boolean) => {
      const da = new Set([y0 * P.W + x0]);
      for (const k of da)
        for (const m of [k + 1, k - 1, k + P.W, k - P.W])
          if (f(g[m]!) && Math.floor(m / P.W) < 73) da.add(m);
      return [...da].map((k) => [k % P.W, Math.floor(k / P.W)] as const);
    };
    /** Phần của bao lồi (theo góc ô) mà hình lấp đầy; hình tròn là gần 1. */
    const dac = (o: (readonly [number, number])[]) => {
      const s = o
        .flatMap(
          ([x, y]) =>
            [
              [x, y],
              [x + 1, y],
              [x, y + 1],
              [x + 1, y + 1],
            ] as const,
        )
        .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const nua = (l: typeof s) => {
        const v: typeof s = [];
        for (const c of l) {
          while (v.length > 1) {
            const [a, b] = [v[v.length - 2]!, v[v.length - 1]!];
            if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break;
            v.pop();
          }
          v.push(c);
        }
        return v.slice(0, -1);
      };
      const v = [...nua(s), ...nua(s.reverse())];
      const s2 = v.reduce((t, a, i) => t + a[0] * v[(i + 1) % v.length]![1] - v[(i + 1) % v.length]![0] * a[1], 0); // prettier-ignore
      return o.length / (Math.abs(s2) / 2);
    };
    // hồ tính cả đảo, cầu và đá ngầm bên trong
    const dao = loang(54, 56, (t) => t === T.Stone || t === T.Sand).filter(([, y]) => y < 60);
    const ho = loang(45, 58, (t) => t === T.Water || t === T.Stone);
    expect(dao.length).toBeGreaterThan(50);
    expect(ho.length).toBeGreaterThan(600);
    expect(dac(ho), "hồ").toBeLessThan(0.82);
    expect(dac(dao), "đảo").toBeLessThan(0.92);
  });

  it("đàn tế giữa hồ chỉ vào bằng cầu", () => {
    const cat = g.slice();
    for (let x = 0; x < P.W; x++) if (cat[70 * P.W + x] === T.Stone) cat[70 * P.W + x] = T.Water;
    expect(P.buocTuCong(cat)[56 * P.W + 54]).toBe(-1);
  });
});
