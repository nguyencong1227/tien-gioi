// Trang phục đợt hai mươi hai (QUYET_DINH_M3 mục 100.4, #2831): y phục 103-106, mũ 70-72, áo choàng 45-46.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc22 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc22, writeTrangPhuc22TuLam } from "./the-trang-phuc-22.mjs";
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
import * as TP from "./trang-phuc-22.mjs";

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
  ["outfit", TP.OUTFITS_TP22, TP.OUTFITS_TP22_MAU, [103, 104, 105, 106], [...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP22, TP.MU_TP22_MAU, [70, 71, 72], [...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP22, TP.CHOANG_TP22_MAU, [45, 46], [...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 103-106", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP22];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP22[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [103, 104, 105, 106]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: cá ngựa / kẹo que / ngựa vằn / rùa biển", (_i, S) => {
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
        // 103: mõm dài chìa sang trái ở đầu, thân mảnh, bụng khía vàng và vây lưng, đuôi cuộn sang trái ở dưới
        const cn = vay(103).filter((q) => q[1] < S.ground - 2 && Math.abs(q[0] - x0) <= 6);
        const mt = cn.filter((q) => q[2] === dai("GRIP")[3]);
        const ca = cua(cn, "SUB").filter((q) => q[1] >= cao(mt) - 1);
        expect(mt.length, `${nhan}: mắt`).toBeGreaterThanOrEqual(1);
        const dauC = ca.filter((q) => q[1] <= cao(mt) + 2);
        expect(tb(dauC, 0), `${nhan}: mõm`).toBeLessThan(tb(ca.filter((q) => q[1] > cao(mt) + 3 && q[1] < cao(mt) + 8), 0) - (hep ? 0.2 : 1)); // prettier-ignore
        expect(cua(cn, "GOLD").filter((q) => q[1] > cao(mt) + 3).length, `${nhan}: bụng, vây`).toBeGreaterThanOrEqual(10); // prettier-ignore
        expect(ca.filter((q) => q[1] > cao(mt) + 7 && q[0] < x0).length, `${nhan}: đuôi cuộn`).toBeGreaterThanOrEqual(6); // prettier-ignore
        // 104: đĩa kẹo tròn viền hồng, hàng giữa đổi màu nhiều lần (vân xoắn), nơ vàng và que gỗ ở dưới
        const keo = trong(104);
        const noK = cua(vay(104), "GOLD").filter((q) => q[1] < S.ground && Math.abs(q[0] - x0) <= 6); // prettier-ignore
        const dia = cua(vay(104), "SUB", "WHITE").filter((q) => q[1] < cao(noK) && Math.abs(q[0] - x0) <= 6); // prettier-ignore
        const giuaD = dia.filter((q) => q[1] === cao(noK) - 5).sort((a, b) => a[0] - b[0]);
        const doi = giuaD.filter((q, i) => i && dai("SUB").includes(q[2]) !== dai("SUB").includes(giuaD[i - 1]![2])).length; // prettier-ignore
        expect(doi, `${nhan}: vân xoắn`).toBeGreaterThanOrEqual(6);
        expect(cua(keo, "SUB").length, `${nhan}: hồng`).toBeGreaterThanOrEqual(39);
        expect(cua(keo, "WHITE").length, `${nhan}: trắng`).toBeGreaterThanOrEqual(39);
        expect(noK.length, `${nhan}: nơ`).toBeGreaterThanOrEqual(10);
        expect(cua(vay(104), "GRIP").length, `${nhan}: que`).toBeGreaterThanOrEqual(3);
        // 105: mặt trắng, hai mắt và vằn sẫm, mõm sẫm liền một mảng ở dưới có hai lỗ mũi trắng, bờm sẫm giữa hai tai
        const van = vay(105).filter((q) => q[1] < S.ground - 1 && Math.abs(q[0] - x0) <= 6);
        const [trV, deV] = [cua(van, "WHITE"), cua(van, "GRIP")];
        expect(trV.length, `${nhan}: mặt trắng`).toBeGreaterThanOrEqual(44);
        const yc = day(deV) - 12; // tính từ đáy mõm: chót tai có khi bị tay áo che
        expect(deV.filter((q) => q[1] < yc + 5).length, `${nhan}: vằn, bờm`).toBeGreaterThanOrEqual(hep ? 11 : 14); // prettier-ignore
        // nhìn ngang tay áo che một bên mắt
        const matV = [-1, 1].map((h) => deV.filter((q) => [5, 6].includes(q[1] - yc) && (q[0] - x0) * h > 0).length); // prettier-ignore
        expect(hep ? Math.max(...matV) : Math.min(...matV), `${nhan}: mắt`).toBeGreaterThanOrEqual(hep ? 2 : 3); // prettier-ignore
        expect(deV.filter((q) => q[1] > yc + 9).length, `${nhan}: mõm`).toBeGreaterThanOrEqual(17);
        expect(trV.filter((q) => q[1] === yc + 11).length, `${nhan}: lỗ mũi`).toBe(2);
        // mõm dài: giữa mắt và mõm sẫm còn ba hàng trắng
        expect(
          trV.filter((q) => q[1] > yc + 6 && q[1] < yc + 10).length,
          `${nhan}: mõm dài`,
        ).toBeGreaterThanOrEqual(hep ? 12 : 17);
        // 106: mai nâu chia ô vàng ở giữa, đầu xanh trên mai, bốn vây xanh ở bốn góc
        const rua = vay(106).filter((q) => q[1] < S.ground - 1 && Math.abs(q[0] - x0) <= 7);
        const maiR = cua(rua, "GRIP", "GOLD").filter((q) => q[2] !== dai("GRIP")[3]);
        const xanh = cua(rua, "SUB");
        expect(cua(rua, "GOLD").length, `${nhan}: ô mai`).toBeGreaterThanOrEqual(21);
        expect(cua(maiR, "GRIP").length, `${nhan}: gờ mai`).toBeGreaterThanOrEqual(33);
        const gm = (cao(maiR) + day(maiR)) / 2;
        expect(xanh.filter((q) => q[1] < cao(maiR) && Math.abs(q[0] - x0) < 2).length, `${nhan}: đầu`).toBeGreaterThanOrEqual(7); // prettier-ignore
        for (const h of [-1, 1]) {
          expect(xanh.filter((q) => (q[0] - x0) * h > 2 && q[1] < gm).length, `${nhan}: vây trước ${h}`).toBeGreaterThanOrEqual(hep ? 1 : 5); // prettier-ignore
          expect(xanh.filter((q) => (q[0] - x0) * h > 2 && q[1] > gm).length, `${nhan}: vây sau ${h}`).toBeGreaterThanOrEqual(hep ? 1 : 2); // prettier-ignore
        }
      }
  });
});

