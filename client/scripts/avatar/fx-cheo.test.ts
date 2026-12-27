// Vệt góc chéo của đâm, bổ, giơ tay, kết ấn (#2985): xét trên GÓI THỬ (tờ + bảng neo) như client sẽ dùng, không xét hàm vẽ riêng.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { frameLayers } from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DON_CHEO, GOC_KIEM, vetCheo } from "./fx-cheo.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { fxLe, fxLeY, reach } from "./fx-slash.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { CHEO } from "./goc-cheo.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { khungCua, LOOK_THU } from "./goi-v2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES } from "./rig.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { decodePNG } from "./surface.mjs";

const S = SIZES.S;
const DIR = new URL("../../../docs/art/ngoai-hinh/thu-v2/40x52/", import.meta.url);
type Neo = {
  handL: [number, number];
  handR: [number, number];
  weapon: { x: number; y: number; ang: number };
  vet: [string, number, number, number];
};
const A = JSON.parse(fs.readFileSync(new URL("anchors.json", DIR), "utf8")) as {
  khung_hinh: Record<string, Record<string, Neo[]>>;
};
type Diem = { x: number; y: number; sang: boolean };
const [W, H] = [S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)];
const to: Record<string, { w: number; h: number; data: Uint8Array }> = {};
/** Các điểm vệt của một khung, toạ độ khung THÂN; đọc từ tờ PNG + `vet`. */
function vet(don: string, bac: string, f: number, d: string) {
  const n = A.khung_hinh[d]![don + bac]![f]!;
  const [t, c, dx, dy] = n.vet;
  const im = (to[t] ??= decodePNG(fs.readFileSync(new URL(`fx/${t}.png`, DIR))));
  const r = CHEO.indexOf(d) * H;
  const P: Diem[] = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = ((r + y) * im.w + c * W + x) * 4;
      if (im.data[i + 3])
        P.push({ x: x + dx - fxLe(S), y: y + dy - fxLeY(S), sang: im.data[i] === 255 });
    }
  return { n, P };
}
const tam = (P: Diem[]) => [
  P.reduce((s, p) => s + p.x, 0) / P.length,
  P.reduce((s, p) => s + p.y, 0) / P.length,
];
const moi = (don: string, fn: (d: string, f: number, bac: string, ten: string) => void) => {
  for (const d of CHEO as string[])
    for (const bac of ["", "_cao"]) for (const f of [3, 4]) fn(d, f, bac, `${don}${bac} ${d} ${f}`);
};

describe("vệt góc chéo", () => {
  it("vệt trọn trong ô, không bị cắt; mọi khung có vệt có điểm sáng nhất hoặc sắc giữa", () => {
    for (const don of DON_CHEO as string[]) {
      for (const d of CHEO as string[])
        for (const cu of [1, 2]) expect(vetCheo(S, don, cu, d).cat, `${don} ${d} ${cu}`).toBe(0);
      moi(don, (d, f, bac, ten) => expect(vet(don, bac, f, d).P.length, ten).toBeGreaterThan(15));
    }
  });

  it("đâm: mũi khí phóng ra TRƯỚC mũi kiếm, đúng 45 độ theo mặt; kiếm giữ đúng góc của tờ", () => {
    moi("cast_thrust", (d, f, bac, ten) => {
      const { n, P } = vet("cast_thrust", bac, f, d);
      expect(n.weapon.ang, ten).toBe(GOC_KIEM.cast_thrust[d]);
      const th = (n.weapon.ang * Math.PI) / 4;
      const doc = P.map((p) => (p.x - n.weapon.x) * Math.cos(th) + (p.y - n.weapon.y) * Math.sin(th)); // prettier-ignore
      const ngang = P.map((p) => -(p.x - n.weapon.x) * Math.sin(th) + (p.y - n.weapon.y) * Math.cos(th)); // prettier-ignore
      expect(Math.max(...doc), ten).toBeGreaterThan(reach(S) + 7);
      expect(Math.max(...ngang.map(Math.abs)), ten).toBeLessThan(6);
      expect(Math.sign(Math.sin(th))).toBe(d === "down_right" ? 1 : -1);
    });
  });

  it("bổ: sóng chấn quanh chỗ kiếm cắm theo chiều ngang, nằm trên mặt đất; khung sau rộng hơn", () => {
    moi("cast_slam", (d, f, bac, ten) => {
      const { n, P } = vet("cast_slam", bac, f, d);
      expect(n.weapon.ang, ten).toBe(GOC_KIEM.cast_slam[d]);
      const X = P.map((p) => p.x);
      expect(Math.abs((Math.min(...X) + Math.max(...X)) / 2 - n.weapon.x), ten).toBeLessThan(1.5);
      const duoi = Math.max(...P.map((p) => p.y));
      expect(duoi, ten).toBeLessThan(S.ground + 6);
      expect(duoi, ten).toBeGreaterThan(S.ground - 6);
      if (f === 4) {
        const T = vet("cast_slam", bac, 3, d).P.map((p) => p.x);
        expect(Math.max(...X) - Math.min(...X)).toBeGreaterThan(Math.max(...T) - Math.min(...T) + 8); // prettier-ignore
      }
    });
  });

  it("kết ấn: quầng ở giữa hai bàn tay; giơ tay chéo trước: quầng ngay bàn tay trái", () => {
    moi("cast_channel", (d, f, bac, ten) => {
      const { n, P } = vet("cast_channel", bac, f, d);
      const [x, y] = tam(P.filter((p) => p.sang));
      expect(Math.hypot(x! - (n.handL[0] + n.handR[0]) / 2, y! - (n.handL[1] + n.handR[1]) / 2), ten).toBeLessThan(1.5); // prettier-ignore
    });
    moi("cast_raise", (d, f, bac, ten) => {
      if (d !== "down_right") return;
      const { n, P } = vet("cast_raise", bac, f, d);
      const [x, y] = tam(P.filter((p) => p.sang));
      expect(Math.hypot(x! - n.handL[0], y! - n.handL[1]), ten).toBeLessThan(1.5);
    });
  });

  it("giơ tay chéo SAU lưng: tay khuất sau đầu nên quầng ló hẳn ra ngoài tóc và thân, trên đầu rồi phía trước", () => {
    moi("cast_raise", (d, f, bac, ten) => {
      if (d !== "up_right") return;
      const { n, P } = vet("cast_raise", bac, f, d);
      const K = khungCua(`cast_raise${bac}`, f, d);
      const { parts } = frameLayers(S, { ...LOOK_THU, kiem: null }, d, "cast_raise", f, K.P);
      const co = (p: Diem) =>
        ["hairBack", "hairFront", "body", "outfit"].some(
          (l) => parts[l].layer.at(p.x - parts[l].x, p.y - parts[l].y) >= 0,
        );
      const loi = P.filter((p) => p.sang);
      expect(loi.filter(co).length / loi.length, ten).toBeLessThan(0.15);
      const [x, y] = tam(loi);
      if (f === 3) expect(y!, ten).toBeLessThan(n.handL[1]);
      else expect(x!, ten).toBeGreaterThan(n.handL[0]);
    });
  });
});
