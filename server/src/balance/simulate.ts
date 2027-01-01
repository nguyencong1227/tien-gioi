// Mô phỏng thô thời gian tu luyện (bảng tính cân bằng, issue #28).
// Dùng đúng các công thức trong shared/ (chỉ số, thanh tu vi, quái, đả tọa, đột phá),
// cộng vài giả định về cách người chơi săn quái (ghi rõ trong ASSUME).
// Chạy `npm run can-bang -w server` để in bảng ra docs/CAN_BANG.md.
import {
  ITEMS,
  EQUIP_SLOTS,
  PUBLIC_EQUIP_SLOTS,
  emptyEquipment,
  stepOf,
  type Equipment,
  WILD_MONSTERS,
  MEDITATE,
  REALMS,
  QUESTS,
  SKILLS,
  breakthroughChance,
  isPeak,
  expToNext,
  killExp,
  meditateExpPerSec,
  partyExpShare,
  statsFor,
  type MonsterKind,
  COIN_DROPS,
  DROP_TABLES,
  ITEM_BY_ID,
  sellPrice,
  buyPrice,
  calcDuyen,
  UNLOCK_BY_ID,
} from "@tien-gioi/shared";

/** Giả định về lối chơi. Đổi ở đây nếu thấy không giống người chơi thật. */
export const ASSUME = {
  /** Thời gian tìm và tới con quái kế tiếp (giây) */
  searchSec: {
    tho: 6,
    lang: 8,
    ho: 12,
    mang: 90,
    // Quái Kim Đan (M6, #403): đàn dày, vùng hẹp hơn ngoài hoang; trùm như Xích Mãng
    suong_ho: 10,
    thach_quy: 12,
    doc_thiem: 14,
    // Hồ tộc ở Hồ Lâm Hải (#2038 lát Hồ-A): lấy theo loài cùng vai (Hắc Hổ 12 s cho Trúc Cơ; Sương Hồ / Thạch Quy / Độc Thiềm cho Kim Đan); loài sâu thưa hơn nên tìm lâu hơn
    ngan_ho: 10,
    nhi_vi_linh_ho: 12,
    hong_diep_ho: 12,
    huyen_ho: 10,
    ngu_vi_yeu_ho: 12,
    cuu_vi_thien_ho: 14,
    // Xà tộc ở Ma Xà Hoang (#2104 lát Xà-A): lấy theo độ sâu trong bản đồ (cùng mẫu Hồ: nông tìm nhanh, sâu thưa tìm lâu). CHƯA đo `search-check.ts` (bản đồ chưa sinh).
    thanh_lan_mang: 10,
    thanh_lan_xa: 12,
    xa_tram: 12,
    bich_lan_xa: 13,
    xa_ma_mang: 14,
    kim_lan_mang: 14,
    // Hai trùm Hồ tộc (lát Hồ-A2): như Hắc Giao / Xích Mãng
    ngoc_dien_ho_co: 90,
    van_tuong_ho_vuong: 90,
    hac_giao: 90,
    // Quái Nguyên Anh (M7.9): lấy theo loài Kim Đan cùng vai (Sương Hồ, Thạch Quy, Độc Thiềm, Hắc Giao). Hàn Vân thưa hơn Âm Sương
    // (20 / 16 / 12 / 12 con so với 24 / 18 / 18), nên đây là cận lạc quan; `search-check.ts` chưa đo Hàn Vân.
    han_lang: 10,
    phong_nha: 10,
    cot_tuong: 12,
    doc_tuoc: 14,
    thien_han_vuong: 90,
    // Sói Hóa Thần của Lang Hoang (D1 #1466 lát A3): lấy theo loài Nguyên Anh cùng vai (Hàn Lang / Phong Nha / Cốt Tượng / Độc Tước); 62 con trên bản đồ 128 x 112 (Hàn Vân 62 trên 128 x 128 nên Lang Hoang
    // hơi dày hơn). Loài sâu thưa hơn nên tìm lâu hơn. `search-check.ts` chưa đo Lang Hoang (đo sau khi trùm vào).
    da_lang: 10,
    hac_phong_lang: 10,
    huyet_nguyet_lang: 12,
    xich_diem_lang: 12,
    thuong_nguyet_lang: 14,
    ngan_nguyet_lang: 14,
    // Quái Hóa Thần của Uy Vân Kinh (D1 #1466 lát A3 chương 6): cùng cỡ bản đồ (128 x 112) và cùng 62 con như Lang Hoang; loài đông (16 / 12) tìm nhanh, loài thưa (8 / 6) tìm lâu. Chưa đo bằng `search-check.ts`.
    luyen_huyet_de_tu: 10,
    nga_quy: 10,
    cuong_thi: 12,
    huyet_mi: 12,
    huyet_anh: 14,
    huyet_sat_chan_truyen: 14,
    // Trùm Uy Vân Kinh (D1 lát E chương 6): như hai trùm Lang Hoang
    huyet_hai_lao_ma: 90,
    huyet_ma_ho_phap: 90,
    // Trùm Lang Hoang (D1 lát B): như Thiên Hàn Vương (trùm chỉ vài con cả bản đồ, đi tìm lâu)
    lang_vuong: 90,
    thien_lang_vuong: 90,
    // Hùng tộc ở U Hùng Lĩnh (#2290 lát Hùng-A1): gấu máu dày chậm lì, vai Đòn nặng như Cốt Tượng (searchSec 12). Con nhỏ hoạt động tìm mồi nhanh; con lớn chậm tìm hơn. CHƯA đo `search-check.ts` (bản đồ chưa sinh).
    hung_au: 10,
    hung_non: 11,
    hung_u_lanh: 12,
    thiet_bi_hung: 12,
    ban_son_hung: 13,
    kim_boi_hung: 13,
    thai_nhac_hung: 14,
    // Hổ tộc ở Liệt Hổ Hoang (#2419 lát Hổ-A1): cọp nhanh tìm mồi như sói Lang Hoang; con lớn chậm hơn. CHƯA đo `search-check.ts` (bản đồ chưa sinh)
    ho_au: 10,
    bach_van_thieu_ho: 10,
    ho_van: 11,
    ho_kim_cuong: 12,
    bach_van_manh_ho: 12,
    ho_liet_vuong: 13,
    bach_ngach_ho: 13,
    // Viên tộc ở Linh Viên Sơn (#2420 lát Viên-A1): vượn nhanh, tìm như cọp. CHƯA đo `search-check.ts` (bản đồ chưa sinh)
    da_vien: 10,
    vien_con: 10,
    vien_linh: 11,
    thong_ty_vien: 11,
    vien_tinh_anh: 12,
    thinh_kinh_bach_vien: 12,
    bach_mi_vien_ton: 13,
  } as Record<string, number>,
  /** Tỉ lệ đòn của quái thực sự trúng (người chơi né / lùi được một phần) */
  hitTaken: 0.8,
  /** Không đánh loại quái mà một trận làm mất quá tỉ lệ khí huyết này */
  maxHpLossPerKill: 0.5,
  /** Hệ số trung bình của bạo kích: 10% × 1.8 */
  critAvg: 1 + 0.1 * 0.8,
  /** Thời gian đi lại, nói chuyện với NPC trong cả chuỗi nhiệm vụ chính (giây) */
  questOverheadSec: 8 * 60,
  /**
   * Người chơi mặc món tốt nhất đủ cảnh giới ở mỗi ô (giả định đã rèn kịp; nguyên liệu rơi trong lúc săn).
   * Tắt để xem đường cong khi không có trang bị.
   */
  useGear: true,
  /**
   * Mặc cả đồ ba ô RIÊNG (hài, ngọc bội, pháp bảo, M7.4) trong mô hình. TẠM TẮT: mọi chốt cân bằng M6 (nhịp tu luyện, trùm theo đội, bí cảnh) đo khi chưa có đồ này; bật lên
   * làm vài ca "một người không hạ nổi trùm" lệch sát ngưỡng. M7.9 bật cờ này và hiệu chỉnh lại (số đồ ô riêng, trùm, bí cảnh) một lượt, kèm sinh lại `docs/CAN_BANG.md`.
   */
  useOwnerGear: false,
};

