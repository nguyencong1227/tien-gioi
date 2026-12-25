/**
 * Đảo bay đi lên được (#2989, QUYET_DINH_M3 mục 105.2, `docs/THIET_KE_DAO_BAY.md`). KHÔNG có tầng cao: đảo và cầu là ô đi được bình thường đặt trên mặt hồ, "bay" chỉ là hình.
 * Tệp này là NGUỒN DUY NHẤT của danh sách ô: tệp bản đồ (`shared/maps/<id>.json`) và bố cục hình của client phải khớp (test canh). Toạ độ tính bằng Ô.
 */
import { T } from "./map";

export interface SkyTile {
  readonly x: number;
  readonly y: number;
  readonly t: T;
}

export interface SkyPiece {
  readonly ten: string;
  /** Góc trên-trái (ô bản đồ). */
  readonly x: number;
  readonly y: number;
  /** Hàng chữ: `.` nền tuyết, `o` đá lát, `=` đường, dấu cách = không đứng được. */
  readonly luoi: readonly string[];
}

const SKY_CHU: Readonly<Record<string, T>> = { ".": T.Grass, o: T.Stone, "=": T.Dirt };

/** Thiên Môn Hạ, hồ tây bắc. Đường lên: bờ đông -> cầu xích -> B -> bậc mây -> A; C nối B bằng cầu mây. */
export const SKY_PIECES: Readonly<Record<string, readonly SkyPiece[]>> = {
  thien_mon_ha: [
    {
      ten: "A",
      x: 31,
      y: 13,
      luoi: ["  .....  ", " ooooooo ", "ooooooooo", ".ooooooo.", ".ooooooo.", "  ..o..= "],
    },
    { ten: "B", x: 38, y: 22, luoi: [".=.. ", ".====", ".==..", " ... "] },
    { ten: "C", x: 27, y: 20, luoi: [" ... ", ".ooo.", ".ooo.", " ... "] },
    { ten: "cau_xich", x: 43, y: 23, luoi: ["====", "===="] },
    { ten: "bac_may", x: 38, y: 19, luoi: ["oo", "oo", "oo"] },
    { ten: "cau_may", x: 32, y: 21, luoi: ["oooooo", "oooooo"] },
  ],
};

function tilesOf(pieces: readonly SkyPiece[]): SkyTile[] {
  const seen = new Map<string, SkyTile>();
  for (const p of pieces)
    p.luoi.forEach((row, dy) =>
      [...row].forEach((c, dx) => {
        const t = SKY_CHU[c];
        const x = p.x + dx;
        const y = p.y + dy;
        if (t !== undefined && !seen.has(`${x},${y}`)) seen.set(`${x},${y}`, { x, y, t });
      }),
    );
  return [...seen.values()];
}

/** Mọi ô đứng được của đảo + cầu theo bản đồ (ô chồng nhau: mảnh khai TRƯỚC thắng). */
export const SKY_ISLAND_TILES: Readonly<Record<string, readonly SkyTile[]>> = Object.fromEntries(
  Object.entries(SKY_PIECES).map(([mapId, pieces]) => [mapId, tilesOf(pieces)]),
);

const SKY_KEYS: ReadonlyMap<string, ReadonlySet<string>> = new Map(
  Object.entries(SKY_ISLAND_TILES).map(([id, list]) => [
    id,
    new Set(list.map((s) => `${s.x},${s.y}`)),
  ]),
);

/** Ô `(tx, ty)` của bản đồ `mapId` có thuộc đảo / cầu không. */
export const onSkyIsland = (mapId: string, tx: number, ty: number): boolean =>
  SKY_KEYS.get(mapId)?.has(`${tx},${ty}`) ?? false;
