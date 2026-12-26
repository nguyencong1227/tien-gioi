// Trang phục đợt mười sáu (QUYET_DINH_M3 mục 100.4, #2831): y phục 79-82, mũ 52-54, áo choàng 33-34.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc16 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc16, writeTrangPhuc16TuLam } from "./the-trang-phuc-16.mjs";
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
import * as TP from "./trang-phuc-16.mjs";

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
  ["outfit", TP.OUTFITS_TP16, TP.OUTFITS_TP16_MAU, [79, 80, 81, 82], [...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP16, TP.MU_TP16_MAU, [52, 53, 54], [...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP16, TP.CHOANG_TP16_MAU, [33, 34], [...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 79-82", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP16];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP16[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [79, 80, 81, 82]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: gấu trúc / bò sữa / cá voi / xương rồng", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 5 && Math.abs(q[0] - K.hipC.x) < 9); // prettier-ignore
        const hep = d === "right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const x0 = Math.round(K.hipC.x);
        const ben = (p: Diem[], s: number) => p.filter((q) => (q[0] - x0) * s > 0);
        // 79: mặt trắng, quầng mắt đen hai bên cân nhau trên mũi, khóm trúc sáng ở dưới
        const truc = vay(79);
        const [mat, den, la] = [cua(truc, "WHITE"), cua(truc, "GRIP"), cua(truc, "SUB")];
        expect(mat.length, nhan).toBeGreaterThanOrEqual(hep ? 36 : 50);
        const quang = den.filter((q) => q[1] > cao(mat) + 2 && q[1] < day(mat) - 2 && q[0] !== x0);
        expect(Math.min(ben(quang, -1).length, ben(quang, 1).length), `${nhan}: quầng mắt`).toBeGreaterThanOrEqual(hep ? 7 : 12); // prettier-ignore
        expect(Math.abs(ben(quang, -1).length - ben(quang, 1).length), nhan).toBeLessThanOrEqual(hep ? 4 : 2); // prettier-ignore
        expect(la.filter((q) => q[1] >= day(mat)).length, `${nhan}: trúc`).toBeGreaterThanOrEqual(hep ? 8 : 12); // prettier-ignore
        const taiGau = den.filter((q) => q[1] <= cao(mat));
        if (!hep) for (const s of [-1, 1]) expect(ben(taiGau, s).length, `${nhan}: tai ${s}`).toBeGreaterThanOrEqual(2); // prettier-ignore
        // 80: nửa mặt trái đen, nửa phải trắng; mõm hồng ở dưới có hai lỗ mũi; sừng vàng cao nhất
        const bo = vay(80);
        const [trang, mang, mom] = [cua(bo, "WHITE"), cua(bo, "GRIP"), cua(bo, "SUB").filter((q) => q[1] < K.waistC.y + 40 && q[1] > cao(cua(bo, "WHITE")) + 5)]; // prettier-ignore
        const tren = cao(trang);
        expect(ben(mang, -1).length, `${nhan}: mảng đen`).toBeGreaterThanOrEqual(hep ? 24 : 27);
        expect(ben(mang, 1).length, nhan).toBeLessThanOrEqual(5);
        expect(ben(trang, 1).length, nhan).toBeGreaterThan(ben(trang, -1).length + 6);
        expect(mom.length, nhan).toBeGreaterThanOrEqual(hep ? 41 : 58);
        expect(mang.filter((q) => q[1] > tren + 7).length, `${nhan}: lỗ mũi`).toBe(2);
        if (!hep) expect(cao(cua(bo, "GOLD")), `${nhan}: sừng`).toBeLessThanOrEqual(tren);
        // 81: lưng lam trên bụng trắng, một mắt đen, tia nước tách khỏi lưng, sóng trắng ở gấu
        const voi = vay(81);
        const matVoi = cua(vay(81), "GRIP")[0]?.[1] ?? day(voi) - 7; // tay áo có thể che mắt
        const [lung, bac] = [cua(voi, "SUB"), cua(voi, "WHITE")];
        expect(lung.length, nhan).toBeGreaterThanOrEqual(hep ? 34 : 50);
        expect(cua(voi, "GRIP").length, `${nhan}: mắt`).toBeLessThanOrEqual(1);
        expect(bac.filter((q) => q[1] < matVoi - 3).length, `${nhan}: tia nước`).toBeGreaterThanOrEqual(hep ? 5 : 6); // prettier-ignore
        const bung = bac.filter((q) => q[1] >= matVoi && q[1] < day(lung));
        expect(bung.length, `${nhan}: bụng`).toBeGreaterThanOrEqual(hep ? 6 : 7);
        const song = bac.filter((q) => q[1] >= day(lung) + 2);
        expect(song.length, `${nhan}: sóng`).toBeGreaterThanOrEqual(hep ? 8 : 12);
        // 82: thân đứng giữa, nhánh ở hai bên, hoa trắng trên cùng, cát vàng dưới cùng
        const sa = vay(82);
        const cay = cua(sa, "SUB");
        const cat = cua(sa, "GOLD").filter((q) => q[1] > tb(cay));
        expect(cay.filter((q) => Math.abs(q[0] - x0) <= 1).length, `${nhan}: thân`).toBeGreaterThanOrEqual(22); // prettier-ignore
        for (const s of hep ? [-1] : [-1, 1]) expect(cay.filter((q) => (q[0] - x0) * s >= 3).length, `${nhan}: nhánh ${s}`).toBeGreaterThanOrEqual(hep ? 9 : 15); // prettier-ignore
        const hoa = cua(sa, "WHITE", "GOLD").filter((q) => q[1] < day(sa) - 9);
        expect(hoa.filter((q) => Math.abs(q[0] - x0) <= 3).length, `${nhan}: hoa`).toBeGreaterThanOrEqual(hep ? 3 : 5); // prettier-ignore
        expect(cat.length, `${nhan}: cát`).toBeGreaterThanOrEqual(hep ? 12 : 20);
      }
  });
});