/** Món tốt nhất mỗi ô mà bậc (realm, tier) mặc được: món có yêu cầu cảnh giới cao nhất. */
export function bestGear(realm: number, tier: number): Equipment {
  const eq = emptyEquipment();
  if (!ASSUME.useGear) return eq;
  const step = stepOf(realm, tier);
  for (const slot of ASSUME.useOwnerGear ? EQUIP_SLOTS : PUBLIC_EQUIP_SLOTS) {
    let best = -1;
    for (const it of ITEMS) {
      const e = it.equip;
      if (!e || e.slot !== slot) continue;
      const need = stepOf(e.reqRealm, e.reqTier);
      if (need <= step && need > best) {
        best = need;
        eq[slot] = it.id;
      }
    }
  }
  return eq;
}

export interface Row {
  realm: number;
  tier: number;
  label: string;
  bar: number;
  /** Nguồn tu vi tốt nhất: id quái hoặc "đả tọa" */
  source: string;
  kills: number;
  /** Phút để đầy thanh của bậc này (gồm đột phá thất bại nếu là bậc cuối) */
  minutes: number;
  /** Phút cộng dồn tới khi qua bậc này */
  total: number;
}

interface Option {
  source: string;
  /** tu vi / giây */
  rate: number;
  /** giây cho mỗi con quái (0 nếu đả tọa) */
  secPerKill: number;
}

