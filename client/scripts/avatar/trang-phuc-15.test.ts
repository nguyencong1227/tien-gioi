// Trang phục đợt mười lăm (QUYET_DINH_M3 mục 100.4, #2831): y phục 75-78, mũ 49-51, áo choàng 31-32.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc15 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc15, writeTrangPhuc15TuLam } from "./the-trang-phuc-15.mjs";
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
import * as TP from "./trang-phuc-15.mjs";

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
  ["outfit", TP.OUTFITS_TP15, TP.OUTFITS_TP15_MAU, [75, 76, 77, 78], [...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP15, TP.MU_TP15_MAU, [49, 50, 51], [...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP15, TP.CHOANG_TP15_MAU, [31, 32], [...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 75-78", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP15];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP15[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [75, 76, 77, 78]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: sư tử / dưa hấu / ếch / cáo", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 5 && Math.abs(q[0] - K.hipC.x) < 9); // prettier-ignore
        const hep = d === "right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const rong = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
        // 75: mặt vàng, vòng sẫm rồi tới bờm nâu viền răng cưa, mõm trắng ở nửa dưới, mắt mũi sẫm
        const su = vay(75);
        const [vang, bom, mom] = [
          cua(su, "GOLD"),
          su.filter((q) => q[2] === dai("GRIP")[1]),
          cua(su, "WHITE"),
        ];
        expect(vang.length, nhan).toBeGreaterThanOrEqual(hep ? 14 : 18);
        const giuaTran = vang.filter((q) => q[0] === Math.floor(K.hipC.x));
        const [xg, yg] = [Math.floor(K.hipC.x), cao(giuaTran)];
        const o = (y: number) => su.find((q) => q[0] === xg && q[1] === y)?.[2];
        expect(o(yg - 1), `${nhan}: vòng sẫm tách bờm khỏi mặt`).toBe(dai("GRIP")[3]);
        if (!hep) expect(o(yg - 2), `${nhan}: bờm trên trán`).toBe(dai("GRIP")[1]);
        const ngon = bom.filter((q) => q[1] === cao(bom)).map((q) => q[0]);
        expect(ngon.filter((x) => ngon.includes(x + 1)), `${nhan}: bờm răng cưa`).toEqual([]); // prettier-ignore
        expect(ngon.length, nhan).toBeGreaterThanOrEqual(1);
        // hai tai vàng nhỏ nằm trong bờm, cao hơn mặt
        const tai = vang.filter((q) => q[1] < yg - 1).map((q) => q[0] - xg);
        expect(Math.max(...tai) > 2 || Math.min(...tai) < -2, `${nhan}: tai`).toBe(true);
        if (g === "nam" && d === "down") expect([Math.min(...tai) < -2, Math.max(...tai) > 2]).toEqual([true, true]); // prettier-ignore
        expect(day(bom), nhan).toBeGreaterThan(day(vang));
        expect(tb(mom), nhan).toBeGreaterThan(tb(vang) + 1);
        expect(cua(su, "GRIP").length, nhan).toBeGreaterThanOrEqual(hep ? 6 : 8);
        // 76: từ trên xuống: ruột có hạt, cùi trắng liền, vỏ xanh kẻ sọc hai sắc
        const dua = vay(76);
        const [ruot, cui, vo, hat] = [cua(dua, "MAIN"), cua(dua, "WHITE"), cua(dua, "SUB").filter((q) => q[1] > cao(cua(dua, "WHITE"))), cua(dua, "GRIP")]; // prettier-ignore
        expect(day(ruot), nhan).toBeLessThan(cao(cui) + 1);
        expect(new Set(cui.map((q) => q[1])).size, nhan).toBeLessThanOrEqual(3);
        expect(vo.length, nhan).toBeGreaterThanOrEqual(hep ? 16 : 24);
        expect(new Set(vo.map((q) => q[2])).size, nhan).toBeGreaterThanOrEqual(2);
        expect(hat.length, nhan).toBeGreaterThanOrEqual(hep ? 3 : 5);
        expect(day(hat), nhan).toBeLessThan(cao(cui));
        // 77: miệng ếch là vạch sẫm dài, mắt lồi trắng ở trên, bụng trắng ở dưới, lá sen vàng dưới cùng
        const ech = vay(77);
        const den = cua(ech, "GRIP");
        const mieng = [...new Set(den.map((q) => q[1]))].find((y) => rong(den, y) >= 6)!;
        expect(mieng, nhan).toBeDefined();
        expect(cua(ech, "WHITE").filter((q) => q[1] < mieng - 2).length, `${nhan}: mắt`).toBeGreaterThanOrEqual(hep ? 4 : 6); // prettier-ignore
        expect(cua(ech, "WHITE").filter((q) => q[1] > mieng).length, `${nhan}: bụng`).toBeGreaterThanOrEqual(8); // prettier-ignore
        expect(cua(ech, "SUB").length, nhan).toBeGreaterThanOrEqual(hep ? 26 : 36);
        expect(tb(cua(ech, "GOLD")), nhan).toBeGreaterThan(mieng + 2);
        // 78: trán cam ở trên, má trắng ở dưới nhọn dần về mũi đen
        const cao78 = vay(78);
        const [cam, ma] = [cua(cao78, "SUB").filter((q) => q[1] < day(cua(cao78, "WHITE"))), cua(cao78, "WHITE")]; // prettier-ignore
        expect(cam.length, nhan).toBeGreaterThanOrEqual(hep ? 26 : 36);
        expect(ma.length, nhan).toBeGreaterThanOrEqual(hep ? 16 : 24);
        expect(tb(ma), nhan).toBeGreaterThan(tb(cam) + 2);
        const rongMa = [...new Set(ma.map((q) => q[1]))]
          .sort((a, b) => a - b)
          .map((y) => rong(ma, y));
        expect(rongMa.at(-1)!, nhan).toBeLessThan(Math.max(...rongMa) - 2);
        expect(day(cua(cao78, "GRIP")), `${nhan}: mũi`).toBeGreaterThanOrEqual(day(ma));
      }
  });
});

