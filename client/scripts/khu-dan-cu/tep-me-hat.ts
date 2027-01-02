/* global console */
/**
 * Dựng tệp Tiled của Mê Hạt Hoang từ bản phác 192 x 168 (`phac-me-hat-rong.ts`, #3746) để đăng ký vào `CLOSED_MAPS`. Chưa có cổng; năm quái thường sinh theo `monsterCap`, trùm thêm sau (#3746).
 * Đã dựng MỘT lần vào `shared/maps/me_hat_hoang.json`; từ đó tệp Tiled là nguồn duy nhất, sửa phác không đổi bản đồ.
 *   npx tsx client/scripts/khu-dan-cu/tep-me-hat.ts <tệp ra .json> && npm run map:build -w server me_hat_hoang
 */
import { writeFileSync } from "node:fs";
import process from "node:process";
import { formatTiledJson, type TiledMap } from "@tien-gioi/shared";
import * as P from "./phac-me-hat-rong";
import { gopO } from "./tep-han-giao";

/** Điểm ảnh mỗi ô trong tệp Tiled (nửa `TILE` của game). */
const O = 16;
/** Vùng trấn Sa Ổ Trạm (ô: x, y, rộng, cao): ôm bốn lều buôn và giếng. */
export const TRAM: readonly (readonly [number, number, number, number])[] = [[18, 55, 20, 16]];

export function tepBanDo(): TiledMap {
  const g = P.luoi();
  const nen = new Set(P.DO.flatMap(P.chanDo));
  const chu = (name: string, value: unknown) => ({ name, value }) as { name: string; value: string }; // prettier-ignore
  const [cx, cy] = P.ME_HAT_RONG.tram;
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
      chu("id", "me_hat_hoang"),
      chu("name", "Mê Hạt Hoang"),
      chu("townName", "Sa Ổ Trạm"),
      chu("wildName", "Mê Hạt Hoang"),
      chu("seed", 20350002),
      chu(
        "monsterCap",
        JSON.stringify({
          doc_giac_trung: 16,
          sa_giac_xa: 12,
          xuong_rong_tinh: 10,
          quy_dien_chu: 8,
          hu_cot_thuu: 6,
        }),
      ),
      { name: "townZone", type: "string", value: JSON.stringify(TRAM) },
      { name: "walls", type: "string", value: JSON.stringify(gopO((x, y) => nen.has(y * P.W + x), P.W, P.H)) }, // prettier-ignore
      { name: "handEdited", type: "bool", value: true },
    ],
    tilesets: [{ firstgid: 1, name: "logic" }],
    layers: [
      { type: "tilelayer", name: "logic", width: P.W, height: P.H, data: Array.from(g, (t) => t + 1) }, // prettier-ignore
      {
        type: "objectgroup",
        name: "objects",
        objects: [
          { id: 1, name: "town", class: "town", x: cx * O, y: cy * O, point: true, properties: [chu("r", 5)] }, // prettier-ignore
        ],
      },
    ],
  } as unknown as TiledMap;
}

if (process.argv[2] && process.argv[1]?.endsWith("tep-me-hat.ts")) {
  writeFileSync(process.argv[2], formatTiledJson(tepBanDo()));
  console.log(`đã ghi ${process.argv[2]}`);
}
