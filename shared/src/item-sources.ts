// Kiểm toán NGUỒN của mọi vật phẩm (issue #751; gom vào `check:content` ở Phần 2 #1200): mọi vật phẩm phải có
// ít nhất MỘT đường vào game (rơi quái / cửa hàng / cửa hàng tông / công thức / thưởng nhiệm vụ + nhiệm vụ tông /
// đổi NPC / rương bí cảnh), trừ ngoại lệ có chú thích; mọi nguyên liệu (type "material") phải được ít nhất một nơi
// DÙNG TỚI (không là nguyên liệu "chết"); mọi ĐÍCH nguồn trỏ tới (rơi / mua / thành phẩm / thưởng / đổi / rương)
// phải là vật phẩm CÓ THẬT (không itemId rác); đầu vào nguyên liệu (công thức, bước collect nhiệm vụ thường) KHÔNG
// kiểm ở đây — do recipes.test.ts / quests.test.ts canh.
//
// Các hàm ở đây là THUẦN, dùng chung giữa `item-sources.test.ts` (chứng minh hướng `give`/`get` của TRADES, ngoại
// lệ...) và `server/scripts/check-content.ts` (Phần 2 #1200: chạy trong CI, đỏ khi dữ liệu sai). KHÔNG đổi số dữ
// liệu game — chỉ kiểm chứng (test chéo). Báo cáo đầy đủ ở docs/KIEM_TOAN_VAT_PHAM.md.
import { DROP_TABLES, ITEMS } from "./items";
import { QUESTS } from "./quests";
import { RECIPES } from "./recipes";
import { TRADES } from "./npcs";
import { DUNGEONS } from "./dungeon";
import { SHOPS } from "./currency";
import { SECT_QUESTS, SECT_SHOP } from "./sect-depth";
import { OWNER_GEAR_ITEMS } from "./owner-gear";
import { FINAL_CHOICE_DEFS } from "./final-choice";
import { TOWER_REWARD } from "./tower";
import { LINH_THU } from "./linh-thu";

export type Source =
  | "drop"
  | "shop"
  | "recipe"
  | "quest"
  | "trade"
  | "dungeon"
  | "tower"
  | "sect_shop"
  | "sect_quest"
  | "final_choice"
  // Trứng linh thú (mục 121 B4, #3599): bị tiêu khi ấp (`linh-thu.ts` — máy chủ trừ một quả khi bắt đầu ấp).
  | "linh_thu";

/** Các bảng dữ liệu mà kiểm toán đọc. Mặc định là bảng THẬT; ca kiểm chứng truyền bảng giả để chứng minh hướng `give` / `get` của TRADES không bị đảo. */
export interface AuditTables {
  drops: Record<string, ReadonlyArray<{ itemId: string }>>;
  shops: ReadonlyArray<{ itemIds: readonly string[] }>;
  recipes: ReadonlyArray<{
    output: { itemId: string };
    inputs: ReadonlyArray<{ itemId: string }>;
  }>;
  quests: ReadonlyArray<{
    id?: string;
    rewards: { items?: ReadonlyArray<{ itemId: string }> };
    steps: ReadonlyArray<{ kind: string; itemId?: string }>;
  }>;
  trades: ReadonlyArray<{
    give: ReadonlyArray<{ itemId: string }>;
    get: { itemId: string };
  }>;
  dungeons: ReadonlyArray<{ reward?: { items: ReadonlyArray<{ itemId: string }> } }>;
  towerRewards: ReadonlyArray<{ items: ReadonlyArray<{ itemId: string }> }>;
  sectShop: ReadonlyArray<{ itemId: string }>;
  /** Vật phẩm KỶ NIỆM do máy chủ trao khi chọn lựa chọn cuối (`FinalChoiceDef.keepsakeId`, #1703 lát 10-E): có nguồn riêng, và không bị coi là "nguyên liệu chết" (chỉ để lưu niệm). */
  keepsakes: readonly string[];
  sectQuests: ReadonlyArray<{
    byTier: Record<
      string,
      {
        rewards: { items?: ReadonlyArray<{ itemId: string }> };
        steps: ReadonlyArray<{ kind: string; itemId?: string }>;
      }
    >;
  }>;
  /** Trứng linh thú bị tiêu khi ấp (`LINH_THU[].eggItemId`, mục 121 B4): trứng chưa có nguồn rơi / bán (việc sau #3600) nhưng cơ chế ấp ĐÃ tiêu một quả mỗi lần nở → KHÔNG là nguyên liệu chết. */
  linhThuEggs: readonly string[];
}

