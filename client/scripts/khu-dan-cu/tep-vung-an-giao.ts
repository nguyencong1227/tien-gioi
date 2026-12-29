/* global console */
/**
 * Dựng dữ liệu bản đồ của vùng ẩn Hàn Giao Lĩnh từ bản phác (#3426), cùng dạng `shared/src/han-mai-lu.ts`, để PR `shared/` chỉ còn việc đăng ký. Game CHƯA có bản đồ này.
 *   npx tsx client/scripts/khu-dan-cu/tep-vung-an-giao.ts <tệp ra .ts>
 * Quái (`monsterCap`) để trống, thưởng và cảnh giới không nằm ở đây: Dev A chốt ở PR `shared/`.
 */
import { writeFileSync } from "node:fs";
import process from "node:process";
import { TILE, type MapDef } from "@tien-gioi/shared";
import * as P from "./phac-vung-an-giao";

export const ID = "tram_uyen_co_that";
/** Tâm trạm phải là số nguyên (luật của `MapDef.town`). */
const TRAM = { cx: Math.floor(P.TRAM[0]), cy: Math.floor(P.TRAM[1]), r: P.TRAM_R };
const px = ([x, y]: readonly [number, number]) => ({ x: x * TILE, y: y * TILE });

/** Lối ra, chỗ truyền thừa (px trên vùng ẩn) và năm khe nứt (điểm neo, px trên Hàn Giao Lĩnh) cho `HiddenZoneDef`. */
export const CHO = { ra: px(P.RA), thua: px(P.THUA), khe: P.KHE.map(([, c]) => px(c)) };

/** Lưới ô: mỗi hàng một chuỗi, mỗi chữ số là giá trị của `T`. */
export const hang = () => {
  const g = P.luoi();
  return Array.from({ length: P.H }, (_, y) => g.subarray(y * P.W, (y + 1) * P.W).join(""));
};

export function banDoAn(): MapDef {
  return {
    id: ID,
    kind: "hidden",
    name: "Trầm Uyên Cổ Thất",
    seed: 20350002,
    w: P.W,
    h: P.H,
    town: TRAM,
    monsterCap: {},
    tiles: Uint8Array.from(hang().join(""), Number),
    walls: P.DO.flatMap(([, , , chan]) => chan.map(([x, y, w, h]) => ({ x, y, w, h }))),
  };
}

/** Mã nguồn TypeScript của bản đồ, để chép vào `shared/src/`. */
export function maNguon() {
  const { tiles: _o, ...d } = banDoAn();
  return `// Vùng ẩn của Hàn Giao Lĩnh. SINH bởi client/scripts/khu-dan-cu/tep-vung-an-giao.ts, đừng sửa lưới bằng tay.
import type { MapDef } from "./map";

/** Mỗi chữ số là một ô (giá trị của \`T\`), hàng trước cột sau. */
const HANG = ${JSON.stringify(hang(), null, 2)};

/** Lối ra, chỗ truyền thừa (px trên vùng ẩn); khe nứt là điểm neo trên Hàn Giao Lĩnh, chỗ đứng cách một ô về phía nam. */
export const CHO = ${JSON.stringify(CHO, null, 2)} as const;

export const banDoAn = (): MapDef => ({
  ...${JSON.stringify(d, null, 2)},
  tiles: Uint8Array.from(HANG.join(""), Number),
});
`;
}

if (process.argv[2] && process.argv[1]?.endsWith("tep-vung-an-giao.ts")) {
  writeFileSync(process.argv[2], maNguon());
  console.log(`đã ghi ${process.argv[2]}`);
}
