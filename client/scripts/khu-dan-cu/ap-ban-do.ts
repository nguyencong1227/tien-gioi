/* global console */
/**
 * Đưa bố cục khu dân cư vào bản đồ thật (mục 114, #3175): CHỈ chạy cho nơi người dùng đã duyệt.
 *   npx tsx client/scripts/khu-dan-cu/ap-ban-do.ts lac_ha && npm run map:build -w server -- lac_ha && npm run build:packs -w client
 * Ghi hai chỗ: `shared/maps/<id>.json` (ô nền ở lớp `logic`, thuộc tính `townZone`, `walls`, `handEdited`), và chỗ đứng NPC ở `shared/src/khu-dan-cu.ts`.
 * Chạy lại nhiều lần cho cùng kết quả; sửa bố cục thì sửa `bo-cuc.ts` rồi chạy lại, đừng sửa tay hai tệp kia.
 */
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { formatTiledJson, getMap, T, TILE, type TiledMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { BAC_NUOC, BO_CUC, nenMoi, type BoCuc } from "./bo-cuc";

const SHARED = fileURLToPath(new URL("../../../shared/", import.meta.url));

/** Ô nền của game: như ảnh mẫu, riêng ô dưới cầu và sàn là đất / đá vì phải đi được (hình cầu che kín). */
export function nenGame(bc: BoCuc): Uint8Array {
  const o = nenMoi(bc);
  const w = getMap(bc.map)!.def.w;
  for (const c of bc.nha) {
    if (!BAC_NUOC.includes(c.v)) continue;
    const [x, y, a, b] = c.o;
    for (let j = y; j < y + b; j++)
      o.fill(c.v === "cau" && !c.p?.go ? T.Stone : T.Dirt, j * w + x, j * w + x + a);
  }
  return o;
}

/** Vùng trấn, chỗ chặn (nhà, tường, gốc cây) theo ô; chỗ NPC theo px. */
export function khuCua(bc: BoCuc) {
  return {
    zone: bc.vung.map((o) => [...o]),
    walls: [
      ...bc.nha.flatMap((c) => c.chan ?? []).map((o) => [...o]),
      ...bc.cay.map(([, x, y]) => [x, y, 1, 1]),
    ],
    npcs: Object.fromEntries(
      Object.entries(bc.npc).map(([id, [x, y]]) => [
        id,
        { x: Math.round(x * TILE), y: Math.round(y * TILE) },
      ]),
    ),
  };
}

async function chay(ids: string[]) {
  adoptTiledMapFiles();
  const nhan = BO_CUC.filter((bc) => ids.includes(bc.map));
  if (!nhan.length || nhan.length !== ids.length)
    throw new Error(`cần id trong: ${BO_CUC.map((b) => b.map).join(", ")}`);
  for (const bc of nhan) {
    const khu = khuCua(bc);
    const tep = `${SHARED}maps/${bc.map}.json`;
    const m = JSON.parse(fs.readFileSync(tep, "utf8")) as TiledMap;
    const lop = m.layers.find((l) => l.name === "logic") as { data: number[] };
    lop.data = Array.from(nenGame(bc), (t) => t + 1);
    m.properties = [
      ...(m.properties ?? []).filter((p) => !["handEdited", "townZone", "walls"].includes(p.name)),
      { name: "townZone", type: "string", value: JSON.stringify(khu.zone) },
      { name: "walls", type: "string", value: JSON.stringify(khu.walls) },
      { name: "handEdited", type: "bool", value: true },
    ];
    fs.writeFileSync(tep, formatTiledJson(m));
  }
  const ra = `${SHARED}src/khu-dan-cu.ts`;
  const ma = `// TỆP SINH bởi \`client/scripts/khu-dan-cu/ap-ban-do.ts\` từ bố cục \`bo-cuc.ts\` (QUYET_DINH_M3 mục 114): đừng sửa tay.

/** Bản đồ đã áp khu dân cư -> id NPC -> chỗ đứng (px thế giới). Vùng trấn và tường nằm trong \`shared/maps/<id>.json\`. */
export const KHU_DAN_CU_NPC: Readonly<
  Record<string, Readonly<Record<string, { readonly x: number; readonly y: number }>>>
> = ${JSON.stringify(Object.fromEntries(nhan.map((bc) => [bc.map, khuCua(bc).npcs])))};
`;
  fs.writeFileSync(ra, await format(ma, { ...(await resolveConfig(ra)), parser: "typescript" }));
  console.log(
    `đã áp ${ids.join(", ")}; chạy tiếp: npm run map:build -w server -- <id>, rồi npm run build:packs -w client (thiếu thì client bỏ gói vì sai băm)`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await chay(process.argv.slice(2));
