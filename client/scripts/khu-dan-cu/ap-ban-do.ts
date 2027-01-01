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
import { adoptTiledMaps, formatTiledJson, getMap, T, TILE, type TiledMap } from "@tien-gioi/shared";
import { KHU_DAN_CU_NPC } from "../../../shared/src/khu-dan-cu";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { BAC_NUOC, BO_CUC, chanDo, nenMoi, type BoCuc } from "./bo-cuc";
import { chanCua } from "./do-lac-ha-rong";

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

/** Vùng trấn, chỗ chặn (nhà, tường, gốc cây, đồ to) theo ô; chỗ NPC theo px. */
export function khuCua(bc: BoCuc) {
  return {
    zone: bc.vung.map((o) => [...o]),
    walls: [
      ...bc.nha.flatMap((c) => c.chan ?? []).map((o) => [...o]),
      ...bc.cay.map(([, x, y]) => [x, y, 1, 1]),
      ...chanDo(bc).map((o) => [...o]),
      ...(bc.ngoai ?? []).map(chanCua).flatMap((o) => (o ? [[...o]] : [])),
    ],
    npcs: Object.fromEntries(
      Object.entries(bc.npc).map(([id, [x, y]]) => [
        id,
        { x: Math.round(x * TILE), y: Math.round(y * TILE) },
      ]),
    ),
  };
}

/**
 * Bảng chỗ đứng NPC sau khi áp `ids`: nơi đã áp trước đó GIỮ NGUYÊN (chỉ áp một nơi mà ghi đè cả bảng thì NPC nơi kia về toạ độ cũ, có thể nằm trong nhà).
 * Thứ tự theo `BO_CUC` nên áp gộp hay áp lẻ đều ra cùng một tệp.
 */
export function bangNpc(ids: readonly string[], cu: typeof KHU_DAN_CU_NPC = KHU_DAN_CU_NPC) {
  const la = Object.keys(cu).filter((id) => !BO_CUC.some((bc) => bc.map === id));
  if (la.length) throw new Error(`bảng NPC có nơi không còn bố cục: ${la.join(", ")}`);
  return Object.fromEntries(
    BO_CUC.filter((bc) => ids.includes(bc.map) || Object.hasOwn(cu, bc.map)).map((bc) => [
      bc.map,
      ids.includes(bc.map) ? khuCua(bc).npcs : cu[bc.map]!,
    ]),
  );
}

async function chay(ids: string[]) {
  adoptTiledMapFiles();
  const nhan = BO_CUC.filter((bc: BoCuc) => ids.includes(bc.map) && !bc.chiHinh);
  if (!nhan.length || nhan.length !== ids.length)
    throw new Error(
      `cần id trong: ${BO_CUC.filter((b: BoCuc) => !b.chiHinh)
        .map((b) => b.map)
        .join(", ")}`,
    );
  // tệp nguồn có thể vừa đổi cỡ (bản `.logic.json` còn cũ tới khi `map:build`): dựng ô nền từ chính tệp nguồn
  adoptTiledMaps(
    Object.fromEntries(
      ids.map((id) => [id, JSON.parse(fs.readFileSync(`${SHARED}maps/${id}.json`, "utf8"))]),
    ),
  );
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
> = ${JSON.stringify(bangNpc(ids))};
`;
  fs.writeFileSync(ra, await format(ma, { ...(await resolveConfig(ra)), parser: "typescript" }));
  console.log(
    `đã áp ${ids.join(", ")}; chạy tiếp: npm run map:build -w server -- <id>, rồi npm run build:packs -w client (thiếu thì client bỏ gói vì sai băm)`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await chay(process.argv.slice(2));
