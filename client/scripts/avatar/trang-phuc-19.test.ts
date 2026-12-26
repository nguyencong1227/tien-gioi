// Trang phục đợt mười chín (QUYET_DINH_M3 mục 100.4, #2831): y phục 91-94, mũ 61-63, áo choàng 39-40.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc19 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc19, writeTrangPhuc19TuLam } from "./the-trang-phuc-19.mjs";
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
import * as TP from "./trang-phuc-19.mjs";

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
  ["outfit", TP.OUTFITS_TP19, TP.OUTFITS_TP19_MAU, [91, 92, 93, 94], [...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP19, TP.MU_TP19_MAU, [61, 62, 63], [...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP19, TP.CHOANG_TP19_MAU, [39, 40], [...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 91-94", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP19];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP19[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [91, 92, 93, 94]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: ốc sên / nho / cối xay gió / hươu", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 5 && Math.abs(q[0] - K.hipC.x) < 9); // prettier-ignore
        const hep = d === "right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const x0 = Math.round(K.hipC.x);
        const duoi = K.waistC.y + 8;
        const trong = (m: number) => vay(m).filter((q) => q[1] > duoi && q[1] < S.ground - 2 && Math.abs(q[0] - x0) <= 6); // prettier-ignore
        const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
        // 91: vỏ nâu có đường xoắn sẫm ở bên trái, thân vàng dưới vỏ rồi ngóc đầu lên ở bên phải
        const oc = trong(91);
        const [xoan, than] = [cua(oc, "GRIP").filter((q) => q[0] < x0 + 3), cua(oc, "GOLD")];
        const vo = cua(oc, "SUB").filter((q) => q[1] >= cao(xoan) - 1 && q[1] <= day(xoan) + 1);
        expect(vo.length, `${nhan}: vỏ`).toBeGreaterThanOrEqual(hep ? 30 : 31);
        expect(xoan.length, `${nhan}: xoắn`).toBeGreaterThanOrEqual(hep ? 17 : 17);
        expect(than.length, `${nhan}: thân`).toBeGreaterThanOrEqual(hep ? 26 : 38);
        expect(day(than), nhan).toBeGreaterThan(day(vo));
        if (!hep) expect(tb(than.filter((q) => q[1] < tb(than)), 0), nhan).toBeGreaterThan(tb(vo, 0) + 3); // prettier-ignore
        // 92: chùm quả rộng trên nhọn dưới, có đốm loá, lá sẫm phía trên chùm
        const nho = trong(92);
        const qua = cua(nho, "SUB", "WHITE");
        const la = nho.filter((q) => q[2] === dai("MAIN")[3] && q[1] < cao(cua(nho, "WHITE")));
        const y0 = cao(cua(nho, "WHITE"));
        expect(be(qua, y0 + 1), `${nhan}: chùm`).toBeGreaterThanOrEqual(hep ? 8 : 11);
        expect(be(qua, y0 + 5), nhan).toBeLessThan(be(qua, y0 + 1));
        if (!hep) expect(be(qua, y0 + 7), nhan).toBeLessThan(be(qua, y0 + 1) - 3);
        expect(cua(nho, "WHITE").length, `${nhan}: loá`).toBeGreaterThanOrEqual(3);
        expect(la.length, `${nhan}: lá`).toBeGreaterThanOrEqual(20);
        // 93: bốn cánh vàng ra bốn góc quanh trục sẫm, thân tháp trắng loe dần, mái màu dây
        const coi = trong(93);
        const truc = cua(coi, "GRIP").filter((q) => q[1] < cao(cua(coi, "WHITE")));
        const [tx, ty] = [tb(truc, 0), tb(truc)];
        const canh = cua(coi, "GOLD").filter((q) => Math.abs(q[1] - ty) > 1);
        for (const h of [-1, 1]) for (const v of [-1, 1]) expect(canh.filter((q) => (q[0] - tx) * h > 0 && (q[1] - ty) * v > 0).length, `${nhan}: cánh ${h} ${v}`).toBeGreaterThanOrEqual(3); // prettier-ignore
        const thap = cua(coi, "WHITE");
        expect(be(thap, day(thap)), `${nhan}: tháp`).toBeGreaterThan(be(thap, cao(thap)));
        expect(cua(coi, "SUB").filter((q) => q[1] < ty && q[1] > ty - 5 && Math.abs(q[0] - tx) <= 1).length, `${nhan}: mái`).toBeGreaterThanOrEqual(6); // prettier-ignore
        // 94: gạc vàng hai bên trên đầu nâu, hai mắt, mõm sáng và mũi sẫm ở dưới, mặt thon xuống
        const huou = trong(94);
        const mat = cua(huou, "GRIP");
        const gac = cua(huou, "GOLD").filter((q) => q[1] < cao(mat));
        for (const h of [-1, 1]) expect(gac.filter((q) => (q[0] - tb(mat, 0)) * h > 0).length, `${nhan}: gạc ${h}`).toBeGreaterThanOrEqual(hep ? 4 : 5); // prettier-ignore
        expect(mat.filter((q) => q[1] === cao(mat)).length, `${nhan}: mắt`).toBe(2);
        expect(mat.filter((q) => q[1] > cao(mat) + 2).length, `${nhan}: mũi`).toBe(3);
        const mat2 = cua(huou, "SUB", "WHITE");
        if (!hep)
          expect(be(mat2, cao(mat) - 2), `${nhan}: má`).toBeGreaterThan(be(mat2, cao(mat) + 2) + 2);
        expect(cua(huou, "WHITE").length, `${nhan}: mõm`).toBeGreaterThanOrEqual(4);
      }
  });
});