describe("mũ 52-54", () => {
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
        ...TP.MA_MU_TP16,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(54);
      for (const m of TP.MA_MU_TP16) {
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

  it.each(CO)("%s: nét riêng: cún con / dứa / khủng long", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP16) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up";
      const T = headTileSize(S);
      const doan = (p: Diem[], y: number) => {
        const o = new Set(p.filter((q) => q[1] === y).map((q) => q[0]));
        return [...o].filter((x) => !o.has(x - 1)).length;
      };
      // 52: hai tai màu phụ rủ hai bên, chót tai thấp hơn nửa mũ; mõm trắng mũi đen chỉ ở phía trước
      const cun = mu(S, "52", d);
      const tai = cua(cun, "SUB");
      const ben = (p: Diem[], s: number) => p.filter((q) => (q[0] + 0.5 - T.ox) * s > 2);
      for (const s of d === "right" ? [-1] : [-1, 1])
        expect(ben(tai, s).length, `${d}: tai ${s}`).toBeGreaterThanOrEqual(12);
      expect(day(tai), d).toBeGreaterThan(tb(cun) + 1);
      expect(cua(cun, "WHITE").length > 0, `${d}: mõm`).toBe(!sau);
      // mõm nhỏ ôm mũi: có trắng nhưng không thành mảng vuông như cái nhãn
      if (d === "down") {
        const mom = cua(cun, "WHITE");
        expect(mom.length, `${d}: mõm`).toBeGreaterThanOrEqual(4);
        expect(mom.length, `${d}: mõm gọn`).toBeLessThanOrEqual(6);
      }
      expect(cua(cun, "GRIP").length > 0, `${d}: mắt mũi`).toBe(!sau);
      // 53: chỏm lá màu phụ trên đỉnh có ít nhất ba chót, thân khía ô hai sắc
      const dua = mu(S, "53", d);
      const [chom, than] = [cua(dua, "SUB"), cua(dua, "MAIN")];
      expect(day(chom), d).toBeLessThanOrEqual(cao(than) + 2);
      expect(Math.max(doan(chom, cao(chom)), doan(chom, cao(chom) + 1)), `${d}: chót lá`).toBeGreaterThanOrEqual(3); // prettier-ignore
      const khia = than.filter((q) => q[2] === dai("MAIN")[2]).length / than.length;
      expect(khia, `${d}: khía`).toBeGreaterThan(0.4);
      expect(khia, `${d}: khía`).toBeLessThan(0.75);
      // 54: gai cam cao hơn thân; nhìn ngang ba gai nối ra sau gáy, sau lưng gai chạy xuống giữa gáy; răng chỉ ở phía trước
      const long = mu(S, "54", d);
      const gai = cua(long, "SUB");
      expect(cao(gai), d).toBeLessThan(cao(cua(long, "MAIN")));
      if (d === "right") expect(ben(gai, -1).length, `${d}: gai gáy`).toBeGreaterThanOrEqual(8);
      if (d === "right") expect(day(gai) - cao(gai), `${d}: gai thứ ba`).toBeGreaterThanOrEqual(10); // prettier-ignore
      if (sau) expect(day(gai) - cao(gai), `${d}: gai gáy`).toBeGreaterThanOrEqual(8);
      const rang = cua(long, "WHITE").filter((q) => q[1] > tb(long) + 1);
      expect(rang.length >= 3, `${d}: răng`).toBe(!sau);
      if (sau) expect(rang, d).toEqual([]);
    }
  });
});

