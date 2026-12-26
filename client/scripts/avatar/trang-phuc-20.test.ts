// Trang phục đợt hai mươi (QUYET_DINH_M3 mục 100.4, #2831): y phục 95-98, mũ 64-66, áo choàng 41-42.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc20 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc20, writeTrangPhuc20TuLam } from "./the-trang-phuc-20.mjs";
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
import * as TP from "./trang-phuc-20.mjs";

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
  ["outfit", TP.OUTFITS_TP20, TP.OUTFITS_TP20_MAU, [95, 96, 97, 98], [...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP20, TP.MU_TP20_MAU, [64, 65, 66], [...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP20, TP.CHOANG_TP20_MAU, [41, 42], [...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 95-98", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP20];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP20[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [95, 96, 97, 98]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: cú mèo / dâu tây / khinh khí cầu / ấm trà", (_i, S) => {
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
        const rongP = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
        // 95: hai mắt trắng vòng vàng đối xứng quanh mỏ sẫm, ngực vằn trắng, đậu trên cành sẫm nằm ngang
        const cu = trong(95);
        const canh = cua(cu, "GRIP").filter((q) => q[1] === day(cua(cu, "GOLD")));
        expect(canh.length, `${nhan}: cành`).toBeGreaterThanOrEqual(hep ? 8 : 11);
        const mo = cua(cu, "GRIP").filter((q) => q[1] < day(cua(cu, "GOLD")) - 3);
        const matCu = cua(cu, "WHITE").filter((q) => q[1] <= cao(mo));
        for (const h of [-1, 1]) expect(matCu.filter((q) => (q[0] - tb(mo, 0)) * h > 1).length, `${nhan}: mắt ${h}`).toBeGreaterThanOrEqual(2); // prettier-ignore
        expect(mo.length, `${nhan}: con ngươi và mỏ`).toBeGreaterThanOrEqual(13);
        expect(cua(cu, "WHITE").length - matCu.length, `${nhan}: ngực`).toBeGreaterThanOrEqual(20);
        const taiCu = cua(vay(95), "SUB").filter((q) => q[1] < cao(matCu) - 1 && q[1] > cao(matCu) - 4 && Math.abs(q[0] - x0) < 5); // prettier-ignore
        if (!hep) for (const h of [-1, 1]) expect(taiCu.filter((q) => (q[0] - tb(mo, 0)) * h > 1).length, `${nhan}: tai ${h}`).toBeGreaterThanOrEqual(4); // prettier-ignore
        // 96: quả đỏ rộng ở trên, nhọn dưới, rải hạt vàng, một đốm loá, lá sẫm phía trên
        const dau = trong(96);
        const qua = cua(dau, "SUB", "GOLD", "WHITE");
        const y0 = cao(cua(dau, "WHITE"));
        expect(be(qua, y0 + 2), `${nhan}: quả`).toBeGreaterThanOrEqual(hep ? 8 : 11);
        expect(be(qua, y0 + 7), nhan).toBeLessThan(be(qua, y0 + 2) - 2);
        expect(cua(dau, "GOLD").length, `${nhan}: hạt`).toBeGreaterThanOrEqual(8);
        expect(dau.filter((q) => q[2] === dai("MAIN")[3] && q[1] <= y0).length, `${nhan}: lá`).toBeGreaterThanOrEqual(15); // prettier-ignore
        // 97: bầu sọc trắng đỏ xen kẽ, rộng hơn hẳn giỏ vàng treo dưới bằng dây, mây trắng hai bên giỏ
        const khi = trong(97);
        const day97 = cua(khi, "GRIP");
        const bau = cua(khi, "SUB", "WHITE").filter((q) => q[1] < cao(day97) - 1);
        const gio = cua(khi, "GOLD").filter((q) => q[1] > day(day97));
        expect(day97.length, `${nhan}: dây`).toBeGreaterThanOrEqual(2);
        expect(rongP(gio), `${nhan}: giỏ`).toBeGreaterThanOrEqual(hep ? 5 : 7);
        expect(rongP(bau), `${nhan}: bầu`).toBeGreaterThanOrEqual(rongP(gio) + (hep ? 1 : 2));
        const hang = bau.filter((q) => q[1] === cao(day97) - 4).sort((a, b) => a[0] - b[0]);
        const trang = (q: Diem) => dai("WHITE").includes(q[2]);
        expect(hang.filter((q, i) => i && trang(q) !== trang(hang[i - 1]!)).length, `${nhan}: sọc`).toBeGreaterThanOrEqual(hep ? 3 : 4); // prettier-ignore
        const may = cua(khi, "WHITE").filter((q) => q[1] >= cao(gio));
        for (const h of [-1, 1]) expect(may.filter((q) => (q[0] - tb(gio, 0)) * h > 0).length, `${nhan}: mây ${h}`).toBeGreaterThanOrEqual(hep ? 0 : 2); // prettier-ignore
        // 98: thân tròn thu dần xuống đáy, quai vàng bên trái, vòi bên phải cao hơn giữa thân, khói trên vòi
        const am = trong(98);
        const thanAm = cua(am, "SUB");
        expect(thanAm.length, `${nhan}: thân`).toBeGreaterThanOrEqual(hep ? 43 : 42);
        const quai = cua(am, "GOLD").filter((q) => q[0] <= x0 - 5);
        expect(quai.length, `${nhan}: quai`).toBeGreaterThanOrEqual(hep ? 2 : 3);
        // nhìn ngang thân áo hẹp, vòi và khói nằm ngoài vạt
        if (hep) continue;
        const khoiAm = cua(am, "WHITE").filter((q) => q[0] > x0 + 2);
        const voi = thanAm.filter((q) => q[0] >= x0 + 5 && q[1] > tb(khoiAm) && q[1] <= cao(khoiAm) + 9); // prettier-ignore
        expect(voi.length, `${nhan}: vòi`).toBeGreaterThanOrEqual(2);
        expect(khoiAm.length, `${nhan}: khói`).toBeGreaterThanOrEqual(1);
        expect(cao(khoiAm), nhan).toBeLessThan(cao(voi) - 1);
      }
  });
});

