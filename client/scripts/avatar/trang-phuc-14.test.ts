// Trang phục đợt mười bốn (QUYET_DINH_M3 mục 100.4, #2831): y phục 71-74, mũ 46-48, áo choàng 29-30.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc14 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc14, writeTrangPhuc14TuLam } from "./the-trang-phuc-14.mjs";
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
import * as TP from "./trang-phuc-14.mjs";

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
  ["outfit", TP.OUTFITS_TP14, TP.OUTFITS_TP14_MAU, [71, 72, 73, 74], [...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP14, TP.MU_TP14_MAU, [46, 47, 48], [...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP14, TP.CHOANG_TP14_MAU, [29, 30], [...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 71-74", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP14];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP14[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [71, 72, 73, 74]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: lầu các / thỏ trăng / cua / voi", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 5 && Math.abs(q[0] - K.hipC.x) < 9); // prettier-ignore
        const hep = d === "right";
        const hang = (p: Diem[]) => {
          const h = new Map<number, number>();
          for (const q of p) h.set(q[1], (h.get(q[1]) ?? 0) + 1);
          return h;
        };
        // 71: ít nhất hai tầng: hàng mái đỏ rộng, giữa hai mái là vách trắng có cửa sổ vàng; mái dưới không hẹp hơn mái trên
        const lau = vay(71);
        /** Đoạn liền dài nhất ở hàng `y`: hai mút mái cong rời nhau không tính là mái. */
        const lien = (p: Diem[], y: number) => {
          const o = new Set(p.filter((q) => q[1] === y).map((q) => q[0]));
          let [dai, n] = [0, 0];
          for (let x = 0; x < S.W; x++) dai = Math.max(dai, (n = o.has(x) ? n + 1 : 0));
          return dai;
        };
        const chan = day(cua(lau, "WHITE").filter((q) => Math.abs(q[0] - K.hipC.x) < 5));
        const mai = [...hang(cua(lau, "SUB")).keys()].map((y) => [y, lien(cua(lau, "SUB"), y)] as const).filter(([y, n]) => n >= 6 && y < chan).sort((a, b) => a[0] - b[0]); // prettier-ignore
        expect(mai.length, `${nhan}: mái`).toBeGreaterThanOrEqual(hep ? 2 : 3);
        expect(mai.at(-1)![1], nhan).toBeGreaterThanOrEqual(mai[0]![1]);
        const giua = (p: Diem[]) => p.filter((q) => q[1] > mai[0]![0] && q[1] < mai.at(-1)![0]).length; // prettier-ignore
        expect(giua(cua(lau, "WHITE")), `${nhan}: vách`).toBeGreaterThanOrEqual(5);
        expect(giua(cua(lau, "GOLD")), `${nhan}: đèn`).toBeGreaterThanOrEqual(2);
        // 72: mặt thỏ trắng nằm trong trăng vàng, hai mắt cùng hàng, mây màu phụ dưới chân
        const trang = vay(72);
        const [vang, tho, mat] = [cua(trang, "GOLD"), cua(trang, "WHITE"), cua(trang, "GRIP")];
        expect(vang.length, nhan).toBeGreaterThanOrEqual(hep ? 24 : 34);
        expect(tho.length, nhan).toBeGreaterThanOrEqual(24);
        expect(day(vang), nhan).toBeLessThanOrEqual(day(cua(trang, "SUB")));
        expect(mat.length, nhan).toBeGreaterThanOrEqual(1);
        expect(new Set(mat.map((q) => q[1])).size, nhan).toBe(1);
        // tai: phía trên mắt có hàng thỏ tách làm hai mảng
        const tai = [...hang(tho)].filter(([y]) => y < mat[0]![1] - 2).map(([y]) => tho.filter((q) => q[1] === y).map((q) => q[0])); // prettier-ignore
        if (!hep) expect(tai.some((x) => Math.max(...x) - Math.min(...x) + 1 > x.length), `${nhan}: hai tai`).toBe(true); // prettier-ignore
        // 73: cua đỏ trên bãi cát vàng, mắt đen, hai càng vươn cao hơn mắt
        const bien = vay(73);
        const cua73 = cua(bien, "SUB");
        const cat = cua(bien, "GOLD");
        const mat73 = cua(bien, "GRIP");
        expect(cua73.length, nhan).toBeGreaterThanOrEqual(hep ? 35 : 50);
        expect(cat.length, nhan).toBeGreaterThanOrEqual(15);
        expect(tb(cat), nhan).toBeGreaterThan(tb(cua73) + 3);
        expect(mat73.length, nhan).toBeGreaterThanOrEqual(1);
        if (!hep) expect(cua73.filter((q) => q[1] < mat73[0]![1]).length, `${nhan}: càng`).toBeGreaterThanOrEqual(6); // prettier-ignore
        // càng tách khỏi thân, chìa ra hai mép vạt và không cái nào chạm mắt (B: càng cũ chỉ là hai nhú nhỏ)
        if (!hep) for (const s of [-1, 1]) expect(cua73.filter((q) => q[1] < mat73[0]![1] && (q[0] - Math.round(K.hipC.x)) * s >= 4).length, `${nhan}: càng ${s}`).toBeGreaterThanOrEqual(3); // prettier-ignore
        // 74: đầu voi: hàng tai rộng gấp đôi hàng vòi, hai mắt, ngà vàng dưới mắt
        const voi = vay(74);
        const than = cua(voi, "WHITE");
        const mat74 = cua(voi, "GRIP");
        const rong = hang(than);
        expect(mat74.length, nhan).toBeGreaterThanOrEqual(1);
        const taiVoi = rong.get(mat74[0]![1])!;
        expect(taiVoi, nhan).toBeGreaterThanOrEqual(hep ? 6 : 9);
        const voiDuoi = rong.get(day(than) - 2)!; /* trên khúc vòi cuộn */
        expect(voiDuoi, `${nhan}: vòi`).toBeLessThanOrEqual(hep ? taiVoi - 2 : taiVoi / 2);
        expect(day(than) - mat74[0]![1], nhan).toBeGreaterThanOrEqual(8);
        const nga = cua(voi, "GOLD").filter((q) => q[1] > mat74[0]![1]);
        expect(nga.length, `${nhan}: ngà`).toBeGreaterThanOrEqual(hep ? 2 : 3);
      }
  });
});