/**
 * Tốc độ tu vi (của MỖI người) khi săn một loại quái ở bậc (realm, tier); null nếu quá nguy hiểm.
 * `party` > 1: đội `party` người cùng cảnh giới đánh chung. Sát thương cộng dồn nên trận ngắn `party` lần; quái chỉ
 * đánh một mục tiêu một lúc nên mỗi người chịu 1/`party` sát thương (nên đội đánh được quái mà một người không dám);
 * thời gian tìm quái không đổi; tu vi mỗi con nhân partyExpShare (tu vi đả tọa lúc hồi sức không chia).
 * `party` = 1 cho đúng kết quả đánh một mình như trước.
 */
/**
 * Khí huyết người chơi mất mỗi con quái ở bậc (realm, tier) với đội `party` (trước khi hồi). Trùng phần tính trong `huntRate`;
 * tách ra để các mô phỏng (vd lợi ích Hộ Trận, mục 121 B5) ước lượng thuốc / thời gian hồi tiết kiệm được khi giảm sát thương.
 * Trả số dương (KHÔNG null): điều kiện "quái quá nguy hiểm" do từng mô phỏng tự kiểm (so với maxHp).
 */
export function huntTakenHp(m: MonsterKind, realm: number, tier: number, party = 1): number {
  const s = statsFor(realm, tier, bestGear(realm, tier));
  const dps = (s.atk * SKILLS.slash.mult * ASSUME.critAvg) / (SKILLS.slash.cooldown / 1000);
  const fight = m.hp / (dps * party);
  return ((m.atk / (m.attackCd / 1000)) * fight * ASSUME.hitTaken) / party;
}

/**
 * Thời gian đả tọa hồi khí huyết (giây) khi săn `m` ở bậc (realm, tier) với đội `party` — phần `rest` của `secPerKill`.
 * Tách riêng để các mô phỏng (vd lợi ích Hộ Trận, mục 121 B5) ước lượng thời gian hồi tiết kiệm được khi giảm sát thương.
 * Trả `NaN` nếu quái quá nguy hiểm (cùng điều kiện khiến `huntRate` trả null).
 */
export function huntRestSec(m: MonsterKind, realm: number, tier: number, party = 1): number {
  const s = statsFor(realm, tier, bestGear(realm, tier));
  const taken = huntTakenHp(m, realm, tier, party);
  if (taken > s.maxHp * ASSUME.maxHpLossPerKill) return Number.NaN;
  return taken / (s.maxHp * MEDITATE.hpRegenPct);
}