describe("mũ 64-66", () => {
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
        ...TP.MA_MU_TP20,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(66);
      for (const m of TP.MA_MU_TP20) {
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

  it.each(CO)("%s: nét riêng: cơm cá hồi / kem ốc quế / cướp biển", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP20) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up";
      const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
      const doan = (p: Diem[], y: number) => {
        const x = [...new Set(p.filter((q) => q[1] === y).map((q) => q[0]))].sort((a, b) => a - b);
        return x.filter((v, k) => !k || v - x[k - 1]! > 1).length;
      };
      // 64: cá cam vân trắng ở trên, cơm trắng ở dưới, một dải sẫm hẹp chạy dọc hết miếng
      const com = mu(S, "64", d);
      const [ca, gao, rong] = [cua(com, "MAIN"), cua(com, "WHITE"), cua(com, "GRIP")];
      expect(ca.length, `${d}: cá`).toBeGreaterThanOrEqual(36);
      expect(gao.length, `${d}: cơm`).toBeGreaterThanOrEqual(45);
      expect(tb(ca), d).toBeLessThan(tb(gao) - 1);
      expect(gao.filter((q) => q[1] < tb(ca)).length, `${d}: vân`).toBeGreaterThanOrEqual(5);
      expect(new Set(rong.map((q) => q[0])).size, `${d}: rong biển`).toBeLessThanOrEqual(2);
      expect(new Set(rong.map((q) => q[1])).size, d).toBeGreaterThanOrEqual(
        day(com) - cao(com) - 1,
      );
      // 65: chóp ốc quế nhọn trên đỉnh, loe đều xuống, vân ô sẫm; vành kem rộng nhất ở dưới, rắc cốm
      const kem = mu(S, "65", d);
      const [que, vanh] = [cua(kem, "SUB"), cua(kem, "MAIN")];
      expect(be(que, cao(que) + 1), `${d}: chóp`).toBeLessThanOrEqual(5);
      expect(be(que, cao(que) + 5), d).toBeGreaterThan(be(que, cao(que) + 1) + 3);
      expect(que.filter((q) => q[2] === dai("SUB")[2]).length, `${d}: vân`).toBeGreaterThanOrEqual(22); // prettier-ignore
      expect(tb(vanh), d).toBeGreaterThan(tb(que) + 3);
      expect(vanh.length, `${d}: kem`).toBeGreaterThanOrEqual(44);
      expect(cua(kem, "GOLD", "WHITE").length, `${d}: cốm`).toBeGreaterThanOrEqual(10);
      // 66: hai góc vành vểnh rời khỏi chóp, viền vàng ở đáy, đầu lâu trắng có mắt chỉ ở phía trước
      const cuop = mu(S, "66", d);
      expect(Math.max(...[3, 4, 5].map((i) => doan(cuop, day(cuop) - i))), `${d}: vành vểnh`).toBeGreaterThanOrEqual(3); // prettier-ignore
      expect(be(cua(cuop, "GOLD"), day(cuop)), `${d}: viền`).toBeGreaterThanOrEqual(15);
      const lau = cua(cuop, "WHITE");
      if (sau) expect(lau, d).toEqual([]);
      else {
        expect(lau.length, `${d}: đầu lâu`).toBeGreaterThanOrEqual(12);
        expect(cua(cuop, "GRIP").length, `${d}: hốc mắt`).toBeGreaterThanOrEqual(d === "right" ? 2 : 3); // prettier-ignore
      }
    }
  });
});

