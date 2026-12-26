// Trang phục đợt hai mươi sáu (QUYET_DINH_M3 mục 100.4, #2831): y phục 119-122, mũ 82-84, áo choàng 53-54.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc26 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc26, writeTrangPhuc26TuLam } from "./the-trang-phuc-26.mjs";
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
import { MA_CHOANG_TP24, MA_MU_TP24, MA_OUTFIT_TP24 } from "./trang-phuc-24.mjs";
import { MA_CHOANG_TP25, MA_MU_TP25, MA_OUTFIT_TP25 } from "./trang-phuc-25.mjs";
import * as TP from "./trang-phuc-26.mjs";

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
const rongX = (p: Diem[]) => p.at(-1)![0] - p[0]![0];
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["outfit", TP.OUTFITS_TP26, TP.OUTFITS_TP26_MAU, [119, 120, 121, 122], [...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP26, TP.MU_TP26_MAU, [82, 83, 84], [...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP26, TP.CHOANG_TP26_MAU, [53, 54], [...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 119-122", () => {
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
          ...MA_OUTFIT_TP24,
          ...MA_OUTFIT_TP25,
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP26];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP26[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [119, 120, 121, 122]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: vẹt / nải chuối / bóng dơi / vương miện", (_i, S) => {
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
        // 119: đậu trên cành sẫm, mỏ vàng phía đầu, một mắt, cánh pha vàng phía đuôi, đuôi thòng dưới cành
        const vet = quay(con(119));
        const [tho, vg9, sam9] = [cua(vet, "SUB"), cua(vet, "GOLD"), cua(vet, "GRIP")];
        const yc = Math.max(...sam9.map((q) => q[1]));
        const canh = hang(sam9, yc);
        expect(canh.length, `${nhan}: cành`).toBeGreaterThanOrEqual(hep ? 9 : 13);
        expect(sam9.filter((q) => q[1] < yc), `${nhan}: mắt vẹt`).toHaveLength(1); // prettier-ignore
        const [xm, ym] = sam9.find((q) => q[1] < yc)!;
        expect(tho.filter((q) => q[1] < yc).length, `${nhan}: thân vẹt`).toBeGreaterThanOrEqual(hep ? 53 : 55); // prettier-ignore
        expect(vg9.filter((q) => q[0] < xm && Math.abs(q[1] - ym) <= 2).length, `${nhan}: mỏ`).toBeGreaterThanOrEqual(nho ? 6 : 6); // prettier-ignore
        expect(vg9.filter((q) => q[0] > xm && q[1] > ym).length, `${nhan}: cánh`).toBeGreaterThanOrEqual(hep ? 9 : 15); // prettier-ignore
        // đuôi vàng để không lẫn với viền gấu đỏ
        expect(vg9.filter((q) => q[1] > yc && q[0] > x0).length, `${nhan}: đuôi`).toBeGreaterThanOrEqual(nho ? 2 : hep ? 6 : 10); // prettier-ignore
        expect(cua(vet, "WHITE").length, `${nhan}: má trắng`).toBeGreaterThanOrEqual(nho ? 6 : 6); // prettier-ignore
        // 120: cuống sẫm ở trên bên phải, ba quả ngăn bằng kẽ sẫm, thân cong về bên trái phía dưới
        const nc = con(120);
        const [qua, ke] = [cua(nc, "GOLD"), cua(nc, "GRIP")];
        expect(qua.length, `${nhan}: chuối`).toBeGreaterThanOrEqual(hep ? 44 : 52);
        const cuong = ke.filter((q) => q[1] < cao(qua));
        expect(cuong.length, `${nhan}: cuống`).toBeGreaterThanOrEqual(hep ? 1 : 2);
        const ngan = ke.filter((q) => [-1, 1].every((h) => qua.some((r) => r[1] === q[1] && r[0] === q[0] + h || r[1] === q[1] && r[0] === q[0] + 2 * h))); // prettier-ignore
        expect(ngan.length, `${nhan}: kẽ`).toBeGreaterThanOrEqual(hep ? 4 : 8);
        const [tren, duoi] = [-1, 1].map((h) =>
          tb(
            qua.filter((q) => (q[1] - tb(qua)) * h > 1),
            0,
          ),
        );
        expect(tren! - duoi!, `${nhan}: cong`).toBeGreaterThan(hep ? 0.8 : 2);
        // 121: trăng vàng ló cả trên lẫn dưới, dơi sẫm có hai tai, hai mắt trắng, mép cánh khoét múi
        const db = con(121);
        const [trang, doi, mat] = [cua(db, "GOLD"), cua(db, "GRIP"), cua(db, "WHITE")];
        expect(mat, `${nhan}: mắt dơi`).toHaveLength(2);
        const ymat = mat[0]![1];
        expect(mat[1]![1], nhan).toBe(ymat);
        expect(doi.length, `${nhan}: dơi`).toBeGreaterThanOrEqual(hep ? 32 : 53);
        for (const h of [-1, 1]) expect(trang.filter((q) => (q[1] - ymat) * h > 1).length, `${nhan}: trăng ${h}`).toBeGreaterThanOrEqual(hep ? 16 : 21); // prettier-ignore
        const giua = tb(mat, 0);
        expect(hang(doi, ymat - 2).filter((q) => Math.abs(q[0] - giua) <= 1).map((q) => q[0] - giua), `${nhan}: tai dơi`).toEqual([-1, 1]); // prettier-ignore
        expect(cum(hang(doi, ymat + 3)), `${nhan}: múi cánh`).toBeGreaterThanOrEqual(hep ? 1 : 3);
        // 122: năm chóp, ngọc màu phụ giữa trán, hàng hạt trắng sát đáy
        const vm = con(122);
        const [kim, ngoc, chau] = [cua(vm, "GOLD"), cua(vm, "SUB"), cua(vm, "WHITE")];
        const yh = day(chau);
        expect(kim.length, `${nhan}: vàng`).toBeGreaterThanOrEqual(hep ? 55 : 77);
        expect(cum(hang(kim, yh - 5)), `${nhan}: chóp`).toBeGreaterThanOrEqual(hep ? 3 : 5);
        expect(cum(hang(chau, yh)), `${nhan}: hạt`).toBeGreaterThanOrEqual(hep ? 3 : 6);
        expect(chau.filter((q) => q[1] < yh).length, `${nhan}: hạt chóp`).toBeGreaterThanOrEqual(hep ? 1 : 3); // prettier-ignore
        expect(ngoc.filter((q) => Math.abs(q[0] - x0) <= 1 && q[1] < yh && q[1] > yh - 5).length, `${nhan}: ngọc giữa`).toBeGreaterThanOrEqual(7); // prettier-ignore
      }
  });
});

