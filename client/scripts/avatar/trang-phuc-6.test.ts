// Trang phục đợt sáu (QUYET_DINH_M3 mục 100.4, #2831): y phục 37-42, mũ 21-24, áo choàng 13-14, hài 18-19.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_HAI_KD, MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc6 } from "./gen-avatar.mjs";
import { HAI } from "./hai.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc6, writeTrangPhuc6TuLam } from "./the-trang-phuc-6.mjs";
import { MA_HAI_TP2, MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_HAI_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_HAI_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5, MA_HAI_TP5, MA_MU_TP5, MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import * as TP from "./trang-phuc-6.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const CO = SZ.map((s) => [s.id, s] as const);
const GIOI = ["nam", "nu"];
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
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
  ["outfit", TP.OUTFITS_TP6, TP.OUTFITS_TP6_MAU, [37, 38, 39, 40, 41, 42], [...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP6, TP.MU_TP6_MAU, [21, 22, 23, 24], [...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP6, TP.CHOANG_TP6_MAU, [13, 14], [...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
  ["boots", TP.HAI_TP6, TP.HAI_TP6_MAU, [18, 19], [...MA_HAI_TP5, ...MA_HAI_TP4, ...MA_HAI_TP3, ...MA_HAI_TP2, ...Object.keys(HAI), ...MA_SHOP.boots!, ...MA_HAI_KD]],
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

describe("y phục 37-42", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác áo cũ",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ma = [
          ...OUTFIT_BAC,
          ...MA_OUTFIT_KD,
          ...MA_OUTFIT_TP2,
          ...MA_OUTFIT_TP3,
          ...MA_OUTFIT_TP4,
          ...MA_OUTFIT_TP5,
          ...TP.MA_OUTFIT_TP6,
        ];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-6).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP6[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [38, 40, 41]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
      // áo ngắn: hài thấy rõ
      for (const m of [37, 39, 42]) expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeGreaterThan(12);
    }
  });

  it.each(CO)(
    "%s: nét riêng: bánh răng / men lam / khăn + đai dao / cánh bướm / nửa ngày nửa đêm / mảnh vá",
    (_i, S) => {
      for (const g of GIOI)
        for (const d of DRAWN_DIRS) {
          const K = skeleton(S, g, d, "idle", 0) as any;
          const nhan = `${g} ${d}`;
          const ao = (m: number) => lop(S, { outfit: m }, g, d);
          const vay = (m: number) => ao(m).filter((q) => q[1] > K.waistC.y + 3);
          const than = (m: number) => ao(m).filter((q) => q[1] > K.shC.y && q[1] < K.waistC.y);
          const sac = (p: Diem[], r: string, t: number) => p.filter((q) => q[2] === dai(r)[t]);
          const cx = K.hipC.x;
          // 37: bánh răng vàng quanh lỗ trục sẫm giữa ngực; đinh vàng trên tấm gỗ
          const tam37 = K.shC.x + (d === "right" ? 2 : 0);
          const nguc = than(37).filter((q) => Math.abs(q[0] + 0.5 - tam37) < 3.6 && q[1] > K.shC.y + 1); // prettier-ignore
          expect(cua(nguc, "GOLD").length, nhan).toBeGreaterThanOrEqual(d === "right" ? 5 : 12);
          expect(sac(nguc, "SUB", 3).length, nhan).toBeGreaterThanOrEqual(1);
          expect(sac(vay(37), "GOLD", 0).length, nhan).toBeGreaterThanOrEqual(
            d === "right" ? 1 : 2,
          );
          // 38: nền trắng nhiều hơn lam; lam có cả ở gấu lẫn giữa vạt
          const g38 = day(vay(38));
          const lam = cua(vay(38), "SUB");
          expect(lam.filter((q) => q[1] > g38 - 8).length, nhan).toBeGreaterThanOrEqual(12);
          // giữa vạt: chừa đai lưng và ống tay hai bên
          const hoa = lam.filter((q) => q[1] < g38 - 8 && q[1] > K.waistC.y + 6 && Math.abs(q[0] + 0.5 - cx) < 4); // prettier-ignore
          expect(hoa.length, nhan).toBeGreaterThanOrEqual(12);
          // 39: khăn màu phụ phủ vai; đai chéo ở phía trước đi chéo xuống; cẳng tay quấn trắng
          const khan = ao(39).filter((q) => q[1] >= K.shC.y - 1 && q[1] < K.shC.y + 2);
          expect(cua(khan, "SUB").length, nhan).toBeGreaterThan(khan.length * 0.4);
          expect(cua(ao(39).filter((q) => q[1] < K.waistC.y + 5), "WHITE").length, nhan).toBeGreaterThanOrEqual(5); // prettier-ignore
          if (d === "down") expect(sac(than(39), "GOLD", 2).length, nhan).toBeGreaterThanOrEqual(2);
          // đuôi khăn dài sau lưng
          if (d === "up")
            for (const [a, b] of [[3, 6], [6, 9], [9, 12]] as const) // prettier-ignore
              expect(cua(ao(39), "SUB").filter((q) => Math.abs(q[0] + 0.5 - K.shC.x) < 3 && q[1] >= K.shC.y + a && q[1] < K.shC.y + b).length, `${nhan} ${a}`).toBeGreaterThanOrEqual(12); // prettier-ignore
          // 40: đốm trắng ruột vàng hai bên thân bướm
          const canh = cua(vay(40), "WHITE", "GOLD");
          if (d !== "right") {
            for (const s of [-1, 1]) {
              const c = canh.filter((q) => (q[0] + 0.5 - cx) * s > 0);
              expect(c.length, nhan).toBeGreaterThanOrEqual(6);
              expect(cua(c, "WHITE").length, nhan).toBeGreaterThanOrEqual(2);
            }
          }
          expect(cua(vay(40), "SUB").length, nhan).toBeGreaterThan(vay(40).length * 0.3);
          // 41: bên tối (trái của người mặc) toàn màu phụ, bên sáng không có; trăng trắng bên tối, mặt trời vàng bên sáng
          if (d !== "right") {
            const s = d === "up" ? -1 : 1;
            const giua = vay(41).filter((q) => q[1] < day(vay(41)) - 3);
            const dem = giua.filter((q) => (q[0] - Math.round(cx)) * s >= (s > 0 ? 0 : 1));
            const ngay = giua.filter((q) => (q[0] - Math.round(cx)) * s < (s > 0 ? 0 : 1));
            expect(cua(dem, "MAIN").length, nhan).toBe(0);
            // trừ đuôi đai lưng rủ ở giữa
            expect(cua(ngay, "SUB").filter((q) => Math.abs(q[0] + 0.5 - cx) > 4).length, nhan).toBe(0); // prettier-ignore
            expect(cua(dem, "WHITE").length, nhan).toBeGreaterThanOrEqual(10);
            expect(cua(dem, "GOLD").length, nhan).toBe(0);
            expect(cua(ngay, "GOLD").length, nhan).toBeGreaterThanOrEqual(10);
          } else expect(cua(vay(41), "GOLD").length, nhan).toBeGreaterThanOrEqual(15);
          // 42: ít nhất bốn màu mảnh vá trên vạt, không mảnh nào chiếm quá nửa; chỉ khâu sẫm
          const va = vay(42);
          for (const r of ["MAIN", "SUB", "WHITE"]) expect(cua(va, r).length, `${nhan} ${r}`).toBeGreaterThanOrEqual(5); // prettier-ignore
          expect(cua(ao(42), "GOLD").length, nhan).toBeGreaterThanOrEqual(14);
          expect(sac(ao(42), "MAIN", 3).length, nhan).toBeGreaterThanOrEqual(15);
        }
    },
  );
});

