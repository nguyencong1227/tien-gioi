// Trang phục đợt hai mươi bốn (QUYET_DINH_M3 mục 100.4, #2831): y phục 111-114, mũ 76-78, áo choàng 49-50.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc24 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc24, writeTrangPhuc24TuLam } from "./the-trang-phuc-24.mjs";
import { MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5, MA_MU_TP5, MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import { MA_CHOANG_TP6, MA_MU_TP6, MA_OUTFIT_TP6 } from "./trang-phuc-6.mjs";
import { MA_CHOANG_TP7, MA_MU_TP7, MA_OUTFIT_TP7 } from "./trang-phuc-7.mjs";
import { MA_CHOANG_TP8, MA_MU_TP8, MA_OUTFIT_TP8 } from "./trang-phuc-8.mjs";
import { MA_CHOANG_TP9, MA_MU_TP9, MA_OUTFIT_TP9 } from "./trang-phuc-9.mjs";
import { MA_CHOANG_TP10, MA_MU_TP10, MA_OUTFIT_TP10 } from "./trang-phuc-10.mjs";
import { MA_CHOANG_TP11, MA_MU_TP11, MA_OUTFIT_TP11 } from "./trang-phuc-11.mjs";
import { MA_CHOANG_TP12, MA_MU_TP12, MA_OUTFIT_TP12 } from "./trang-phuc-12.mjs";
import { MA_CHOANG_TP13, MA_MU_TP13, MA_OUTFIT_TP13 } from "./trang-phuc-13.mjs";
import { MA_CHOANG_TP14, MA_MU_TP14, MA_OUTFIT_TP14 } from "./trang-phuc-14.mjs";
import { MA_CHOANG_TP15, MA_MU_TP15, MA_OUTFIT_TP15 } from "./trang-phuc-15.mjs";
import { MA_CHOANG_TP16, MA_MU_TP16, MA_OUTFIT_TP16 } from "./trang-phuc-16.mjs";
import { MA_CHOANG_TP17, MA_MU_TP17, MA_OUTFIT_TP17 } from "./trang-phuc-17.mjs";
import { MA_CHOANG_TP18, MA_MU_TP18, MA_OUTFIT_TP18 } from "./trang-phuc-18.mjs";
import { MA_CHOANG_TP19, MA_MU_TP19, MA_OUTFIT_TP19 } from "./trang-phuc-19.mjs";
import { MA_CHOANG_TP20, MA_MU_TP20, MA_OUTFIT_TP20 } from "./trang-phuc-20.mjs";
import { MA_CHOANG_TP21, MA_MU_TP21, MA_OUTFIT_TP21 } from "./trang-phuc-21.mjs";
import { MA_CHOANG_TP22, MA_MU_TP22, MA_OUTFIT_TP22 } from "./trang-phuc-22.mjs";
import { MA_CHOANG_TP23, MA_MU_TP23, MA_OUTFIT_TP23 } from "./trang-phuc-23.mjs";
import * as TP from "./trang-phuc-24.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const CO = SZ.map((s) => [s.id, s] as const);
const GIOI = ["nam", "nu"];
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
const tb = (p: Diem[], i: 0 | 1 = 1) => p.reduce((a, q) => a + q[i], 0) / p.length;
function diem(s: any): Diem[] {
  const o: Diem[] = [];
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) o.push([x, y, s.rgb(x, y)]);
  return o;
}
const lop = (S: any, look: object, g: string, d: string, a = "idle", f = 0, ten = "outfit") =>
  diem(
    (frameLayers(S, { ...(LOOKS as any)[g], ...look }, d, a, f).parts as any)[ten].layer.paint(),
  );
