// Trang phục đợt mười bảy (QUYET_DINH_M3 mục 100.4, #2831): y phục 83-86, mũ 55-57, áo choàng 35-36.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc17 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc17, writeTrangPhuc17TuLam } from "./the-trang-phuc-17.mjs";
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
import * as TP from "./trang-phuc-17.mjs";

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
  ["outfit", TP.OUTFITS_TP17, TP.OUTFITS_TP17_MAU, [83, 84, 85, 86], [...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP17, TP.MU_TP17_MAU, [55, 56, 57], [...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP17, TP.CHOANG_TP17_MAU, [35, 36], [...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 83-86", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP17];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP17[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [83, 84, 85, 86]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: gà trống / uất kim hương / bạch tuộc / cá nóc", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 5 && Math.abs(q[0] - K.hipC.x) < 9); // prettier-ignore
        const hep = d === "right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const x0 = Math.round(K.hipC.x);
        const ben = (p: Diem[], s: number) => p.filter((q) => (q[0] - x0) * s > 0);
        const duoi = K.waistC.y + 8;
        // 83: mình trắng, mào và đuôi màu phụ: mào bên trái cao hơn mình, đuôi bên phải; mỏ và chân vàng
        const ga = vay(83).filter((q) => q[1] > duoi);
        const [minh, dau] = [cua(ga, "WHITE"), cua(ga, "SUB")];
        expect(minh.length, `${nhan}: mình`).toBeGreaterThanOrEqual(hep ? 37 : 39);
        if (!hep) {
          const than = dau.filter((q) => q[1] < day(minh));
          expect(ben(than, -1).length, `${nhan}: mào`).toBeGreaterThanOrEqual(8);
          expect(ben(than, 1).length, `${nhan}: đuôi`).toBeGreaterThanOrEqual(19);
          expect(cao(ben(dau, -1)), nhan).toBeLessThanOrEqual(cao(ben(minh, -1)));
          expect(cua(ga, "GRIP").length, `${nhan}: mắt`).toBeLessThanOrEqual(1);
        }
        expect(cua(ga, "GOLD").filter((q) => q[1] > day(minh)).length, `${nhan}: chân`).toBeGreaterThanOrEqual(6); // prettier-ignore
        // 84: ba bông ba màu: giữa trắng, trái hồng, phải vàng; cành sáng hơn nền ở dưới; nơ hồng dưới cùng
        const hoa = vay(84);
        const bong = cua(hoa, "WHITE");
        expect(bong.length, `${nhan}: bông giữa`).toBeGreaterThanOrEqual(19);
        expect(Math.abs(tb(bong, 0) - x0), nhan).toBeLessThan(1.5);
        if (!hep) for (const q of cua(hoa, "GOLD")) expect(q[0], nhan).toBeGreaterThan(x0);
        if (!hep) expect(cua(hoa, "GOLD").length, `${nhan}: bông phải`).toBeGreaterThanOrEqual(7); // prettier-ignore
        const canh = hoa.filter((q) => q[2] === dai("MAIN")[0] && q[1] > day(bong));
        expect(canh.length, `${nhan}: cành`).toBeGreaterThanOrEqual(hep ? 22 : 31);
        const no = cua(hoa, "SUB").filter((q) => q[1] > day(bong) + 4 && Math.abs(q[0] - x0) < 3);
        expect(no.length, `${nhan}: nơ`).toBeGreaterThanOrEqual(9);
        // 85: đầu tròn liền ở trên, vòi rời nhau ở dưới, hai mắt trắng có con ngươi
        const tuoc = vay(85);
        const [da, mat] = [cua(tuoc, "SUB"), cua(tuoc, "WHITE")];
        const hang = (p: Diem[], y: number) => {
          const o = new Set(p.filter((q) => q[1] === y).map((q) => q[0]));
          return [...o].filter((x) => !o.has(x - 1)).length;
        };
        expect(da.length, `${nhan}: thân`).toBeGreaterThanOrEqual(hep ? 90 : 99);
        expect([0, 1, 2, 3, 4].map((j) => hang(da, day(da) - j)).reduce((a, b) => a + b), `${nhan}: vòi`).toBeGreaterThanOrEqual(13); // prettier-ignore
        expect(mat.length, `${nhan}: mắt`).toBeGreaterThanOrEqual(8);
        expect(cua(tuoc, "GRIP").length, `${nhan}: con ngươi`).toBeGreaterThanOrEqual(3);
        // 86: tròn vàng bụng trắng, gai rời quanh mình
        const noc = vay(86).filter((q) => q[1] > duoi);
        const [lung, bung] = [cua(noc, "SUB"), cua(noc, "WHITE")];
        expect(lung.length, `${nhan}: lưng`).toBeGreaterThanOrEqual(hep ? 59 : 86);
        expect(bung.length, `${nhan}: bụng`).toBeGreaterThanOrEqual(32); // prettier-ignore
        expect(Math.max(...[-1, 0, 1].map((j) => hang(lung, Math.round(tb(bung)) + j))), `${nhan}: gai`).toBeGreaterThanOrEqual(2); // prettier-ignore
        expect(cua(noc, "GRIP").length, `${nhan}: mắt`).toBeGreaterThanOrEqual(3);
      }
  });
});