describe("YP-119 quay theo hướng đi", () => {
  it.each(CO)(
    "%s: ngang và chéo mỏ hướng sang phải, thẳng và sau lưng hướng sang trái",
    (_i, S) => {
      for (const g of GIOI)
        for (const d of ["down", "down_right", "right", "up_right", "up"]) {
          const K = skeleton(S, g, d, "idle", 0) as any;
          const p = lop(S, { outfit: 119 }, g, d).filter((q) => q[1] > S.ground - 15 && Math.abs(q[0] - K.hipC.x) < 12); // prettier-ignore
          const sam = cua(p, "GRIP");
          const mat = sam.filter((q) => q[1] < day(sam));
          expect(mat, `${g} ${d}: mắt`).toHaveLength(1);
          const mo = cua(p, "GOLD").filter((q) => Math.abs(q[1] - mat[0]![1]) <= 1);
          expect((tb(mo, 0) - mat[0]![0]) * (d.endsWith("right") ? 1 : -1), `${g} ${d}`).toBeGreaterThan(0.5); // prettier-ignore
        }
    },
  );
});

describe("mũ 82-84", () => {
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
        ...MA_MU_TP24,
        ...MA_MU_TP25,
        ...TP.MA_MU_TP26,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(84);
      for (const m of TP.MA_MU_TP26) {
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

  it.each(CO)("%s: nét riêng: tuần lộc / cao bồi / chong chóng", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP26) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const T = headTileSize(S);
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      // 82: hai gạc vàng tách nhau nhô trên đỉnh, tai lòng màu chìa hai bên, mõm trắng, mũi đỏ, mắt sẫm
      const tl = mu(S, "82", d);
      const [long, gac] = [cua(tl, "MAIN"), cua(tl, "GOLD")];
      expect(long.length, `${d}: lông`).toBeGreaterThanOrEqual(truoc ? 67 : 80);
      expect(gac.length, `${d}: gạc`).toBeGreaterThanOrEqual(d === "right" ? 10 : 20);
      expect(cao(long) - cao(gac), `${d}: gạc nhô`).toBeGreaterThanOrEqual(2);
      if (d !== "right") {
        for (const h of [-1, 1]) expect(gac.filter((q) => (q[0] + 0.5 - T.ox) * h > 2).length, `${d}: gạc ${h}`).toBeGreaterThanOrEqual(8); // prettier-ignore
        expect(rong(tl.filter((q) => q[1] > day(gac))) - rong(hangX(long, day(long))), `${d}: tai chìa`).toBeGreaterThanOrEqual(6); // prettier-ignore
      }
      if (truoc) {
        const mom = cua(tl, "WHITE");
        expect(mom.length, `${d}: mõm`).toBeGreaterThanOrEqual(7);
        expect(cua(tl, "GRIP").length, `${d}: mắt`).toBe(d === "right" ? 1 : 2);
        expect(cua(tl, "SUB").filter((q) => q[1] > cao(mom)).length, `${d}: mũi đỏ`).toBeGreaterThanOrEqual(4); // prettier-ignore
        if (d === "right")
          expect(tb(mom, 0) + 0.5 - T.ox, `${d}: mõm phía trước`).toBeGreaterThan(4);
      } else expect(cua(tl, "WHITE").length, `${d}: chóp đuôi`).toBeGreaterThanOrEqual(8);
      // 83: vành rộng hơn chóp nhiều, hai đầu vành uốn lên, đai màu phụ, sao vàng chỉ ở phía trước
      const cb = mu(S, "83", d);
      const [da, dai83] = [cua(cb, "MAIN"), cua(cb, "SUB")];
      const chop = cb.filter((q) => q[1] < cao(dai83));
      expect(rong(cb) - rong(chop), `${d}: vành rộng`).toBeGreaterThanOrEqual(10);
      expect(dai83.length, `${d}: đai`).toBeGreaterThanOrEqual(truoc ? 15 : 20);
      for (const h of [-1, 1]) {
        const mep = Math.max(...cb.map((q) => q[0] * h)) * h;
        const dau = cb.filter((q) => (q[0] - mep) * h > -3);
        expect(day(da) - cao(dau), `${d}: vành uốn ${h}`).toBeGreaterThanOrEqual(3);
      }
      if (truoc) expect(cua(cb, "GOLD").length, `${d}: sao`).toBeGreaterThanOrEqual(6);
      else expect(cua(cb, "GOLD"), `${d}: sao`).toHaveLength(0);
      if (d !== "right") expect(da.filter((q) => q[2] === dai("MAIN")[3] && q[1] > cao(da) && q[1] <= cao(da) + 3 && Math.abs(q[0] + 0.5 - T.ox) < 3).length, `${d}: nếp lõm`).toBeGreaterThanOrEqual(3); // prettier-ignore
      // 84: múi hai màu, vành trắng, cánh trái màu phụ và cánh phải trắng vượt trên chóp, trục vàng
      const cc = mu(S, "84", d);
      const vom = cao(cua(cc, "MAIN"));
      const canh = cc.filter((q) => q[1] < vom);
      expect(tb(cua(canh, "WHITE"), 0) - tb(cua(canh, "SUB"), 0), `${d}: hai cánh`).toBeGreaterThan(
        4,
      );
      for (const r of ["SUB", "WHITE"]) expect(cua(canh, r).length, `${d}: cánh ${r}`).toBeGreaterThanOrEqual(10); // prettier-ignore
      expect(cua(cc, "GOLD").length, `${d}: trục`).toBeGreaterThanOrEqual(d === "down" ? 4 : 2);
      const vanhT = cua(cc, "WHITE").filter((q) => q[1] > vom);
      expect(vanhT.length, `${d}: vành trắng`).toBeGreaterThanOrEqual(22);
      const mu84 = cua(cc, "SUB").filter((q) => q[1] >= vom);
      expect(mu84.length, `${d}: múi`).toBeGreaterThanOrEqual(7);
      expect(hangX(mu84, cao(vanhT) - 1).filter((q, _k, a) => !a.some((r) => r[0] === q[0] - 1)).length, `${d}: số múi`).toBeGreaterThanOrEqual(2); // prettier-ignore
    }
  });
});