describe("áo choàng 41-42", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới mười chín",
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
          ...TP.MA_CHOANG_TP20,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(37);
          for (const p of ds.slice(35))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(35))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP20) {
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

  it.each(CO)("%s: góc chéo trước: đầu lâu dời về phía quay", (_i, S) => {
    const giua = (m: string, d: string) => tb(cua(diem(muTile(S, d, m).paint()), "WHITE"), 0);
    for (const m of ["66"]) expect(giua(m, "down_right"), m).toBeGreaterThan(giua(m, "down") + 0.9);
  });

  it.each(CO)("%s: nét riêng: hoa hồng / la bàn", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      // 41: đoá hồng tròn nhiều vòng cánh sẫm, lá xanh toả hai bên cuống ở dưới hoa
      const hong = ch(41);
      const lon = cua(hong, "SUB").filter((q) => Math.abs(q[0] - J.hipC.x) < 9);
      const y0 = Math.min(...lon.map((q) => q[1]));
      const hoa = lon.filter((q) => q[1] >= day(lon) - 11);
      expect(hoa.length, `${g} hoa`).toBeGreaterThanOrEqual(79);
      expect(y0, g).toBeLessThan(day(lon));
      expect(hoa.filter((q) => q[2] === dai("SUB")[2]).length, `${g} vòng cánh`).toBeGreaterThanOrEqual(25); // prettier-ignore
      const la = hong.filter((q) => [dai("MAIN")[0], dai("MAIN")[1]].includes(q[2]) && q[1] > tb(hoa) + 3); // prettier-ignore
      for (const h of [-1, 1]) expect(la.filter((q) => (q[0] - tb(hoa, 0)) * h > 1).length, `${g} lá ${h}`).toBeGreaterThanOrEqual(11); // prettier-ignore
      // 42: vành vàng tròn ôm mặt trắng, kim chéo: nửa đỏ lên phải, nửa sẫm xuống trái
      const ban = ch(42);
      const [vanh, matB, kim] = [cua(ban, "GOLD"), cua(ban, "WHITE"), cua(ban, "SUB")];
      expect(vanh.length, `${g} vành`).toBeGreaterThanOrEqual(58);
      expect(matB.length, `${g} mặt`).toBeGreaterThanOrEqual(76);
      const tam = [tb(matB, 0), tb(matB)] as const;
      const doKim = kim.filter((q) => Math.abs(q[0] - tam[0]) < 6 && Math.abs(q[1] - tam[1]) < 6);
      const den = cua(ban, "GRIP").filter((q) => Math.abs(q[0] - tam[0]) < 5 && Math.abs(q[1] - tam[1]) < 5); // prettier-ignore
      expect(doKim.length, `${g} kim đỏ`).toBeGreaterThanOrEqual(10);
      expect(den.length, `${g} kim sẫm`).toBeGreaterThanOrEqual(14);
      expect(tb(doKim, 0), g).toBeGreaterThan(tb(den, 0) + 2);
      expect(tb(doKim), g).toBeLessThan(tb(den) - 2);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-20-"));
    try {
      writeTrangPhuc20(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-20/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc20TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc20() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-95", "YP-96", "YP-97", "YP-98", "MU-64", "MU-65", "MU-66", "AC-41", "AC-42",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-20.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