const REAL_TABLES: AuditTables = {
  drops: DROP_TABLES,
  shops: SHOPS,
  recipes: RECIPES,
  quests: QUESTS,
  trades: TRADES,
  dungeons: DUNGEONS,
  towerRewards: Object.values(TOWER_REWARD).flatMap((band) =>
    Object.values(band).map((r) => ({ items: r.items })),
  ),
  sectShop: SECT_SHOP,
  sectQuests: SECT_QUESTS,
  keepsakes: Object.values(FINAL_CHOICE_DEFS).map((d) => d.keepsakeId),
  linhThuEggs: LINH_THU.map((d) => d.eggItemId),
};

/**
 * Mọi cách vật phẩm `itemId` được NGƯỜI CHƠI NHẬN (không trùng): rơi quái / mua cửa hàng / mua cửa hàng tông / chế thành phẩm / thưởng nhiệm vụ / thưởng nhiệm vụ tông / NPC đổi cho / rương bí cảnh.
 * Dùng cho kiểm tra "mọi vật phẩm có ít nhất MỘT đường vào".
 */
export function sourcesOf(itemId: string, tables: Partial<AuditTables> = {}): Source[] {
  const T = { ...REAL_TABLES, ...tables };
  const out: Source[] = [];
  // 1. Rơi từ quái (DROP_TABLES)
  for (const table of Object.values(T.drops)) {
    if (table.some((d) => d.itemId === itemId)) {
      out.push("drop");
      break;
    }
  }
  // 2. Bán ở cửa hàng (SHOPS)
  if (T.shops.some((s) => s.itemIds.includes(itemId))) out.push("shop");
  // 3. Thành phẩm công thức (RECIPES)
  if (T.recipes.some((r) => r.output.itemId === itemId)) out.push("recipe");
  // 4. Thưởng nhiệm vụ (QUESTS[].rewards.items)
  if (T.quests.some((q) => q.rewards.items?.some((r) => r.itemId === itemId))) out.push("quest");
  // 5. NPC đổi cho (TRADES[].get): `get` = vật phẩm NGƯỜI CHƠI NHẬN (máy chủ `systems/npc.ts` `trade()` thêm `[t.get]`); `give` là thứ người chơi NỘP
  if (T.trades.some((t) => t.get.itemId === itemId)) out.push("trade");
  // 6. Phần thưởng bí cảnh (DUNGEONS[].reward.items)
  if (T.dungeons.some((d) => d.reward?.items.some((r) => r.itemId === itemId))) out.push("dungeon");
  // thưởng tháp: xong tầng Vô Nhai Uyên (`TOWER_REWARD[band][role].items`)
  if (T.towerRewards.some((r) => r.items.some((it) => it.itemId === itemId))) out.push("tower");
  // 7. Mua ở cửa hàng tông môn (SECT_SHOP): món chỉ có ở đây sẽ KHÔNG bị báo mồ côi khi D thay bảng thật (M8.7)
  if (T.sectShop.some((e) => e.itemId === itemId)) out.push("sect_shop");
  // 8. Thưởng nhiệm vụ tông (SECT_QUESTS[].byTier[*].rewards.items)
  if (
    T.sectQuests.some((t) =>
      Object.values(t.byTier).some((def) => def.rewards.items?.some((r) => r.itemId === itemId)),
    )
  )
    out.push("sect_quest");
  // 9. Vật phẩm kỷ niệm của lựa chọn cuối (#1703 lát 10-E): máy chủ trao một lần khi chọn (`systems/final-choice`)
  if (T.keepsakes.includes(itemId)) out.push("final_choice");
  return out;
}

/**
 * Mọi cách nguyên liệu `itemId` bị TIÊU THỤ (không trùng): làm nguyên liệu đầu vào công thức / mục thu thập nhiệm vụ / mục thu thập nhiệm vụ tông / NPC thu lấy khi đổi đồ.
 * Dùng cho kiểm tra "mọi nguyên liệu được ít nhất một nơi dùng tới" (không là nguyên liệu chết).
 */
