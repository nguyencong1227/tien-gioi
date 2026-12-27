// Trang phục đợt năm (QUYET_DINH_M3 mục 100.4, #2831): y phục 31-36, mũ 17-20, áo choàng 11-12, hài 16-17.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS } from "./compose.mjs";
import { MA_HAI_KD, MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc5 } from "./gen-avatar.mjs";
import { HAI } from "./hai.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { anhSinh } from "./the-dau.mjs";
import { theTrangPhuc5, writeTrangPhuc5TuLam } from "./the-trang-phuc-5.mjs";
import { MA_HAI_TP2, MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_HAI_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_HAI_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import * as TP from "./trang-phuc-5.mjs";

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
const mu14 = (S: any) => diem(muTile(S, "right", "14").paint());
const cua = (p: Diem[], ...r: string[]) => p.filter((q) => r.some((k) => dai(k).includes(q[2])));
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["outfit", TP.OUTFITS_TP5, TP.OUTFITS_TP5_MAU, [31, 32, 33, 34, 35, 36], [...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP5, TP.MU_TP5_MAU, [17, 18, 19, 20], [...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP5, TP.CHOANG_TP5_MAU, [11, 12], [...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
  ["boots", TP.HAI_TP5, TP.HAI_TP5_MAU, [16, 17], [...MA_HAI_TP4, ...MA_HAI_TP3, ...MA_HAI_TP2, ...Object.keys(HAI), ...MA_SHOP.boots!, ...MA_HAI_KD]],
] as const; // prettier-ignore

describe("mã", () => {
  it("nối tiếp các lô trước; áo choàng / mũ / y phục đã nối `COSMETICS` thì id + tên khớp bảng hình, ô khác chưa nối; mỗi món một cặp màu và một id riêng", () => {
    const id: string[] = [];
    for (const [o, bang, mau, ma, cu] of O) {
      expect(Object.keys(bang).map(Number), o).toEqual(ma);
      expect(Object.keys(mau), o).toEqual(Object.keys(bang));
      for (const m of ma) {
        expect(cu, o).not.toContain(String(m));
        const hit = COSMETICS.find((c) => c.slot === o && c.code === m);
        if (o === "cloak" || o === "hat" || o === "outfit") {
          // Áo choàng + mũ + y phục lô 2-6 đã nối `COSMETICS`: đã có thì id + tên phải khớp `id` + `ten` của bảng hình (canh lỗi đặt tên, mục 1).
          if (hit) {
            const art = (bang as Record<string, { id: string; ten: string }>)[String(m)];
            expect(hit.id, `${o} ${m} id`).toBe(art.id);
            expect(hit.name, `${o} ${m} tên`).toBe(art.ten);
          }
        } else {
          expect(hit, `${o} ${m} chưa nối COSMETICS`).toBeUndefined();
        }
      }
      id.push(...Object.values(bang).map((d: any) => d.id));
    }
    // Các id art CHƯA nối `COSMETICS` (hài) phải rời `COSMETICS` và không trùng nhau; id đã nối (áo choàng / mũ / y phục) đã khớp ở trên.
    const chuaNoi = id.filter((x) => !COSMETICS.some((c) => c.id === x));
    expect(new Set([...chuaNoi, ...COSMETICS.map((c) => c.id)]).size).toBe(
      chuaNoi.length + COSMETICS.length,
    );
  });
});

describe("y phục 31-36", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau (với áo cũ: khac-nhau-y-phuc)",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ma = TP.MA_OUTFIT_TP5;
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-6).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP5[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [32, 33, 35]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
      // áo ngắn: hài thấy rõ
      for (const m of [31, 34, 36]) expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeGreaterThan(12);
    }
  });

  it.each(CO)(
    "%s: nét riêng: xương sườn + sọ / hỷ phục / tinh thể băng / áo tơi / lá phong / bạc + dải thêu",
    (_i, S) => {
      for (const g of GIOI)
        for (const d of DRAWN_DIRS) {
          const K = skeleton(S, g, d, "idle", 0) as any;
          const nhan = `${g} ${d}`;
          const ao = (m: number) => lop(S, { outfit: m }, g, d);
          const vay = (m: number) => ao(m).filter((q) => q[1] > K.waistC.y + 3);
          const than = (m: number) => ao(m).filter((q) => q[1] > K.shC.y && q[1] < K.waistC.y);
          const sac = (p: Diem[], r: string, t: number) => p.filter((q) => q[2] === dai(r)[t]);
          // số điểm mỗi hàng của một dải màu
          const hang = (p: Diem[], ...r: string[]) => {
            const h = new Map<number, number>();
            for (const q of cua(p, ...r)) h.set(q[1], (h.get(q[1]) ?? 0) + 1);
            return h;
          };
          // 31: xương trắng ở ngực thành nhiều hàng, có khe sẫm xen giữa
          const giua = than(31).filter((q) => Math.abs(q[0] + 0.5 - K.shC.x) < 5);
          expect(hang(giua, "WHITE").size, nhan).toBeGreaterThanOrEqual(4);
          expect(cua(giua, "WHITE").length, nhan).toBeGreaterThan(10);
          expect(sac(giua, "SUB", 3).length, nhan).toBeGreaterThan(3);
          // 32: hoa vàng giữa vạt tách khỏi gấu vàng; hoa đối xứng trái phải khi nhìn thẳng
          const vang = hang(vay(32), "GOLD");
          const hoa = [...vang.keys()].filter((y) => y < day(vay(32)) - 7);
          expect(hoa.length, nhan).toBeGreaterThanOrEqual(7);
          expect([...vang.keys()].filter((y) => y >= day(vay(32)) - 6).length, nhan).toBeGreaterThanOrEqual(4); // prettier-ignore
          // 33: sống tinh thể trắng, mặt tối màu phụ; mũi cao thấp khác nhau
          const song = new Map<number, number>();
          for (const q of sac(vay(33), "WHITE", 0)) song.set(q[0], (song.get(q[0]) ?? 0) + 1);
          const cao = [...song.values()].filter((n) => n >= 4);
          if (d !== "right") expect(new Set(cao).size, nhan).toBeGreaterThanOrEqual(2);
          expect(cua(vay(33), "SUB").length, nhan).toBeGreaterThan(25);
          // 34: mép tầng rơm sẫm vắt qua vạt, dây thừng vàng ở eo (nhìn ngang ống tay che)
          const tang = vay(34).filter((q) => Math.abs(q[0] + 0.5 - K.hipC.x) < 4 && q[1] < day(vay(34)) - 8); // prettier-ignore
          expect(sac(tang, "SUB", 3).length, nhan).toBeGreaterThanOrEqual(3);
          if (d !== "right")
            expect(Math.max(...hang(ao(34), "GOLD").values()), nhan).toBeGreaterThanOrEqual(4);
          // 35: loang: gấu gần kín màu phụ, giữa vạt chỉ còn lá rải rác
          const ti = (tu: number, den: number) => {
            const p = vay(35).filter((q) => q[1] > day(vay(35)) - den && q[1] <= day(vay(35)) - tu);
            return cua(p, "SUB", "GOLD").length / p.length;
          };
          expect(ti(1, 5), nhan).toBeGreaterThan(0.75);
          // phần trên vạt, bên không có lá lớn
          const tren = vay(35).filter((q) => q[0] > K.hipC.x + 2 && q[1] < day(vay(35)) - 9 && q[1] > day(vay(35)) - 13 && q[0] < K.hipC.x + 6); // prettier-ignore
          if (d === "down") expect(cua(tren, "SUB", "GOLD").length, nhan).toBeLessThan(tren.length * 0.2); // prettier-ignore
          expect(cua(vay(35), "GOLD").length, nhan).toBeGreaterThanOrEqual(8);
          // 36: dải thêu có vàng, dưới cùng tua bạc xen kẽ
          const tua = vay(36).filter((q) => q[1] < K.legR.knee.y + 6);
          expect(cua(tua, "GOLD").length, nhan).toBeGreaterThanOrEqual(8);
          const yv = Math.max(...cua(tua, "GOLD").map((q) => q[1]));
          const bac = cua(ao(36), "WHITE").filter((q) => q[1] > yv + 1 && q[1] < yv + 5);
          expect(bac.length, nhan).toBeGreaterThanOrEqual(8);
          expect(bac.filter((q) => bac.some((r) => r[1] === q[1] && r[0] === q[0] + 1)).length, nhan).toBeLessThan(bac.length / 3); // prettier-ignore
          // vòng cổ bạc chỉ ở phía trước
          if (d === "down") expect(cua(than(36), "WHITE").length, nhan).toBeGreaterThan(12);
        }
    },
  );
});

