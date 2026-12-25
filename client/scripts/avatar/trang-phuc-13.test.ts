// Trang phục đợt mười ba (QUYET_DINH_M3 mục 100.4, #2831): y phục 67-70, mũ 43-45, áo choàng 27-28.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc13 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc13, writeTrangPhuc13TuLam } from "./the-trang-phuc-13.mjs";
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
import * as TP from "./trang-phuc-13.mjs";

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
  ["outfit", TP.OUTFITS_TP13, TP.OUTFITS_TP13_MAU, [67, 68, 69, 70], [...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP13, TP.MU_TP13_MAU, [43, 44, 45], [...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP13, TP.CHOANG_TP13_MAU, [27, 28], [...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 67-70", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP13];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP13[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [67, 68, 69, 70]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: lò đan / liễu én / sứa / sóc", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 3 && Math.abs(q[0] - K.hipC.x) < 12); // prettier-ignore
        const hep = d === "right";
        // 67: thân lò màu phụ dưới khói trắng, trên lửa; lửa có lõi trắng viền vàng
        const lo = vay(67);
        const lua = day(cua(lo, "GOLD"));
        const than = cua(lo, "SUB").filter(
          (q) => q[1] < lua && q[1] > lua - 10 && Math.abs(q[0] - K.hipC.x) < 6,
        );
        expect(than.length, nhan).toBeGreaterThanOrEqual(hep ? 15 : 28);
        const [trang67, giuaLo] = [cua(lo, "WHITE"), tb(than)];
        // nhìn ngang tay áo che khói, chỉ còn lửa
        if (!hep) expect(trang67.filter((q) => q[1] < giuaLo - 3).length, nhan).toBeGreaterThanOrEqual(2); // prettier-ignore
        expect(trang67.filter((q) => q[1] > giuaLo + 2).length, nhan).toBeGreaterThanOrEqual(3);
        const dai67 = cua(lo, "GOLD").map((q) => q[1]);
        const hangDai = [...new Set(dai67)].filter((y) => dai67.filter((v) => v === y).length >= 4);
        expect(hangDai.length, `${nhan}: hai đai lò`).toBeGreaterThanOrEqual(2);
        // 68: én đen: hàng cánh rộng gấp ba đuôi, đuôi chẻ đôi; lá liễu nằm từ trên én xuống
        const lieu = vay(68);
        const en = cua(lieu, "GRIP");
        const hangEn = [...new Set(en.map((q) => q[1]))].sort((a, b) => a - b);
        const rong = hangEn.map((y) => en.filter((q) => q[1] === y).length);
        expect(hangEn.length, nhan).toBeGreaterThanOrEqual(6);
        expect(Math.max(...rong), nhan).toBeGreaterThanOrEqual(hep ? 7 : 8);
        expect(rong[rong.length - 1], nhan).toBeLessThanOrEqual(2);
        const la = cua(lieu, "SUB").filter((q) => q[1] < K.waistC.y + (S.H > 60 ? 16 : 13));
        expect(la.length, nhan).toBeGreaterThanOrEqual(hep ? 6 : 12);
        expect(tb(la), nhan).toBeLessThan(tb(en));
        // 69: dù hồng ở trên viền trắng, dưới viền còn tua cả hai màu
        const sua = vay(69);
        const du69 = cua(sua, "SUB");
        const hangTrang = [...new Set(cua(sua, "WHITE").map((q) => q[1]))];
        const vien = hangTrang.find((y) => cua(sua, "WHITE").filter((q) => q[1] === y).length >= 6 || (hep && cua(sua, "WHITE").filter((q) => q[1] === y).length >= 5))!; // prettier-ignore
        expect(vien, nhan).toBeDefined();
        expect(du69.filter((q) => q[1] < vien).length, nhan).toBeGreaterThanOrEqual(hep ? 8 : 12);
        for (const r of ["SUB", "WHITE"])
          expect(cua(sua, r).filter((q) => q[1] > vien).length, `${nhan} tua ${r}`).toBeGreaterThanOrEqual(5); // prettier-ignore
        // 70: sóc màu phụ ngồi trên cành gỗ, bụng trắng, hạt dẻ vàng, một mắt sẫm giữa đầu
        const soc = vay(70);
        const canh = [...new Set(cua(soc, "GRIP").map((q) => q[1]))].find((y) => cua(soc, "GRIP").filter((q) => q[1] === y).length >= 7)!; // prettier-ignore
        expect(canh, nhan).toBeDefined();
        const minh = cua(soc, "SUB").filter((q) => q[1] < canh);
        expect(minh.length, nhan).toBeGreaterThanOrEqual(hep ? 24 : 40);
        expect(cua(soc, "GOLD").length, nhan).toBeGreaterThanOrEqual(hep ? 2 : 3);
        expect(cua(soc, "WHITE").length, nhan).toBeGreaterThanOrEqual(2);
        const tren = new Set(minh.map((q) => `${q[0]},${q[1]}`));
        const mat = cua(soc, "GRIP").filter(([x, y]) => y < canh && tren.has(`${x},${y - 1}`) && tren.has(`${x - 1},${y}`)); // prettier-ignore
        // nhìn ngang tay áo có thể che đầu sóc
        if (!hep) expect(mat.length, nhan).toBeGreaterThanOrEqual(1);
      }
  });
});

