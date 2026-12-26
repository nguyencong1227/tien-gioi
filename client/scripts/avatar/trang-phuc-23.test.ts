// Trang phục đợt hai mươi ba (QUYET_DINH_M3 mục 100.4, #2831): y phục 107-110, mũ 73-75, áo choàng 47-48.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc23 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc23, writeTrangPhuc23TuLam } from "./the-trang-phuc-23.mjs";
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
import * as TP from "./trang-phuc-23.mjs";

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
  ["outfit", TP.OUTFITS_TP23, TP.OUTFITS_TP23_MAU, [107, 108, 109, 110], [...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP23, TP.MU_TP23_MAU, [73, 74, 75], [...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP23, TP.CHOANG_TP23_MAU, [47, 48], [...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 107-110", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP23];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP23[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [107, 108, 109, 110]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: hươu cao cổ / chuồn chuồn / tỳ bà / bí ngô", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 5 && Math.abs(q[0] - K.hipC.x) < 9); // prettier-ignore
        const hep = d === "right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const x0 = Math.round(K.hipC.x);
        // 107: đốm nâu trên lông vàng, cổ hẹp vươn cao, thân rộng, bốn chân tách nhau, đầu chìa sang trái
        const con = (m: number) =>
          vay(m).filter((q) => q[1] < S.ground - 1 && Math.abs(q[0] - x0) <= 6);
        const huou = cua(con(107), "GOLD");
        const dom = cua(con(107), "GRIP");
        const he = day(huou);
        const hang = (p: Diem[], y: number) =>
          p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
        expect(huou.length, `${nhan}: lông`).toBeGreaterThanOrEqual(44);
        expect(dom.length, `${nhan}: đốm`).toBeGreaterThanOrEqual(13);
        const chan = hang(huou, he);
        expect(chan.filter((q, i) => !i || q[0] > chan[i - 1]![0] + 1).length, `${nhan}: chân`).toBeGreaterThanOrEqual(hep ? 2 : 4); // prettier-ignore
        expect(hang([...huou, ...dom], he - 7).length, `${nhan}: cổ hẹp`).toBeLessThanOrEqual(4);
        expect(hang([...huou, ...dom], he - 4).length, `${nhan}: thân`).toBeGreaterThanOrEqual(7);
        expect(tb(huou.filter((q) => q[1] <= he - 9), 0), `${nhan}: đầu`).toBeLessThan(tb(huou.filter((q) => q[1] >= he - 4), 0) - (hep ? 0.1 : 1)); // prettier-ignore
        // 108: hai cặp cánh trắng mảnh hở một hàng, thân vàng dài quá cánh, hai mắt to sẫm trên đầu
        const cc = con(108);
        const [canh, than, mat8] = [cua(cc, "WHITE"), cua(cc, "GOLD"), cua(cc, "GRIP").filter((q) => q[1] <= cao(cua(cc, "GOLD")))]; // prettier-ignore
        for (const h of [-1, 1]) {
          expect(canh.filter((q) => (q[0] - x0) * h > 1).length, `${nhan}: cánh ${h}`).toBeGreaterThanOrEqual(hep ? 4 : 13); // prettier-ignore
          if (!hep) expect(mat8.filter((q) => (q[0] - x0) * h > 0).length, `${nhan}: mắt ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
        }
        const yCanh = [...new Set(canh.map((q) => q[1]))];
        expect(day(canh) - cao(canh) + 1 - yCanh.length, `${nhan}: khe giữa hai cặp cánh`).toBe(1);
        expect(than.filter((q) => q[1] > day(canh)).length, `${nhan}: đuôi`).toBeGreaterThanOrEqual(
          4,
        );
        // 109: cần đàn sẫm ở trên, thùng gỗ rộng dần xuống dưới, hai dây trắng, ngựa đàn vàng
        const dan = con(109);
        const dayD = cua(dan, "WHITE");
        expect(new Set(dayD.map((q) => q[0])).size, `${nhan}: dây`).toBe(2);
        expect(dayD.length, `${nhan}: dây dài`).toBeGreaterThanOrEqual(14);
        const go = cua(dan, "SUB").filter((q) => q[1] >= cao(dayD));
        expect(hang(go, cao(dayD) + 6).length, `${nhan}: thùng loe`).toBeGreaterThan(hang(go, cao(dayD) + 1).length + (hep ? 0 : 1)); // prettier-ignore
        expect(cua(dan, "GRIP").filter((q) => q[1] < cao(dayD)).length, `${nhan}: cần`).toBeGreaterThanOrEqual(5); // prettier-ignore
        expect(cua(dan, "GOLD").filter((q) => q[1] > day(dayD)).length, `${nhan}: ngựa đàn`).toBeGreaterThanOrEqual(5); // prettier-ignore
        expect(cua(dan, "GOLD").filter((q) => q[1] < cao(dayD)).length, `${nhan}: trục`).toBeGreaterThanOrEqual(1); // prettier-ignore
        // 110: quả cam tròn, hai mắt sáng ở nửa trên, miệng sáng có răng ở nửa dưới, cuống nâu
        const bi = con(110);
        const [vo, sang] = [cua(bi, "SUB"), cua(bi, "GOLD")];
        const mieng = sang.filter((q) => q[1] >= day(sang) - 1);
        const mat = sang.filter((q) => q[1] < day(sang) - 1);
        expect(vo.length, `${nhan}: vỏ`).toBeGreaterThanOrEqual(75);
        expect(mieng.length, `${nhan}: miệng`).toBeGreaterThanOrEqual(12);
        for (const h of [-1, 1]) expect(mat.filter((q) => (q[0] - x0) * h > 0).length, `${nhan}: mắt ${h}`).toBeGreaterThanOrEqual(hep ? 1 : 2); // prettier-ignore
        const rang = hang(mieng, day(sang) - 1);
        expect(rang.filter((q, i) => i && q[0] === rang[i - 1]![0] + 2).length, `${nhan}: răng`).toBeGreaterThanOrEqual(4); // prettier-ignore
        expect(cua(bi, "GRIP").filter((q) => q[1] < cao(mat) - 2).length, `${nhan}: cuống`).toBeGreaterThanOrEqual(4); // prettier-ignore
      }
  });
});

describe("mũ 73-75", () => {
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
        ...TP.MA_MU_TP23,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(75);
      for (const m of TP.MA_MU_TP23) {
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

  it.each(CO)("%s: nét riêng: kỳ lân / cây thông / núi lửa", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP23) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
      // 73: đầu trắng, sừng vàng nhô quá đỉnh, bờm hồng; hai mắt khi thấy mặt
      const lan = mu(S, "73", d);
      const [long, sung, bom] = [cua(lan, "WHITE"), cua(lan, "GOLD"), cua(lan, "SUB")];
      expect(long.length, `${d}: lông trắng`).toBeGreaterThanOrEqual(47);
      expect(sung.length, `${d}: sừng`).toBeGreaterThanOrEqual(5);
      expect(cao(sung), `${d}: sừng cao`).toBeLessThan(cao(bom));
      expect(bom.length, `${d}: bờm`).toBeGreaterThanOrEqual(d.startsWith("up") ? 51 : 20);
      const matL = lan.filter((q) => q[2] === dai("GRIP")[3] && q[1] > cao(long) + 3);
      expect(matL.length >= 2, `${d}: mắt`).toBe(!d.startsWith("up"));
      // 74: hai tầng: dưới mép tầng trên có một hàng bóng sẫm; tuyết, quả châu, sao ở chóp
      const cay = mu(S, "74", d);
      const [la, sao] = [cua(cay, "MAIN", "WHITE"), cua(cay, "GOLD")];
      expect(cua(cay, "WHITE").length, `${d}: tuyết`).toBeGreaterThanOrEqual(13);
      expect(sao.filter((q) => q[1] <= cao(sao) + 3).length, `${d}: sao`).toBeGreaterThanOrEqual(
        11,
      );
      expect(cao(sao), d).toBeLessThan(cao(la));
      expect(cua(cay, "SUB").length, `${d}: châu đỏ`).toBeGreaterThanOrEqual(4);
      const bongT = cay.filter((q) => q[2] === dai("MAIN")[3]);
      // bỏ hai hàng cuối: hàng đáy mũ vốn có viền sẫm
      const mepT = bongT.filter((q) => q[1] < day(cay) - 1).map((q) => be(bongT, q[1]));
      expect(Math.max(...mepT), `${d}: bóng giữa hai tầng`).toBeGreaterThanOrEqual(8);
      // 75: miệng sáng vàng, khói trắng phía trên, dòng dung nham trên sườn đá
      const nui = mu(S, "75", d);
      const [khoi, lua, da] = [cua(nui, "WHITE"), cua(nui, "SUB"), cua(nui, "MAIN")];
      expect(khoi.length, `${d}: khói`).toBeGreaterThanOrEqual(15);
      expect(tb(khoi), d).toBeLessThan(cao(lua));
      expect(lua.length, `${d}: dung nham`).toBeGreaterThanOrEqual(8);
      expect(new Set(lua.map((q) => q[0])).size, `${d}: các dòng`).toBeGreaterThanOrEqual(3);
      expect(da.length, `${d}: đá`).toBeGreaterThanOrEqual(39);
      expect(da.length, `${d}: đá nhiều hơn hẳn lửa`).toBeGreaterThan(lua.length * 4);
      expect(cua(nui, "GOLD").length, `${d}: miệng`).toBeGreaterThanOrEqual(14);
    }
  });
});

describe("áo choàng 47-48", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới hai mươi hai",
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
          ...TP.MA_CHOANG_TP23,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(43);
          for (const p of ds.slice(41))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(41))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP23) {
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

  it.each(CO)("%s: góc chéo trước: sừng, sao, dung nham dời về phía quay", (_i, S) => {
    // sừng vàng của kỳ lân, sao vàng trên cây thông, dòng dung nham trên sườn núi
    const giua = (m: string, d: string, r: string) => {
      const p = cua(diem(muTile(S, d, m).paint()), r);
      const y0 = Math.min(...p.map((q) => q[1]));
      return tb(m === "75" ? p : p.filter((q) => q[1] < y0 + 3), 0);
    };
    for (const [m, r] of [["73", "GOLD"], ["74", "GOLD"], ["75", "SUB"]] as const) expect(giua(m, "down_right", r), m).toBeGreaterThan(giua(m, "down", r) + 0.9); // prettier-ignore
  });

  it.each(CO)("%s: nét riêng: nơ lụa / mây sét", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 47: hai quai nơ phồng hai bên có đốm sáng, thắt ở giữa, hai đuôi tách nhau, chót vàng
      const no = ch(47);
      const [lua, bong] = [cua(no, "SUB", "WHITE"), cua(no, "WHITE")];
      const x1 = Math.round(tb(lua, 0));
      const y1 = cao(bong);
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      expect(lua.length, `${g} lụa`).toBeGreaterThanOrEqual(131);
      for (const h of [-1, 1]) expect(bong.filter((q) => (q[0] - x1) * h > 2).length, `${g} bóng ${h}`).toBeGreaterThanOrEqual(5); // prettier-ignore
      const duoiNo = hang(lua, y1 + 8);
      expect(
        duoiNo.some((q, i) => i && q[0] > duoiNo[i - 1]![0] + 2),
        `${g} hai đuôi`,
      ).toBe(true);
      expect(hang(lua, y1 + 1).length, `${g} quai rộng`).toBeGreaterThan(duoiNo.length + 4);
      expect(cua(no, "GOLD").length, `${g} chót`).toBeGreaterThanOrEqual(2);
      // 48: mây trắng ở trên, tia sét vàng gãy khúc bên dưới, hai tia nhỏ hai bên
      const set = ch(48);
      const [may, tia] = [cua(set, "WHITE", "SUB"), cua(set, "GOLD")];
      expect(may.length, `${g} mây`).toBeGreaterThanOrEqual(62);
      expect(tb(may), g).toBeLessThan(cao(tia));
      const xm = tb(may, 0);
      for (const h of [-1, 1]) expect(tia.filter((q) => (q[0] - xm) * h > 4).length, `${g} tia nhỏ ${h}`).toBeGreaterThanOrEqual(5); // prettier-ignore
      const lon = tia.filter((q) => Math.abs(q[0] - xm) <= 4);
      expect(lon.length, `${g} tia lớn`).toBeGreaterThanOrEqual(30);
      expect(tb(lon.filter((q) => q[1] < cao(tia) + 2), 0), `${g} sét chéo`).toBeGreaterThan(tb(lon.filter((q) => q[1] > day(tia) - 2), 0) + 1); // prettier-ignore
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-23-"));
    try {
      writeTrangPhuc23(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-23/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc23TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc23() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-107", "YP-108", "YP-109", "YP-110", "MU-73", "MU-74", "MU-75", "AC-47", "AC-48",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-23.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