describe("mũ 70-72", () => {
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
        ...TP.MA_MU_TP22,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(72);
      for (const m of TP.MA_MU_TP22) {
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

  it.each(CO)("%s: nét riêng: chậu hoa / vỏ trứng / xương rồng", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP22) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
      // 70: vành chậu rộng hơn thân, gờ sẫm dưới vành; hoa cúc trắng nhuỵ vàng cao hơn chậu, có lá
      const chau = mu(S, "70", d);
      const [dat, hoa] = [cua(chau, "SUB"), cua(chau, "WHITE")];
      expect(be(dat, cao(dat) + 1), `${d}: vành chậu`).toBeGreaterThan(be(dat, day(dat) - 1) + 1);
      expect(hoa.length, `${d}: cánh hoa`).toBeGreaterThanOrEqual(24);
      expect(cua(chau, "GOLD").length, `${d}: nhuỵ`).toBeGreaterThanOrEqual(6);
      expect(tb(hoa), d).toBeLessThan(cao(dat));
      expect(cua(chau, "MAIN").length, `${d}: lá`).toBeGreaterThanOrEqual(2);
      const goC = dat.filter((q) => q[2] === dai("SUB")[2] && Math.abs(q[0] - tb(dat, 0)) < 3.6);
      expect(goC.length, `${d}: gờ`).toBeGreaterThanOrEqual(S.id === "40x52" ? 14 : 7);
      // 71: vòm trắng, mép dưới răng cưa (viền sẫm nằm ở nhiều hàng), có đốm màu chính
      const trung = mu(S, "71", d);
      const vo = cua(trung, "WHITE");
      expect(vo.length, `${d}: vỏ`).toBeGreaterThanOrEqual(63);
      const nut = cua(trung, "GRIP");
      expect(nut.length, `${d}: mép nứt`).toBeGreaterThanOrEqual(11);
      expect(new Set(nut.map((q) => q[1])).size, `${d}: răng cưa`).toBeGreaterThanOrEqual(2);
      expect(cua(trung, "SUB").length, `${d}: lòng vỏ`).toBeGreaterThanOrEqual(9);
      expect(cua(trung, "MAIN").length, `${d}: đốm`).toBeGreaterThanOrEqual(4);
      // 72: thân xanh khía dọc sẫm có gai trắng, hai nhánh chìa hai bên, hoa trên chóp
      const xr = mu(S, "72", d);
      const xanhX = cua(xr, "MAIN", "WHITE");
      const x1 = tb(xanhX, 0);
      const nua = Math.round(S.id === "40x52" ? 6 : 7);
      for (const h of [-1, 1]) expect(xanhX.filter((q) => (q[0] - x1) * h > nua + 1).length, `${d}: nhánh ${h}`).toBeGreaterThanOrEqual(7); // prettier-ignore
      expect(xr.filter((q) => q[2] === dai("MAIN")[3]).length, `${d}: khía`).toBeGreaterThanOrEqual(54); // prettier-ignore
      expect(cua(xr, "WHITE").length, `${d}: gai`).toBeGreaterThanOrEqual(8);
      const hoaX = cua(xr, "SUB");
      expect(hoaX.length, `${d}: hoa`).toBeGreaterThanOrEqual(9);
      expect(cao(hoaX), d).toBeLessThan(cao(xanhX));
    }
  });
});