describe("mũ 43-45", () => {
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
        ...TP.MA_MU_TP13,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(45);
      for (const m of TP.MA_MU_TP13) {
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

  it.each(CO)("%s: nét riêng: bánh bao / bạch tuộc / người tuyết", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP13) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up";
      // 43: mai màu phụ nằm trên đầu và chân xanh; mắt chỉ thấy từ phía trước
      const rua = mu(S, "43", d);
      expect(tb(cua(rua, "SUB")), d).toBeLessThan(tb(cua(rua, "MAIN")) - 2);
      expect(cua(rua, "GRIP").length, d).toBe(sau ? 0 : d === "right" ? 1 : 2);
      // vành mai xanh chạy suốt bề ngang mũ
      const vanh = cua(rua, "MAIN").map((q) => q[1]);
      expect(Math.max(...vanh.map((y) => vanh.filter((v) => v === y).length)), d).toBeGreaterThanOrEqual(S.headR * 1.4); // prettier-ignore
      // 44: đài lá ở chóp, thân đỏ nhiều hơn lá, hạt vàng rải ít nhất hai hàng
      const dau = mu(S, "44", d);
      expect(cao(cua(dau, "SUB")), d).toBeLessThan(cao(cua(dau, "MAIN")));
      expect(cua(dau, "MAIN").length, d).toBeGreaterThan(cua(dau, "SUB").length * 1.5);
      expect(new Set(cua(dau, "GOLD").map((q) => q[1])).size, d).toBeGreaterThanOrEqual(2);
      expect(cua(dau, "GOLD").length, d).toBeGreaterThanOrEqual(5);
      // 45: mặt trắng và mỏ vàng chỉ ở phía trước, khăn màu phụ nằm dưới đầu sẫm
      const cut = mu(S, "45", d);
      const matTrang = cua(cut, "WHITE").filter((q) => q[1] < cao(cua(cut, "SUB")));
      expect(matTrang.length, d).toBeGreaterThanOrEqual(sau ? 0 : 6);
      if (sau) expect(matTrang, d).toEqual([]);
      expect(cua(cut, "GOLD").length > 0, d).toBe(!sau);
      expect(cua(cut, "GRIP").length, d).toBe(sau ? 0 : d === "right" ? 1 : 2);
      expect(tb(cua(cut, "MAIN")), d).toBeLessThan(tb(cua(cut, "SUB")));
    }
  });
});

