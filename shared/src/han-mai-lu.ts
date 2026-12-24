// Vùng ẩn mẫu 1 "Hàn Mai Lư" (#2663, docs/VUNG_AN.md): bản đồ và khe đá ở Hàn Vân Lĩnh. Chỗ ứng viên nằm ở máy chủ (`server/src/hidden/zones.ts`),
// mỗi chỗ cách khe đá một ô về phía nam. File này bị `map.ts` nhập, nên chỉ nhập KIỂU từ đó (tránh vòng nhập lúc nạp); `T` nhận qua tham số.
import type { MapDef, T as Tile } from "./map";
import type { PropDef } from "./props";

export const HAN_MAI_LU_ID = "han_mai_lu";

/** Năm khe đá GIỐNG HỆT nhau trên `han_van` (điểm neo px): mã nguồn không cho biết chỗ nào đang mở. */
export const HAN_VAN_DA_KHE: readonly PropDef[] = [
  { id: "da_khe_1", kind: "da_khe", x: 784, y: 784 },
  { id: "da_khe_2", kind: "da_khe", x: 3216, y: 848 },
  { id: "da_khe_3", kind: "da_khe", x: 976, y: 2192 },
  { id: "da_khe_4", kind: "da_khe", x: 3440, y: 2064 },
  { id: "da_khe_5", kind: "da_khe", x: 1680, y: 1104 },
];

const W = 48;
const H = 56;
const TOWN = { cx: 24, cy: 46, r: 7 };
/** Hàng vách ngăn thạch thất: chỉ hở hai ô giữa, nơi đặt `cua_that`. */
const WALL_ROW = 23;
/** Tùng / đá rải trên bãi tuyết (ô góc trên trái của mỗi cụm 2x2), không đè đường giữa. */
const CLUMPS: readonly (readonly [number, number, "tree" | "rock"])[] = [
  [6, 27, "tree"],
  [15, 29, "rock"],
  [32, 26, "tree"],
  [39, 31, "tree"],
  [10, 35, "tree"],
  [35, 37, "rock"],
  [7, 44, "tree"],
  [39, 45, "tree"],
  [12, 50, "rock"],
  [34, 50, "tree"],
];

/** Ô của Hàn Mai Lư, nam -> bắc: trạm quanh lư, bãi tuyết, vách có cửa, thạch thất. */
function tiles(T: typeof Tile): Uint8Array {
  const t = new Uint8Array(W * H).fill(T.Grass);
  const set = (x: number, y: number, v: Tile) => (t[y * W + x] = v);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const edge = x < 3 || x >= W - 3 || y < 3 || y >= H - 3;
      const chamber = y >= 8 && y < WALL_ROW && x >= 14 && x < 34;
      const door = y === WALL_ROW && (x === 23 || x === 24);
      if (chamber) set(x, y, T.Stone);
      else if (edge || (y <= WALL_ROW && !door)) set(x, y, T.Rock);
      else if (Math.hypot(x + 0.5 - TOWN.cx, y + 0.5 - TOWN.cy) <= TOWN.r) set(x, y, T.Stone);
      else if (x === 23 || x === 24) set(x, y, y < TOWN.cy ? T.Dirt : T.Grass);
    }
  for (const [cx, cy, kind] of CLUMPS)
    for (const [dx, dy] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      set(cx + dx!, cy + dy!, kind === "tree" ? T.Tree : T.Rock);
  return t;
}

export function hanMaiLuDef(T: typeof Tile): MapDef {
  return {
    id: HAN_MAI_LU_ID,
    kind: "hidden",
    name: "Hàn Mai Lư",
    seed: 20261225,
    w: W,
    h: H,
    town: TOWN,
    townName: "Mai Lư",
    wildName: "Hàn Mai Lư",
    // quái Hàn Vân sẵn có; số liệu không đổi
    monsterCap: { phong_nha: 6, cot_tuong: 4 },
    tiles: tiles(T),
    props: [
      { id: "lu_tranh", kind: "lu_tranh", x: 768, y: 1344 },
      { id: "cua_that", kind: "cua_that", x: 768, y: 768 },
      { id: "tran_do", kind: "tran_do", x: 768, y: 456 },
    ],
  };
}