export function consumedBy(itemId: string, tables: Partial<AuditTables> = {}): Source[] {
  const T = { ...REAL_TABLES, ...tables };
  const out: Source[] = [];
  // 1. Nguyên liệu đầu vào công thức (RECIPES[].inputs)
  if (T.recipes.some((r) => r.inputs.some((ing) => ing.itemId === itemId))) out.push("recipe");
  // 2. Mục thu thập nhiệm vụ (QUESTS[].steps collect)
  if (T.quests.some((q) => q.steps.some((s) => s.kind === "collect" && s.itemId === itemId)))
    out.push("quest");
  // 3. NPC thu lấy khi đổi đồ (TRADES[].give): `give` = nguyên liệu NGƯỜI CHƠI NỘP (máy chủ trừ `t.give`)
  if (T.trades.some((t) => t.give.some((g) => g.itemId === itemId))) out.push("trade");
  // 4. Mục thu thập nhiệm vụ tông (SECT_QUESTS[].byTier[*].steps kind collect): nguyên liệu chỉ dùng cho tông sẽ KHÔNG bị báo chết
  if (
    T.sectQuests.some((t) =>
      Object.values(t.byTier).some((def) =>
        def.steps.some((s) => s.kind === "collect" && s.itemId === itemId),
      ),
    )
  )
    out.push("sect_quest");
  // 5. Trứng linh thú bị ấp (`LINH_THU[].eggItemId`, mục 121 B4): máy chủ trừ một quả khi bắt đầu ấp (`linhThuHatch`)
  if (T.linhThuEggs.includes(itemId)) out.push("linh_thu");
  return out;
}

/**
 * Vật phẩm CÓ Ý ĐỊNH không cần nguồn rơi / bán / chế (ngoại lệ): mỗi mục kèm lý do. Cập nhật khi phát hiện vật phẩm mồ côi hợp lệ.
 * Hiện: (1) bốn thảo dược Động phủ (#3560) — thu từ luống (`dong-phu`), chưa nối sinh/harvest (việc sau); khi nối rồi thì gỡ;
 * (2) sáu trứng linh thú (#3599) — nguồn rơi / bán là việc sau #3600; trứng ĐÃ được cơ chế ấp tiêu thụ (`consumedBy` → `linh_thu`) nên KHÔNG là nguyên liệu chết.
 */
export const NGOAI_LE: Readonly<Record<string, string>> = {
  nam_chi_do: "linh dược Động phủ, thu từ luống (chưa nối sinh/harvest; việc sau #3560)",
  sam: "linh dược Động phủ, thu từ luống (chưa nối sinh/harvest; việc sau #3560)",
  lan_bang: "linh dược Động phủ, thu từ luống (chưa nối sinh/harvest; việc sau #3560)",
  cuc_vang: "linh dược Động phủ, thu từ luống (chưa nối sinh/harvest; việc sau #3560)",
  // Sáu trứng linh thú (mục 121 B4, #3599): nguồn rơi / bán là việc sau #3600 (sau khi D mô phỏng); hiện chỉ cơ chế ấp tiêu thụ.
  trung_bach_linh_ho: "trứng linh thú (mục 121 B4); nguồn rơi / bán là việc sau #3600",
  trung_kim_mao_thu: "trứng linh thú (mục 121 B4); nguồn rơi / bán là việc sau #3600",
  trung_ngan_nguyet_au_lang: "trứng linh thú (mục 121 B4); nguồn rơi / bán là việc sau #3600",
  trung_bach_van_au_ho: "trứng linh thú (mục 121 B4); nguồn rơi / bán là việc sau #3600",
  trung_thanh_ngoc_linh_xa: "trứng linh thú (mục 121 B4); nguồn rơi / bán là việc sau #3600",
  trung_bach_hac: "trứng linh thú (mục 121 B4); nguồn rơi / bán là việc sau #3600",
};

/** Vật phẩm MỒ CÔI: không có nguồn vào nào VÀ không nằm trong bảng ngoại lệ `ngoaiLe` (nhận tham số để ca kiểm chứng dùng bảng giả). */
export function orphans(
  ids: readonly string[],
  sourcesFor: (id: string) => readonly Source[],
  ngoaiLe: Readonly<Record<string, string>> = NGOAI_LE,
): string[] {
  return ids.filter((id) => sourcesFor(id).length === 0 && !Object.hasOwn(ngoaiLe, id));
}

