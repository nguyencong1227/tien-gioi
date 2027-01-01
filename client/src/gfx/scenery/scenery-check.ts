/**
 * Bộ kiểm THUẦN cho kết quả rải (`docs/THIET_KE_CANH_DA_DANG.md` mục 4.5): `sceneryViolations` trả danh sách vi phạm (rỗng = đạt), chạy trên mọi bản đồ thật ở cả bốn bậc.
 * Bất biến cứng: ĐỒ HOẠ KHÔNG ĐỔI VA CHẠM. Vật chặn chỉ nằm trên ô logic chặn có sẵn và phủ MỌI ô chặn đúng một lần; vật không chặn không đè ô chặn / cổng / hang / NPC.
 * (V8 "vị trí khuôn chặn không đổi theo bậc" so hai bậc với nhau: `sameBlockerFootprints`; V9 tất định / bản đồ không đổi: kiểm ở test.)
 */
import { T } from "@tien-gioi/shared";
import type { Tier } from "../quality";
import {
  ZONE_CLEAR,
  ZONE_ROAD,
  ZONE_TOWN,
  buildZones,
  growsOk,
  type SceneryMap,
  type SceneryNpc,
} from "./scenery-grid";
import {
  TIER_MAX_KINDS,
  TIER_MAX_PRIORITY,
  TIER_MAX_SPRITES,
  type PlacedScenery,
  type SceneryCatalog,
  type SceneryKind,
  type ScenerySet,
} from "./scenery-types";

/** Tối đa chừng này thông báo (một lỗi hệ thống lặp hàng nghìn lần không làm tràn bộ nhớ / log). */
const MAX_REPORTS = 40;
/** Chuỗi giống hệt liền nhau tối đa theo mỗi trục (chống lặp, mục 3.3). */
export const MAX_RUN = 2;

/** Loại ô logic mà vật chặn nhóm `cay` / `canh` phải nằm trên. */
const BLOCK_TILE: Readonly<Record<string, number>> = { cay: T.Tree, canh: T.Rock };