describe("mũ 17-20", () => {
  const mu = (S: any, m: string, d: string) => diem(muTile(S, d, m).paint());
  it.each(CO)("%s: không cắt ở mép ô, chỉ màu quy ước, khác mọi mũ cũ, không che mắt", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "LIP"].flatMap(dai));
    for (const d of DRAWN_DIRS) {
      const het = [...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3, ...MA_MU_TP4, ...TP.MA_MU_TP5].map((m) =>
        mu(S, m, d),
      );
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(20);
      for (const m of TP.MA_MU_TP5) {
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
    "%s: nét riêng: lá sen rộng / đầu hổ có tai và vằn / năm cánh / trâm hai bên giữ tóc",
    (_i, S) => {
      const T = headTileSize(S);
      const R = S.headR;
      const la = (m: string, d: string) =>
        (frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any)
          .hairBack.tu;
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      for (const d of DRAWN_DIRS) {
        for (const m of ["17", "18", "19"]) if (d === "down") expect(la(m, d), m).toBeGreaterThan(0); // prettier-ignore
        expect(la("20", d), d).toBeUndefined();
        // 17: rộng hơn đầu nhiều, dừng trên mắt, có giọt sương
        expect(rong(mu(S, "17", d)), d).toBeGreaterThan(R * 2 + 5);
        expect(day(mu(S, "17", d)), d).toBeLessThan(T.oy);
        expect(cua(mu(S, "17", d), "WHITE").length, d).toBe(4);
        // 18: vằn sẫm; nhìn sau vạt che gáy
        const van = mu(S, "18", d).filter((q) => q[2] === dai("SUB")[3]);
        expect(van.length, d).toBeGreaterThanOrEqual(6);
      }
      expect(day(mu(S, "18", "up"))).toBeGreaterThan(T.oy + R * 0.8);
      // 18: hai tai tách nhau ở hai bên đỉnh
      const dinh = Math.min(...mu(S, "18", "down").map((q) => q[1]));
      const tai = mu(S, "18", "down").filter((q) => q[1] <= dinh).map((q) => q[0] + 0.5 - T.ox); // prettier-ignore
      expect(Math.min(...tai)).toBeLessThan(-R * 0.5);
      expect(Math.max(...tai)).toBeGreaterThan(R * 0.5);
      expect(tai.some((x) => Math.abs(x) < 2)).toBe(false);
      // 19: năm viên ngọc trên năm cánh, cánh giữa cao nhất
      const ngoc = mu(S, "19", "down").filter((q) => q[2] === dai("SUB")[0] && q[1] < T.oy - R * 0.8); // prettier-ignore
      expect(new Set(ngoc.map((q) => q[0])).size).toBeGreaterThanOrEqual(5);
      const cao = mu(S, "19", "down");
      const y0 = Math.min(...cao.map((q) => q[1]));
      expect(cao.filter((q) => q[1] === y0).every((q) => Math.abs(q[0] + 0.5 - T.ox) < 3)).toBe(true); // prettier-ignore
      // 20: hai chuỗi hạt rủ hai bên, đỉnh đầu trống
      const tram = mu(S, "20", "down");
      const ru = tram.filter((q) => q[1] > T.oy - 1).map((q) => q[0] + 0.5 - T.ox);
      expect(ru.some((x) => x < -R * 0.7) && ru.some((x) => x > R * 0.7)).toBe(true);
      expect(ru.some((x) => Math.abs(x) < R * 0.6)).toBe(false);
      expect(Math.min(...tram.map((q) => q[1]))).toBeGreaterThan(T.oy - R * 1.6);
    },
  );
});

