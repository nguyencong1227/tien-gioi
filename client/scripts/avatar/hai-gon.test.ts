// Hài 4-19 nhân theo mẫu HM-01, HM-02 (QUYET_DINH_M3 mục 108 điểm 5, 115 điểm 3, #2986): đủ hai bàn chân cạnh nhau dưới gấu áo ở năm hướng vẽ, ống chân không trơ ra, màu trầm.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BOOTS_COLORS } from "../../src/gfx/avatar/look-assets";
import { frameLayers, LOOKS, OUTFITS } from "./compose.mjs";
import { HAI_KD_MAU } from "./do-khoi-dau.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
import { MA_HAI_GON, haiGonLayer, khuonHai } from "./hai-gon.mjs";
import { haiLayer } from "./hai.mjs";
import { aoMau, choDat, haiMauLayer, tuTheMau } from "./hai-mau.mjs";
import { PART } from "./layers.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { SHOP_MAU } from "./shop.mjs";
import { DONG_TAC_HAI, khungHai } from "./the-hai.mjs";
import { HAI_TP2_MAU } from "./trang-phuc-2.mjs";
import { HAI_TP3_MAU } from "./trang-phuc-3.mjs";
import { HAI_TP4_MAU } from "./trang-phuc-4.mjs";
import { HAI_TP5_MAU } from "./trang-phuc-5.mjs";
import { HAI_TP6_MAU } from "./trang-phuc-6.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CO = Object.values(SIZES as Record<string, any>).map((s) => [s.id, s] as const);
const GIOI = ["nam", "nu"];
const HUONG = ["down", "up", "right", "down_right", "up_right"];
const CHAN = [PART.LEG_R, PART.LEG_L];
const lon = (S: any) => S.W >= 48;

/** Các lớp của một khung, mặc áo của mẫu. */
const lop = (S: any, g: string, ao: string, m: string, d: string, a: string, f: number) =>
  (frameLayers(S, { ...(LOOKS as any)[g], kiem: null, hai: m, ao: aoMau((OUTFITS as any)[ao]) }, d, a, f, tuTheMau(a, f, d)) as any).parts; // prettier-ignore
/** Điểm hài NHÌN THẤY của từng chân (không bị áo che), và số điểm ống chân trần còn hở. */
function xem(S: any, p: any) {
  const che = p.outfit.layer.ramp as number[];
  const hai = p.boots.layer;
  const than = p.body.layer;
  const chan = CHAN.map(() => [] as [number, number][]);
  let ho = 0;
  for (let i = 0; i < che.length; i++) {
    if (che[i]! >= 0) continue;
    if (hai.ramp[i] >= 0) chan[CHAN.indexOf(hai.part[i])]!.push([i % S.W, Math.floor(i / S.W)]);
    else if (than.ramp[i] >= 0 && CHAN.includes(than.part[i])) ho++;
  }
  return { chan, ho };
}

