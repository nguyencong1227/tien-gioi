// Luyện Hư và Hợp Thể SAU nội dung (#1663 lát 7-A3 / 8-A3, mục 75 đợt 2): săn solo sáu loài Giao tộc / hồn nước (Triều Khư) và sáu loài Hạt tộc (U Hồn Điện), nhịp cả cảnh giới, thu nhập Linh thạch
// so với phí rèn ba món chính bộ VI / VII. Đối xứng với `hoa-than-kinh-te.ts` (CÙNG mô hình ở `simulate.ts`, tính SỐNG từ `shared/`), nên đổi số quái / đồ / phí thì bảng ở `docs/CAN_BANG.md` đổi theo
// (`can-bang-sync.test.ts` giữ bản sinh khớp tệp). Trùm của hai bản đồ đã có ở mục "Trùm nhiều chiêu trên dữ liệu thật"; mục này chỉ tính quái thường (nguyên liệu CHỈ từ trùm không tính giờ cày).
// Bảng "Săn solo" cũng là căn cứ chọn `minRealm` của nhiệm vụ chương 7-8 (`docs/KICH_BAN_CHUONG_7_8.md` mục 1.7): bước giết của chuỗi phải làm được một mình (ô "không an toàn solo" = chưa làm được).
import {
  DROP_TABLES,
  HOP_THE_RECIPES,
  ITEM_BY_ID,
  LUYEN_HU_RECIPES,
  MONSTER_BY_ID,
  REALMS,
  WILD_MONSTERS,
  expToNext,
  sellPrice,
  type RecipeDef,
} from "@tien-gioi/shared";
import { huntRate, monsterEconomy, simulate } from "./simulate";
import { dangerFraction } from "./kim-dan-sau";
import { hoaThanEconomy, withHoaThan } from "./hoa-than-kinh-te";

export const LUYEN_HU_MONSTER_IDS = [
  "han_giao_au",
  "nich_hon",
  "hai_u_linh",
  "thuy_thi",
  "huyen_bang_giao",
  "han_giao_ho_ve",
] as const;
export const HOP_THE_MONSTER_IDS = [
  "sa_hat",
  "me_hat_ve",
  "thiet_giap_hat",
  "huyet_vi_hat",
  "cuu_tiet_hat",
  "thien_doc_hat",
] as const;

/** Ba món CHÍNH mỗi bộ (kiếm, bào, phù: mặc được từ Sơ kỳ, như `HOA_THAN_RECIPES`); hài / ngọc bội rèn riêng không tính vào phí. */
const CHINH_VI = ["kiem_giac_giao", "bao_lan_giao", "phu_cot_long"];
const CHINH_VII = ["kiem_hat_vi", "bao_sa_giap", "kim_sa_phu"];

export interface Chuong {
  realm: number;
  ids: readonly string[];
  recipes: readonly RecipeDef[];
  /** Ví mang vào = phần dư cuối cảnh giới trước (không âm). */
  carry: (expMult: number) => number;
  /** Dựng danh sách săn của mô hình cho chương này (mặc định `withLuyenHuHopThe`; Đại Thừa thêm sáu loài Kiếm Trạch, `dai-thua-kinh-te.ts`). */
  wrap?: <T>(fn: () => T) => T;
}

const wrapOf = (c: Chuong): (<T>(fn: () => T) => T) => c.wrap ?? withLuyenHuHopThe;

const avgDrop = (d: { chance: number; min: number; max: number }) =>
  d.chance * ((d.min + d.max) / 2);

/** Chạy `fn` với quái Kim Đan, Nguyên Anh, Hóa Thần, VÀ mười hai loài Luyện Hư / Hợp Thể trong danh sách săn của mô hình, rồi khôi phục. */
export function withLuyenHuHopThe<T>(fn: () => T): T {
  return withHoaThan(() => {
    for (const id of [...LUYEN_HU_MONSTER_IDS, ...HOP_THE_MONSTER_IDS])
      if (!WILD_MONSTERS.includes(MONSTER_BY_ID[id])) WILD_MONSTERS.push(MONSTER_BY_ID[id]);
    return fn();
  });
}

