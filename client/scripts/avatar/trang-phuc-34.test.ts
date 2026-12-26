// Trang phục đợt ba mươi tư (QUYET_DINH_M3 mục 100.4, #2831): y phục 151-154, mũ 106-108, áo choàng 69-70.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc34 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc34, writeTrangPhuc34TuLam } from "./the-trang-phuc-34.mjs";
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
import { MA_CHOANG_TP26, MA_MU_TP26, MA_OUTFIT_TP26 } from "./trang-phuc-26.mjs";
import { MA_CHOANG_TP27, MA_MU_TP27, MA_OUTFIT_TP27 } from "./trang-phuc-27.mjs";
import { MA_CHOANG_TP28, MA_MU_TP28, MA_OUTFIT_TP28 } from "./trang-phuc-28.mjs";
import { MA_CHOANG_TP29, MA_MU_TP29, MA_OUTFIT_TP29 } from "./trang-phuc-29.mjs";
import { MA_CHOANG_TP30, MA_MU_TP30, MA_OUTFIT_TP30 } from "./trang-phuc-30.mjs";
import { MA_CHOANG_TP31, MA_MU_TP31, MA_OUTFIT_TP31 } from "./trang-phuc-31.mjs";
import { MA_CHOANG_TP32, MA_MU_TP32, MA_OUTFIT_TP32 } from "./trang-phuc-32.mjs";
import { MA_CHOANG_TP33, MA_MU_TP33, MA_OUTFIT_TP33 } from "./trang-phuc-33.mjs";
import * as TP from "./trang-phuc-34.mjs";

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
  ["outfit", TP.OUTFITS_TP34, TP.OUTFITS_TP34_MAU, [151, 152, 153, 154], [...MA_OUTFIT_TP33, ...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP34, TP.MU_TP34_MAU, [106, 107, 108], [...MA_MU_TP33, ...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP34, TP.CHOANG_TP34_MAU, [69, 70], [...MA_CHOANG_TP33, ...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 151-154", () => {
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
          ...MA_OUTFIT_TP26,
          ...MA_OUTFIT_TP27,
          ...MA_OUTFIT_TP28,
          ...MA_OUTFIT_TP29,
          ...MA_OUTFIT_TP30,
          ...MA_OUTFIT_TP31,
          ...MA_OUTFIT_TP32,
          ...MA_OUTFIT_TP33,
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP34];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP34[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [151, 152, 153, 154]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: khủng long con / bọ hung / lát cam / con lười", (_i, S) => {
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

        const sac = (p: Diem[], r: string, i: number) => p.filter((q) => q[2] === dai(r)[i]);
        const h_ = d === "right" ? 1 : -1;
        const vt = (m: number, r: string) =>
          cua(
            con(m).filter((q) => q[1] > S.ground - 15),
            r,
          );
        const doan = (p: Diem[], y: number) =>
          hang(p, y).filter((q, i, a) => !i || q[0] - a[i - 1]![0] > 1).length;
        // 151: khủng long nhìn nghiêng quay theo hướng đi: ba răng trắng phía mõm, bụng trắng, gai vàng dọc lưng, đuôi kéo ra sau
        const [kl, gai, tr] = [vt(151, "SUB"), vt(151, "GOLD"), vt(151, "WHITE")];
        expect(kl.length, `${nhan}: khủng long`).toBeGreaterThanOrEqual(hep ? 67 : 80);
        const rang = hang(tr, cao(tr));
        expect(rang.length, `${nhan}: răng`).toBe(3);
        const bung = tr.filter((q) => q[1] > cao(tr) + 1);
        expect(bung.length, `${nhan}: bụng khủng long`).toBeGreaterThanOrEqual(7);
        expect(new Set(gai.map((q) => q[1])).size, `${nhan}: gai lưng`).toBeGreaterThanOrEqual(
          hep ? 2 : 4,
        );
        expect((tb(rang, 0) - tb(gai, 0)) * h_, `${nhan}: răng phía trước gai`).toBeGreaterThan(2);
        expect((tb(bung, 0) - tb(gai, 0)) * h_, `${nhan}: gai sau lưng`).toBeGreaterThan(2);
        if (!hep)
          expect(
            cua(con(151), "GRIP").filter((q) => q[1] < cao(tr)).length,
            `${nhan}: mắt khủng long`,
          ).toBe(1);
        expect(
          kl.filter((q) => (x0 - q[0]) * h_ >= 2 && q[1] >= day(bung)).length,
          `${nhan}: đuôi`,
        ).toBeGreaterThanOrEqual(hep ? 16 : 19);
        if (!hep)
          expect(
            doan(
              kl.filter((q) => Math.abs(q[0] - x0) < 5),
              day(bung) + 2,
            ),
            `${nhan}: hai chân`,
          ).toBe(2);
        // 152: sừng chẻ đôi trên trục, ngực và cánh giáp có khe giữa, bốn chấm vàng, chân hai bên
        const [bh, chan, cham] = [vt(152, "SUB"), vt(152, "GRIP"), vt(152, "GOLD")];
        expect(bh.length, `${nhan}: bọ hung`).toBeGreaterThanOrEqual(70);
        const co = (p: Diem[], x: number, y: number) => p.some((q) => q[0] === x && q[1] === y);
        const bh_ = cua(con(152), "SUB");
        const ySung = Math.min(
          ...bh_.filter((q) => q[0] === x0 && q[1] > S.ground - 15).map((q) => q[1]),
        );
        if (!hep)
          for (const h of [-1, 1])
            for (const n of [1, 2])
              expect(co(bh_, x0 + h * n, ySung - n), `${nhan}: nhánh sừng ${h} ${n}`).toBe(true);
        if (!hep) expect(co(bh_, x0, ySung - 1), `${nhan}: sừng chẻ`).toBe(false);
        expect(cham.length, `${nhan}: chấm cánh`).toBe(4);
        const yN = [...new Set(chan.map((q) => q[1]))].find((y) => hang(chan, y).length >= 7)!;
        expect(yN, `${nhan}: ngấn ngực`).toBeLessThan(cao(cham));
        for (const h of [-1, 1]) {
          expect(cham.filter((q) => (q[0] - x0) * h > 0).length, `${nhan}: chấm ${h}`).toBe(2);
          expect(
            chan.filter((q) => (q[0] - x0) * h >= 4 && q[1] !== yN).length,
            `${nhan}: chân ${h}`,
          ).toBeGreaterThanOrEqual(hep ? 0 : 6);
        }
        for (let y = yN + 1; y <= day(cham) + 1; y++)
          expect(hang(bh, y).find((q) => q[0] === x0)?.[2], `${nhan}: khe cánh ${y}`).toBe(
            dai("SUB")[2],
          );
        // 153: vỏ màu phụ bọc vành cùi trắng, nan trắng tỏa từ tâm chia múi cam
        const [cam, cui] = [
          cua(con(153), "SUB").filter((q) => q[1] > S.ground - 15),
          cua(con(153), "WHITE").filter((q) => q[1] > S.ground - 15),
        ];
        expect(cam.length, `${nhan}: múi cam`).toBeGreaterThanOrEqual(hep ? 66 : 91);
        expect(cui.length, `${nhan}: cùi`).toBeGreaterThanOrEqual(hep ? 45 : 55);
        const yT = (cao(cui) + day(cui)) / 2;
        for (const x of [-1, 0, 1]) expect(co(cui, x0 + x, yT), `${nhan}: tâm cam ${x}`).toBe(true);
        for (const y of [cao(cui) - 1, day(cui) + 1])
          expect(co(cam, x0, y), `${nhan}: vỏ cam ${y}`).toBe(true);
        if (!hep) {
          expect(doan(cui, yT), `${nhan}: nan ngang`).toBe(3);
          for (const h of [-1, 1]) expect(doan(cui, yT + h), `${nhan}: nan chéo ${h}`).toBe(5);
          expect(hang(cui, yT).at(-1)![0] - hang(cui, yT)[0]![0], `${nhan}: lát cam tròn`).toBe(
            day(cui) - cao(cui),
          );
        }
        // 154: cành gỗ vắt ngang phía trên, hai tay vòng qua cành, mặt trắng có hai quầng mắt và mũi, bụng sẫm hơn lông
        const [lu, mat] = [vt(154, "SUB"), vt(154, "WHITE")];
        const nauD = cua(con(154), "GRIP").filter((q) => q[1] > S.ground - 16);
        const nhanh = sac(nauD, "GRIP", 1).filter((q) => q[1] < cao(mat) - 1);
        expect(lu.length, `${nhan}: lông lười`).toBeGreaterThanOrEqual(hep ? 50 : 55);
        expect(mat.length, `${nhan}: mặt lười`).toBeGreaterThanOrEqual(hep ? 26 : 27);
        expect(nhanh.length, `${nhan}: cành lười`).toBeGreaterThanOrEqual(hep ? 3 : 9);
        // quầng nâu kéo xếch ra ngoài và xuống dưới, mắt sẫm nằm TRONG quầng: mắt đen trần trên mặt trắng thì thành đầu lâu (M, N góp ý ở #3269)
        const quang = sac(nauD, "GRIP", 1).filter((q) => q[1] >= cao(mat) && q[1] <= day(mat));
        const net = sac(nauD, "GRIP", 3).filter((q) => q[1] >= cao(mat) && q[1] <= day(mat));
        // vạt hẹp cắt ngang quầng mắt nên mép có thêm vài điểm viền cùng sắc
        if (hep) expect(net.length, `${nhan}: mắt, mũi và miệng`).toBeGreaterThanOrEqual(7);
        else expect(net.length, `${nhan}: mắt, mũi và miệng`).toBe(7);
        const xM = tb(net, 0);
        for (const h of [-1, 1]) {
          const nua = quang.filter((q) => (q[0] - xM) * h > 0.5);
          expect(nua.length, `${nhan}: quầng mắt ${h}`).toBeGreaterThanOrEqual(hep ? 3 : 6);
          if (hep) continue;
          const xa = (y: number) => Math.max(...hang(nua, y).map((q) => (q[0] - xM) * h));
          expect(xa(day(nua)), `${nhan}: quầng xếch ${h}`).toBeGreaterThan(xa(cao(nua)));
          const mt = net.filter((q) => (q[0] - xM) * h > 1.5);
          expect(mt.length, `${nhan}: một mắt ${h}`).toBe(1);
          expect(day(nua), `${nhan}: quầng kéo xuống dưới mắt ${h}`).toBe(mt[0]![1] + 1);
          for (const n of [-1, 1]) expect(co(nua, mt[0]![0] + n, mt[0]![1]), `${nhan}: mắt trong quầng ${h} ${n}`).toBe(true); // prettier-ignore
        }
        for (const h of hep ? [-1] : [-1, 1])
          expect(
            lu.filter((q) => (q[0] - x0) * h >= 3 && q[1] >= day(nhanh) - 1 && q[1] <= day(nhanh))
              .length,
            `${nhan}: tay vắt cành ${h}`,
          ).toBeGreaterThanOrEqual(1);
        expect(
          sac(lu, "SUB", 2).filter((q) => q[1] > day(mat)).length,
          `${nhan}: bụng lười`,
        ).toBeGreaterThanOrEqual(hep ? 3 : 5);
      }
  });
});