const cua = (p: Diem[], ...r: string[]) => p.filter((q) => r.some((k) => dai(k).includes(q[2])));
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["outfit", TP.OUTFITS_TP24, TP.OUTFITS_TP24_MAU, [111, 112, 113, 114], [...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP24, TP.MU_TP24_MAU, [76, 77, 78], [...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP24, TP.CHOANG_TP24_MAU, [49, 50], [...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
] as const; // prettier-ignore

describe("mã", () => {
  it("nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi món một cặp màu và một id riêng", () => {
    const id: string[] = [];
    for (const [o, bang, mau, ma, cu] of O) {
      expect(Object.keys(bang).map(Number), o).toEqual(ma);
      expect(Object.keys(mau), o).toEqual(Object.keys(bang));
      for (const m of ma) {
        expect(cu, o).not.toContain(String(m));
        expect(COSMETICS.some((c) => c.slot === o && c.code === m)).toBe(false);
      }
      id.push(...Object.values(bang).map((d: any) => d.id));
    }
    expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
  });
});

describe("y phục 111-114", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác áo cũ",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        // so với áo cũ ở khung đầu mỗi động tác, còn mọi khung chỉ xét bốn áo mới cho nhẹ máy
        const cu = [
          ...OUTFIT_BAC,
          ...MA_OUTFIT_KD,
          ...MA_OUTFIT_TP2,
          ...MA_OUTFIT_TP3,
          ...MA_OUTFIT_TP4,
          ...MA_OUTFIT_TP5,
          ...MA_OUTFIT_TP6,
          ...MA_OUTFIT_TP7,
          ...MA_OUTFIT_TP8,
          ...MA_OUTFIT_TP9,
          ...MA_OUTFIT_TP10,
          ...MA_OUTFIT_TP11,
          ...MA_OUTFIT_TP12,
          ...MA_OUTFIT_TP13,
          ...MA_OUTFIT_TP14,
          ...MA_OUTFIT_TP15,
          ...MA_OUTFIT_TP16,
          ...MA_OUTFIT_TP17,
          ...MA_OUTFIT_TP18,
          ...MA_OUTFIT_TP19,
          ...MA_OUTFIT_TP20,
          ...MA_OUTFIT_TP21,
          ...MA_OUTFIT_TP22,
          ...MA_OUTFIT_TP23,
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP24];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP24[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
        });
      });
    },
    60000,
  );

  it.each(CO)("%s: áo dài đứng yên che hài (lộ tối đa 3 điểm), bước đi thì ló mũi hài", (_i, S) => {
    const lo = (m: number, g: string, a: string, f: number) => {
      const o = new Set(lop(S, { outfit: m }, g, "down", a, f).map((q) => q[1] * S.W + q[0]));
      return lop(S, {}, g, "down", a, f, "boots").filter((q) => !o.has(q[1] * S.W + q[0])).length;
    };
    for (const g of GIOI) {
      for (const m of [111, 112, 113, 114]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: lạc đà / cỏ bốn lá / chìa khoá / sao biển", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 5 && Math.abs(q[0] - K.hipC.x) < 9); // prettier-ignore
        const hep = d === "right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const x0 = Math.round(K.hipC.x);
        const con = (m: number) =>
          vay(m).filter((q) => q[1] < S.ground - 1 && Math.abs(q[0] - x0) <= 6);
        const hang = (p: Diem[], y: number) =>
          p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
        const cum = (p: Diem[]) => p.filter((q, i) => !i || q[0] > p[i - 1]![0] + 1).length;
        // con vật quay đầu theo hướng đi: nhìn ngang thì lật lại để đo như nhìn thẳng
        // cỡ 40x52 nhìn ngang: vạt chỉ rộng chừng bảy điểm, ưu tiên giữ đầu nên chỉ còn nửa trước con vật
        const nho = hep && S.W < 48;
        const quay = (p: Diem[]) => (hep ? p.map(([x, y, c]) => [2 * x0 - x, y, c] as Diem) : p);
        // 111: hai bướu tách nhau, tấm phủ vàng, bốn chân, đầu chìa sang trái
        const ld = quay(con(111));
        const [long, phu, mong] = [
          cua(ld, "SUB"),
          cua(ld, "GOLD"),
          cua(ld, "GRIP").filter((q) => q[1] > day(cua(ld, "GOLD"))),
        ];
        const yb = cao(phu) - 1;
        expect(long.length, `${nhan}: lông`).toBeGreaterThanOrEqual(hep ? 74 : 84);
        expect(phu.length, `${nhan}: tấm phủ`).toBeGreaterThanOrEqual(nho ? 3 : 10);
        expect(cum(mong), `${nhan}: chân`).toBeGreaterThanOrEqual(hep ? 1 : 4);
        const dinh = hang(long, yb - 1).filter((q) => q[0] >= x0 - 1);
        expect(cum(dinh), `${nhan}: hai bướu`).toBeGreaterThanOrEqual(hep ? 1 : 2);
        // giữa hai bướu là yên lõm sâu hai hàng
        if (!hep)
          for (const j of [0, 1])
            expect(
              hang(long, yb - j).some((q) => q[0] === x0 + 3),
              `${nhan}: lõm yên`,
            ).toBe(false);
        const dau = long.filter((q) => q[0] <= x0 - 3 && q[1] <= yb + 1);
        expect(dau.length, `${nhan}: đầu`).toBeGreaterThanOrEqual(hep ? 7 : 12);
        // 112: bốn lá quanh nhuỵ vàng, giữa các lá có khe chéo, lá trên lõm ở đỉnh, cuống sẫm
        const co = con(112);
        const la = cua(co, "SUB");
        const nh = cua(co, "GOLD");
        expect(nh, `${nhan}: nhuỵ`).toHaveLength(1);
        const [xn, yn] = nh[0]!;
        const o = new Set(la.map((q) => `${q[0] - xn},${q[1] - yn}`));
        for (const [i, j] of [[0, -3], [0, 2], [-3, 0], [3, 0]]) if (!hep || !i) expect(o.has(`${i},${j}`), `${nhan}: lá ${i},${j}`).toBe(true); // prettier-ignore
        for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) expect(o.has(`${i},${j}`), `${nhan}: khe ${i},${j}`).toBe(false); // prettier-ignore
        // nhìn ngang tay áo cùng màu che đỉnh lá
        if (!hep) expect(o.has("0,-5"), `${nhan}: lõm đỉnh lá`).toBe(false);
        expect(o.has("-1,-5") && o.has("1,-5"), `${nhan}: hai thuỳ lá`).toBe(true);
        if (!hep) expect(cua(co, "GRIP").length, `${nhan}: cuống`).toBeGreaterThanOrEqual(4);
        // 113: vòng vàng rỗng có ngọc ở giữa, thân thẳng, răng khoá chìa một bên
        const ck = con(113);
        const vang = cua(ck, "GOLD");
        const ngoc = cua(ck, "SUB").filter(
          (q) => Math.abs(q[0] - x0) <= 1 && q[1] <= cao(vang) + 5,
        );
        expect(vang.length, `${nhan}: vàng`).toBeGreaterThanOrEqual(hep ? 52 : 61);
        expect(ngoc.length, `${nhan}: ngọc`).toBeGreaterThanOrEqual(7);
        const quanh = new Set(
          ck.filter((q) => dai("GOLD").includes(q[2])).map((q) => `${q[0]},${q[1]}`),
        );
        for (const h of [-2, 2]) expect(quanh.has(`${x0 + h},${cao(vang) + 3}`), `${nhan}: vòng rỗng ${h}`).toBe(false); // prettier-ignore
        const duoi = vang.filter((q) => q[1] > cao(vang) + 7);
        expect(duoi.filter((q) => q[0] > x0 + 1).length - duoi.filter((q) => q[0] < x0 - 1).length, `${nhan}: răng`).toBeGreaterThanOrEqual(hep ? 8 : 8); // prettier-ignore
        // 114: năm cánh: chóp hẹp, hai cánh ngang rộng nhất, đáy tách hai chân; mặt cười, đốm trắng
        const sb = con(114);
        const [sao, dom, net] = [
          cua(sb, "SUB", "WHITE", "GRIP"),
          cua(sb, "WHITE"),
          cua(sb, "GRIP"),
        ];
        const y1 = cao(net) - 6;
        const os = new Set(sao.map((q) => `${q[0] - x0},${q[1] - y1}`));
        expect(os.has("0,0") && os.has("0,2"), `${nhan}: chóp`).toBe(true);
        expect(hang(sao, y1 + 4).length, `${nhan}: cánh ngang`).toBeGreaterThanOrEqual(
          hep ? 8 : 12,
        );
        for (const i of [-2, 2]) expect(os.has(`${i},9`), `${nhan}: chân ${i}`).toBe(true);
        for (const j of [9, 10]) expect(os.has(`0,${j}`), `${nhan}: khe chân`).toBe(false);
        expect(dom.length, `${nhan}: đốm`).toBeGreaterThanOrEqual(hep ? 4 : 5);
        expect(net.map((q) => [q[0] - x0, q[1] - y1]).sort((a, b) => a[1]! - b[1]! || a[0]! - b[0]!), `${nhan}: mặt`).toEqual([[-2, 6], [2, 6], [-1, 8], [0, 8]]); // prettier-ignore
      }
  });
});