describe("áo choàng 11-12, hài 16-17", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba, bốn",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = ["4", ...MA_CHOANG_TP3, ...MA_CHOANG_TP4, ...TP.MA_CHOANG_TP5].map((m) =>
          lop(S, { choang: m }, g, d, a, f, "cloak"),
        );
        const ha = ["1", ...MA_HAI_TP3, ...MA_HAI_TP4, ...TP.MA_HAI_TP5].map((m) =>
          lop(S, { hai: m }, g, d, a, f, "boots"),
        );
        for (const ds of [ch, ha]) {
          // ngồi, ngã sấp nhìn từ trước: thân che hết bàn chân nên hài không vẽ (`hai-gon.test.ts`)
          if (ds === ha && d === "down" && !ha.at(-1)!.length) continue;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(7);
          for (const p of ds.slice(5))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(5))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
        // hài phủ kín bàn chân: `hai-gon.test.ts`
      });
    },
    60000,
  );

  it.each(CO)("%s: nét riêng: gân + gấu vòm / lông phượng loang lửa / đài sen / vuốt", (_i, S) => {
    for (const g of GIOI) {
      const c = lop(S, { choang: 11 }, g, "up", "idle", 0, "cloak");
      const cx = (skeleton(S, g, "up", "idle", 0) as any).shC.x;
      // 11: mép dưới mỗi cột lên xuống ít nhất ba nhịp (khoét vòm giữa các gân)
      const mep = new Map<number, number>();
      for (const q of c) mep.set(q[0], Math.max(mep.get(q[0]) ?? 0, q[1]));
      const ds = [...mep].sort((a, b) => a[0] - b[0]).map((q) => q[1]);
      const doi = ds.slice(1).map((y, i) => Math.sign(y - ds[i]!)).filter(Boolean); // prettier-ignore
      expect(doi.filter((s, i) => i > 0 && s !== doi[i - 1]).length, g).toBeGreaterThanOrEqual(5);
      // gân màu phụ chạy dài
      const gan = new Map<number, number>();
      for (const q of cua(c, "SUB").filter((q) => Math.abs(q[0] + 0.5 - cx) < 9))
        gan.set(q[0], (gan.get(q[0]) ?? 0) + 1);
      expect([...gan.values()].filter((n) => n > 8).length, g).toBeGreaterThanOrEqual(3);
      // 12: từ vai xuống gấu: màu chính, màu phụ, vàng
      const p = lop(S, { choang: 12 }, g, "up", "idle", 0, "cloak");
      const tb = (r: string) => cua(p, r).reduce((t, q) => t + q[1], 0) / cua(p, r).length;
      expect(tb("MAIN") + 3, g).toBeLessThan(tb("SUB"));
      expect(tb("SUB") + 3, g).toBeLessThan(tb("GOLD"));
      const h = (m: number, d: string) => lop(S, { hai: m }, g, d, "idle", 0, "boots");
      // 16: cánh trắng ôm đế; 17: vuốt trắng ở mũi (nhìn sau không thấy), lông trắng ở cổ
      for (const d of DRAWN_DIRS) {
        // hai hàng cuối (đế) là cánh sen; phía trên là tất trắng nên không tính
        const sen = cua(h(16, d), "WHITE").filter((q) => q[1] > day(h(16, d)) - 2);
        expect(sen.length, d).toBeGreaterThanOrEqual(6);
        const vuot = cua(h(17, d), "WHITE").filter((q) => q[1] > day(h(17, d)) - 1).length;
        if (d === "up") expect(vuot, d).toBe(0);
        else expect(vuot, d).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)(
    "%s: khoá cài thái cực (choàng 10) thấy từ trước và ngang; vành mũ 14 nhìn ngang trơn",
    (_i, S) => {
      for (const g of GIOI)
        for (const d of ["down", "right"]) {
          const K = skeleton(S, g, d, "idle", 0) as any;
          const o = lop(S, { choang: 10 }, g, d, "idle", 0, "cloak").filter((q) => Math.abs(q[0] + 0.5 - K.shC.x) < 5 && q[1] > K.shC.y + 1 && q[1] < K.shC.y + 9); // prettier-ignore
          for (const r of ["WHITE", "GOLD"]) expect(cua(o, r).length, `${g} ${d}`).toBeGreaterThanOrEqual(4); // prettier-ignore
          expect(
            o.filter((q) => q[2] === dai("SUB")[3]).length,
            `${g} ${d}`,
          ).toBeGreaterThanOrEqual(4);
        }
      const T = headTileSize(S);
      const tren = new Map<number, number>();
      for (const q of cua(mu14(S), "WHITE").filter((q) => Math.abs(q[0] + 0.5 - T.ox) < S.headR * 0.7 && q[1] < T.oy)) tren.set(q[0], Math.min(tren.get(q[0]) ?? 99, q[1])); // prettier-ignore
      expect(tren.size).toBeGreaterThan(6);
      expect(new Set(tren.values()).size).toBe(1);
    },
  );
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đủ tờ 40x52 trừ hài, không có cỡ 48x64", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-5-"));
    try {
      writeTrangPhuc5(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-5/${S.id}`)]; // prettier-ignore
        const ds = fs.readdirSync(a).sort();
        expect(ds).toHaveLength(4 + 2 * (6 + 2 + 2));
        expect(fs.readdirSync(b).sort()).toEqual(ds);
        for (const f of ds) {
          expect(
            fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
            `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
          ).toBe(true);
          expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(
            S.id === "40x52" && !f.startsWith("boots-"),
          );
        }
      }
      writeTrangPhuc5TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc5() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-31", "YP-32", "YP-33", "YP-34", "YP-35", "YP-36",
        "MU-17", "MU-18", "MU-19", "MU-20", "AC-11", "AC-12", "HAI-16", "HAI-17",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/${anhSinh(t.ma)}`))
            .equals(fs.readFileSync(path.join(dir, t.ma, anhSinh(t.ma)))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-5.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