const luyenHuRecipes = (): RecipeDef[] =>
  LUYEN_HU_RECIPES.filter((r) => CHINH_VI.includes(r.output.itemId));
const hopTheRecipes = (): RecipeDef[] =>
  HOP_THE_RECIPES.filter((r) => CHINH_VII.includes(r.output.itemId));

const LUYEN_HU: Chuong = {
  realm: 6,
  ids: LUYEN_HU_MONSTER_IDS,
  get recipes() {
    return luyenHuRecipes();
  },
  carry: (m) => Math.max(0, hoaThanEconomy(m).tiers.at(-1)!.surplus),
};
const HOP_THE: Chuong = {
  realm: 7,
  ids: HOP_THE_MONSTER_IDS,
  get recipes() {
    return hopTheRecipes();
  },
  carry: (m) => Math.max(0, chuongEconomy(LUYEN_HU, m).tiers.at(-1)!.surplus),
};

export interface SoloCell {
  tier: number;
  monsterId: string;
  expPerHour: number;
  coinPerHour: number;
  killsPerHour: number;
  /** Phần khí huyết (0..) mất mỗi trận */
  danger: number;
}

/** Săn solo từng loài thường ở từng bậc; `null` ở ô không an toàn (mất > 50 % khí huyết / trận). Gọi BÊN TRONG `c.wrap` (mặc định `withLuyenHuHopThe`). */
export function chuongSolo(c: Chuong): Record<string, (SoloCell | null)[]> {
  const out: Record<string, (SoloCell | null)[]> = {};
  for (const id of c.ids) {
    const m = MONSTER_BY_ID[id];
    out[id] = REALMS[c.realm].tiers.map((_, tier) => {
      const h = huntRate(m, c.realm, tier);
      const e = monsterEconomy(m, c.realm, tier);
      if (!h || !e) return null;
      return {
        tier,
        monsterId: id,
        expPerHour: h.rate * 3600,
        coinPerHour: e.totalCoinPerHour,
        killsPerHour: e.killsPerHour,
        danger: dangerFraction(m, c.realm, tier),
      };
    });
  }
  return out;
}

/** Nhịp cảnh giới: từng bậc (nguồn, phút) và tổng giờ (có chuỗi nhiệm vụ hiện có, có đột phá thất bại). */
export function chuongPacing(c: Chuong, expMult = 1) {
  const rows = wrapOf(c)(() => simulate(c.realm, expMult));
  const before = rows.filter((r) => r.realm === c.realm - 1).at(-1)!.total;
  const tiers = rows
    .filter((r) => r.realm === c.realm)
    .map((r) => ({
      tier: r.tier,
      label: r.label,
      bar: r.bar,
      source: r.source,
      minutes: r.minutes,
    }));
  return { tiers, hours: (rows.at(-1)!.total - before) / 60 };
}

/** Nguyên liệu ba món chính: người chơi GIỮ lại để rèn, không bán (nên không tính vào thu nhập). */
export function chuongMaterials(c: Chuong): ReadonlySet<string> {
  return new Set(c.recipes.flatMap((r) => r.inputs.map((i) => i.itemId)));
}

/** Linh thạch / giờ KHẢ DỤNG khi săn solo `monsterId` ở bậc `tier`: tiền rơi + bán đồ rơi, trừ nguyên liệu bộ phải giữ để rèn. */
export function chuongSpendable(c: Chuong, monsterId: string, tier: number): number | null {
  const e = monsterEconomy(MONSTER_BY_ID[monsterId], c.realm, tier);
  if (!e) return null;
  const giu = chuongMaterials(c);
  let sale = 0;
  for (const d of DROP_TABLES[monsterId] ?? [])
    if (!giu.has(d.itemId)) sale += avgDrop(d) * sellPrice(d.itemId);
  return e.coinDropPerHour + e.killsPerHour * sale;
}