describe("mũ 76-78", () => {
  const mu = (S: any, m: string, d: string) => diem(muTile(S, d, m).paint());
  it.each(CO)("%s: không cắt ở mép ô, chỉ màu quy ước, khác mọi mũ cũ, không che mắt", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP", "LIP"].flatMap(dai));
    for (const d of DRAWN_DIRS) {
      const het = [
        ...MA_MU,
        ...MA_MU_TP2,
        ...MA_MU_TP3,
        ...MA_MU_TP4,
        ...MA_MU_TP5,
        ...MA_MU_TP6,
        ...MA_MU_TP7,
        ...MA_MU_TP8,
        ...MA_MU_TP9,
        ...MA_MU_TP10,
        ...MA_MU_TP11,
        ...MA_MU_TP12,
        ...MA_MU_TP13,
        ...MA_MU_TP14,
        ...MA_MU_TP15,
        ...MA_MU_TP16,
        ...MA_MU_TP17,
        ...MA_MU_TP18,
        ...MA_MU_TP19,
        ...MA_MU_TP20,
        ...MA_MU_TP21,
        ...MA_MU_TP22,
        ...MA_MU_TP23,
        ...TP.MA_MU_TP24,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(78);
      for (const m of TP.MA_MU_TP24) {
        const p = mu(S, m, d);
        for (const [x, y, c] of p)
          if (!ok.has(c) || x < 1 || y < 1 || x > T.w - 2 || y > T.h - 2)
            expect.fail(`mũ ${m} ${d} (${x},${y})`);
        const o = new Set(p.map((q) => q[1] * T.w + q[0]));
        if (d !== "up")
          for (const f of MA_MAT)
            for (const [x, y] of cua(diem(matTile(S, d, 0, f).paint()), "EYE"))
              if (o.has(y * T.w + x)) expect.fail(`mũ ${m} che mắt ${f} ${d}`);
      }
    }
  });

  it.each(CO)("%s: nét riêng: bánh mì kẹp / hộp quà / chuột con", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP24) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
      // 76: từ trên xuống: vỏ rắc vừng, rau xanh, phô mai kín hàng, thịt sẫm, vỏ đáy
      const bm = mu(S, "76", d);
      const [vo, rau, pm, thit, vung] = ["MAIN", "SUB", "GOLD", "GRIP", "WHITE"].map((r) => cua(bm, r)) as [Diem[], Diem[], Diem[], Diem[], Diem[]]; // prettier-ignore
      expect(vung.length, `${d}: vừng`).toBeGreaterThanOrEqual(2);
      expect(day(vung), d).toBeLessThan(cao(rau));
      expect(rau.length, `${d}: rau`).toBeGreaterThanOrEqual(21);
      expect(new Set(rau.map((q) => q[1])).size, `${d}: mép rau lượn`).toBe(2);
      expect(day(rau), d).toBeLessThan(cao(pm));
      expect(be(pm, cao(pm)), `${d}: phô mai`).toBeGreaterThanOrEqual(14);
      expect(be(pm, cao(pm) + 1), `${d}: giọt chảy`).toBeGreaterThanOrEqual(3);
      expect(be(thit, cao(pm) + 1), `${d}: thịt`).toBeGreaterThanOrEqual(11);
      expect(vo.filter((q) => q[1] > cao(pm) + 1).length, `${d}: vỏ đáy`).toBeGreaterThanOrEqual(28); // prettier-ignore
      // 77: nắp rộng hơn thân, vệt bóng dưới nắp, dải lụa chạy tới đáy, nơ rộng nhô trên nắp
      const hq = mu(S, "77", d);
      const [hop, lua] = [cua(hq, "MAIN"), cua(hq, "SUB")];
      const no = lua.filter((q) => q[1] < cao(hop));
      const dai2 = lua.filter((q) => q[1] >= cao(hop));
      expect(no.length, `${d}: nơ`).toBeGreaterThanOrEqual(30);
      expect(Math.max(...no.map((q) => q[0])) - Math.min(...no.map((q) => q[0])), `${d}: nơ rộng`).toBeGreaterThanOrEqual(7); // prettier-ignore
      expect(new Set(dai2.map((q) => q[1])).size, `${d}: dải lụa`).toBeGreaterThanOrEqual(6);
      const bongN = hop.filter((q) => q[2] === dai("MAIN")[3] && q[1] < day(hop) - 1);
      expect(Math.max(...bongN.map((q) => be(bongN, q[1]))), `${d}: bóng dưới nắp`).toBeGreaterThanOrEqual(10); // prettier-ignore
      expect(be(hq, cao(hop) + 1), `${d}: nắp rộng`).toBeGreaterThan(be(hq, day(hq) - 1));
      // 78: tai to nhô trên đầu, lòng hồng khi thấy mặt; mắt sẫm, mũi hồng; sau lưng có đuôi hồng
      const ch = mu(S, "78", d);
      const [xam, hong] = [cua(ch, "MAIN"), cua(ch, "SUB")];
      const truoc = !d.startsWith("up");
      const tai = ch.filter((q) => q[1] <= cao(ch) + 2);
      expect(tai.length, `${d}: tai`).toBeGreaterThanOrEqual(d === "right" ? 16 : 32);
      expect(xam.length, `${d}: lông`).toBeGreaterThanOrEqual(91);
      const longTai = hong.filter((q) => q[1] <= cao(ch) + 4).length;
      if (truoc)
        expect(longTai, `${d}: lòng tai`).toBeGreaterThanOrEqual(d === "right" ? 6 : 16); // prettier-ignore
      else expect(longTai, `${d}: lòng tai`).toBe(0);
      const duoiM = hong.filter((q) => q[1] > cao(ch) + 4);
      expect(duoiM.length, `${d}: mũi / đuôi`).toBeGreaterThanOrEqual(truoc ? 2 : 7);
      const matC = ch.filter((q) => q[2] === dai("GRIP")[3] && q[1] > cao(ch) + 4);
      expect(matC.length >= 2, `${d}: mắt`).toBe(truoc);
    }
  });
});

