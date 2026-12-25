// Hài gọn 4-19 (QUYET_DINH_M3 mục 106 điểm 6, #2986): ăn với chân, đúng phối cảnh, bàn chân không to, bám đất, màu trầm.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { HAI_KD_MAU } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS } from "./gen-avatar.mjs";
import { MA_HAI_GON, haiGonLayer } from "./hai-gon.mjs";
import { PART, bodyLayer } from "./layers.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { SHOP_MAU } from "./shop.mjs";
import { HAI_TP2_MAU } from "./trang-phuc-2.mjs";
import { HAI_TP3_MAU } from "./trang-phuc-3.mjs";
import { HAI_TP4_MAU } from "./trang-phuc-4.mjs";
import { HAI_TP5_MAU } from "./trang-phuc-5.mjs";
import { HAI_TP6_MAU } from "./trang-phuc-6.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CO = Object.values(SIZES as Record<string, any>).map((s) => [s.id, s] as const);
const GIOI = ["nam", "nu"];
const CHAN = [PART.LEG_R, PART.LEG_L];
/** Chỉ số điểm ảnh của một chân trong lớp. */
const o = (L: any, S: any, part: number) =>
  Array.from({ length: S.W * S.H }, (_, i) => i).filter(
    (i) => L.ramp[i] >= 0 && L.part[i] === part,
  );
const day = (p: number[], S: any) => Math.max(...p.map((i) => Math.floor(i / S.W)));