/**
 * Vi phạm NGUỒN vật phẩm (Phần 2 #1200, chạy trong `check:content`): (1) vật phẩm mồ côi — không nguồn vào nào;
 * (2) owner-gear lang thang ngoài ITEMS (sẽ KHÔNG bị kiểm nguồn); (3) nguyên liệu chết — không nơi nào dùng;
 * (4) mọi ĐÍCH nguồn trỏ tới (rơi / mua / thành phẩm / thưởng / đổi / rương) là itemId KHÔNG có trong ITEMS (rác);
 *     đầu vào nguyên liệu KHÔNG kiểm ở đây (xem chú thích trên). Trả danh sách lỗi (rỗng = sạch). Đọc bảng THẬT.
 */
export interface ItemSourceInput {
  items?: ReadonlyArray<{ id: string; type?: string }>;
  tables?: Partial<AuditTables>;
  ownerGear?: ReadonlyArray<{ id: string }>;
}

export function itemSourceViolations(input: ItemSourceInput = {}): string[] {
  const bad: string[] = [];
  const items = input.items ?? ITEMS;
  const T: AuditTables = { ...REAL_TABLES, ...input.tables };
  const gear = input.ownerGear ?? OWNER_GEAR_ITEMS;
  const valid = new Set(items.map((i) => i.id));

  // (1) Mọi vật phẩm có ít nhất MỘT nguồn vào (không mồ côi).
  const src = new Map<string, Source[]>();
  for (const i of items) src.set(i.id, sourcesOf(i.id, T));
  for (const id of orphans(
    items.map((i) => i.id),
    (id) => src.get(id) ?? [],
  ))
    bad.push(
      `vật phẩm mồ côi: ${id} (không có nguồn rơi / cửa hàng / công thức / thưởng / đổi / rương)`,
    );

  // (2) Owner-gear đều là vật phẩm CÓ TRONG ITEMS → thừa hưởng kiểm nguồn ở trên; lang thang ngoài ITEMS sẽ KHÔNG bị kiểm.
  for (const g of gear)
    if (!valid.has(g.id))
      bad.push(`owner-gear lang thang ngoài ITEMS: ${g.id} (sẽ KHÔNG bị kiểm nguồn)`);

  // (3) Mọi nguyên liệu (type "material") được ít nhất một nơi DÙNG TỚI (không là nguyên liệu chết).
  for (const m of items) {
    if (m.type !== "material") continue;
    if (T.keepsakes.includes(m.id)) continue; // vật phẩm kỷ niệm: để lưu niệm, không ai dùng tới là CÓ CHỦ Ý
    if (consumedBy(m.id, T).length === 0)
      bad.push(`nguyên liệu chết: ${m.id} (không công thức / nhiệm vụ / đổi đồ nào dùng tới)`);
  }

  // (4) Mọi tham chiếu nguồn phải trỏ tới vật phẩm CÓ THẬT (không itemId rác).
  const ref = (loc: string, id: string | undefined) => {
    if (typeof id !== "string" || !valid.has(id))
      bad.push(`${loc}: vật phẩm ${id ?? "(thiếu)"} lạ`);
  };
  for (const [kind, table] of Object.entries(T.drops))
    for (const d of table) ref(`DROP_TABLES[${kind}]`, d.itemId);
  for (const s of T.shops) for (const id of s.itemIds) ref("SHOPS", id);
  for (const r of T.recipes) ref(`RECIPES ${r.output.itemId}`, r.output.itemId);
  for (const q of T.quests)
    for (const rw of q.rewards.items ?? []) ref(`QUEST ${q.id ?? "?"} reward`, rw.itemId);
  for (const t of T.trades) {
    for (const g of t.give) ref("TRADES give", g.itemId);
    ref("TRADES get", t.get.itemId);
  }
  for (const d of T.dungeons)
    for (const r of d.reward?.items ?? []) ref("DUNGEON reward", r.itemId);
  for (const r of T.towerRewards) for (const it of r.items) ref("TOWER reward", it.itemId);
  for (const e of T.sectShop) ref("SECT_SHOP", e.itemId);
  for (const id of T.keepsakes) ref("FINAL_CHOICE keepsake", id);
  for (const t of T.sectQuests)
    for (const def of Object.values(t.byTier)) {
      for (const rw of def.rewards.items ?? []) ref("SECT_QUEST reward", rw.itemId);
      for (const s of def.steps) if (s.kind === "collect") ref("SECT_QUEST collect", s.itemId);
    }

  return bad;
}