export interface BoGear {
  fee: number;
  materials: { itemId: string; qty: number; source: string; hours: number }[];
  /** Giờ cày nguyên liệu (mỗi người, solo; nguyên liệu CHỈ từ trùm không tính) */
  hours: number;
}

/**
 * Ba món chính: phí, nguyên liệu, giờ cày. Mỗi nguyên liệu cày ở loài thường cày NHANH nhất TRONG CÁC LOÀI làm được solo ở bậc nào đó (chỉ khi không loài nào làm được solo mới lấy loài nhanh nhất theo đội); loài chưa an toàn solo ở bậc 0 thì tính ở bậc kế an toàn (cận lạc quan),
 * không có bậc nào an toàn thì theo ĐỘI 2 người ở Hậu kỳ. Nguyên liệu không loài thường nào rơi (chỉ từ trùm) ghi nguồn "" và 0 giờ.
 */
export function chuongBo(c: Chuong): BoGear {
  const need = new Map<string, number>();
  for (const r of c.recipes)
    for (const g of r.inputs) need.set(g.itemId, (need.get(g.itemId) ?? 0) + g.qty);
  const materials = [...need].map(([itemId, qty]) => {
    const r = c.realm;
    let source = "";
    let hours = Infinity;
    let safeSource = false;
    for (const id of c.ids) {
      const d = DROP_TABLES[id]?.find((x) => x.itemId === itemId);
      if (!d) continue;
      const m = MONSTER_BY_ID[id];
      // loài làm được MỘT MÌNH ở bậc nào đó thắng loài chỉ làm được theo đội (đường solo thật, không lạc quan); cùng nhóm thì loài cày NHANH hơn thắng
      const safe = [0, 1, 2].some((t) => huntRate(m, r, t) !== null);
      const h =
        huntRate(m, r, 0) ?? huntRate(m, r, 1) ?? huntRate(m, r, 2) ?? huntRate(m, r, 2, 2)!;
      const gio = (qty / avgDrop(d)) * (h.secPerKill / 3600);
      if ((safe && !safeSource) || (safe === safeSource && gio < hours)) {
        hours = gio;
        source = id;
        safeSource = safe;
      }
    }
    if (!source) return { itemId, qty, source: "", hours: 0 };
    return { itemId, qty, source, hours };
  });
  return {
    fee: c.recipes.reduce((n, r) => n + (r.coin ?? 0), 0),
    materials,
    hours: materials.reduce((n, m) => n + m.hours, 0),
  };
}

export interface EconomyTier {
  tier: number;
  label: string;
  source: string;
  minutes: number;
  coinPerHour: number;
  earned: number;
  cumulative: number;
  feeCumulative: number;
  surplus: number;
}

/** Thu nhập theo nhịp cảnh giới so với phí rèn ba món chính (cả ba mặc được từ Sơ kỳ nên toàn bộ phí đáo hạn ở bậc 0). */
export function chuongEconomy(c: Chuong, expMult = 1) {
  const pace = chuongPacing(c, expMult);
  const bo = wrapOf(c)(() => chuongBo(c));
  const carry = c.carry(expMult);
  let cumulative = carry;
  const tiers: EconomyTier[] = pace.tiers.map((t) => {
    const coinPerHour = wrapOf(c)(() => chuongSpendable(c, t.source, t.tier)) ?? 0;
    const earned = (t.minutes / 60) * coinPerHour;
    cumulative += earned;
    return {
      tier: t.tier,
      label: t.label,
      source: t.source,
      minutes: t.minutes,
      coinPerHour,
      earned,
      cumulative,
      feeCumulative: bo.fee,
      surplus: cumulative - bo.fee,
    };
  });
  return { tiers, bo, carry, hours: pace.hours };
}

/** Số giờ thu nhập (ở bậc `tier`) để trả MỘT lần toàn bộ phí ba món chính. */
export function chuongFeeHours(eco: ReturnType<typeof chuongEconomy>, tier = 0): number {
  return eco.bo.fee / eco.tiers.find((x) => x.tier === tier)!.coinPerHour;
}