describe("hài 4-19 theo mẫu", () => {
  it("đủ mười sáu mã, khuôn đều hàng ở mọi hướng, giới, cỡ; nữ hẹp hơn nam một cột", () => {
    expect(MA_HAI_GON).toEqual(Array.from({ length: 16 }, (_, i) => String(i + 4)));
    for (const m of MA_HAI_GON)
      for (const d of HUONG)
        for (const l of [false, true]) {
          const [nam, nu] = GIOI.map((g) => khuonHai(m, g, d, l) as any);
          for (const k of [nam, nu]) {
            expect(new Set(k.hang.map((h: string) => h.length)).size, `${m} ${d}`).toBe(1);
            expect(k.hang.join("")).toMatch(/^[AabkSszxWwvng.]+$/);
          }
          expect(nam.rong - nu.rong, `${m} ${d}`).toBe(1);
          // bề rộng bàn chân không kể cánh (11), đuôi lửa (18); cỡ lớn thêm một cột, một hàng
          const rong = { down: 5, up: 5, right: 7, down_right: 6, up_right: 6 }[d]!;
          expect(nam.rong, `${m} ${d}`).toBe(rong + (l ? 1 : 0));
          expect(nam.hang.length, `${m} ${d}`).toBe(
            (m === "12" || m === "18" ? 6 : 5) + (l ? 1 : 0),
          );
        }
  });

  it("mỗi mã một hình riêng ở từng hướng", () => {
    for (const d of HUONG)
      for (const g of GIOI)
        expect(new Set(MA_HAI_GON.map((m) => khuonHai(m, g, d, false).hang.join("/"))).size).toBe(
          16,
        );
  });

  it.each(CO)(
    "%s: đứng, đi: đế chạm đất, ống chân không hở, thấy CẢ hai bàn chân cạnh nhau (trừ nhìn ngang)",
    (_i, S) => {
      const gau = S.ground - 1 - 4 - (lon(S) ? 2 : 1);
      for (const m of MA_HAI_GON)
        for (const g of GIOI)
          for (const d of HUONG)
            for (const [a, f] of [
              ["idle", 0],
              ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => ["walk", k]),
            ] as [string, number][]) {
              // prettier-ignore
              const nhan = `${m} ${g} ${d} ${a} ${f}`;
              const { chan, ho } = xem(S, lop(S, g, "vai_tho", m, d, a, f));
              const y = chan.flat().map((q) => q[1]);
              expect(Math.max(...y), nhan).toBe(S.ground - 1);
              expect(Math.min(...y), `${nhan}: chỉ thấy bàn chân`).toBeGreaterThanOrEqual(gau - (d === "right" || m === "12" || m === "18" ? 1 : 0)); // prettier-ignore
              expect(ho, `${nhan}: ống chân hở`).toBe(0);
              if (d === "right") continue;
              const giua = chan.map((c) => c.reduce((t, q) => t + q[0], 0) / c.length);
              for (const c of chan) expect(c.length, nhan).toBeGreaterThanOrEqual(4);
              expect(Math.abs(giua[0]! - giua[1]!), nhan).toBeGreaterThanOrEqual(3);
            }
    },
    120000,
  );

  it.each(CO)("%s: mọi động tác, mọi hướng: hài không chạm mép khung", (_i, S) => {
    let dem = 0;
    for (const g of GIOI)
      for (const d of HUONG)
        for (const [a, n] of Object.entries(DONG_TAC as Record<string, any>).map(
          ([k, v]) => [k, v.khung ?? v.n ?? v.length ?? v] as [string, number],
        ))
          // prettier-ignore
          for (let f = 0; f < n; f++) {
            const J = skeleton(S, g, d, a, f, tuTheMau(a, f, d)) as any;
            for (const m of MA_HAI_GON) {
              const L = haiGonLayer(S, J, m) as any;
              for (let y = 0; y < S.H; y++)
                if (L.ramp[y * S.W] >= 0 || L.ramp[y * S.W + S.W - 1] >= 0)
                  expect.fail(`${m} ${g} ${d} ${a} ${f}: chạm mép hàng ${y}`);
              dem++;
            }
          }
    expect(dem).toBeGreaterThan(5000);
  });

  it("bộ động tác mới: hài 1 theo mẫu HM, hài 3 có vảy; bộ cũ giữ hai hài đó như trước", () => {
    const S = (SIZES as any).S;
    const hinh = (L: any) => JSON.stringify([...L.ramp, ...L.tone]);
    for (const g of GIOI)
      for (const d of HUONG) {
        const J = skeleton(S, g, d, "walk", 2, tuTheMau("walk", 2, d)) as any;
        expect(hinh(haiLayer(S, J, "1")), `${g} ${d}`).toBe(hinh(haiMauLayer(S, J)));
        expect(hinh(haiLayer(S, J, "3")), `${g} ${d}`).toBe(hinh(haiGonLayer(S, J, "3")));
        if (d.endsWith("_right")) continue;
        const cu = skeleton(S, g, d, "walk", 2) as any;
        expect(hinh(haiLayer(S, cu, "1")), `${g} ${d}`).not.toBe(hinh(haiMauLayer(S, cu)));
        expect(hinh(haiLayer(S, cu, "3")), `${g} ${d}`).not.toBe(hinh(haiGonLayer(S, cu, "3")));
      }
  });

  it("bay lên thì hai bàn chân lên theo người; bước thì chân trụ giữ đất", () => {
    const S = (SIZES as any).S;
    for (const g of GIOI)
      for (const d of HUONG) {
        const o = (a: string, f: number) =>
          choDat(S, skeleton(S, g, d, a, f, tuTheMau(a, f, d)) as any) as any[];
        for (const f of [3, 4]) {
          const c = o("cast_thrust_cao", f);
          expect(c).toHaveLength(2);
          for (const q of c) expect(q.y, `${g} ${d}`).toBeLessThan(S.ground - 4);
        }
        for (let f = 0; f < 6; f++)
          expect(Math.max(...o("run", f).map((q) => q.y)), `${g} ${d} chạy ${f}`).toBe(
            S.ground - 1,
          );
      }
  });

  it("nhìn chéo: chân ở xa cao hơn một điểm lúc đứng, khi bước không bao giờ thấp hơn chân gần", () => {
    const S = (SIZES as any).S;
    for (const g of GIOI)
      for (const d of ["down_right", "up_right"])
        for (const [a, f] of [["idle", 0], ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => ["walk", k])] as [
          string,
          number,
        ][]) {
          // prettier-ignore
          const c = choDat(S, skeleton(S, g, d, a, f, tuTheMau(a, f, d)) as any) as any[];
          // chân xa: bên phải màn hình khi nhìn chéo xuống, bên trái khi nhìn chéo lên
          const [trai, phai] = [...c].sort((p, q) => p.x - q.x);
          const [xa, gan] = d === "down_right" ? [phai, trai] : [trai, phai];
          const nhan = `${g} ${d} ${a} ${f}`;
          if (a === "idle") expect([xa.y, gan.y], nhan).toEqual([S.ground - 2, S.ground - 1]);
          expect(xa.y, nhan).toBeLessThanOrEqual(gan.y);
        }
  });

  it.each(CO)("%s: đứng yên: gấu áo cách đất đúng bốn điểm, che cổ hài, cả áo ngắn", (_i, S) => {
    for (const g of GIOI)
      for (const ao of ["vai_tho", "dao_bao"])
        for (const d of HUONG) {
          const o = lop(S, g, ao, "4", d, "idle", 0).outfit.layer.ramp as number[];
          const day = Math.floor(o.findLastIndex((r) => r >= 0) / S.W);
          expect(S.ground - 1 - day, `${g} ${ao} ${d}`).toBe(4);
        }
  });

  it("ngã sấp, ngồi: nhìn từ trước thì thân che hết, hướng khác bàn chân theo cổ chân, không lọt xuống dưới đất", () => {
    const S = (SIZES as any).S;
    for (const g of GIOI)
      for (const d of HUONG)
        for (const [a, f] of [
          ["die", 7],
          ["meditate", 0],
        ] as const) {
          const c = choDat(S, skeleton(S, g, d, a, f, tuTheMau(a, f, d)) as any) as any[];
          expect(c, `${g} ${d} ${a}`).toHaveLength(d === "down" || d === "down_right" ? 0 : 2);
          for (const q of c) {
            expect(q.y).toBeLessThanOrEqual(S.ground - 1);
            const x = q.x + q.khuon[0].length / 2;
            expect(Math.abs(x - q.G.ankle.x), `${g} ${d} ${a}`).toBeLessThanOrEqual(1.5);
          }
        }
  });

  it("màu trầm: không chói (bão hoà, độ sáng dưới ngưỡng), mỗi món một cặp", () => {
    const mau = Object.entries({
      ...(SHOP_MAU as any).boots, ...HAI_KD_MAU, ...HAI_TP2_MAU, ...HAI_TP3_MAU, ...HAI_TP4_MAU, ...HAI_TP5_MAU, ...HAI_TP6_MAU,
    } as Record<string, number[]>); // prettier-ignore
    expect(mau.map(([m]) => m).sort((a, b) => +a - +b)).toEqual(MA_HAI_GON);
    expect(new Set(mau.map(([, c]) => JSON.stringify(c))).size).toBe(16);
    // client nhuộm hài trong game bằng đúng màu của thẻ duyệt
    for (const [m, c] of mau) expect(BOOTS_COLORS[+m], m).toEqual(c);
    for (const [m, cap] of mau)
      for (const c of cap) {
        const k = [c >> 16, (c >> 8) & 255, c & 255];
        const [cao, thap] = [Math.max(...k), Math.min(...k)];
        expect((cao - thap) / cao, `${m} bão hoà #${c.toString(16)}`).toBeLessThan(0.75);
        expect(cao, `${m} sáng #${c.toString(16)}`).toBeLessThanOrEqual(0xc4);
      }
  });

  it("thẻ HAI-04..19: đủ năm hướng gồm hai góc chéo, có bản trước cùng dải khung để so", () => {
    expect(DONG_TAC_HAI.slice(0, 5).map((x: any) => x.ten)).toEqual([
      "Đi xuống",
      "Đi ngang",
      "Đi lên",
      "Chéo xuống",
      "Chéo lên",
    ]);
    const so = khungHai("4", (SHOP_MAU as any).boots[4], "chung").length;
    expect(DONG_TAC_HAI.reduce((t: number, x: any) => t + x.khung, 0)).toBe(so);
    expect(so).toBeLessThanOrEqual(64);
    const the = JSON.parse(fs.readFileSync(repo("docs/art/tu-lam/manifest.json"), "utf8")).ma;
    for (const m of MA_HAI_GON) {
      const ma = `HAI-${m.padStart(2, "0")}`;
      expect(the[ma]?.hien_tai?.anh, ma).toBe(`${ma}/hien-tai.png`);
      expect(the[ma].phuong_an[0].dong_tac, ma).toEqual(DONG_TAC_HAI);
      const [cu, moi] = ["hien-tai.png", "T.png"].map((f) =>
        fs.readFileSync(repo(`docs/art/tu-lam/${ma}/${f}`)),
      );
      expect(cu!.equals(moi!), ma).toBe(false);
      // rộng, cao của PNG (byte 16..24)
      expect(cu!.subarray(16, 24).equals(moi!.subarray(16, 24)), ma).toBe(true);
    }
  });
});