describe("mũ 46-48", () => {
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
        ...TP.MA_MU_TP14,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(48);
      for (const m of TP.MA_MU_TP14) {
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

  it.each(CO)("%s: nét riêng: ong mật / bánh kem / cú mèo", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP14) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up";
      const T = headTileSize(S);
      const hang = (p: Diem[]) => [...new Set(p.map((q) => q[1]))].map((y) => [y, p.filter((q) => q[1] === y).length] as const).filter(([, n]) => n >= S.headR * 1.4).map(([y]) => y).sort((a, b) => a - b); // prettier-ignore
      // 46: hai sọc sẫm liền suốt thân, giữa hai sọc còn khoảng vàng; cánh trắng chìa ra ngoài thân
      const ong = mu(S, "46", d);
      const soc = hang(cua(ong, "GRIP"));
      expect(soc.length, `${d}: sọc`).toBe(2);
      expect(soc[1]! - soc[0]!, d).toBeGreaterThanOrEqual(3);
      expect(cua(ong, "MAIN").filter((q) => q[1] > soc[0]! && q[1] < soc[1]!).length, d).toBeGreaterThanOrEqual(S.headR * 3); // prettier-ignore
      const canh = cua(ong, "WHITE").map((q) => q[0] + 0.5 - T.ox);
      expect(Math.min(...canh), d).toBeLessThan(-S.headR);
      if (d !== "right") expect(Math.max(...canh), d).toBeGreaterThan(S.headR);
      // 47: từ trên xuống: dâu đỏ, kem trắng, cốt bánh, vạch mứt đỏ ở dưới cùng
      const banh = mu(S, "47", d);
      const [kem, mut] = [cua(banh, "WHITE"), cua(banh, "SUB")];
      expect(cao(mut), d).toBeLessThan(cao(kem));
      expect(day(mut), d).toBeGreaterThan(day(kem));
      expect(hang(mut), `${d}: mứt`).toHaveLength(1);
      expect(hang(kem).length, `${d}: kem`).toBeGreaterThanOrEqual(1);
      expect(cua(banh, "MAIN").length, d).toBeGreaterThanOrEqual(S.headR * 2);
      // 48: hai chỏm tai tách rời ở đỉnh; mắt trắng và mỏ vàng chỉ thấy từ phía trước
      const cu = mu(S, "48", d);
      const dinh = cu.filter((q) => q[1] <= cao(cu) + 1).map((q) => q[0] + 0.5 - T.ox);
      expect(Math.min(...dinh), d).toBeLessThan(0);
      expect(Math.max(...dinh), d).toBeGreaterThan(0);
      expect(
        dinh.filter((x) => Math.abs(x) < 1.5),
        `${d}: hở giữa hai tai`,
      ).toEqual([]);
      expect(cua(cu, "WHITE").length, d).toBeGreaterThanOrEqual(sau ? 0 : 8);
      if (sau) expect(cua(cu, "WHITE", "GOLD", "GRIP"), d).toEqual([]);
      else expect(cua(cu, "GOLD").length, d).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("áo choàng 29-30", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới mười ba",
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
          ...TP.MA_CHOANG_TP14,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(25);
          for (const p of ds.slice(23))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(23))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP14) {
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

  it.each(CO)("%s: góc chéo trước: mặt ong và mặt cú dời về phía quay", (_i, S) => {
    const giua = (m: string, d: string, r: string) => {
      const p = cua(diem(muTile(S, d, m).paint()), r);
      const hang = (y: number) => p.filter((q) => q[1] === y).length;
      return tb(p.filter((q) => hang(q[1]) < S.headR * 1.4 && q[1] > headTileSize(S).oy - S.headR * 1.3), 0); // prettier-ignore
    };
    for (const [m, r] of [
      ["46", "GRIP"],
      ["48", "WHITE"],
    ] as const)
      // prettier-ignore
      expect(giua(m, "down_right", r), m).toBeGreaterThan(giua(m, "down", r) + 0.9);
  });

  it.each(CO)("%s: nét riêng: mặt quỷ / quạt xếp", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const gx = J.shC.x;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 29: mặt đỏ giữa lưng, hai sừng vàng hai bên vượt lên trên mặt, nanh trắng nằm trong miệng sẫm ở nửa dưới
      const quy = ch(29);
      const [mat, vang, nanh, muc] = [cua(quy, "SUB"), cua(quy, "GOLD"), cua(quy, "WHITE"), cua(quy, "GRIP")]; // prettier-ignore
      expect(mat.length, g).toBeGreaterThanOrEqual(70);
      expect(Math.abs(tb(mat, 0) + 0.5 - gx), g).toBeLessThan(1.5);
      const sung = vang.filter((q) => q[1] < cao(mat));
      for (const s of [-1, 1])
        expect(sung.filter((q) => (q[0] + 0.5 - gx) * s > 3).length, `${g} sừng ${s}`).toBeGreaterThanOrEqual(3); // prettier-ignore
      const nanhDuoi = nanh.filter((q) => q[1] > tb(mat));
      expect(nanhDuoi.length, `${g} nanh`).toBeGreaterThanOrEqual(6);
      expect(muc.filter((q) => q[1] > tb(mat)).length, `${g} miệng`).toBeGreaterThanOrEqual(12);
      expect(muc.filter((q) => q[1] < tb(mat)).length, `${g} mày`).toBeGreaterThanOrEqual(8);
      // 30: quạt nửa vòng: chốt vàng ở dưới, giấy trắng rồi vành màu phụ xa dần chốt, viền vàng ngoài cùng, nan chia vành thành nhiều múi
      const quat = ch(30);
      const cy = day(cua(quat, "GOLD"));
      const xa = (p: Diem[]) => p.reduce((a, q) => a + Math.hypot(q[0] + 0.5 - gx, q[1] - cy), 0) / p.length; // prettier-ignore
      const vanh = cua(quat, "SUB");
      const chot = cua(quat, "GOLD").filter((q) => q[1] > cy - 4 && Math.abs(q[0] + 0.5 - gx) < 4);
      expect(chot.length, `${g} chốt`).toBeGreaterThanOrEqual(6);
      expect(vanh.length, `${g} vành`).toBeGreaterThanOrEqual(40);
      expect(xa(cua(quat, "WHITE")), g).toBeLessThan(xa(vanh) - 1);
      expect(cua(quat, "GOLD").filter((q) => q[1] < cao(vanh) + 1).length, `${g} viền`).toBeGreaterThanOrEqual(4); // prettier-ignore
      const o = new Set(vanh.map((q) => `${q[0]},${q[1]}`));
      const y = cao(vanh) + 3;
      let mui = 0;
      for (let x = 0; x < S.W; x++) if (o.has(`${x},${y}`) && !o.has(`${x - 1},${y}`)) mui++;
      expect(mui, `${g} nan`).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-14-"));
    try {
      writeTrangPhuc14(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-14/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc14TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc14() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-71", "YP-72", "YP-73", "YP-74", "MU-46", "MU-47", "MU-48", "AC-29", "AC-30",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-14.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