describe("hài gọn 4-19", () => {
  it("đủ mười sáu mã", () => {
    expect(MA_HAI_GON).toEqual(Array.from({ length: 16 }, (_, i) => String(i + 4)));
  });

  it.each(CO)(
    "%s: MỌI khung: hài phủ kín bàn chân trần, không chạm mép ảnh",
    (_i, S) => {
      let dem = 0;
      for (const g of GIOI)
        for (const d of DRAWN_DIRS)
          for (const [a, n] of Object.entries(SHEET_ANIMS))
            for (let f = 0; f < (n as number); f++) {
              const J = skeleton(S, g, d, a, f) as any;
              const than = bodyLayer(S, J);
              const ban = CHAN.flatMap((c) => {
                const G = c === PART.LEG_R ? J.legR : J.legL;
                // ngồi thiền / gục: gối thấp hơn cổ chân, phần dưới cổ chân là BẮP CHÂN (áo che), không phải bàn chân
                if (a === "die" || a === "meditate") return [];
                return o(than, S, c).filter((i) => Math.floor(i / S.W) >= Math.round(G.ankle.y));
              });
              dem += ban.length;
              for (const m of MA_HAI_GON) {
                const L = haiGonLayer(S, J, m);
                for (const i of ban)
                  if (L.ramp[i]! < 0)
                    expect.fail(`${m} ${g} ${d} ${a} ${f}: hở (${i % S.W},${Math.floor(i / S.W)})`);
                for (let y = 0; y < S.H; y++)
                  if (L.ramp[y * S.W]! >= 0 || L.ramp[y * S.W + S.W - 1]! >= 0)
                    expect.fail(`${m} ${g} ${d} ${a} ${f}: chạm mép hàng ${y}`);
              }
            }
      expect(dem).toBeGreaterThan(1000);
    },
    60000,
  );

  it.each(CO)(
    "%s: đứng yên: đế nằm đúng mặt đất, bàn chân không to, nhìn thẳng không chìa mũi sang hai bên",
    (_i, S) => {
      const lon = S.W >= 48 ? 2 : 0;
      for (const g of GIOI)
        for (const d of DRAWN_DIRS) {
          const J = skeleton(S, g, d, "idle", 0) as any;
          for (const m of MA_HAI_GON) {
            const L = haiGonLayer(S, J, m);
            for (const c of CHAN) {
              const p = o(L, S, c);
              const nhan = `${m} ${g} ${d} ${c}`;
              expect(day(p, S), nhan).toBe(S.ground - 1);
              const G = c === PART.LEG_R ? J.legR : J.legL;
              // hài 11 có cánh, hài 18 có đuôi lửa ở hàng trên đế nên chỉ đo đế
              const x = p.filter((i) => Math.floor(i / S.W) >= S.ground - (m === "11" || m === "18" ? 1 : 2)).map((i) => i % S.W); // prettier-ignore
              expect(Math.max(...x) - Math.min(...x) + 1, nhan).toBeLessThanOrEqual(
                (d === "right" ? 5 : 4) + lon,
              );
              // mép NGOÀI của bàn chân không vượt cổ chân quá một điểm (cỡ lớn: hai)
              if (d !== "right") {
                const ngoai = G.ankle.x > J.hipC.x ? Math.max(...x) + 1 - G.ankle.x : G.ankle.x - Math.min(...x); // prettier-ignore
                expect(ngoai, nhan).toBeLessThanOrEqual(2.01 + lon / 2);
              }
            }
          }
        }
    },
  );

  it.each(CO)("%s: đi ngang: chân sau nhấc gót, mũi giữ đất; có khung như vậy", (_i, S) => {
    for (const g of GIOI)
      for (const m of MA_HAI_GON) {
        let nhac = 0;
        for (let f = 0; f < (SHEET_ANIMS as any).walk; f++) {
          const J = skeleton(S, g, "right", "walk", f) as any;
          const L = haiGonLayer(S, J, m);
          for (const c of CHAN) {
            const G = c === PART.LEG_R ? J.legR : J.legL;
            const p = o(L, S, c);
            // đáy của từng cột bàn chân: cột gót (trái cùng) so với cột mũi (phải cùng) dưới cổ chân
            const duoi = (cot: number) => day(p.filter((i) => i % S.W === cot), S); // prettier-ignore
            const x0 = Math.floor(G.ankle.x);
            if (
              G.ankle.x < G.hip.x - 1 &&
              S.ground - 1 - Math.round(G.ankle.y + S.footH - 1) >= 2
            ) {
              if (duoi(x0 + 2) - duoi(x0 - 1) >= 1) nhac++;
              else expect.fail(`${m} ${g} khung ${f}: gót chân sau không nhấc`);
            }
          }
        }
        expect(nhac, `${m} ${g}`).toBeGreaterThan(0);
      }
  });

  it("màu trầm: không chói (bão hoà, độ sáng dưới ngưỡng), mỗi món một cặp", () => {
    const mau = Object.entries({
      ...(SHOP_MAU as any).boots, ...HAI_KD_MAU, ...HAI_TP2_MAU, ...HAI_TP3_MAU, ...HAI_TP4_MAU, ...HAI_TP5_MAU, ...HAI_TP6_MAU,
    } as Record<string, number[]>); // prettier-ignore
    expect(mau.map(([m]) => m).sort((a, b) => +a - +b)).toEqual(MA_HAI_GON);
    expect(new Set(mau.map(([, c]) => JSON.stringify(c))).size).toBe(16);
    for (const [m, cap] of mau)
      for (const c of cap) {
        const k = [c >> 16, (c >> 8) & 255, c & 255];
        const [cao, thap] = [Math.max(...k), Math.min(...k)];
        expect((cao - thap) / cao, `${m} bão hoà #${c.toString(16)}`).toBeLessThan(0.75);
        expect(cao, `${m} sáng #${c.toString(16)}`).toBeLessThanOrEqual(0xc4);
      }
  });

  it("thẻ duyệt HAI-04..17 có ảnh bản cũ để so trước | sau", () => {
    const the = JSON.parse(fs.readFileSync(repo("docs/art/tu-lam/manifest.json"), "utf8")).ma;
    for (const m of MA_HAI_GON.filter((k) => +k <= 17)) {
      const ma = `HAI-${m.padStart(2, "0")}`;
      expect(the[ma]?.hien_tai?.anh, ma).toBe(`${ma}/hien-tai.png`);
      const [cu, moi] = ["hien-tai.png", "T.png"].map((f) =>
        fs.readFileSync(repo(`docs/art/tu-lam/${ma}/${f}`)),
      );
      expect(cu!.equals(moi!), ma).toBe(false);
    }
  });
});
