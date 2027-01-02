import { mapDefFromTiled, T, TILE, GameMap } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { CLOSED_TILED_MAP_FILES } from "../../../shared/src/map-files-closed";
import { ME_HAT_HOANG } from "./bo-cuc-me-hat";
import { chanCua, hinhCua } from "./do-lac-ha-rong";
import { vatKhu } from "./vat-khu";

const m = new GameMap(mapDefFromTiled(CLOSED_TILED_MAP_FILES.me_hat_hoang, TILE));
const ngoai = ME_HAT_HOANG.ngoai!;
const oCua = (ds: readonly (readonly [number, number, number, number])[]) => {
  const ra = new Set<string>();
  for (const [x, y, w, h] of ds)
    for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) ra.add(`${a},${b}`);
  return [...ra].sort();
};

describe("đồ cảnh Mê Hạt Hoang (#3746)", () => {
  it("ô chặn trong tệp bản đồ đúng bằng chân của các hình: không tường vô hình, không hình đi xuyên", () => {
    const hinh = oCua(ngoai.flatMap(chanCua));
    expect(hinh.length).toBeGreaterThan(100);
    expect(oCua(m.def.walls!.map((o) => [o.x, o.y, o.w, o.h] as const))).toEqual(hinh);
  });

  it("chân hình đứng giữa ô chặn, kể cả hình có chân lệch khung (đuôi Hạt, cọc dẫn đường)", () => {
    const vat = vatKhu(ME_HAT_HOANG);
    const lech: string[] = [];
    ngoai.forEach((d, i) => {
      const [o] = chanCua(d);
      if (!o || o[2] > 1) return; // chân rộng: hình cân giữa khung
      const s = hinhCua(d);
      const cot = Array.from({ length: s.w }, (_, x) => x).filter((x) =>
        [2, 3, 4, 5].some((j) => s.alpha(x, s.h - j) > 0),
      );
      const giua = d[1] + ((cot[0]! + cot.at(-1)! + 1) / 2 - vat[i]!.neo[0]) / (TILE / 2);
      if (Math.abs(giua - d[1]) > 0.35) lech.push(`${d[0]} ${d[1]},${d[2]}: ${giua.toFixed(2)}`);
    });
    expect(lech).toEqual([]);
  });

  it("không cây nào mọc ngay trước mặt đồ cảnh hay trên vũng độc", () => {
    const loi: string[] = [];
    for (const d of ngoai) {
      const [x, y] = [d[1], d[2]];
      const o = chanCua(d)[0] ?? [Math.floor(x) - 1, Math.floor(y - 0.4), 3, 0];
      for (let b = o[1] + o[3]; b < o[1] + o[3] + 3; b++)
        for (let a = o[0]; a < o[0] + o[2]; a++)
          if (d[0] !== "hat_chum_vo" && m.tileAt(a, b) === T.Tree) loi.push(`${d[0]} ${a},${b}`);
    }
    expect(loi).toEqual([]);
  });
});