export function huntRate(m: MonsterKind, realm: number, tier: number, party = 1): Option | null {
  const s = statsFor(realm, tier, bestGear(realm, tier));
  const dps = (s.atk * SKILLS.slash.mult * ASSUME.critAvg) / (SKILLS.slash.cooldown / 1000);
  const fight = m.hp / (dps * party);
  const taken = ((m.atk / (m.attackCd / 1000)) * fight * ASSUME.hitTaken) / party;
  if (taken > s.maxHp * ASSUME.maxHpLossPerKill) return null;
  const rest = huntRestSec(m, realm, tier, party); // đả tọa hồi khí huyết
  const sec = fight + rest + (ASSUME.searchSec[m.id] ?? 10);
  const exp =
    killExp(m, realm, tier) * partyExpShare(party) + meditateExpPerSec(realm, tier) * rest;
  return { source: m.id, rate: exp / sec, secPerKill: sec };
}

export function bestOption(realm: number, tier: number, party = 1): Option {
  const meditate: Option = {
    source: "đả tọa",
    rate: meditateExpPerSec(realm, tier),
    secPerKill: 0,
  };
  let best = meditate;
  for (const m of WILD_MONSTERS) {
    const o = huntRate(m, realm, tier, party);
    if (o && o.rate > best.rate) best = o;
  }
  return best;
}

/** Tu vi mỗi giờ của một thành viên đội `party` người so với đánh một mình, mỗi bên chọn quái tốt nhất an toàn. */
export function partyRatio(realm: number, tier: number, party: number) {
  const solo = bestOption(realm, tier);
  const grp = bestOption(realm, tier, party);
  return { ratio: grp.rate / solo.rate, solo: solo.source, party: grp.source };
}

/** Tổng tu vi thưởng của chuỗi chính theo cảnh giới lúc nhận thưởng (gần đúng: theo mốc reachRealm cuối cùng của nhiệm vụ) */
function questExpByRealm(): Map<number, number> {
  const out = new Map<number, number>();
  for (const q of QUESTS) {
    if (q.daily || !q.rewards.exp) continue;
    const r = [...q.steps].reverse().find((s) => s.kind === "reachRealm");
    // Không có bước reachRealm thì tính theo cảnh giới tối thiểu để nhận (M6: chuỗi Trúc Cơ / Kim Đan), mặc định Luyện Khí như cũ
    const realm = r?.kind === "reachRealm" ? r.realm : (q.minRealm?.realm ?? 1);
    out.set(realm, (out.get(realm) ?? 0) + q.rewards.exp);
  }
  return out;
}

/**
 * Mô phỏng từ Phàm Nhân tới hết `lastRealm` (mặc định: hết Trúc Cơ, sẵn sàng đột phá Kim Đan).
 * `expMult` là hệ số tăng tốc tu luyện từ Dư âm tu hành (mặc định 1.0, tối đa 2.0).
 */
export function simulate(lastRealm = 2, expMult = 1.0): Row[] {
  const rows: Row[] = [];
  const questExp = questExpByRealm();
  let total = ASSUME.questOverheadSec / 60;
  for (let realm = 0; realm <= lastRealm; realm++) {
    const tiers = REALMS[realm].tiers.length;
    for (let tier = 0; tier < tiers; tier++) {
      const bar = expToNext(realm, tier);
      const o = bestOption(realm, tier);
      let need = bar;
      // Thưởng nhiệm vụ chia đều cho các bậc của cảnh giới đó (không nhân expMult)
      need = Math.max(0, need - (questExp.get(realm) ?? 0) / tiers);
      // Tu vi từ săn quái & đả tọa được nhân expMult
      let sec = need / (o.rate * expMult);
      // Đỉnh tiên đồ (Độ Kiếp Hậu kỳ, `isPeak`): KHÔNG còn đột phá nên không có lần thất bại nào; thanh tu vi chỉ để tích (#1703, kinh tế chương 10)
      if (tier === tiers - 1 && !isPeak(realm, tier)) {
        // Đột phá: mỗi lần thất bại mất 30% thanh, phải luyện lại
        const p = breakthroughChance(realm);
        sec += ((1 / p - 1) * 0.3 * bar) / (o.rate * expMult);
      }
      const minutes = sec / 60;
      total += minutes;
      rows.push({
        realm,
        tier,
        label: `${REALMS[realm].name}${REALMS[realm].tiers[tier] ? " " + REALMS[realm].tiers[tier] : ""}`,
        bar,
        source: o.source,
        kills: o.secPerKill ? Math.round(sec / o.secPerKill) : 0,
        minutes,
        total,
      });
    }
  }
  return rows;
}