describe("áo choàng 53-54", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới hai mươi lăm",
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
          ...MA_CHOANG_TP24,
          ...MA_CHOANG_TP25,
          ...TP.MA_CHOANG_TP26,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(49);
          for (const p of ds.slice(47))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(47))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP26) {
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
      for (const m of TP.MA_MU_TP26) {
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

  it.each(CO)(
    "%s: góc chéo trước: mũi tuần lộc, sao mũ cao bồi, hạt mũ chong chóng dời về phía quay",
    (_i, S) => {
      // mũ 84 chỉ xét hạt vàng trên vành: trục quạt cũng vàng nhưng đứng giữa đỉnh, không dời
      const tbx = (m: string, d: string, r: string) => {
        const p = cua(diem(muTile(S, d, m).paint()), r);
        return tb(m === "84" ? p.filter((q) => q[1] === day(p)) : p, 0);
      };
      for (const [m, r] of [["82", "WHITE"], ["83", "GOLD"], ["84", "GOLD"]] as const) expect(tbx(m, "down_right", r), m).toBeGreaterThan(tbx(m, "down", r) + 0.9); // prettier-ignore
    },
  );

  it.each(CO)("%s: nét riêng: mặt thỏ / mặt trời cười", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      const cum = (p: Diem[]) => p.filter((q, i) => !i || q[0] > p[i - 1]![0] + 1).length;
      // 53: hai tai dài lòng hồng tách nhau, hai mắt sẫm, má hồng, mũi hồng giữa hai mắt, miệng sẫm
      const th = ch(53);
      const [tr, ho, sm] = [cua(th, "WHITE"), cua(th, "SUB"), cua(th, "GRIP")];
      const xt = tb(tr, 0);
      const ym = cao(sm);
      expect(tr.length, `${g} lông thỏ`).toBeGreaterThanOrEqual(108);
      const tai = th.filter((q) => q[1] < ym - 2);
      expect(tai.filter((q) => [tr, ho].some((k) => k.includes(q)) && Math.abs(q[0] - xt) < 1.5), `${g} hai tai tách`).toHaveLength(0); // prettier-ignore
      for (const h of [-1, 1]) {
        const ben = (p: Diem[]) => p.filter((q) => (q[0] - xt) * h > 1.4);
        expect(new Set(ben(tr).filter((q) => q[1] < ym - 2).map((q) => q[1])).size, `${g} tai dài ${h}`).toBeGreaterThanOrEqual(5); // prettier-ignore
        expect(ben(ho).filter((q) => q[1] < ym).length, `${g} lòng tai ${h}`).toBeGreaterThanOrEqual(7); // prettier-ignore
        expect(ben(ho).filter((q) => q[1] > ym).length, `${g} má ${h}`).toBeGreaterThanOrEqual(2);
        expect(sm.filter((q) => (q[0] - xt) * h > 3).length, `${g} mắt thỏ ${h}`).toBe(2);
      }
      expect(sm.filter((q) => Math.abs(q[0] - xt) < 3).length, `${g} miệng`).toBeGreaterThanOrEqual(
        4,
      );
      expect(ho.filter((q) => q[1] > ym && Math.abs(q[0] - xt) < 2).length, `${g} mũi`).toBe(2);
      // 54: đĩa vàng có tia rời bốn phía, hai mắt, má đỏ hai bên, miệng cười cong lên hai khoé
      const mt = ch(54);
      const [vg, ma, nt] = [cua(mt, "GOLD"), cua(mt, "SUB"), cua(mt, "GRIP")];
      expect(vg.length, `${g} mặt trời`).toBeGreaterThanOrEqual(80);
      const [xg, yg] = [tb(nt, 0), day(ma)];
      expect(cum(hang(vg, yg)), `${g} tia ngang`).toBe(3);
      expect(hang(vg, cao(vg)), `${g} tia đứng`).toHaveLength(2);
      expect(cum(hang(vg, cao(vg) + 1)), `${g} tia chéo`).toBe(3);
      for (const h of [-1, 1]) {
        expect(ma.filter((q) => (q[0] - xg) * h > 3).length, `${g} má đỏ ${h}`).toBe(1);
        expect(nt.filter((q) => (q[0] - xg) * h > 1 && q[1] <= yg).length, `${g} mắt ${h}`).toBe(2);
      }
      const cuoi = nt.filter((q) => q[1] > yg);
      expect(hang(cuoi, day(cuoi)).length, `${g} miệng`).toBeGreaterThanOrEqual(4);
      expect(rongX(hang(cuoi, cao(cuoi))), `${g} khoé cong lên`).toBeGreaterThan(rongX(hang(cuoi, day(cuoi)))); // prettier-ignore
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-26-"));
    try {
      writeTrangPhuc26(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-26/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc26TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc26() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-119", "YP-120", "YP-121", "YP-122", "MU-82", "MU-83", "MU-84", "AC-53", "AC-54",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-26.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