describe("mũ 106-108", () => {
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
        ...MA_MU_TP26,
        ...MA_MU_TP27,
        ...MA_MU_TP28,
        ...MA_MU_TP29,
        ...MA_MU_TP30,
        ...MA_MU_TP31,
        ...MA_MU_TP32,
        ...MA_MU_TP33,
        ...TP.MA_MU_TP34,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(108);
      for (const m of TP.MA_MU_TP34) {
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

  it.each(CO)("%s: nét riêng: lều trại / thùng gỗ / đôi anh đào", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP34) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const T = headTileSize(S);
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      // 106: lều loe dần xuống diềm màu phụ, hai sọc nhạt, cờ trên chóp bay về một bên; nhìn trước có cửa tối loe xuống, sau lưng thì kín
      const leu = mu(S, "106", d);
      const [vaiL, phu, cua_] = ["MAIN", "SUB", "GRIP"].map((r) => cua(leu, r));
      expect(vaiL!.length, `${d}: vải lều`).toBeGreaterThanOrEqual(d === "right" ? 21 : 25);
      const [co, diem_] = [
        phu!.filter((q) => q[1] < cao(vaiL!)),
        phu!.filter((q) => q[1] > cao(vaiL!)),
      ];
      expect(co.length, `${d}: cờ`).toBeGreaterThanOrEqual(6);
      expect(
        (tb(co, 0) + 0.5 - T.ox) * (truoc ? 1 : -1),
        `${d}: cờ bay về một bên`,
      ).toBeGreaterThan(0.5);
      expect(diem_.length, `${d}: diềm`).toBeGreaterThanOrEqual(d === "right" ? 26 : 28);
      expect(cao(diem_), `${d}: diềm dưới vải`).toBeGreaterThan(day(vaiL!));
      expect(rong(hangX(vaiL!, day(vaiL!))), `${d}: lều loe`).toBeGreaterThan(
        rong(hangX(vaiL!, cao(vaiL!) + 1)) + 4,
      );
      expect(rong(diem_), `${d}: diềm chìa`).toBeGreaterThan(rong(vaiL!) + 2);
      expect(
        vaiL!.filter((q) => q[2] === dai("MAIN")[2]).length,
        `${d}: sọc lều`,
      ).toBeGreaterThanOrEqual(d === "right" ? 7 : 6);
      if (!truoc) expect(cua_!.length, `${d}: sau lưng không có cửa`).toBe(0);
      else {
        expect(cua_!.length, `${d}: cửa lều`).toBeGreaterThanOrEqual(12);
        expect(day(cua_!), `${d}: cửa mở tới mép`).toBe(day(leu));
        expect(rong(hangX(cua_!, day(cua_!))), `${d}: cửa loe`).toBeGreaterThan(
          rong(hangX(cua_!, cao(cua_!))),
        );
      }
      // 107: thân phình giữa, hai đai màu phụ cách xa nhau, thớ gỗ dọc; trước có vòi rót nhỏ giọt, sau chỉ có mắt gỗ
      const thung = mu(S, "107", d);
      const [go, dai_, voi] = ["MAIN", "SUB", "GRIP"].map((r) => cua(thung, r));
      expect(go!.length, `${d}: thân thùng`).toBeGreaterThanOrEqual(83);
      const beX = [...new Set(thung.map((q) => q[1]))].map((y) => rong(hangX(thung, y)));
      expect(
        beX.filter((n) => n === Math.max(...beX)).length,
        `${d}: thùng không có hàng lẻ thò ra`,
      ).toBeGreaterThanOrEqual(2);
      const yD = [...new Set(dai_!.map((q) => q[1]))]
        .filter((y) => hangX(dai_!, y).length >= 10)
        .sort((a, b) => a - b);
      expect(yD.length, `${d}: hai đai`).toBe(2);
      expect(yD[1]! - yD[0]!, `${d}: đai cách nhau`).toBeGreaterThanOrEqual(4);
      expect(cao(go!), `${d}: miệng thùng trên đai`).toBeLessThan(yD[0]!);
      expect(rong(hangX(go!, yD[0]! + 2)), `${d}: thùng phình`).toBeGreaterThan(
        rong(hangX(go!, cao(go!))) + 1,
      );
      expect(rong(hangX(go!, yD[0]! + 2)), `${d}: thùng thắt đáy`).toBeGreaterThan(
        rong(hangX(go!, day(go!))) + 1,
      );
      expect(voi!.length, `${d}: vòi rót / mắt gỗ`).toBe(truoc ? 3 : 2);
      const giot = dai_!.filter((q) => !yD.includes(q[1]));
      expect(giot.length, `${d}: giọt`).toBe(truoc ? 1 : 0);
      if (truoc) expect(giot[0]![1], `${d}: giọt dưới vòi`).toBe(day(voi!));
      const tho = new Set(
        go!.filter((q) => q[1] === yD[0]! + 2 && q[2] === dai("MAIN")[2]).map((q) => q[0]),
      );
      expect(tho.size, `${d}: thớ gỗ`).toBeGreaterThanOrEqual(1);
      // 108: hai quả tách nhau ở vai, mỗi quả một vệt sáng ba điểm; hai cuống chụm trên đỉnh, lá màu phụ một bên
      const dao = mu(S, "108", d);
      const [qua, la, cuong] = ["MAIN", "SUB", "GRIP"].map((r) => cua(dao, r));
      const doanX = (p: Diem[], y: number) =>
        hangX(p, y)
          .map((q) => q[0])
          .sort((a, b) => a - b)
          .filter((x, i, a) => !i || x - a[i - 1]! > 1).length;
      expect(qua!.length, `${d}: anh đào`).toBeGreaterThanOrEqual(d === "right" ? 83 : 84);
      expect(la!.length, `${d}: lá anh đào`).toBeGreaterThanOrEqual(11);
      expect(
        la!.some((q) => q[2] !== dai("SUB")[3]),
        `${d}: lá lộ màu`,
      ).toBe(true);
      expect(doanX(qua!, cao(qua!)), `${d}: hai quả tách`).toBe(2);
      const sang = cua(dao, "WHITE");
      expect(sang.length, `${d}: vệt sáng`).toBe(6);
      expect(doanX(sang, cao(sang)), `${d}: mỗi quả một vệt`).toBe(2);
      expect(doanX(cuong!, cao(cuong!)), `${d}: cuống chụm`).toBe(1);
      expect(doanX(cuong!, cao(qua!) - 1), `${d}: cuống tách`).toBe(2);
      expect(tb(la!, 0), `${d}: lá một bên`).toBeGreaterThan(tb(hangX(cuong!, cao(cuong!)), 0) + 1);
    }
  });
});