describe("mũ 61-63", () => {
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
        ...TP.MA_MU_TP19,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(63);
      for (const m of TP.MA_MU_TP19) {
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

  it.each(CO)("%s: nét riêng: trứng ốp la / dưa hấu / nhím", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP19) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up";
      const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
      // 61: lòng đỏ tròn gọn trên đỉnh, lòng trắng loang rộng hơn nhiều bên dưới, mép cháy cạnh
      const trung = mu(S, "61", d);
      const [do1, trang, chay] = [cua(trung, "MAIN"), cua(trung, "WHITE"), cua(trung, "SUB")];
      expect(do1.length, `${d}: lòng đỏ`).toBeGreaterThanOrEqual(29);
      expect(tb(do1), d).toBeLessThan(tb(trang) - 0.5);
      const rongP = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
      expect(rongP(trang), d).toBeGreaterThanOrEqual(rongP(do1) + 5);
      expect(chay.length, `${d}: cháy`).toBeGreaterThanOrEqual(21);
      expect(tb(chay), d).toBeGreaterThan(tb(trang));
      // 62: vỏ xanh hai sắc xen kẽ, dưới cùng là một hàng trắng rồi một hàng ruột đỏ có hạt
      const dua = mu(S, "62", d);
      const vo = cua(dua, "MAIN");
      const sam = vo.filter((q) => q[2] === dai("MAIN")[3]);
      expect(sam.length, `${d}: sọc`).toBeGreaterThanOrEqual(31);
      expect(vo.length - sam.length, `${d}: nền`).toBeGreaterThanOrEqual(24);
      const giua = Math.round(tb(vo));
      const hang = vo.filter((q) => q[1] === giua + 2).sort((a, b) => a[0] - b[0]);
      expect(hang.filter((q, i) => i && (q[2] === dai("MAIN")[3]) !== (hang[i - 1]![2] === dai("MAIN")[3])).length, `${d}: xen kẽ`).toBeGreaterThanOrEqual(6); // prettier-ignore
      expect(be(cua(dua, "WHITE"), day(dua) - 1), `${d}: cùi`).toBeGreaterThanOrEqual(13);
      expect(be(cua(dua, "SUB"), day(dua)), `${d}: ruột`).toBeGreaterThanOrEqual(9);
      expect(be(cua(dua, "GRIP"), day(dua)), `${d}: hạt`).toBeGreaterThanOrEqual(4);
      // 63: nhiều mũi gai rời nhau trên đỉnh; mặt sáng có mắt mũi chỉ ở phía trước
      const nhim = mu(S, "63", d);
      const mui = [0, 1, 2, 3].map((i) => {
        const x = nhim.filter((q) => q[1] === cao(nhim) + i).map((q) => q[0]).sort((a, b) => a - b); // prettier-ignore
        return x.filter((v, k) => !k || v - x[k - 1]! > 1).length;
      });
      expect(Math.max(...mui), `${d}: gai`).toBeGreaterThanOrEqual(4);
      const mat = cua(nhim, "GRIP");
      if (sau) expect(mat, d).toEqual([]);
      else {
        expect(mat.length, `${d}: mắt mũi`).toBeGreaterThanOrEqual(d === "right" ? 2 : 4);
        expect(cua(nhim, "SUB").length, `${d}: mặt`).toBeGreaterThanOrEqual(17);
      }
    }
  });
});