describe("mũ 21-24", () => {
  const mu = (S: any, m: string, d: string) => diem(muTile(S, d, m).paint());
  it.each(CO)("%s: không cắt ở mép ô, chỉ màu quy ước, khác mọi mũ cũ, không che mắt", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "LIP"].flatMap(dai));
    for (const d of DRAWN_DIRS) {
      const het = [
        ...MA_MU,
        ...MA_MU_TP2,
        ...MA_MU_TP3,
        ...MA_MU_TP4,
        ...MA_MU_TP5,
        ...TP.MA_MU_TP6,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(24);
      for (const m of TP.MA_MU_TP6) {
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

  it.each(CO)(
    "%s: nét riêng: cánh chuồn / tán nấm / vành sáng rỗng / tai thỏ lệch, giữ tóc",
    (_i, S) => {
      const T = headTileSize(S);
      const R = S.headR;
      const cat = (m: string, d: string) =>
        (frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any)
          .hairBack.tu;
      const X = (q: Diem) => q[0] + 0.5 - T.ox;
      for (const d of DRAWN_DIRS) {
        for (const m of ["21", "22"]) expect(cat(m, d), `${m} ${d}`).toBeGreaterThan(0);
        for (const m of ["23", "24"]) expect(cat(m, d), `${m} ${d}`).toBeUndefined();
        // 22: chấm trắng trên tán, phiến kem ở dưới cùng, tán rộng hơn đầu
        const nam = mu(S, "22", d);
        expect(cua(nam, "WHITE").length, d).toBeGreaterThanOrEqual(10);
        expect(Math.max(...nam.map(X)) - Math.min(...nam.map(X)), d).toBeGreaterThan(R * 2 + 4);
        expect(Math.min(...cua(nam, "SUB").map((q) => q[1])), d).toBeGreaterThan(day(cua(nam, "WHITE")) - 1); // prettier-ignore
        expect(day(nam), d).toBeLessThan(T.oy);
      }
      // 21: hai cánh mỏng chìa ngoài đầu, cân nhau; nhìn ngang chỉ còn ở phía sau
      const o21 = (d: string) => mu(S, "21", d).filter((q) => Math.abs(X(q)) > R * 1.25);
      const [tr, ph] = [o21("down").filter((q) => X(q) < 0), o21("down").filter((q) => X(q) > 0)];
      expect(tr.length).toBeGreaterThanOrEqual(8);
      expect(ph.length).toBe(tr.length);
      expect(new Set(tr.map((q) => q[1])).size).toBeLessThanOrEqual(5);
      expect(o21("right").every((q) => X(q) < 0)).toBe(true);
      // 23: vành phủ đủ nửa vòng trên, lòng vành trống ngay trên đỉnh đầu
      for (const d of ["down", "up"]) {
        const v = mu(S, "23", d);
        const goc = new Set(
          v
            .filter((q) => Math.hypot(X(q), q[1] + 0.5 - T.oy) > R)
            .map((q) => Math.floor((Math.atan2(q[1] + 0.5 - T.oy, X(q)) / Math.PI) * 8)),
        );
        for (let k = -8; k < 0; k++) expect(goc.has(k), `${d} ${k}`).toBe(true);
        const long = v.filter((q) => Math.abs(X(q)) < 2 && q[1] < T.oy - R * 0.9 && q[1] > T.oy - R * 1.15); // prettier-ignore
        expect(long.length, d).toBe(0);
        expect(cua(v, "MAIN").filter((q) => q[2] === dai("MAIN")[0]).length, d).toBeGreaterThan(20);
      }
      // 24: hai tai tách nhau, bên dựng cao hơn bên gập; nhìn sau đổi bên và không thấy ruột tai
      const dinh = (d: string, s: number) =>
        Math.min(
          ...mu(S, "24", d)
            .filter((q) => X(q) * s > R * 0.35)
            .map((q) => q[1]),
        );
      expect(dinh("down", -1)).toBeLessThan(dinh("down", 1) - 1);
      expect(dinh("up", 1)).toBeLessThan(dinh("up", -1) - 1);
      const ruot = (d: string) => cua(mu(S, "24", d), "SUB").filter((q) => q[1] < T.oy - R * 1.35).length; // prettier-ignore
      expect(ruot("down")).toBeGreaterThanOrEqual(6);
      expect(ruot("up")).toBe(0);
    },
  );
});

describe("áo choàng 13-14, hài 18-19", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới năm",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = [
          "4",
          ...MA_CHOANG_TP3,
          ...MA_CHOANG_TP4,
          ...MA_CHOANG_TP5,
          ...TP.MA_CHOANG_TP6,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        const ha = ["1", ...MA_HAI_TP3, ...MA_HAI_TP4, ...MA_HAI_TP5, ...TP.MA_HAI_TP6].map((m) =>
          lop(S, { hai: m }, g, d, a, f, "boots"),
        );
        for (const ds of [ch, ha]) {
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(9);
          for (const p of ds.slice(7))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(7))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
        // hài vẫn phủ mũi bàn chân
        const J = skeleton(S, g, d, a, f) as any;
        for (const p of ha.slice(7)) {
          const co = new Set(p.map((q) => q[1] * S.W + q[0]));
          for (const G of [J.legR, J.legL]) {
            const [x, y] = [Math.floor(G.toe.x), Math.floor(G.toe.y)];
            if (y < S.ground && x >= 0 && x < S.W) expect(co.has(y * S.W + x), nhan).toBe(true);
          }
        }
      });
    },
    60000,
  );

  it.each(CO)("%s: nét riêng: lá xếp lớp / da hổ có đuôi / đế lửa / dây quấn", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
      const mep = (p: Diem[]) => {
        const c = new Map<number, number>();
        for (const q of p) c.set(q[0], Math.max(c.get(q[0]) ?? 0, q[1]));
        return [...c].sort((a, b) => a[0] - b[0]).map((q) => q[1]);
      };
      const doi = (ds: number[]) => {
        const s = ds.slice(1).map((y, i) => Math.sign(y - ds[i]!)).filter(Boolean); // prettier-ignore
        return s.filter((v, i) => i > 0 && v !== s[i - 1]).length;
      };
      // 13: gấu nhiều mũi lá; viền sáng rải khắp chiều dài, không dồn một chỗ
      expect(doi(mep(ch(13))), g).toBeGreaterThanOrEqual(5);
      const vien = cua(ch(13), "SUB");
      const cao = day(ch(13)) - J.shC.y;
      for (const [a, b] of [[0.2, 0.5], [0.5, 0.8]] as const) // prettier-ignore
        expect(vien.filter((q) => q[1] >= J.shC.y + a * cao && q[1] < J.shC.y + b * cao).length, g).toBeGreaterThanOrEqual(12); // prettier-ignore
      // 14: vằn sẫm cân hai bên, đuôi giữa dài hơn khoảng hai bên đuôi, bốn đầu chân trắng
      const van = cua(ch(14), "SUB").filter((q) => Math.abs(q[0] + 0.5 - J.shC.x) > 3);
      const trai = van.filter((q) => q[0] + 0.5 < J.shC.x).length;
      expect(Math.min(trai, van.length - trai), g).toBeGreaterThanOrEqual(10);
      const ds = mep(ch(14));
      const m = ds.length >> 1;
      expect(Math.max(...ds.slice(m - 2, m + 2)) - Math.min(...ds.slice(m - 5, m + 5)), g).toBeGreaterThanOrEqual(4); // prettier-ignore
      const J2 = (g: string, d: string) => skeleton(S, g, d, "idle", 0) as any;
      const h = (k: number, d: string, a = "idle", f = 0) => lop(S, { hai: k }, g, d, a, f, "boots"); // prettier-ignore
      for (const d of DRAWN_DIRS) {
        // 18: đồng lửa CHỈ ở đế; nhìn ngang có đốm lửa sau gót, tách khỏi thân hài
        const lua = h(18, d);
        const vang = cua(lua, "GOLD");
        expect(vang.length, d).toBeGreaterThanOrEqual(4);
        expect(
          vang.every((q) => q[1] === S.ground - 1),
          d,
        ).toBe(true);
        if (d === "right") {
          const got = Math.min(J2(g, d).legR.ankle.x, J2(g, d).legL.ankle.x) - 2;
          expect(cua(lua, "SUB").filter((q) => q[0] < got).length, d).toBeGreaterThanOrEqual(2);
        }
        // 19: vải trắng ở ống, vòng dây màu phụ trên cổ chân, đế rơm chỉ ở hàng cuối
        const dep = h(19, d);
        expect(cua(dep, "WHITE").length, d).toBeGreaterThanOrEqual(6);
        expect(cua(dep, "SUB").filter((q) => q[1] < J2(g, d).legR.ankle.y - 1).length, d).toBeGreaterThanOrEqual(2); // prettier-ignore
        expect(Math.min(...cua(dep, "MAIN").map((q) => q[1])), d).toBe(S.ground - 1);
      }
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-6-"));
    try {
      writeTrangPhuc6(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-6/${S.id}`)]; // prettier-ignore
        const ds = fs.readdirSync(a).sort();
        expect(ds).toHaveLength(4 + 2 * (6 + 2 + 2));
        expect(fs.readdirSync(b).sort()).toEqual(ds);
        for (const f of ds) {
          expect(
            fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
            `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
          ).toBe(true);
          expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(false);
        }
      }
      writeTrangPhuc6TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc6() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-37", "YP-38", "YP-39", "YP-40", "YP-41", "YP-42",
        "MU-21", "MU-22", "MU-23", "MU-24", "AC-13", "AC-14", "HAI-18", "HAI-19",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-6.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
