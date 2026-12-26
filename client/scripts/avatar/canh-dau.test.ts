// Phụ kiện bay cạnh đầu không được nhảy qua nhảy lại hai bên đầu trong lúc đứng, đi, chạy (Dev N soát ở #3168: PK-57, 73, 80, 81).
// Đo trên khung và tư thế THẬT của gói v2 (`DONG_TAC` + `tuThe`): bộ khung cũ `SHEET_ANIMS` nhún ít hơn nên không lộ lỗi.
import { expect, it } from "vitest";
import { frameLayers, LOOKS } from "./compose.mjs";
import { DONG_TAC, tuThe } from "./dong-tac.mjs";
import { DRAWN_DIRS, GENDERS } from "./gen-avatar.mjs";
import { SIZES } from "./rig.mjs";

const S = (SIZES as any).S;
/** Mọi món đặt bằng `canhDau`. */
const MON = ["53", "54", "57", "59", "62", "65", "73", "77", "80", "81", "84", "86", "88", "92"];

it.each(MON)("PK-%s: tâm món không dời quá 8 điểm giữa hai khung liền nhau", (m) => {
  const loi: string[] = [];
  for (const g of GENDERS)
    for (const d of DRAWN_DIRS)
      for (const a of ["idle", "walk", "run"]) {
        const n = (DONG_TAC as any)[a].khung as number;
        expect(n, a).toBeGreaterThan(1);
        const tam = Array.from({ length: n }, (_, f) => {
          const look = { ...(LOOKS as any)[g], kiem: null, phuKien: m };
          const L = (frameLayers(S, look, d, a, f, (tuThe as any)(a, f, d)).parts as any).accessory
            .layer;
          let [t, c] = [0, 0];
          for (let y = 0; y < S.H; y++)
            for (let x = 0; x < S.W; x++) if (L.at(x, y) >= 0) [t, c] = [t + x, c + 1];
          return t / c;
        });
        // khung cuối nối vòng về khung đầu
        tam.forEach((x, f) => {
          const lech = Math.abs(x - tam[(f + 1) % n]!);
          if (!(lech <= 8)) loi.push(`${g} ${d} ${a} ${f}: ${lech.toFixed(1)}`);
        });
      }
  expect(loi.slice(0, 12)).toEqual([]);
});