describe("áo choàng 39-40", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới mười tám",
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
          ...TP.MA_CHOANG_TP19,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(35);
          for (const p of ds.slice(33))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(33))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP19) {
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

  it.each(CO)("%s: góc chéo trước: mặt nhím dời về phía quay", (_i, S) => {
    const giua = (m: string, d: string) => tb(cua(diem(muTile(S, d, m).paint()), "GRIP"), 0);
    for (const m of ["63"]) expect(giua(m, "down_right"), m).toBeGreaterThan(giua(m, "down") + 0.9);
  });

  it.each(CO)("%s: nét riêng: sao băng / mỏ neo", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      // 39: sao vàng ở dưới bên trái, đuôi hai màu kéo chéo lên bên phải và loe rộng dần khỏi sao, nền rải sao
      const bang = ch(39);
      const [sao, duoi] = [cua(bang, "GOLD"), cua(bang, "SUB")];
      expect(sao.length, `${g} sao`).toBeGreaterThanOrEqual(39);
      expect(duoi.length, `${g} đuôi`).toBeGreaterThanOrEqual(25);
      expect(tb(duoi, 0), g).toBeGreaterThan(tb(sao, 0) + 4);
      expect(tb(duoi), g).toBeLessThan(tb(sao) - 3);
      const loi = cua(bang, "WHITE").filter((q) => q[2] !== dai("WHITE")[2]);
      expect(loi.length, `${g} lõi`).toBeGreaterThanOrEqual(17);
      expect(
        bang.filter((q) => q[2] === dai("WHITE")[2]).length,
        `${g} nền`,
      ).toBeGreaterThanOrEqual(3);
      const cot = (x: number) => sao.filter((q) => q[0] === x).length;
      expect(Math.max(...sao.map((q) => cot(q[0]))), g).toBeGreaterThanOrEqual(7);
      // 40: vòng khuyên hở lòng trên cùng, thanh ngang, thân dọc giữa, hai ngạnh cong lên hai bên, sóng trắng dưới
      const neo = ch(40);
      const vang = cua(neo, "GOLD");
      const y0 = Math.min(...vang.map((q) => q[1]));
      const hang = (i: number) => vang.filter((q) => q[1] === y0 + i);
      expect(hang(1), `${g} khuyên`).toHaveLength(2);
      expect(Math.abs(hang(1)[0]![0] - hang(1)[1]![0]), g).toBe(3);
      expect(hang(3).length, `${g} thanh`).toBeGreaterThanOrEqual(10);
      expect(hang(4).length, g).toBeLessThanOrEqual(3);
      for (const h of [-1, 1]) expect(hang(6).filter((q) => (q[0] - tb(hang(0), 0)) * h > 4).length, `${g} ngạnh ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
      expect(cua(neo, "SUB").length, `${g} dây`).toBeGreaterThanOrEqual(13);
      const song = cua(neo, "WHITE");
      expect(song.length, `${g} sóng`).toBeGreaterThanOrEqual(16);
      expect(Math.min(...song.map((q) => q[1])), g).toBeGreaterThan(tb(vang));
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-19-"));
    try {
      writeTrangPhuc19(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-19/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc19TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc19() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-91", "YP-92", "YP-93", "YP-94", "MU-61", "MU-62", "MU-63", "AC-39", "AC-40",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-19.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