describe("áo choàng 27-28", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới mười hai",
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
          ...TP.MA_CHOANG_TP13,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(23);
          for (const p of ds.slice(21))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(21))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: nét riêng: núi lửa / thiên nga", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const gx = J.shC.x;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
      const giua = (m: number) => (J.shC.y + day(ch(m))) / 2;
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 27: MỘT khối núi liền toè dần xuống gấu, miệng núi sáng nhỏ ở đỉnh giữa lưng, không có cột lửa cao hơn đá (B: giống đống lửa)
      const nui = ch(27).filter((q) => q[1] > J.shC.y + 6); // bỏ cổ áo choàng
      const [da, lua] = [cua(nui, "GRIP"), cua(nui, "GOLD")];
      const khoi = cua(nui, "GRIP", "GOLD", "SUB");
      const dinh = cao(khoi);
      expect(cao(da) - dinh, `${g} lửa không vượt đá`).toBeLessThanOrEqual(1);
      expect(lua.length, `${g} miệng núi`).toBeGreaterThanOrEqual(2);
      expect(lua.length, `${g} miệng núi`).toBeLessThanOrEqual(6);
      expect(Math.abs(tb(lua, 0) - gx), g).toBeLessThan(2);
      const hang = (y: number) => khoi.filter((q) => q[1] === y).map((q) => q[0]);
      for (let y = dinh; y < day(khoi); y++) {
        const r = hang(y);
        expect(Math.max(...r) - Math.min(...r) + 1, `${g} hàng ${y} liền khối`).toBe(r.length);
      }
      expect(hang(day(da) - 1).length, g).toBeGreaterThan(hang(dinh + 1).length + 8);
      // vệt nham chảy suốt sườn và gãy khúc
      const nham = cua(nui, "SUB");
      expect(new Set(nham.map((q) => q[1])).size, `${g} nham`).toBeGreaterThanOrEqual(day(da) - dinh - 2); // prettier-ignore
      const suon = nham.filter((q) => q[1] > dinh + 2); // dưới miệng núi
      expect(new Set(suon.map((q) => q[0])).size, `${g} nham gãy khúc`).toBeGreaterThanOrEqual(4);
      for (const y of new Set(suon.map((q) => q[1])))
        expect(suon.filter((q) => q[1] === y).length, `${g} nham mảnh, hàng ${y}`).toBeLessThanOrEqual(3); // prettier-ignore
      // khói bốc từ miệng, dạt sang một bên; hai bên núi còn nền trời
      const khoi2 = cua(nui, "WHITE");
      expect(khoi2.length, `${g} khói`).toBeGreaterThanOrEqual(8);
      expect(day(khoi2), `${g} khói trên miệng núi`).toBeLessThanOrEqual(dinh + 1);
      expect(tb(khoi2, 0), `${g} khói dạt phải`).toBeGreaterThan(gx + 1);
      for (const s of [-1, 1])
        expect(cua(nui, "MAIN").filter((q) => (q[0] + 0.5 - gx) * s > 3 && q[1] > dinh).length, `${g} trời ${s}`).toBeGreaterThanOrEqual(10); // prettier-ignore
      // 28: mình thiên nga trắng nằm trên mặt nước màu phụ, mỏ vàng bên trái, đầu cao hơn lưng
      const ho = ch(28).filter((q) => q[1] > J.shC.y + 6);
      const nuoc = cao(cua(ho, "SUB"));
      const nga = cua(ho, "WHITE").filter((q) => q[1] < nuoc);
      expect(nga.length, g).toBeGreaterThanOrEqual(45);
      const mo = cua(ho, "GOLD");
      expect(mo.length, g).toBeGreaterThanOrEqual(2);
      expect(tb(mo, 0), g).toBeLessThan(gx - 3);
      expect(cua(ho, "GRIP").length, g).toBe(1);
      const lung = nga.filter((q) => q[0] + 0.5 > gx + 1);
      expect(cao(nga), g).toBeLessThan(cao(lung) - 2);
      // dưới đầu, trước ngực còn khoảng trống: cổ cong chứ không phải một khối
      expect(cao(nga), g).toBeGreaterThan(giua(28) - 4);
      expect(cua(ho, "SUB").length, g).toBeGreaterThanOrEqual(25);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-13-"));
    try {
      writeTrangPhuc13(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-13/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc13TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc13() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-67", "YP-68", "YP-69", "YP-70", "MU-43", "MU-44", "MU-45", "AC-27", "AC-28",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-13.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