describe("áo choàng 45-46", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới hai mươi mốt",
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
          ...TP.MA_CHOANG_TP22,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(41);
          for (const p of ds.slice(39))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(39))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP22) {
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

  it.each(CO)("%s: góc chéo trước: hoa trên chóp dời về phía quay", (_i, S) => {
    // nhuỵ vàng của hoa cúc và hoa hồng trên chóp xương rồng
    const giua = (m: string, d: string, r: string) => {
      const p = cua(diem(muTile(S, d, m).paint()), r);
      const y0 = Math.min(...p.map((q) => q[1]));
      return tb(
        p.filter((q) => q[1] < y0 + 3),
        0,
      );
    };
    for (const [m, r] of [["70", "GOLD"], ["72", "SUB"]] as const) expect(giua(m, "down_right", r), m).toBeGreaterThan(giua(m, "down", r) + 0.9); // prettier-ignore
  });

  it.each(CO)("%s: nét riêng: tim có cánh / khiên kiếm", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 45: tim màu phụ ở giữa, trên rộng dưới nhọn; hai cánh trắng xoè hai bên tim
      const tim = ch(45);
      const [doT, canh] = [cua(tim, "SUB"), cua(tim, "WHITE")];
      const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
      expect(doT.length, `${g} tim`).toBeGreaterThanOrEqual(61);
      expect(be(doT, cao(doT) + 3), g).toBeGreaterThan(be(doT, day(doT) - 1) + 4);
      for (const h of [-1, 1]) expect(canh.filter((q) => (q[0] - tb(doT, 0)) * h > 3).length, `${g} cánh ${h}`).toBeGreaterThanOrEqual(18); // prettier-ignore
      expect(tb(canh), g).toBeLessThan(tb(doT) + 1);
      // 46: khiên màu phụ viền vàng, núm vàng ở giữa; hai lưỡi kiếm trắng ở hai góc trên, chuôi vàng và cán sẫm ở hai góc dưới
      const khien = ch(46);
      const [mk, vk, lk, ck] = [cua(khien, "SUB"), cua(khien, "GOLD"), cua(khien, "WHITE"), cua(khien, "GRIP")]; // prettier-ignore
      const [kx, ky] = [tb(mk, 0), tb(mk)];
      expect(mk.length, `${g} khiên`).toBeGreaterThanOrEqual(16);
      expect(vk.filter((q) => Math.hypot(q[0] - kx, q[1] - ky) < 2).length, `${g} núm`).toBeGreaterThanOrEqual(4); // prettier-ignore
      expect(vk.filter((q) => Math.hypot(q[0] - kx, q[1] - ky) >= 2.5).length, `${g} viền, chuôi`).toBeGreaterThanOrEqual(32); // prettier-ignore
      for (const h of [-1, 1]) {
        expect(lk.filter((q) => (q[0] - kx) * h > 2 && q[1] < ky).length, `${g} lưỡi ${h}`).toBeGreaterThanOrEqual(11); // prettier-ignore
        expect(ck.filter((q) => (q[0] - kx) * h > 2 && q[1] > ky).length, `${g} cán ${h}`).toBeGreaterThanOrEqual(4); // prettier-ignore
      }
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-22-"));
    try {
      writeTrangPhuc22(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-22/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc22TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc22() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-103", "YP-104", "YP-105", "YP-106", "MU-70", "MU-71", "MU-72", "AC-45", "AC-46",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-22.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
