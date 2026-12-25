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
  /** Hàng chữ: `.` nền tuyết, `o` đá lát, `=` đường (đứng được); `x` / `X` là mặt đảo nhưng có vật chiếm chỗ (NƯỚC trong dữ liệu); dấu cách = trống. */
  readonly luoi: readonly string[];
}

const SKY_CHU: Readonly<Record<string, T>> = { ".": T.Grass, o: T.Stone, "=": T.Dirt };

/**
 * Thiên Môn Hạ, hồ tây bắc (bố cục của J, #2992: `client/scripts/ky-canh/bo-cuc-thien-mon-ha.ts`, phải khớp `oDung`). Đường lên: bờ đông -> cầu xích -> B -> cầu mây -> A -> cầu mây -> C.
 */
export const SKY_PIECES: Readonly<Record<string, readonly SkyPiece[]>> = {
  thien_mon_ha: [
    {
      ten: "A",
      x: 31,
      y: 13,
      luoi: [
        "  xxxxx  ",
        " XXXXXXX ",
        "XXXXXXXXX",
        "xXXXXXXXx",
        "xooooooox",
        "xooooooox",
        ".ooooooo.",
        " oo.oo.==",
      ],
    },
    { ten: "C", x: 27, y: 20, luoi: [" .x. ", ".ooo.", "xooo.", " .ox "] },
    { ten: "B", x: 38, y: 23, luoi: ["==..x", "=====", "x====", " .x. "] },
    { ten: "cau_xich", x: 43, y: 24, luoi: ["oo", "oo"] },
    { ten: "cau_may_b", x: 38, y: 21, luoi: ["oo", "oo"] },
    { ten: "cau_may_c", x: 32, y: 21, luoi: ["oo", "oo"] },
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

/** Ô mặt đảo bị vật chiếm (`x` / `X`): NƯỚC trong dữ liệu nhưng bản vẽ phẳng phải coi là mặt đảo, kẻo giữa đảo có lỗ nước. */
export const SKY_ISLAND_BLOCKED: Readonly<Record<string, readonly { x: number; y: number }[]>> =
  Object.fromEntries(
    Object.entries(SKY_PIECES).map(([mapId, pieces]) => [
      mapId,
      pieces.flatMap((p) =>
        p.luoi.flatMap((row, dy) =>
          [...row].flatMap((c, dx) =>
            c === "x" || c === "X" ? [{ x: p.x + dx, y: p.y + dy }] : [],
          ),
        ),
      ),
    ]),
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