describe("áo choàng 33-34", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới mười lăm",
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
          ...TP.MA_CHOANG_TP16,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(29);
          for (const p of ds.slice(27))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(27))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP16) {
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

  it.each(CO)("%s: góc chéo trước: mõm cún và mắt khủng long dời về phía quay", (_i, S) => {
    const giua = (m: string, d: string) => tb(cua(diem(muTile(S, d, m).paint()), "GRIP"), 0);
    for (const m of ["52", "54"])
      expect(giua(m, "down_right"), m).toBeGreaterThan(giua(m, "down") + 0.9);
  });

  it.each(CO)("%s: nét riêng: cặp cá chép / cây phong", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const gx = J.shC.x;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      // 33: hai cá hai bên, cỡ bằng nhau, đầu ngược chiều (cặp mắt con trái ở trên, con phải ở dưới), khoang trắng trên thân đỏ
      const ao = ch(33);
      const hai = [-1, 1].map((s) => cua(ao, "SUB", "WHITE", "GRIP").filter((q) => (q[0] + 0.5 - gx) * s > 0)); // prettier-ignore
      for (const p of hai) {
        expect(cua(p, "SUB").length, g).toBeGreaterThanOrEqual(26);
        expect(cua(p, "WHITE").length, g).toBeGreaterThanOrEqual(14);
        expect(cua(p, "GRIP").length, `${g} mắt`).toBeGreaterThanOrEqual(1);
      }
      const [trai, phai] = hai as [Diem[], Diem[]];
      expect(tb(cua(trai, "GRIP")), g).toBeLessThan(tb(trai) - 2);
      expect(tb(cua(phai, "GRIP")), g).toBeGreaterThan(tb(phai) + 2);
      // 34: tán đỏ rộng ở trên thân nâu, thân hẹp hơn tán, lá rụng thành thảm dưới gốc
      const canh = ch(34);
      const [la, than] = [cua(canh, "SUB"), cua(canh, "GRIP")];
      const y0 = Math.min(...than.map((q) => q[1]));
      const tan = la.filter((q) => q[1] <= y0 + 1);
      const be = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
      expect(tan.length, `${g} tán`).toBeGreaterThanOrEqual(50);
      expect(than.length, `${g} thân`).toBeGreaterThanOrEqual(30);
      expect(be(tan), g).toBeGreaterThan(be(than) + 4);
      expect(la.filter((q) => q[1] >= day(than)).length, `${g} thảm lá`).toBeGreaterThanOrEqual(8);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-16-"));
    try {
      writeTrangPhuc16(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-16/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc16TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc16() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-79", "YP-80", "YP-81", "YP-82", "MU-52", "MU-53", "MU-54", "AC-33", "AC-34",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-16.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