describe("mũ 49-51", () => {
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
        ...TP.MA_MU_TP15,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(51);
      for (const m of TP.MA_MU_TP15) {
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

  it.each(CO)("%s: nét riêng: vịt vàng / heo hồng / cá sấu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP15) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up";
      const T = headTileSize(S);
      const phai = (p: Diem[]) => Math.max(...p.map((q) => q[0])) + 1 - T.ox;
      const doan = (p: Diem[], y: number) => {
        const o = new Set(p.filter((q) => q[1] === y).map((q) => q[0]));
        return [...o].filter((x) => !o.has(x - 1)).length;
      };
      // 49: mỏ cam chỉ ở phía trước, nằm thấp hơn mắt; nhìn ngang mỏ chìa khỏi thân mũ
      const vit = mu(S, "49", d);
      const mo = cua(vit, "SUB");
      expect(mo.length > 0, d).toBe(!sau);
      if (!sau) {
        expect(mo.length, d).toBeGreaterThanOrEqual(d === "right" ? 5 : 8);
        expect(tb(mo), d).toBeGreaterThan(tb(cua(vit, "WHITE")));
      }
      if (d === "right") expect(phai(mo), d).toBeGreaterThan(S.headR + 1);
      // 50: hai tai tách rời ở đỉnh (nhìn ngang một tai); mũi màu phụ có hai lỗ chỉ ở phía trước
      const heo = mu(S, "50", d);
      expect(doan(heo, cao(heo)), `${d}: tai`).toBe(d === "right" ? 1 : 2);
      expect(cua(heo, "GRIP").length, d).toBe(sau ? 0 : d === "right" ? 2 : 6);
      if (sau) expect(cua(heo, "SUB"), d).toEqual([]);
      else expect(cua(heo, "SUB").length, d).toBeGreaterThanOrEqual(3);
      // 51: hai mắt lồi tách rời trên đỉnh, hàng răng trắng so le ở mép dưới chỉ thấy từ phía trước
      const sau51 = mu(S, "51", d);
      expect(doan(sau51, cao(sau51)), `${d}: mắt`).toBe(d === "right" ? 1 : 2);
      const rang = cua(sau51, "WHITE").filter((q) => q[1] > tb(sau51));
      if (sau) expect(rang, d).toEqual([]);
      else {
        expect(rang.length, d).toBeGreaterThanOrEqual(d === "right" ? 5 : 9);
        expect(doan(rang, cao(rang)), `${d}: răng nhọn`).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe("áo choàng 31-32", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới mười bốn",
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
          ...TP.MA_CHOANG_TP15,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(27);
          for (const p of ds.slice(25))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(25))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP15) {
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

  it.each(CO)("%s: góc chéo trước: mặt vịt và mặt heo dời về phía quay", (_i, S) => {
    const giua = (m: string, d: string, r: string) => tb(cua(diem(muTile(S, d, m).paint()), r), 0);
    for (const [m, r] of [
      ["49", "SUB"],
      ["50", "GRIP"],
    ] as const)
      // prettier-ignore
      expect(giua(m, "down_right", r), m).toBeGreaterThan(giua(m, "down", r) + 0.9);
  });

  it.each(CO)("%s: nét riêng: đầu lâu / mèo trên trăng", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const gx = J.shC.x;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 31: sọ trắng giữa lưng, hai hốc mắt sẫm đối xứng ở nửa trên, mỗi hốc một đốm lửa màu phụ, kẽ răng ở dưới
      const so = ch(31);
      const xuong = cua(so, "WHITE");
      const hoc = cua(so, "GRIP");
      expect(xuong.length, g).toBeGreaterThanOrEqual(80);
      expect(Math.abs(tb(xuong, 0) + 0.5 - gx), g).toBeLessThan(1.5);
      const tren = hoc.filter((q) => q[1] < tb(xuong) + 2);
      const [t, p] = [-1, 1].map((s) => tren.filter((q) => (q[0] + 0.5 - gx) * s > 1).length) as [number, number]; // prettier-ignore
      expect(Math.min(t, p), g).toBeGreaterThanOrEqual(10);
      expect(Math.abs(t - p), g).toBeLessThanOrEqual(3);
      expect(cua(so, "SUB").length, g).toBeGreaterThanOrEqual(2);
      expect(hoc.filter((q) => q[1] > tb(xuong) + 4).length, `${g} kẽ răng`).toBeGreaterThanOrEqual(
        4,
      );
      // 32: trăng khuyết vàng hở phía trên, mèo đen ngồi giữa, tai cao hơn thân, hai mắt sáng
      const dem = ch(32);
      const [trang, meo] = [cua(dem, "GOLD"), cua(dem, "GRIP")];
      expect(trang.length, g).toBeGreaterThanOrEqual(45);
      expect(meo.length, g).toBeGreaterThanOrEqual(35);
      expect(cao(meo), g).toBeLessThanOrEqual(cao(trang) + 1);
      expect(tb(trang), g).toBeGreaterThan(tb(meo));
      for (const s of [-1, 1])
        expect(trang.filter((q) => (q[0] + 0.5 - gx) * s > 4).length, `${g} trăng ${s}`).toBeGreaterThanOrEqual(8); // prettier-ignore
      const mat = trang.filter(([x, y]) => meo.some((q) => q[1] === y && q[0] === x + 1) && meo.some((q) => q[1] === y && q[0] === x - 1)); // prettier-ignore
      expect(mat.length, `${g} mắt mèo`).toBeGreaterThanOrEqual(1);
      // tóc dài sẫm phủ lưng tới ngang hông: cả đầu mèo phải nằm dưới đó và có viền sáng hai bên
      expect(cao(meo), `${g}: đầu mèo không lẫn vào tóc`).toBeGreaterThanOrEqual(day(dem) - 15);
      const sang = cua(dem, "WHITE");
      for (const s of [-1, 1])
        expect(sang.filter((q) => (q[0] + 0.5 - gx) * s > 2 && q[1] <= cao(meo) + 5 && meo.some((v) => v[1] === q[1] && v[0] === q[0] - s)).length, `${g} viền sáng ${s}`).toBeGreaterThanOrEqual(4); // prettier-ignore
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-15-"));
    try {
      writeTrangPhuc15(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-15/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc15TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc15() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-75", "YP-76", "YP-77", "YP-78", "MU-49", "MU-50", "MU-51", "AC-31", "AC-32",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-15.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