/** Phút cộng dồn khi xong bậc cuối của cảnh giới `realm` (sẵn sàng đột phá lên cảnh giới sau) */
export function minutesToFinish(rows: Row[], realm: number): number {
  return rows.filter((r) => r.realm === realm).at(-1)!.total;
}

// ---------- Kinh tế Linh thạch (#102) ----------

/** Kỳ vọng Linh thạch rơi trực tiếp từ 1 con quái (COIN_DROPS) */
export function expectedCoinDrop(monsterKind: string): number {
  const d = COIN_DROPS[monsterKind];
  if (!d) return 0;
  return d.chance * ((d.min + d.max) / 2);
}

/** Kỳ vọng Linh thạch từ việc bán đồ rơi của 1 con quái (DROP_TABLES × sellPrice) */
export function expectedLootValue(monsterKind: string): number {
  const drops = DROP_TABLES[monsterKind] ?? [];
  let val = 0;
  for (const e of drops) {
    const qty = e.chance * ((e.min + e.max) / 2);
    val += qty * sellPrice(e.itemId);
  }
  return val;
}

/**
 * Giá trị bán kỳ vọng của SÁCH CHIÊU (`type: "book"`) rơi từ 1 con quái, đã gồm trong `expectedLootValue`. Tách riêng để các phép đo "bí cảnh đáng bao nhiêu
 * phút săn quái" (`balance/dungeon.ts`, #1340) có thể bỏ sách khỏi mẫu số: mỗi chiêu mới gắn sách vào quái cho Linh thạch / phút cao nhất làm mẫu số phình
 * và đẩy cổng 15-20 phút tụt khỏi khoảng dù thu nhập thật không đổi. (`kinh_chi_dan` là đan, không phải sách chiêu: không tính.)
 */
export function expectedBookValue(monsterKind: string): number {
  let val = 0;
  for (const e of DROP_TABLES[monsterKind] ?? []) {
    if (ITEM_BY_ID[e.itemId]?.type !== "book") continue;
    val += e.chance * ((e.min + e.max) / 2) * sellPrice(e.itemId);
  }
  return val;
}

/** Tổng kỳ vọng Linh thạch từ 1 con quái (tiền rơi + bán đồ rơi) */
export function expectedTotalCoin(monsterKind: string): number {
  return expectedCoinDrop(monsterKind) + expectedLootValue(monsterKind);
}

export interface MonsterEconomy {
  monsterId: string;
  monsterName: string;
  secPerKill: number;
  killsPerHour: number;
  coinDropPerHour: number;
  lootSellPerHour: number;
  totalCoinPerHour: number;
  potionsPerHour: number;
}

/**
 * Thu nhập Linh thạch mỗi giờ khi săn một loại quái ở bậc (realm, tier);
 * null nếu quái quá nguy hiểm không an toàn để săn đơn lẻ.
 */
export function monsterEconomy(m: MonsterKind, realm: number, tier: number): MonsterEconomy | null {
  const h = huntRate(m, realm, tier);
  if (!h) return null;
  const killsPerHour = 3600 / h.secPerKill;
  const coinDropPerKill = expectedCoinDrop(m.id);
  const lootSellPerKill = expectedLootValue(m.id);
  const totalCoinPerKill = coinDropPerKill + lootSellPerKill;
  const potionPrice = buyPrice("hoi_huyet_dan");

  const coinDropPerHour = killsPerHour * coinDropPerKill;
  const lootSellPerHour = killsPerHour * lootSellPerKill;
  const totalCoinPerHour = killsPerHour * totalCoinPerKill;
  const potionsPerHour = potionPrice > 0 ? totalCoinPerHour / potionPrice : 0;

  return {
    monsterId: m.id,
    monsterName: m.name,
    secPerKill: h.secPerKill,
    killsPerHour,
    coinDropPerHour,
    lootSellPerHour,
    totalCoinPerHour,
    potionsPerHour,
  };
}