export function sceneryViolations(
  map: SceneryMap,
  set: ScenerySet,
  catalog: SceneryCatalog,
  tier: Tier,
  npcs: readonly SceneryNpc[],
  /**
   * `groups` = nhóm vật chặn mà catalog này CÓ PHẠM VI phủ (mặc định cả `cay` và `canh`). Catalog tạm của L2 chỉ có cây (chưa có hình đá): đưa `["cay"]` thì ô `T.Rock` không bị đòi khuôn / khuôn mặc định
   * (đá giữ hình mặc định cũ); ô `T.Tree` vẫn phải phủ đúng một lần.
   * `sprites` = số vật THỰC SỰ thành sprite (`spriteObjects(...).length`, đá vẽ bằng ô nền không tính) để so trần V7; không đưa (chưa có tileset) thì đếm mọi vật `objects`.
   */
  opts: { groups?: readonly ("cay" | "canh")[]; sprites?: number } = {},
): string[] {
  const covers = {
    cay: (opts.groups ?? ["cay", "canh"]).includes("cay"),
    canh: (opts.groups ?? ["cay", "canh"]).includes("canh"),
  };
  const bad: string[] = [];
  const push = (m: string): void => {
    if (bad.length < MAX_REPORTS) bad.push(m);
  };
  const { w, h } = map.def;
  const tiles = map.tiles;
  const zones = buildZones(map, npcs);
  const cover = new Uint8Array(w * h); // số khuôn phủ ô (mọi loại, kể cả hàng phía trên của vật `floor`)
  const blockCover = new Uint8Array(w * h);
  const sigIds = new Map<string, number>();
  const sigGrid = new Int32Array(w * h); // chữ ký của vật chặn 1x1 (để đếm chuỗi lặp)
  const all: PlacedScenery[] = [...set.objects, ...set.floor];
  const maxPri = TIER_MAX_PRIORITY[tier];

  // V5: catalog đóng (mỗi khuôn có loại ưu tiên 1; có khuôn 1x1 mặc định cho từng loại ô chặn có trong bản đồ)
  const shapes = new Map<string, boolean>();
  for (const k of catalog.kinds) {
    if (!k.blocks) continue; // vật không chặn chỉ bị BỎ ở bậc thấp, không cần khung thay
    const key = `${k.group}|${k.blocks ? 1 : 0}|${k.w}x${k.d}`;
    shapes.set(key, (shapes.get(key) ?? false) || k.priority === 1);
  }
  for (const [key, has] of shapes)
    if (!has)
      push(`V5 catalog: khuôn ${key} không có loại ưu tiên 1 (bậc Thấp không có khung thay)`);
  const hasTree = tiles.includes(T.Tree);
  const hasRock = tiles.includes(T.Rock);
  const default1x1 = (g: string): boolean =>
    catalog.kinds.some(
      (k) => k.group === g && k.blocks && k.w === 1 && k.d === 1 && k.priority === 1,
    );
  if (hasTree && covers.cay && !default1x1("cay"))
    push("V5 catalog: thiếu cây 1x1 ưu tiên 1 cho ô T.Tree");
  if (hasRock && covers.canh && !default1x1("canh"))
    push("V5 catalog: thiếu cảnh chặn 1x1 ưu tiên 1 cho ô T.Rock");

  for (const p of all) {
    const k = p.kind;
    const at = `${k.id}@(${p.x},${p.y})`;
    if (!Number.isInteger(p.variant) || p.variant < 0 || p.variant >= k.frames.length)
      push(`V5 ${at}: biến thể ${p.variant} ngoài 0..${k.frames.length - 1}`);
    for (const f of k.frames) if (!catalog.frames.has(f)) push(`V5 ${at}: khung "${f}" không có`);
    if (!k.blocks && k.height >= 3) push(`V3 ${at}: vật không chặn cao ${k.height} >= 3`);
    const rows = k.blocks ? 0 : k.height - k.d; // hàng ô nhìn phía trên chân (vật `floor`)
    for (let j = -rows; j < k.d; j++)
      for (let i = 0; i < k.w; i++) {
        const cx = p.x + i;
        const cy = p.y + j;
        if (cx < 0 || cy < 0 || cx >= w || cy >= h) {
          push(`V1 ${at}: ô (${cx},${cy}) ngoài bản đồ`);
          continue;
        }
        const idx = cy * w + cx;
        cover[idx]!++;
        const t = tiles[idx]!;
        const z = zones[idx]!;
        if (k.blocks) {
          blockCover[idx]!++;
          if (t !== BLOCK_TILE[k.group])
            push(
              `V1 ${at}: ô (${cx},${cy}) không phải ô chặn ${k.group === "cay" ? "T.Tree" : "T.Rock"}`,
            );
          continue;
        }
        if (t === T.Tree || t === T.Rock)
          push(`V3 ${at}: vật không chặn nằm trên ô chặn (${cx},${cy})`);
        else if (t === T.Water && !k.grows.includes("nuoc"))
          push(`V3 ${at}: vật không chặn trên nước (${cx},${cy})`);
        if (z & ZONE_CLEAR)
          push(`V3 ${at}: nằm trong vùng giữ trống (cổng / hang / NPC) tại (${cx},${cy})`);
        if (k.height >= 2 && z & ZONE_ROAD)
          push(`V3 ${at}: vật cao ${k.height} nằm trên hành lang đường chính (${cx},${cy})`);
        if (z & ZONE_TOWN && !k.grows.includes("trong_tran"))
          push(`V3 ${at}: nằm trong lòng trấn nhưng không có trong_tran (${cx},${cy})`);
        if (j >= 0 && t !== T.Tree && t !== T.Rock && !growsOk(map, zones, cx, cy, k.grows))
          push(`V3 ${at}: ô (${cx},${cy}) không hợp cột Mọc ở`);
      }
    if (k.blocks && k.w === 1 && k.d === 1 && p.x >= 0 && p.y >= 0 && p.x < w && p.y < h) {
      const key = `${k.id}#${p.variant}`;
      let id = sigIds.get(key);
      if (id === undefined) sigIds.set(key, (id = sigIds.size + 1));
      sigGrid[p.y * w + p.x] = id;
    }
  }

  // V2 + V4: mọi ô chặn thuộc đúng MỘT khuôn chặn; không khuôn nào chồng khuôn khác
  for (let i = 0; i < w * h; i++) {
    const t = tiles[i]!;
    const x = i % w;
    const y = (i - x) / w;
    if (((t === T.Tree && covers.cay) || (t === T.Rock && covers.canh)) && blockCover[i] !== 1)
      push(
        blockCover[i] === 0
          ? `V2 ô chặn (${x},${y}) không có khuôn nào phủ (tường tàng hình)`
          : `V2 ô chặn (${x},${y}) bị ${blockCover[i]} khuôn chặn phủ (cây ma)`,
      );
    if (cover[i]! > 1) push(`V4 ô (${x},${y}) bị ${cover[i]} khuôn chồng lên nhau`);
  }

  // V6: chuỗi vật chặn 1x1 giống hệt liền nhau <= MAX_RUN theo mỗi trục (chỉ đòi khi bậc này có >= 3 chữ ký khác nhau để chọn)
  // Độ đa dạng TÍNH RIÊNG từng nhóm (cây / đá): với chỉ hai chữ ký không thể tránh đồng thời chuỗi ngang và chuỗi dọc, nên nhóm có < 3 chữ ký không bị đòi.
  const variety = new Map<string, number>();
  for (const k of catalog.kinds)
    if (k.blocks && k.w === 1 && k.d === 1 && k.priority <= maxPri)
      variety.set(k.group, (variety.get(k.group) ?? 0) + k.frames.length);
  const sigGroup = new Map<number, string>();
  for (const [key, id] of sigIds) sigGroup.set(id, key.split(".")[1]!);
  for (let i = 0; i < sigGrid.length; i++) {
    const sg = sigGrid[i]!;
    if (sg !== 0 && (variety.get(sigGroup.get(sg)!) ?? 0) < 3) sigGrid[i] = 0;
  }
  {
    for (let y = 0; y < h; y++) {
      let run = 0;
      let prev = 0;
      for (let x = 0; x < w; x++) {
        const sg = sigGrid[y * w + x]!;
        run = sg !== 0 && sg === prev ? run + 1 : sg !== 0 ? 1 : 0;
        prev = sg;
        if (run > MAX_RUN) push(`V6 hàng ${y}: ${run} vật giống hệt liền nhau kết thúc ở cột ${x}`);
      }
    }
    for (let x = 0; x < w; x++) {
      let run = 0;
      let prev = 0;
      for (let y = 0; y < h; y++) {
        const sg = sigGrid[y * w + x]!;
        run = sg !== 0 && sg === prev ? run + 1 : sg !== 0 ? 1 : 0;
        prev = sg;
        if (run > MAX_RUN) push(`V6 cột ${x}: ${run} vật giống hệt liền nhau kết thúc ở hàng ${y}`);
      }
    }
  }

  // V7: trần theo bậc
  const kindsInTier = catalog.kinds.filter((k) => k.priority <= maxPri).length;
  if (kindsInTier > TIER_MAX_KINDS[tier])
    push(`V7 ${kindsInTier} loại ở bậc ${tier} > trần ${TIER_MAX_KINDS[tier]}`);
  const sprites = opts.sprites ?? set.objects.length;
  if (sprites > TIER_MAX_SPRITES[tier])
    push(`V7 ${sprites} sprite ở bậc ${tier} > trần ${TIER_MAX_SPRITES[tier]}`);
  for (const p of all)
    if (p.kind.priority > maxPri && !p.kind.blocks)
      push(`V7 ${p.kind.id}: ưu tiên ${p.kind.priority} không được có ở bậc ${tier}`);
  return bad;
}

/** Danh sách khuôn CHẶN (ô, cỡ chân) đã sắp xếp: V8 so hai bậc phải trả CÙNG danh sách (cây không "nhảy" khi người chơi đổi chất lượng). */
export function blockerFootprints(set: ScenerySet): string[] {
  return [...set.objects, ...set.floor]
    .filter((p) => p.kind.blocks)
    .map((p: PlacedScenery) => `${p.x},${p.y},${p.kind.w}x${p.kind.d}`)
    .sort();
}

/** Loại `k` có phải khuôn nhiều ô không (dùng cho thống kê / test). */
export const isMultiTile = (k: SceneryKind): boolean => k.w * k.d > 1;