describe("mũ 55-57", () => {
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
        ...TP.MA_MU_TP17,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(57);
      for (const m of TP.MA_MU_TP17) {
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

  it.each(CO)("%s: nét riêng: cừu / đào tiên / khỉ", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP17) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up";
      const T = headTileSize(S);
      const ben = (p: Diem[], s: number) => p.filter((q) => (q[0] + 0.5 - T.ox) * s > 2);
      const phia = d === "right" ? [-1] : [-1, 1];
      // 55: lông sáng có vân, mép trên gợn sóng, tai sẫm hai bên; mặt sẫm mắt trắng chỉ ở phía trước
      const cuu = mu(S, "55", d);
      const long = cua(cuu, "MAIN");
      const dinh = new Map<number, number>();
      for (const [x, y] of long) dinh.set(x, Math.min(dinh.get(x) ?? 99, y));
      const giua = [...dinh].filter(([x]) => Math.abs(x + 0.5 - T.ox) < 6).sort((a, b) => a[0] - b[0]); // prettier-ignore
      const lan = giua.filter(([, y], i) => i && y !== giua[i - 1]![1]).length;
      expect(lan, `${d}: gợn lông`).toBeGreaterThanOrEqual(5);
      for (const h of phia) expect(ben(cua(cuu, "SUB"), h).length, `${d}: tai cừu ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
      expect(cua(cuu, "GRIP").length >= 1, `${d}: mắt cừu`).toBe(!sau);
      if (d === "down") {
        expect(cua(cuu, "SUB").length, `${d}: mặt cừu`).toBeGreaterThanOrEqual(41);
        expect(cua(cuu, "WHITE").length, `${d}: lòng trắng mắt`).toBe(2);
      } // prettier-ignore
      // 56: chóp nhọn, càng xuống càng rộng, rãnh sẫm dọc thân, lá hai bên ở nửa dưới
      const dao = mu(S, "56", d);
      const qua = cua(dao, "MAIN");
      const rong = (y: number) => qua.filter((q) => q[1] === y).length;
      expect(rong(cao(qua)), d).toBe(1);
      expect(rong(cao(qua) + 3), d).toBeGreaterThan(rong(cao(qua) + 1) + 2);
      const ranh = qua.filter(
        (q) =>
          q[2] === dai("MAIN")[3] &&
          Math.abs(q[0] + 0.5 - T.ox) < 4 &&
          q[1] > cao(qua) + 2 &&
          q[1] < day(qua) - 2,
      );
      expect(new Set(ranh.map((q) => q[1])).size, `${d}: rãnh`).toBeGreaterThanOrEqual(3);
      const la = cua(dao, "SUB");
      for (const h of phia) expect(ben(la, h).length, `${d}: lá ${h}`).toBeGreaterThanOrEqual(13);
      expect(tb(la), d).toBeGreaterThan(tb(qua) + 1);
      // 57: hai tai tròn chìa ra ngoài thân mũ; mặt màu phụ, mắt sẫm chỉ ở phía trước, sau gáy có xoáy lông
      const khi = mu(S, "57", d);
      const matKhi = cua(khi, "SUB");
      if (sau) expect(matKhi, d).toEqual([]);
      else expect(matKhi.length, `${d}: mặt khỉ`).toBeGreaterThanOrEqual(d === "down" ? 32 : 14); // prettier-ignore
      expect(cua(khi, "GRIP").length >= 1, `${d}: mắt khỉ`).toBe(!sau);
      if (d !== "right") {
        const be = (y: number) => { const x = khi.filter((q) => q[1] === y).map((q) => q[0]); return Math.max(...x) - Math.min(...x) + 1; }; // prettier-ignore
        const hang = [...new Set(khi.map((q) => q[1]))];
        expect(Math.max(...hang.map(be)) - be(day(khi)), `${d}: tai khỉ`).toBeGreaterThanOrEqual(6); // prettier-ignore
      }
      if (sau) expect(khi.filter((q) => q[2] === dai("MAIN")[3] && Math.abs(q[0] + 0.5 - T.ox) < 4 && q[1] > cao(khi) + 4 && q[1] < day(khi) - 1).length, `${d}: xoáy lông`).toBeGreaterThanOrEqual(4); // prettier-ignore
    }
  });
});

describe("áo choàng 35-36", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới mười sáu",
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
          ...TP.MA_CHOANG_TP17,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(31);
          for (const p of ds.slice(29))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(29))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP17) {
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

  it.each(CO)("%s: góc chéo trước: mắt cừu và mắt khỉ dời về phía quay", (_i, S) => {
    const giua = (m: string, d: string) => tb(cua(diem(muTile(S, d, m).paint()), "GRIP"), 0);
    for (const m of ["55", "57"])
      expect(giua(m, "down_right"), m).toBeGreaterThan(giua(m, "down") + 0.9);
  });

  it.each(CO)("%s: nét riêng: cá heo / bọ cạp", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const gx = J.shC.x;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      // 35: thân lam nhạt vắt chéo dưới trăng vàng, một mắt, bụng trắng, sóng trắng dưới cùng
      const ao = ch(35);
      const [ca, trang, bac] = [cua(ao, "SUB"), cua(ao, "GOLD"), cua(ao, "WHITE")];
      expect(ca.length, `${g} cá`).toBeGreaterThanOrEqual(60);
      expect(trang.length, `${g} trăng`).toBeGreaterThanOrEqual(26);
      expect(tb(trang), g).toBeLessThan(tb(ca));
      const mat = cua(ao, "GRIP").filter((q) => q[1] <= day(ca));
      expect(mat, g).toHaveLength(1);
      expect(mat[0]![0], g).toBeLessThan(tb(ca, 0) - 2);
      // đầu bên trái (tay áo góc chéo sau che bên phải) cao hơn đuôi bên phải
      const [dau, duoi] = [-1, 1].map((h) => ca.filter((q) => (q[0] - gx) * h > 3)) as [Diem[], Diem[]]; // prettier-ignore
      expect(tb(dau), g).toBeLessThan(tb(duoi) - 1.5);
      expect(bac.filter((q) => q[1] > day(ca)).length, `${g} sóng`).toBeGreaterThanOrEqual(28);
      // 36: hai càng hai bên trên cùng, thân ở giữa, đuôi cong sang phải tới ngòi đỏ
      const cap = ch(36);
      const [vang, ngoi] = [cua(cap, "GOLD"), cua(cap, "SUB")];
      const y0 = Math.min(...vang.map((q) => q[1]));
      const cang = vang.filter((q) => q[1] < y0 + 3);
      for (const h of [-1, 1]) expect(cang.filter((q) => (q[0] + 0.5 - gx) * h > 4).length, `${g} càng ${h}`).toBeGreaterThanOrEqual(5); // prettier-ignore
      expect(
        cang.filter((q) => Math.abs(q[0] + 0.5 - gx) < 3),
        g,
      ).toEqual([]);
      expect(vang.length, `${g} thân`).toBeGreaterThanOrEqual(97);
      expect(ngoi.length, `${g} ngòi`).toBeGreaterThanOrEqual(4);
      expect(tb(ngoi, 0), g).toBeGreaterThan(gx + 3);
      expect(tb(ngoi), g).toBeGreaterThan(tb(vang));
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-17-"));
    try {
      writeTrangPhuc17(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-17/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc17TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc17() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-83", "YP-84", "YP-85", "YP-86", "MU-55", "MU-56", "MU-57", "AC-35", "AC-36",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-17.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