describe("áo choàng 49-50", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới hai mươi ba",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = [
          "4",
          ...MA_CHOANG_TP3,
          ...MA_CHOANG_TP4,
          ...MA_CHOANG_TP5,
          ...MA_CHOANG_TP6,
          ...MA_CHOANG_TP7,
          ...MA_CHOANG_TP8,
          ...MA_CHOANG_TP9,
          ...MA_CHOANG_TP10,
          ...MA_CHOANG_TP11,
          ...MA_CHOANG_TP12,
          ...MA_CHOANG_TP13,
          ...MA_CHOANG_TP14,
          ...MA_CHOANG_TP15,
          ...MA_CHOANG_TP16,
          ...MA_CHOANG_TP17,
          ...MA_CHOANG_TP18,
          ...MA_CHOANG_TP19,
          ...MA_CHOANG_TP20,
          ...MA_CHOANG_TP21,
          ...MA_CHOANG_TP22,
          ...MA_CHOANG_TP23,
          ...TP.MA_CHOANG_TP24,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(45);
          for (const p of ds.slice(43))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(43))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP24) {
        const con = new Set(diem(muTile(S, d, m).paint()).map((q) => `${q[0]},${q[1]}`));
        const q = [[...con][0]!];
        con.delete(q[0]!);
        for (const p of q) {
          const [x, y] = p.split(",").map(Number) as [number, number];
          for (const n of [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`])
            if (con.delete(n)) q.push(n);
        }
        expect([...con], `mũ ${m} ${d}`).toEqual([]);
      }
  });

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP24) {
        const p = diem(muTile(S, d, m).paint());
        const o = new Set(p.map((q) => `${q[0]},${q[1]}`));
        for (const [x, y] of p) {
          let ke = -1;
          for (const i of [-1, 0, 1])
            for (const j of [-1, 0, 1]) if (o.has(`${x + i},${y + j}`)) ke++;
          expect(ke, `mũ ${m} ${d} (${x},${y})`).toBeGreaterThan(0);
        }
      }
  });

  it.each(CO)("%s: góc chéo trước: dải lụa, mũi chuột dời về phía quay", (_i, S) => {
    // dải lụa trên thân hộp quà, mũi hồng của chuột
    const giua = (m: string, d: string) => {
      const p = cua(diem(muTile(S, d, m).paint()), "SUB");
      const y1 = day(p);
      return tb(
        p.filter((q) => q[1] > y1 - 2),
        0,
      );
    };
    for (const m of ["77", "78"]) expect(giua(m, "down_right"), m).toBeGreaterThan(giua(m, "down") + 0.9); // prettier-ignore
  });

  it.each(CO)("%s: nét riêng: bướm lớn / đầu trâu", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      // 49: bốn cánh đối xứng quanh thân sẫm, mắt cánh vàng ở trên, đốm trắng ở dưới, hai râu
      const bu = ch(49);
      const [canh, vang, trang] = [cua(bu, "SUB"), cua(bu, "GOLD"), cua(bu, "WHITE")];
      const than = bu.filter((q) => q[2] === dai("GRIP")[1]);
      const xt = tb(than, 0);
      expect(than.length, `${g} thân`).toBeGreaterThanOrEqual(18);
      for (const h of [-1, 1]) {
        const ben = (p: Diem[]) => p.filter((q) => (q[0] - xt) * h > 0);
        expect(ben(canh).length, `${g} cánh ${h}`).toBeGreaterThanOrEqual(48);
        expect(ben(vang).filter((q) => q[1] >= cao(than)).length, `${g} mắt cánh ${h}`).toBeGreaterThanOrEqual(8); // prettier-ignore
        expect(ben(vang).filter((q) => q[1] < cao(than)).length, `${g} râu ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
        expect(ben(trang).length, `${g} đốm ${h}`).toBeGreaterThanOrEqual(4);
      }
      expect(tb(vang), g).toBeLessThan(cao(trang));
      // 50: sừng vàng hai bên mở lên trên, trán nâu, mõm trắng có lỗ mũi, khoen vàng dưới mõm
      const tr = ch(50);
      const [da, mom, kim] = [cua(tr, "SUB"), cua(tr, "WHITE"), cua(tr, "GOLD")];
      const xd = tb(da, 0);
      const sung = kim.filter((q) => q[1] < cao(mom));
      expect(da.length, `${g} đầu`).toBeGreaterThanOrEqual(61);
      for (const h of [-1, 1]) {
        const s = sung.filter((q) => (q[0] - xd) * h > 0);
        expect(s.length, `${g} sừng ${h}`).toBeGreaterThanOrEqual(10);
        expect(tb(hang(s, cao(s)), 0) * h, `${g} sừng mở ${h}`).toBeGreaterThan(tb(hang(s, day(s)), 0) * h + 0.5); // prettier-ignore
      }
      expect(cao(sung), g).toBeLessThanOrEqual(cao(da));
      const mm = mom.filter((q) => q[1] > tb(da));
      expect(mm.length, `${g} mõm`).toBeGreaterThanOrEqual(23);
      expect(kim.filter((q) => q[1] > tb(mm)).length, `${g} khoen`).toBeGreaterThanOrEqual(6);
      expect(cua(tr, "GRIP").filter((q) => q[1] > cao(mm)).length, `${g} lỗ mũi`).toBeGreaterThanOrEqual(6); // prettier-ignore
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-24-"));
    try {
      writeTrangPhuc24(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-24/${S.id}`)]; // prettier-ignore
        const ds = fs.readdirSync(a).sort();
        expect(ds).toHaveLength(3 + 2 * (4 + 2));
        expect(fs.readdirSync(b).sort()).toEqual(ds);
        for (const f of ds) {
          expect(
            fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
            `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
          ).toBe(true);
          expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(false);
        }
      }
      writeTrangPhuc24TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc24() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-111", "YP-112", "YP-113", "YP-114", "MU-76", "MU-77", "MU-78", "AC-49", "AC-50",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-24.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