describe("áo choàng 69-70", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới ba mươi ba",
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
          ...MA_CHOANG_TP26,
          ...MA_CHOANG_TP27,
          ...MA_CHOANG_TP28,
          ...MA_CHOANG_TP29,
          ...MA_CHOANG_TP30,
          ...MA_CHOANG_TP31,
          ...MA_CHOANG_TP32,
          ...MA_CHOANG_TP33,
          ...TP.MA_CHOANG_TP34,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(65);
          for (const p of ds.slice(63))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(63))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP34) {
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
      for (const m of TP.MA_MU_TP34) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, cửa lều, vòi rót và vệt sáng dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      const boCo = (m: string, p: Diem[]) => {
        const y0 = Math.min(...cua(p, "MAIN").map((q) => q[1]));
        return m === "106" ? p.filter((q) => q[1] > y0) : p;
      };
      for (const m of ["106", "107", "108"])
        for (const [d, g] of [
          ["down_right", "down"],
          ["up_right", "up"],
        ] as const) {
          // cờ 106 dời theo góc nên được thò ra: chỉ xét phần dưới hàng chân cờ
          const [p, q] = [boCo(m, o(m, d)), boCo(m, o(m, g))];
          for (const y of new Set(p.map((k) => k[1]))) {
            const [a, b] = [p, q].map((k) => k.filter((n) => n[1] === y).map((n) => n[0]));
            expect(Math.min(...a!), `${m} ${d} hàng ${y}`).toBeGreaterThanOrEqual(Math.min(...b!));
            expect(Math.max(...a!), `${m} ${d} hàng ${y}`).toBeLessThanOrEqual(Math.max(...b!));
          }
        }
      // cửa lều, vòi rót, vệt sáng không đè lên viền: điểm ngoài cùng mỗi hàng luôn là sắc viền (cờ lều mảnh hai hàng nên không viền)
      const vien = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].map((r) => dai(r)[3]));
      vien.add(dai("GRIP")[1]); // cuống anh đào rộng một điểm, toàn sắc gỗ
      for (const m of ["106", "107", "108"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"]) {
          const p = boCo(m, o(m, d));
          // viền đỉnh liền: điểm trên cùng mỗi cột cũng là sắc viền
          for (const x of new Set(p.map((q) => q[0]))) {
            const tren = p.filter((q) => q[0] === x).sort((a, b) => a[1] - b[1])[0]!;
            // cột ngay dưới chân cờ 106: phần trên là cờ, không phải viền
            if (m === "106" && o(m, d).some((q) => q[0] === x && q[1] === tren[1] - 1)) continue;
            expect(vien.has(tren[2]), `${m} ${d} cột ${x}: viền trên`).toBe(true);
          }
          for (const y of new Set(p.map((q) => q[1]))) {
            const h = p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
            for (const q of [h[0]!, h.at(-1)!])
              expect(vien.has(q[2]), `${m} ${d} (${q[0]},${y}) có viền`).toBe(true);
          }
        }
      const lech = (m: string, d: string, r: string) => tb(cua(o(m, d), r), 0);
      for (const [m, r] of [
        ["106", "GRIP"],
        ["107", "GRIP"],
        ["108", "WHITE"],
      ] as const)
        expect(lech(m, "down_right", r), `${m} chéo trước`).toBeGreaterThan(
          lech(m, "down", r) + 0.5,
        );
      for (const [m, r] of [
        ["107", "GRIP"],
        ["108", "WHITE"],
      ] as const)
        expect(lech(m, "up_right", r), `${m} chéo sau`).toBeLessThan(lech(m, "up", r) - 0.5);
      const xCo = (d: string) =>
        Math.min(
          ...o("106", d)
            .filter((q) => q[1] === 1)
            .map((q) => q[0]),
        );
      expect(xCo("down_right"), "cờ chéo trước").toBe(xCo("down") + 1);
      expect(xCo("up_right"), "cờ chéo sau").toBe(xCo("up") - 1);
      expect(cua(o("106", "up_right"), "GRIP").length, "lều chéo sau không có cửa").toBe(0);
    },
  );

  it.each(CO)("%s: nét riêng: hai rìu bắt chéo / ba thiên đăng", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      const rongH = (p: Diem[], y: number) => hang(p, y).at(-1)![0] - hang(p, y)[0]![0];
      const cum = (p: Diem[]) => {
        const con = new Map(p.map((q) => [`${q[0]},${q[1]}`, q]));
        const ra: Diem[][] = [];
        while (con.size) {
          const q = [[...con.values()][0]!];
          con.delete(`${q[0]![0]},${q[0]![1]}`);
          for (const [x, y] of q)
            for (const n of [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`])
              if (con.has(n)) {
                q.push(con.get(n)!);
                con.delete(n);
              }
          ra.push(q);
        }
        return ra;
      };
      const tach = (p: Diem[], y: number) =>
        hang(p, y).filter((q, i, a) => !i || q[0] - a[i - 1]![0] > 1).length;
      // 69: hai lưỡi trắng quay ra ngoài, hai cán gỗ bắt chéo có dây màu phụ buộc ở chỗ giao
      const riu = ch(69);
      const [luoi, can, day_] = ["WHITE", "GRIP", "SUB"].map((r) => cua(riu, r));
      const xR = tb(can!, 0);
      for (const h of [-1, 1]) {
        const l = luoi!.filter((q) => (q[0] - xR) * h > 0);
        expect(l.length, `${g} lưỡi rìu ${h}`).toBeGreaterThanOrEqual(19);
        for (const [x, y] of l)
          expect(
            can!.every((q) => q[1] !== y || (q[0] - x) * h < 0),
            `${g} lưỡi ngoài cán ${h} (${x},${y})`,
          ).toBe(true);
        const cot = (x: number) => l.filter((q) => q[0] === x).length;
        const xs = l.map((q) => q[0] * h);
        expect(cot(Math.max(...xs) * h), `${g} lưỡi loe ra ngoài ${h}`).toBeGreaterThan(
          cot(Math.min(...xs) * h) + 1,
        );
      }
      for (const h of [-1, 1]) {
        const xN = Math.max(...luoi!.map((q) => (q[0] - xR) * h));
        const mep = luoi!.filter((q) => (q[0] - xR) * h > xN - 0.6);
        expect(
          mep.length > 0 && mep.every((q) => q[2] !== dai("WHITE")[0]),
          `${g} mép lưỡi sậm hơn ${h}`,
        ).toBe(true);
      }
      expect(can!.length, `${g} cán rìu`).toBeGreaterThanOrEqual(48);
      expect(tach(can!, cao(can!)), `${g} hai cán trên`).toBe(2);
      expect(tach(can!, day(can!)), `${g} hai cán dưới`).toBe(2);
      expect(rongH(can!, day(can!)), `${g} cán bắt chéo`).toBeGreaterThan(
        rongH(can!, cao(can!)) + 2,
      );
      const buoc = day_!.filter((q) => Math.abs(q[0] - xR) < 2.5 && q[1] > day(luoi!));
      expect(buoc.length, `${g} dây buộc`).toBeGreaterThanOrEqual(8);
      expect(new Set(buoc.map((q) => q[2])).size, `${g} dây buộc hai sắc`).toBeGreaterThanOrEqual(
        2,
      );
      for (const h of [-1, 1])
        expect(
          day_!.filter((q) => (q[0] - xR) * h > 4 && q[1] >= day(can!)).length,
          `${g} chuôi ${h}`,
        ).toBeGreaterThanOrEqual(2);
      // 70: ba đèn trời, mỗi đèn một ngọn sáng trong ruột vàng, chụp màu phụ ở trên và giỏ gỗ ở dưới; đèn to nhất bay cao nhất
      const td = ch(70);
      const [chup, ruot, lua, gio] = ["SUB", "GOLD", "WHITE", "GRIP"].map((r) => cua(td, r));
      expect(chup!.length, `${g} chụp đèn`).toBeGreaterThanOrEqual(63);
      expect(ruot!.length, `${g} ruột đèn`).toBeGreaterThanOrEqual(31);
      const den = cum([...ruot!, ...lua!]).filter((p) => cua(p, "WHITE").length);
      expect(den.length, `${g} ba đèn`).toBe(3);
      expect(cum(gio!).length, `${g} ba giỏ`).toBe(3);
      for (const p of den) {
        const [xD, y0, y1] = [Math.round(tb(p, 0)), cao(p), day(p)];
        expect(cua(p, "GOLD").length, `${g} ruột quanh lửa ${xD}`).toBeGreaterThan(
          cua(p, "WHITE").length,
        );
        expect(
          chup!.some((q) => Math.abs(q[0] - xD) <= 1 && q[1] === y0 - 1),
          `${g} chụp trên đèn ${xD}`,
        ).toBe(true);
        expect(
          gio!.some((q) => Math.abs(q[0] - xD) <= 1 && q[1] > y1 && q[1] <= y1 + 2),
          `${g} giỏ dưới đèn ${xD}`,
        ).toBe(true);
      }
      const to = den.reduce((a, b) => (b.length > a.length ? b : a));
      expect(cao(to), `${g} đèn to cao nhất`).toBe(cao(den.flat()));
      expect(new Set(den.map(cao)).size, `${g} ba đèn ba độ cao`).toBe(3);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-34-"));
    try {
      writeTrangPhuc34(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-34/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc34TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc34() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-151", "YP-152", "YP-153", "YP-154", "MU-106", "MU-107", "MU-108", "AC-69", "AC-70",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-34.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