// ---------- Luân hồi & Duyên (#151) ----------

export interface ReincarnationMilestone {
  label: string;
  realm: number;
  tier: number;
  minutes: number;
  duyenZeroBoss: number;
  duyenWithBoss: number;
  duyenPerHourZeroBoss: number;
  duyenPerHourWithBoss: number;
}

export interface ReincarnationLifeRow {
  kiep: number;
  duAmLevel: number;
  expMult: number;
  minutes: number;
  duyenEarned: number;
  duyenRemaining: number;
  duyenPerHour: number;
  ratioToFirstLife: number;
  upgradeNote: string;
}

/**
 * Mô phỏng các mốc kết thúc kiếp (chết ngay khi vừa đạt bậc đó) ở kiếp đầu tiên (chưa có Dư âm tu hành),
 * kiểm tra số Duyên nhận được và tốc độ Duyên / giờ theo đúng bảng mục 5 của THIET_KE_LUAN_HOI.md.
 */
export function simulateReincarnationMilestones(
  baseRows = simulate(2, 1.0),
): ReincarnationMilestone[] {
  const phamNhan = baseRows.find((r) => r.realm === 0 && r.tier === 0)!;
  const lk4 = baseRows.find((r) => r.realm === 1 && r.tier === 3)!;
  const lk8 = baseRows.find((r) => r.realm === 1 && r.tier === 7)!;
  const lk9 = baseRows.find((r) => r.realm === 1 && r.tier === 8)!;
  const tc0 = baseRows.find((r) => r.realm === 2 && r.tier === 0)!;
  const tc1 = baseRows.find((r) => r.realm === 2 && r.tier === 1)!;
  const tc2 = baseRows.find((r) => r.realm === 2 && r.tier === 2)!;

  const rawMilestones = [
    { label: "Luyện Khí tầng 1", realm: 1, tier: 0, exp: 0, minutes: phamNhan.total, bossKills: 2 },
    { label: "Luyện Khí tầng 5", realm: 1, tier: 4, exp: 0, minutes: lk4.total, bossKills: 2 },
    { label: "Luyện Khí tầng 9", realm: 1, tier: 8, exp: 0, minutes: lk8.total, bossKills: 2 },
    { label: "Trúc Cơ sơ kỳ", realm: 2, tier: 0, exp: 0, minutes: lk9.total, bossKills: 2 },
    { label: "Trúc Cơ trung kỳ", realm: 2, tier: 1, exp: 0, minutes: tc0.total, bossKills: 2 },
    { label: "Trúc Cơ hậu kỳ", realm: 2, tier: 2, exp: 0, minutes: tc1.total, bossKills: 2 },
    {
      label: "Hết Trúc Cơ (thanh đầy)",
      realm: 2,
      tier: 2,
      exp: tc2.bar,
      minutes: tc2.total,
      bossKills: 3,
    },
  ];

  // M6 (#406): khi bảng có Kim Đan (`simulate(3)` kèm quái mới, xem `withKimDan`) thì thêm bốn mốc Kim Đan. Mốc "vừa đạt" dùng
  // thời gian tới hết bậc trước, như các mốc trên.
  const kd = [0, 1, 2].map((t) => baseRows.find((r) => r.realm === 3 && r.tier === t));
  if (kd.every((r) => r !== undefined)) {
    const [kd0, kd1, kd2] = kd as Row[];
    rawMilestones.push(
      { label: "Kim Đan sơ kỳ", realm: 3, tier: 0, exp: 0, minutes: tc2.total, bossKills: 2 },
      { label: "Kim Đan trung kỳ", realm: 3, tier: 1, exp: 0, minutes: kd0.total, bossKills: 2 },
      { label: "Kim Đan hậu kỳ", realm: 3, tier: 2, exp: 0, minutes: kd1.total, bossKills: 2 },
      {
        label: "Hết Kim Đan (thanh đầy)",
        realm: 3,
        tier: 2,
        exp: kd2.bar,
        minutes: kd2.total,
        bossKills: 3,
      },
    );
  }

  return rawMilestones.map((m) => {
    const duyenZero = calcDuyen({
      realm: m.realm,
      tier: m.tier,
      exp: m.exp,
      playMs: m.minutes * 60_000,
      bossKills: 0,
    });
    const duyenBoss = calcDuyen({
      realm: m.realm,
      tier: m.tier,
      exp: m.exp,
      playMs: m.minutes * 60_000,
      bossKills: m.bossKills,
    });
    const hours = m.minutes / 60;
    return {
      label: m.label,
      realm: m.realm,
      tier: m.tier,
      minutes: m.minutes,
      duyenZeroBoss: duyenZero,
      duyenWithBoss: duyenBoss,
      duyenPerHourZeroBoss: duyenZero / hours,
      duyenPerHourWithBoss: duyenBoss / hours,
    };
  });
}