export const luyenHuEconomy = (m = 1) => chuongEconomy(LUYEN_HU, m);
export const hopTheEconomy = (m = 1) => chuongEconomy(HOP_THE, m);
export const luyenHuSolo = () => withLuyenHuHopThe(() => chuongSolo(LUYEN_HU));
export const hopTheSolo = () => withLuyenHuHopThe(() => chuongSolo(HOP_THE));
export const luyenHuPacing = (m = 1) => chuongPacing(LUYEN_HU, m);
export const hopThePacing = (m = 1) => chuongPacing(HOP_THE, m);
export const luyenHuMaterials = () => chuongMaterials(LUYEN_HU);
export const hopTheMaterials = () => chuongMaterials(HOP_THE);

const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
const n1 = (x: number) => x.toFixed(1);
const nameOf = (id: string) => MONSTER_BY_ID[id]?.name ?? id;
const itemName = (id: string) => ITEM_BY_ID[id]?.name ?? id;

/** Thân mục Markdown của một chương (ba tiểu mục: săn solo, nhịp, kinh tế); dùng chung cho Luyện Hư / Hợp Thể / Đại Thừa. */
export function renderChuong(c: Chuong, mucTieu: string, boTen: string): string {
  const R = c.realm;
  const solo = wrapOf(c)(() => chuongSolo(c));
  const soloRows = REALMS[R].tiers.flatMap((name, tier) =>
    c.ids.map((id) => {
      const cell = solo[id][tier];
      const label = `${REALMS[R].name} ${name}`;
      return cell
        ? `| ${label} | ${nameOf(id)} | ${n0(cell.expPerHour)} | ${n0(cell.coinPerHour)} | ${n0(cell.killsPerHour)} | ${n0(cell.danger * 100)}% |`
        : `| ${label} | ${nameOf(id)} | không an toàn solo (${n0(dangerFraction(MONSTER_BY_ID[id], R, tier) * 100)}% khí huyết / trận) | – | – | – |`;
    }),
  );
  const eco = chuongEconomy(c);
  const paceRows = eco.tiers.map(
    (t) => `| ${t.label} | ${n0(expToNext(R, t.tier))} | ${nameOf(t.source)} | ${n1(t.minutes)} |`,
  );
  const incomeRows = eco.tiers.map(
    (t) =>
      `| ${t.label} | ${nameOf(t.source)} | ${n0(t.minutes)} | ${n0(t.coinPerHour)} | ${n0(t.earned)} | ${n0(t.cumulative)} | ${n0(t.feeCumulative)} | ${t.surplus >= 0 ? "+" : "-"}${n0(Math.abs(t.surplus))} |`,
  );
  const matRows = eco.bo.materials.map(
    (m) =>
      `| ${itemName(m.itemId)} | ${m.qty} | ${m.source ? nameOf(m.source) : "chỉ từ trùm"} | ${m.source ? n1(m.hours * 60) : "–"} |`,
  );
  const antoan = c.ids.map((id) => {
    const t = solo[id].findIndex((x) => x !== null);
    return `${nameOf(id)} ${t < 0 ? "không bậc nào" : `từ ${REALMS[R].tiers[t]}`}`;
  });
  const first = eco.tiers[0];
  const firstOk = eco.tiers.find((t) => t.surplus >= 0);
  return `Tính SỐNG từ \`shared/\` bằng mô hình ở trên (như mục Hóa Thần). ${mucTieu}

### 1. Săn solo (tu vi / giờ, Linh thạch / giờ gồm bán đồ rơi, con / giờ, khí huyết mất / trận)

Chỗ AN TOÀN solo (mất <= 50 % khí huyết / trận) đầu tiên của từng loài: ${antoan.join("; ")}. Đây là căn cứ chọn \`minRealm\` của bước giết trong nhiệm vụ chương 7-8.

| Bậc | Loài | Tu vi / giờ | Linh thạch / giờ | Con / giờ | Khí huyết mất |
|---|---|---:|---:|---:|---:|
${soloRows.join("\n")}

### 2. Nhịp cả cảnh giới ${REALMS[R].name} (phút; có chuỗi nhiệm vụ hiện có, có đột phá thất bại)

Tổng: **${n1(eco.hours)} giờ** solo.

| Bậc | Thanh | Nguồn tốt nhất | Phút |
|---|---:|---|---:|
${paceRows.join("\n")}

### 3. Kinh tế ${REALMS[R].name}: thu nhập so với phí rèn ${boTen}

Thu nhập theo nhịp mục 2 (săn solo, mỗi bậc nguồn tốt nhất): tiền rơi cộng bán đồ rơi, TRỪ nguyên liệu ${boTen} (người chơi giữ lại để rèn). Ví mang vào = phần dư cuối cảnh giới trước (${n0(eco.carry)}). Chỉ tính ba món chính (kiếm, bào, phù); hài và ngọc bội rèn riêng.

| Bậc | Nguồn | Phút | Linh thạch / giờ (khả dụng) | Kiếm trong bậc | Cộng dồn | Phí rèn cộng dồn | Dư / thiếu |
|---|---|---:|---:|---:|---:|---:|---:|
${incomeRows.join("\n")}

| Nguyên liệu ${boTen} | Cần | Cày ở | Phút cày solo |
|---|---:|---|---:|
${matRows.join("\n")}

Tổng phí rèn ${boTen} **${n0(eco.bo.fee)}** Linh thạch = **${n1(chuongFeeHours(eco))} giờ** thu nhập Sơ kỳ; cày đủ nguyên liệu từ quái thường mất **${n1(eco.bo.hours * 60)} phút** solo (nguyên liệu chỉ từ trùm không tính).

**Đọc bảng.** ${firstOk ? `${boTen.charAt(0).toUpperCase()}${boTen.slice(1)} trả đủ từ ${firstOk.label} (dư ${n0(firstOk.surplus)} cuối bậc${firstOk.tier > 0 ? `; cuối ${REALMS[R].tiers[firstOk.tier - 1]} còn thiếu ${n0(-eco.tiers[firstOk.tier - 1].surplus)}` : ""}). Sơ kỳ kiếm ${n0(first.earned)} trong ${n0(first.minutes)} phút.` : `${boTen.charAt(0).toUpperCase()}${boTen.slice(1)} CHƯA trả đủ trong cả cảnh giới (cuối Hậu kỳ còn thiếu ${n0(-eco.tiers.at(-1)!.surplus)}): cần xem lại phí rèn hoặc nguồn thu.`}
`;
}

/** Mục Markdown "Luyện Hư sau nội dung" cho `docs/CAN_BANG.md`. */
export function renderLuyenHuSau(): string {
  return `## Luyện Hư sau nội dung (#1663 lát 7-A3)

${renderChuong(LUYEN_HU, 'Sáu loài Triều Khư (`docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 3): Hàn Giao Ấu, Nịch Hồn, Hải U Linh, Thủy Thi, Huyền Băng Giao, Hàn Giao Hộ Vệ. Trùm ở mục "Trùm nhiều chiêu trên dữ liệu thật".', "bộ VI")}`;
}

/** Mục Markdown "Hợp Thể sau nội dung" cho `docs/CAN_BANG.md`. */
export function renderHopTheSau(): string {
  return `## Hợp Thể sau nội dung (#1663 lát 8-A3)

${renderChuong(HOP_THE, 'Sáu loài U Hồn Điện (`docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 3): Sa Hạt, Mê Hạt Vệ, Thiết Giáp Hạt, Huyết Vĩ Hạt, Cửu Tiết Hạt, Thiên Độc Hạt. Trùm ở mục "Trùm nhiều chiêu trên dữ liệu thật".', "bộ VII")}`;
}
