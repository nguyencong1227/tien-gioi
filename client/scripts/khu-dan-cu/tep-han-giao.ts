/* global console */
/**
 * Dựng tệp Tiled của Hàn Giao Lĩnh từ bản phác (#3426) để PR nối bản đồ chỉ còn việc đăng ký. CHƯA ghi vào `shared/maps/`: game chưa có bản đồ này.
 *   npx tsx client/scripts/khu-dan-cu/tep-han-giao.ts <tệp ra .json> [tệp số liệu .json]
 * Tên trạm và tên cổng là đề xuất, quái để trống: chờ sổ lore (#3424) và bảng quái (#3425).
 */
import { writeFileSync } from "node:fs";
import process from "node:process";
import { formatTiledJson, TILE, type TiledMap } from "@tien-gioi/shared";
import type { Hop } from "./bo-cuc";
import * as P from "./phac-han-giao-rong";

/** Điểm ảnh mỗi ô trong tệp Tiled (nửa `TILE` của game). */
const O = 16;

/** Gộp các ô thoả `f` thành dải ngang, dải cùng cột liền hàng thì nối dọc: ít chữ nhật, không chồng nhau. */
export function gopO(f: (x: number, y: number) => boolean, w = P.W, h = P.H): Hop[] {
  const ra: [number, number, number, number][] = [];
  let tren = new Map<string, [number, number, number, number]>();
  for (let y = 0; y < h; y++) {
    const nay: typeof tren = new Map();
    for (let x = 0; x < w; x++) {
      if (!f(x, y)) continue;
      let n = 1;
      while (x + n < w && f(x + n, y)) n++;
      const khoa = `${x},${n}`;
      const cu = tren.get(khoa);
      if (cu) cu[3]++;
      const o = cu ?? ([x, y, n, 1] as [number, number, number, number]);
      if (!cu) ra.push(o);
      nay.set(khoa, o);
      x += n;
    }
    tren = nay;
  }
  return ra;
}

const px = ([x, y]: readonly [number, number]) => ({ x: Math.round(x * TILE), y: Math.round(y * TILE) }); // prettier-ignore

/** Số liệu cho PR `shared/` (px thế giới), để khỏi chép tay từ bản phác. Loài quái, vật hái và luật dịch chuyển KHÔNG ở đây: Dev A và D chốt. */
export const soLieu = () => ({
  npc: P.NPC.map(([vai, c, the]) => ({ vai, the, ...px(c) })),
  /** `MapDef.core` (ô). Khai ở sổ bản đồ, tệp Tiled không có. */
  core: P.LOI,
  /** Khung elip theo `SpawnZoneDef` (`x`, `y` là góc trên trái); `trum` là tâm sân đánh trùm; `ngoaiLoi` thì khai ở `outerZones`, còn lại ở `spawnZones`. */
  vungQuai: P.VUNG_QUAI.map(([ten, [x, y], rx, ry, trum]) => ({
    ten,
    shape: "ellipse" as const,
    ...px([x - rx, y - ry]),
    w: rx * 2 * TILE,
    h: ry * 2 * TILE,
    ngoaiLoi: x < P.LOI.x || y < P.LOI.y || x >= P.LOI.x + P.LOI.w || y >= P.LOI.y + P.LOI.h,
    ...(trum && { trum: px(trum) }),
  })),
  /** `MapDef.waypoints` */
  dichChuyen: P.DICH_CHUYEN.map(([name, c, id]) => ({ id, name, ...px(c) })),
  diemHai: P.HAI.map(px),
  kyNgo: P.KY_NGO.map(px),
});

export function tepBanDo(): TiledMap {
  const g = P.luoi();
  const nen = new Set(P.DO.flatMap(P.chanDo).map(([x, y]) => y * P.W + x));
  // chỗ chặn mà ô nền không nói được: nhà, rào, chân đồ cảnh
  const tuong = [
    ...P.NHA.map(([, o]) => o),
    ...gopO((x, y) => P.raoTrai(x, y)),
    ...gopO((x, y) => nen.has(y * P.W + x)),
  ];
  const [cx, cy] = P.CONG;
  const chu = (name: string, value: unknown) => ({ name, value }) as { name: string; value: string }; // prettier-ignore
  return {
    type: "map",
    orientation: "orthogonal",
    infinite: false,
    width: P.W,
    height: P.H,
    tilewidth: O,
    tileheight: O,
    properties: [
      chu("schema", 1),
      chu("id", "han_giao_linh"),
      chu("name", "Hàn Giao Lĩnh"),
      chu("townName", "Băng Ổ Trạm"),
      chu("wildName", "Hàn Giao Lĩnh"),
      chu("seed", 20350001),
      chu("monsterCap", "{}"),
      { name: "townZone", type: "string", value: JSON.stringify(P.TRAI) },
      { name: "walls", type: "string", value: JSON.stringify(tuong) },
      { name: "handEdited", type: "bool", value: true },
    ],
    tilesets: [{ firstgid: 1, name: "logic" }],
    layers: [
      { type: "tilelayer", name: "logic", width: P.W, height: P.H, data: Array.from(g, (t) => t + 1) }, // prettier-ignore
      {
        type: "objectgroup",
        name: "objects",
        objects: [
          { id: 1, name: "town", class: "town", x: (P.OX + 104.5) * O, y: (P.OY + 90.5) * O, point: true, properties: [chu("r", 5)] }, // prettier-ignore
          {
            id: 10,
            name: "han_giao_linh_nam",
            class: "portal",
            x: cx * O,
            y: cy * O,
            point: true,
            properties: [
              chu("id", "han_giao_linh_nam"),
              chu("name", "Hồi Triều Quan"),
              chu("toMap", "trieu_khu"),
              chu("toPortal", "trieu_khu_tay"),
              chu("r", 2 * O),
              chu("safeR", P.CONG_R * O),
              chu("spawnX", cx * O),
              chu("spawnY", (cy - 4) * O),
            ],
          },
        ],
      },
    ],
  } as unknown as TiledMap;
}

if (process.argv[2] && process.argv[1]?.endsWith("tep-han-giao.ts")) {
  writeFileSync(process.argv[2], formatTiledJson(tepBanDo()));
  if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(soLieu(), null, 2) + "\n");
  console.log(`đã ghi ${process.argv[2]}`);
}