/**
 * Mô phỏng chuỗi kiếp 1..N: người chơi chơi trọn vẹn mỗi kiếp (đến hết Trúc Cơ, hạ 2 trùm)
 * và ưu tiên dùng Duyên mở khóa dần 'Dư âm tu hành' (du_am) từ nấc 1 đến nấc 10 (+100%).
 * Đo số kiếp, thời gian và tốc độ Duyên / giờ qua từng kiếp.
 */
export function simulateReincarnationProgression(
  maxLives = 20,
  /** Cảnh giới cuối mỗi kiếp cày tới (2 = hết Trúc Cơ như bản đầu; 3 = hết Kim Đan: gọi trong `withKimDan`) */
  lastRealm = 2,
): ReincarnationLifeRow[] {
  const duAmCosts = UNLOCK_BY_ID.du_am.costs;
  let currentDuAmLevel = 0;
  let accumulatedDuyen = 0;
  const history: ReincarnationLifeRow[] = [];
  let firstLifeDuyenPerHour = 0;

  for (let kiep = 1; kiep <= maxLives; kiep++) {
    const expMult = 1 + 0.1 * currentDuAmLevel;
    const rows = simulate(lastRealm, expMult);
    const lastRow = rows.at(-1)!;
    const minutes = lastRow.total;

    // Giả định hạ 2 trùm trong kiếp chơi trọn vẹn tới hết cảnh giới cuối
    const duyenEarned = calcDuyen({
      realm: lastRow.realm,
      tier: lastRow.tier,
      exp: lastRow.bar,
      playMs: minutes * 60_000,
      bossKills: 2,
    });

    const hours = minutes / 60;
    const duyenPerHour = duyenEarned / hours;
    if (kiep === 1) {
      firstLifeDuyenPerHour = duyenPerHour;
    }
    const ratioToFirstLife = duyenPerHour / firstLifeDuyenPerHour;

    accumulatedDuyen += duyenEarned;

    let upgradesBought = 0;
    while (
      currentDuAmLevel < duAmCosts.length &&
      accumulatedDuyen >= duAmCosts[currentDuAmLevel]!
    ) {
      accumulatedDuyen -= duAmCosts[currentDuAmLevel]!;
      currentDuAmLevel++;
      upgradesBought++;
    }

    const upgradeNote =
      upgradesBought > 0
        ? `Lên nấc ${currentDuAmLevel} (+${currentDuAmLevel * 10}%)`
        : currentDuAmLevel >= duAmCosts.length
          ? "Đã đạt tối đa (+100%)"
          : `Chờ đủ ${duAmCosts[currentDuAmLevel]} Duyên`;

    history.push({
      kiep,
      duAmLevel: currentDuAmLevel,
      expMult,
      minutes,
      duyenEarned,
      duyenRemaining: accumulatedDuyen,
      duyenPerHour,
      ratioToFirstLife,
      upgradeNote,
    });

    if (
      currentDuAmLevel >= duAmCosts.length &&
      history.filter((h) => h.duAmLevel === duAmCosts.length).length >= 2
    ) {
      break;
    }
  }

  return history;
}
