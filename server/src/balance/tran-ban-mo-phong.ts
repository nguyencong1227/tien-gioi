// Trận bàn: mô phỏng SỐ LIỆU chốt (phí coin, nguyên liệu, lợi ích 5/10/30 %) — đề 121 B5, issue #3611.
// Ba trận bàn (`TRAN_PHAP` trong `shared/src/tran-phap.ts`) chế ở Bàn phù (`TRAN_BAN_RECIPES` trong `shared/src/recipes.ts`);
// KHÔNG rơi / KHÔNG bán → nguồn vào duy nhất là công thức, nên số liệu (phí / nguyên liệu) chốt SAU mô phỏng này.
// File này ĐỌC hợp đồng `shared/` (trận, công thức, giá nguyên liệu `ITEM_VALUE`, bảng rơi `DROP_TABLES`) và mô hình săn
// ở `simulate.ts`, rồi ĐO: (1) phí + giờ cày nguyên liệu chế MỘT trận bàn, (2) giá trị lợi ích từng loại (5/10/30 %),
// (3) đánh giá phí có hợp với lợi ích không. CHỈ mô phỏng + tài liệu + ĐÁNH GIÁ, KHÔNG đổi mã trò chơi.
// Sinh `docs/TRAN_BAN_MO_PHONG.md` bằng `npm run tran-ban-mo-phong -w server`.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  DROP_TABLES,
  ITEM_BY_ID,
  ITEM_VALUE,
  MONSTER_BY_ID,
  REALMS,
  TRAN_BAN_RECIPES,
  TRAN_PHAP,
  WILD_MONSTERS,
  buyPrice,
  statsFor,
} from "@tien-gioi/shared";
import {
  bestGear,
  huntRate,
  huntRestSec,
  huntTakenHp,
  monsterEconomy,
  simulate,
  type MonsterEconomy,
} from "./simulate";

// ---------- Helpers ----------

const avgDrop = (d: { chance: number; min: number; max: number }) =>
  d.chance * ((d.min + d.max) / 2);

/** Cảnh giới cày nguyên liệu của từng trận = thời kỳ phù hợp (tu_linh ở Luyện Khí; hộ/khốn ở Trúc Cơ). */
export const ERA_REALM: Readonly<Record<string, number>> = {
  tu_linh: 1,
  ho_tran: 2,
  khon_tran: 2,
};

/** Quái rơi nhiều nhất một nguyên liệu (trung bình mỗi lần quái chết). */
function bestDropSource(itemId: string): { id: string; avg: number } {
  let best = -1;
  let src = "";
  for (const wk of WILD_MONSTERS) {
    const d = DROP_TABLES[wk.id]?.find((x) => x.itemId === itemId);
    if (d && avgDrop(d) > best) {
      best = avgDrop(d);
      src = wk.id;
    }
  }
  return { id: src, avg: best };
}

/** Tầng an toàn có secPerKill nhỏ nhất khi săn `monsterId` ở cảnh giới `realm` với đội `party` người; null nếu không tầng nào an toàn. */
function bestTierSecPerKill(
  monsterId: string,
  realm: number,
  party: number,
): { secPerKill: number; tier: number } | null {
  const tiers = REALMS[realm].tiers.length;
  let best: { secPerKill: number; tier: number } | null = null;
  for (let tier = 0; tier < tiers; tier++) {
    const h = huntRate(MONSTER_BY_ID[monsterId], realm, tier, party);
    if (h && (!best || h.secPerKill < best.secPerKill)) best = { secPerKill: h.secPerKill, tier };
  }
  return best;
}

export interface GatherResult {
  src: string;
  avg: number;
  hours: number;
  /** Số người cần: 1 = cày đơn; >1 = quái boss an toàn hơn khi có đội (Xích Mãng). */
  party: number;
}

/**
 * Giờ cày `qty` đơn vị `itemId` ở cảnh giới `realm` CHO MỘT NGƯỜI. Ưu TIÊN cày đơn (party 1); nếu quái KHÔNG an toàn đơn
 * ở tầng nào (boss như Xích Mãng) thì lùi sang đội 2, rồi đội 3.
 *
 * **Rơi đồ là MỘT đống chung cho cả xác, KHÔNG phải mỗi người một lần tung** (`dropLoot` trong `systems/loot.ts` chỉ gọi
 * `rollDrops` MỘT lần cho mỗi con quái, đồ thuộc chủ đồ rồi đồng đội nhặt phần thừa). Nên với đội `party` người:
 * - `secPerKill(party)` là thời gian tiêu diệt của CẢ ĐỘI (sát thương cộng dồn → trận ngắn hơn),
 * - nhưng mỗi lần quái chết cả đội chỉ gộp được `avg` đơn vị, **mỗi người trung bình chỉ được `avg / party`**.
 * Để MỘT người tích đủ `qty` đơn vị cần `qty / (avg/party) = qty × party / avg` lần chết, mỗi lần `secPerKill(party)` giây:
 *   giờ cày = `qty × party / avg × secPerKill(party) / 3600`.
 * (Cày đơn party=1 → `qty / avg × secPerKill(1)`, khớp trước khi sửa; đội 2 cày vảy mãng gấp ĐÔI số cũ, KHÔNG phải nhanh hơn.)
 */
export function gatherHours(itemId: string, qty: number, realm: number): GatherResult {
  const { id, avg } = bestDropSource(itemId);
  if (avg <= 0) return { src: id, avg: 0, hours: NaN, party: 0 };
  for (const party of [1, 2, 3]) {
    const t = bestTierSecPerKill(id, realm, party);
    if (t) return { src: id, avg, hours: ((qty * party) / avg) * (t.secPerKill / 3600), party };
  }
  return { src: id, avg, hours: NaN, party: 0 };
}

/** Thu nhập LT/giờ tốt nhất (solo an toàn) ở cảnh giới `realm` — mẫu số qui phí coin ra giờ thu nhập (ca lạc quan: cày quái tốt nhất). */
export function bestSoloIncome(realm: number): number {
  const tiers = REALMS[realm].tiers.length;
  let best = 0;
  for (const wk of WILD_MONSTERS)
    for (let tier = 0; tier < tiers; tier++) {
      const e = monsterEconomy(wk, realm, tier);
      if (e && e.totalCoinPerHour > best) best = e.totalCoinPerHour;
    }
  return best;
}

// ---------- Phí + nguyên liệu chế một trận bàn ----------

export interface TranBanCost {
  id: string;
  name: string;
  loai: string;
  pct: number;
  coin: number;
  /** Giá trị cơ hội nguyên liệu (bán được bao nhiêu nếu không giữ chế — LT). */
  matValue: number;
  /** Giờ cày đủ nguyên liệu (mỗi người, theo bestDropSource + party nếu boss). */
  matHours: number;
  /** Giờ thu nhập để kiếm đủ phí coin (ở cảnh giới thời kỳ, ca lạc quan). */
  coinHours: number;
  /** Tổng "tiền" trận bàn quy ra LT (coin + giá cơ hội nguyên liệu). */
  totalLt: number;
}

/** Phí + nguyên liệu chế MỘT trận bàn, đo từ hợp đồng `shared/` (công thức, giá nguyên liệu, bảng rơi, mô hình săn). */
export function craftCost(def: (typeof TRAN_PHAP)[number]): TranBanCost {
  const recipe = TRAN_BAN_RECIPES.find((r) => r.output.itemId === def.itemId);
  const coin = recipe?.coin ?? 0;
  const realm = ERA_REALM[def.id] ?? 1;
  let matValue = 0;
  let matHours = 0;
  for (const i of recipe?.inputs ?? []) {
    matValue += (ITEM_VALUE[i.itemId] ?? 0) * i.qty;
    matHours += gatherHours(i.itemId, i.qty, realm).hours;
  }
  return {
    id: def.id,
    name: def.name,
    loai: def.loai,
    pct: def.pct,
    coin,
    matValue,
    matHours,
    coinHours: coin / bestSoloIncome(realm),
    totalLt: coin + matValue,
  };
}

export const TRAN_BAN_COSTS: readonly TranBanCost[] = TRAN_PHAP.map(craftCost);

// ---------- Lợi ích (5 / 10 / 30 %) ----------

/** Tụ Linh: +pct% tu vi → thời gian lên cấp nhân 1/(1+pct/100); mỗi phút hoạt động tiết kiệm (1 - mult) phút tu vi. */
export function expTimeMult(pct: number): number {
  return 1 / (1 + pct / 100);
}
export function expTimeSavedPct(pct: number): number {
  return (1 - expTimeMult(pct)) * 100;
}

/** Hộ Trận: -pct% sát thương quái → quái mạnh hơn bao nhiêu lần vẫn an toàn (ngưỡng nguy hiểm nới ra), giảm hồi/potion đúng pct%. */
export function hoTranDangerRelax(pct: number): number {
  return 1 / (1 - pct / 100);
}

/** Khốn Trận: quái chậm pct% (tốc độ × (1 - pct/100)). */
export function khonTranSlow(pct: number): number {
  return 1 - pct / 100;
}

/** Một trận đặt xuống hoạt động `ACTIVE_SEC` giây (5 phút); giới trên của lợi ích = hoạt động liên tục. */
export const ACTIVE_SEC = TRAN_PHAP[0]!.durationS; // 300

/**
 * Giới trên lợi ích Tụ Linh: nếu giữ trận hoạt động LIÊN TỤC suốt đường tu PN→hết Trúc Cơ (`simulate(2)`), tiết kiệm bao nhiêu phút.
 * Thật tế trận chỉ hoạt động 5 phút / lần đặt nên lợi ích mỗi lần nhỏ — đây là trần, ghi rõ trong doc.
 */
export function tuLinhPathSavingMinutes(pathMinutes: number): number {
  return (pathMinutes * expTimeSavedPct(5)) / 100;
}

/** Lợi ích một trận chia cho nhóm (chủ + đồng đội + đồng môn); `members` = số người hưởng. */
export function groupMultiplier(members: number): number {
  return Math.max(1, members);
}

// ---------- Hoà vốn: phút bỏ ra so với phút lợi ----------

/**
 * Phút ĐẦU TƯ để có MỘT lần đặt trận (chế một trận bàn: thời gian thu nhập đủ phí coin + thời gian cày nguyên liệu).
 * Đây là chi phí MỘT LẦN của NGƯỜI ĐẶT; một trận đặt hưởng chung cho cả nhóm nên lợi ích nhân số người trong vùng.
 */
export function investMinutes(cost: TranBanCost): number {
  return cost.coinHours * 60 + cost.matHours * 60;
}

/** Phút tu vi MỘT người tiết kiệm được trong MỘT lần đặt Tụ Linh (hoạt động `ACTIVE_SEC` giây, tiết kiệm `expTimeSavedPct(5)%`). */
export function tuLinhBenefitPerPersonMin(pct = 5, activeSec = ACTIVE_SEC): number {
  return (activeSec / 60) * (expTimeSavedPct(pct) / 100);
}

/** Tổng phút tu vi tiết kiệm được của nhóm `members` người trong một lần đặt Tụ Linh. */
export function tuLinhGroupBenefitMin(members: number, pct = 5, activeSec = ACTIVE_SEC): number {
  return tuLinhBenefitPerPersonMin(pct, activeSec) * Math.max(1, members);
}

export interface BreakEvenRow {
  members: number;
  investMin: number;
  benefitMin: number;
  /** True nếu tổng lợi ≥ phút đầu tư (hoà vốn về mặt phút tu vi). */
  breakEven: boolean;
}

/** Bảng hoà vốn Tụ Linh theo số người hưởng (một người đặt, mọi người trong vùng cùng hưởng). */
export function tuLinhBreakEven(
  membersList: readonly number[],
  pct = 5,
  activeSec = ACTIVE_SEC,
): BreakEvenRow[] {
  const cost = TRAN_BAN_COSTS.find((c) => c.id === "tu_linh")!;
  const invest = investMinutes(cost);
  return membersList.map((m) => {
    const benefit = tuLinhGroupBenefitMin(m, pct, activeSec);
    return { members: m, investMin: invest, benefitMin: benefit, breakEven: benefit >= invest };
  });
}

/**
 * Ước lượng lợi ích Hộ Trận quy ra Linh thạch trong MỘT lần đặt (hoạt động `activeSec` giây): giảm `pct%` sát thương quái →
 * giảm ~`pct%` thuốc hồi + ~`pct%` thời gian đả tọa hồi máu khi cày quái tốt nhất an toàn ở cảnh giới `realm`.
 * **Ước lượng thô** (chỉ đếm quái thường, KHÔNG gồm trùm / PvP / cách chơi thật); ghi rõ trong doc.
 */
export function hoTranBenefitLt(
  realm: number,
  pct = 10,
  activeSec = ACTIVE_SEC,
): {
  monsterId: string;
  potionLt: number;
  regenLt: number;
  totalLt: number;
} {
  const tiers = REALMS[realm].tiers.length;
  const potionPrice = buyPrice("hoi_huyet_dan");
  let best: { m: (typeof WILD_MONSTERS)[number]; e: MonsterEconomy; tier: number } | null = null;
  for (const wk of WILD_MONSTERS)
    for (let tier = 0; tier < tiers; tier++) {
      const e = monsterEconomy(wk, realm, tier);
      if (e && (!best || e.totalCoinPerHour > best.e.totalCoinPerHour)) best = { m: wk, e, tier };
    }
  if (!best) return { monsterId: "", potionLt: 0, regenLt: 0, totalLt: 0 };
  const { m, e, tier } = best;
  const pctFrac = pct / 100;
  const kills = activeSec / e.secPerKill; // số con hạ trong khung hoạt động (CHƯA nhân pctFrac)
  const incomePerSec = e.totalCoinPerHour / 3600;
  // Mỗi con quái hút bao nhiêu máu người chơi (trước hồi); giảm pct% sát thương → tiết kiệm pct% thuốc / thời gian hồi.
  const s = statsFor(realm, tier, bestGear(realm, tier));
  const taken = huntTakenHp(m, realm, tier);
  // Hồi bằng THUỐC: 1 bình Hồi Huyết Đan hồi `healPct × maxHp` → số bình mỗi con = taken/(healPct×maxHp); quy LT = bình × giá.
  const healPct = (ITEM_BY_ID.hoi_huyet_dan!.effect as { pct: number }).pct;
  const potionLt = kills * (taken / (healPct * s.maxHp)) * pctFrac * potionPrice;
  // Hồi bằng ĐẢ TỌA: rest giây mỗi con; giảm pct% sát thương → hồi pct% ít thời gian, quy ra LT theo thu nhập/giây.
  const rest = huntRestSec(m, realm, tier);
  const regenLt = kills * rest * pctFrac * incomePerSec;
  // Hai cách hồi THAY THẾ nhau cho CÙNG lượng máu giảm → KHÔNG cộng đúp; totalLt lấy cận LỚN (lợi tối đa).
  const totalLt = Math.max(potionLt, regenLt);
  return { monsterId: m.id, potionLt, regenLt, totalLt };
}

// ---------- Render tài liệu ----------

const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
const n1 = (x: number) => x.toFixed(1);
const mins = (h: number) => `${(h * 60).toFixed(1)} phút`;
const nameOf = (id: string) => MONSTER_BY_ID[id]?.name ?? id;
const itemName = (id: string) => ITEM_BY_ID[id]?.name ?? id;

/** Mục Markdown `docs/TRAN_BAN_MO_PHONG.md`. */
export function renderTranBan(): string {
  const costs = TRAN_BAN_COSTS;
  const path = simulate(2, 1);
  const pathMinutes = path.at(-1)!.total;
  const tuLinh = costs.find((c) => c.id === "tu_linh")!;
  const hoTran = costs.find((c) => c.id === "ho_tran")!;
  const khonTran = costs.find((c) => c.id === "khon_tran")!;

  const costRows = costs.map((c) => {
    const realmName = REALMS[ERA_REALM[c.id]]!.name;
    return `| ${c.name} | ${c.pct}% | ${n0(c.coin)} | ${n0(c.matValue)} | ${mins(c.matHours)} | ${mins(c.coinHours)} | ${n0(c.totalLt)} | ${realmName} |`;
  });

  // Nguyên liệu chi tiết: từng món, cày ở đâu, bao lâu (cho MỘT trận — vảy mãng đội nên mỗi người cày chậm hơn).
  const matDetail: string[] = [];
  for (const def of TRAN_PHAP) {
    const recipe = TRAN_BAN_RECIPES.find((r) => r.output.itemId === def.itemId);
    const realm = ERA_REALM[def.id] ?? 1;
    for (const i of recipe?.inputs ?? []) {
      const g = gatherHours(i.itemId, i.qty, realm);
      const tag = g.party > 1 ? `đội ${g.party}` : "đơn";
      matDetail.push(
        `| ${def.name} | ${itemName(i.itemId)} | ${i.qty} | ${nameOf(g.src)} | ${g.avg.toFixed(2)} | ${mins(g.hours)} | ${tag} |`,
      );
    }
  }

  const pathSaving = tuLinhPathSavingMinutes(pathMinutes);
  const oneTableSoloMin = tuLinhBenefitPerPersonMin(5, ACTIVE_SEC); // một trận, solo
  const fivePersonMin = tuLinhGroupBenefitMin(5, 5, ACTIVE_SEC);
  // Hoà vốn Tụ Linh: phút đầu tư (1 người đặt) so với tổng phút tu vi nhóm tiết kiệm, theo số người hưởng.
  const beRows = tuLinhBreakEven([1, 4, 10], 5, ACTIVE_SEC);
  const beNote =
    beRows.filter((r) => r.breakEven).length > 0
      ? "có hoà vốn từ cột trái"
      : `~${Math.ceil(beRows[beRows.length - 1]!.investMin / oneTableSoloMin)} người hưởng trở lên`;
  // Phương án B (durationS 600, trần khung): lợi ích mỗi lần đặt sinh thẳng từ hàm (KHÔNG viết tay cứng → KHÔNG lệch khi main đổi thu nhập).
  const solo600 = tuLinhBenefitPerPersonMin(5, 600);
  const group10_300 = tuLinhGroupBenefitMin(10, 5, ACTIVE_SEC);
  const group10_600 = tuLinhGroupBenefitMin(10, 5, 600);
  // Ước lượng Hộ Trận quy LT (quái tốt nhất an toàn ở Trúc Cơ).
  const hoLt = hoTranBenefitLt(ERA_REALM.ho_tran!, hoTran.pct, ACTIVE_SEC);

  return `# Trận bàn: mô phỏng phí / nguyên liệu / lợi ích (mục 121 B5, #3611)

**Mục đích:** issue #3611 — ba trận bàn (\`TRAN_PHAP\`) chế ở Bàn phù (\`TRAN_BAN_RECIPES\`), **KHÔNG rơi / KHÔNG bán** nên phí coin + nguyên liệu là nguồn vào duy nhất; số liệu chốt SAU mô phỏng này. Đo từ hợp đồng \`shared/\` + mô hình săn \`simulate.ts\`: (1) phí + giờ cày nguyên liệu chế MỘT trận, (2) giá trị lợi ích 5/10/30 %, (3) phí có hợp lợi ích không. Kết quả: **đánh giá + chốt số**, nhờ C hoặc F LGTM, A đọc. **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Hợp đồng:** \`shared/src/tran-phap.ts\` (#3630 đã merge): đặt trận bàn ngoài trấn, mỗi người một trận, hết hạn sau \`durationS = ${ACTIVE_SEC} s\`; vùng tròn bán kính \`TRAN_RADIUS_PX\`. **Ai hưởng:** Tụ Linh và Hộ Trận chỉ tác dụng cho **chủ trận + đồng đội + đồng môn** (\`tranPct\`); Khốn Trận làm chậm quái thường cho **MỌI NGƯỜI** trong vùng (\`tranSlow\` dùng \`allied = () => true\`), KHÔNG phân biệt chủ/đội/môn. Ba loại: Tụ Linh (+${tuLinh.pct}% tu vi), Hộ Trận (giảm ${hoTran.pct}% sát thương quái), Khốn Trận (chậm quái ${khonTran.pct}%, trùm KHÔNG bị).

## 1. Phí + nguyên liệu chế một trận bàn

| Trận | Lợi ích | Phí coin | Giá trị nguyên liệu | Thời gian cày nguyên liệu | Thời gian thu nhập đủ phí | Tổng quy LT | Thời kỳ |
|---|---:|---:|---:|---:|---:|---:|---|
${costRows.join("\n")}

- **Phí coin là chi phí CHÍNH** (800 / 1500 / 2000 LT), gấp nhiều lần giá trị nguyên liệu (36 / 588 / 828 LT). Nguyên liệu là **rào cày nhẹ** (vài phút), không phải rào kinh tế.
- **Thời gian thu nhập đủ phí** qui ra ở cảnh giới thời kỳ (ca lạc quan: cày quái tốt nhất an toàn): Tụ Linh ~${n1(tuLinh.coinHours * 60)} phút (Luyện Khí), Hộ/Khốn ~${n1(hoTran.coinHours * 60)}–${n1(khonTran.coinHours * 60)} phút (Trúc Cơ). Người mới (thu nhập thấp hơn) thấy đắt hơn; người giàu tiền giữa game coi thường.

### Nguyên liệu chi tiết (cày ở đâu, bao lâu — cho MỘT trận)

| Trận | Nguyên liệu | Cần | Cày ở | TB/con | Thời gian cày (mỗi người) | Cách |
|---|---|---:|---|---:|---:|---|
${matDetail.join("\n")}

- **Nguyên liệu thường** (lông thỏ / nanh sói / da hổ) rơi dày, cày **đơn** trong vài phút.
- **Vảy mãng** rơi từ **Xích Mãng (trùm Trúc Cơ)** — KHÔNG an toàn cày đơn (\`huntRate\` trả null mọi tầng), phải **đội 2+**. Vì rơi đồ là **một đống chung cho cả xác** (mỗi người chỉ được \`avg/party\`), đội 2 cày vảy mãng **gấp đôi** thời gian so với cày đơn cùng số quái — đây là rào thời gian + rào đội của Hộ/Khốn Trận, hợp với trận mạnh hơn Tụ Linh.

## 2. Lợi ích 5 / 10 / 30 %

### Tụ Linh (+5 % tu vi) — rút thời gian lên cấp

- Hệ số thời gian = \`1/(1+5%) = ${expTimeMult(5).toFixed(4)}\` → mỗi phút trận còn hiệu lực tiết kiệm **${expTimeSavedPct(5).toFixed(1)}%** tu vi.
- **Giới trên** (giữ trận hoạt động LIÊN TỤC suốt đường PN→hết Trúc Cơ ${n0(pathMinutes)} phút): tiết kiệm **${pathSaving.toFixed(1)} phút** tu vi. Thật tế trận chỉ còn hiệu lực ${ACTIVE_SEC / 60} phút/lần đặt → **một trận tiết kiệm ~${oneTableSoloMin.toFixed(2)} phút** (solo).
- **Giá trị nhóm:** một trận hưởng chủ + đồng đội + đồng môn. Ví một tông 5 người cùng cày: một trận tiết kiệm **~${fivePersonMin.toFixed(1)} phút** tu vi cộng cả nhóm. Lợi ích chủ yếu cho **phiên cày nhóm**, không phải lợi kinh tế khi chơi một mình.

**Hoà vốn Tụ Linh** (một người bỏ phí chế + đặt, mọi người trong vùng cùng hưởng lợi trong ${ACTIVE_SEC / 60} phút):

| Người hưởng | Phút bỏ ra (1 người đặt) | Phút tu vi tiết kiệm (tổng nhóm) | Hoà vốn? |
|---|---:|---:|---|
${beRows.map((r) => `| ${r.members} | ${r.investMin.toFixed(1)} | ${r.benefitMin.toFixed(2)} | ${r.breakEven ? "CÓ" : "KHÔNG"} |`).join("\n")}

- **KHÔNG hoà vốn về mặt phút tu vi** ngay cả với 10 người: phí chế một trận (~${beRows[0]!.investMin.toFixed(0)} phút thu nhập + nguyên liệu) lớn hơn nhiều tổng tu vi tiết kiệm được. Phải **${beNote}** mới hoà vốn — không thực tế. Kết luận: **Tụ Linh là tiện ích theo phiên, KHÔNG phải lợi kinh tế** (như mọi buff); phí là rào chống spam, KHÔNG phải giá trị trao đổi.

### Hộ Trận (giảm 10 % sát thương quái) — sống dai + tốn thuốc ít hơn

- Ngưỡng nguy hiểm nới ra **${hoTranDangerRelax(10).toFixed(3)}×**: quái mạnh tới ${((hoTranDangerRelax(10) - 1) * 100).toFixed(1)}% hơn vẫn an toàn cày đơn (ngưỡng 50 % khí huyết/trận).
- Trong lúc còn hiệu lực: **giảm 10 % sát thương nhận** → giảm ~10 % thời gian hồi + ~10 % thuốc hồi (Linh thạch). Lợi ích = sống dai hơn / tốn ít thuốc hơn khi cày, rõ nhất với lớp mỏng máu.
- **Ước lượng quy LT** (quái tốt nhất an toàn ở Trúc Cơ, \`hoTranBenefitLt\`, **thô — chỉ quái thường, KHÔNG gồm trùm / PvP**): trong ${ACTIVE_SEC / 60} phút, giảm 10 % sát thương tiết kiệm thuốc / thời gian hồi — quy ra **~${hoLt.totalLt.toFixed(0)} LT** (2 cận **THAY THẾ nhau, KHÔNG cộng đúp**: hồi bằng thuốc ~${hoLt.potionLt.toFixed(1)} LT, hồi bằng đả tọa ~${hoLt.regenLt.toFixed(1)} LT; lấy cận lớn), so với tổng chi **${n0(hoTran.totalLt)} LT** (phí ${n0(hoTran.coin)} + nguyên liệu ${n0(hoTran.matValue)}). **Lợi << chi** — một lần đặt KHÔNG hoàn vốn bằng tiền; Hộ Trận cũng là tiện ích sống dai, KHÔNG phải kênh kiếm LT.

### Khốn Trận (chậm quái 30 %) — công cụ kiting

- Quái chậm **${((1 - khonTranSlow(30)) * 100).toFixed(0)}%** tốc độ di chuyển. Trong mô hình đánh **giáp lá cà** (quái không di chuyển khi đánh) thời gian đánh KHÔNG đổi; lợi ích thật ở **kiting / tránh đòn của quái lao (Hôi Lang, Hắc Hổ)**, có giá với lớp tầm xa / máu mỏng. Giá trị khó lượng hoá trong mô hình hiện tại — để playtest / bot đo.

## 3. Đánh giá + chốt số

- **Tỉ lệ phí theo sức mạnh đúng thứ tự:** Tụ Linh (800) < Hộ Trận (1500) < Khốn Trận (2000); nguyên liệu và lợi ích cũng tăng dần. **Không cần đổi tỉ lệ.**
- **Lợi ích NHỎ hơn nhiều so với chi phí — đây là kết luận chính của mô phỏng:** dù hưởng chung cho nhóm, một lần đặt vẫn KHÔNG hoà vốn (Tụ Linh: ${beNote}; Hộ Trận: lợi ~${hoLt.totalLt.toFixed(0)} LT << chi ${n0(hoTran.totalLt)} LT). Điều này KHÔNG phải lỗi số — trận là **tiện ích theo phiên** (buff nhóm, sống dai, kiting), cố ý KHÔNG phải kênh kiếm lời. Phí đóng vai **rào chống spam**, đủ cao để không đặt bừa, đủ thấp để người Trúc Cơ cày được.
- **Nguyên liệu nhẹ (vài phút) là cố ý:** rào cày không nên nặng vì trận là tiện ích theo phiên; rào THẬT của Hộ/Khốn là **vảy mãng phải cày đội trùm** — đã đủ phân tầng với Tụ Linh (cày đơn). (Sau khi sửa mô hình rơi đồ chung, thời gian cày vảy mãng tăng gấp đôi — rào đội càng rõ.)

### Đề xuất số (cho A chốt — PR này KHÔNG đổi \`shared/\`)

- **Pct đã ở trần** (\`TRAN_PCT_MAX\` 5/10/30) — KHÔNG thể tăng lợi ích theo %; đòn bẩy duy nhất để tăng giá trị mỗi lần đặt là **\`durationS\`** (khung 60-600 s).
- **Phương án A — giữ nguyên (tiện ích cao cấp):** phí **800 / 1500 / 2000**, \`durationS = 300\`. Hoà vốn: KHÔNG (như bảng trên). Phù hợp nếu thiết kế muốn trận là món xa xỉ cho phiên cày nhóm lớn.
- **Phương án B — tăng giá trị mỗi lần đặt (gợi ý):** giữ phí, nâng \`durationS\` lên **600** (trần khung) → lợi ích mỗi lần đặt **gấp đôi** (Tụ Linh solo ${oneTableSoloMin.toFixed(2)} → ${solo600.toFixed(2)} phút; nhóm 10 người ~${group10_300.toFixed(1)} → ${group10_600.toFixed(1)} phút), cải thiện hoà vốn ~2× (vẫn KHÔNG hoà vốn tuyệt đối, nhưng đáng giá hơn cho phiên cày). Nguyên liệu giữ nguyên.
- **Không gợi ý hạ phí:** hạ phí làm yếu rào chống spam mà KHÔNG khiến trận "hời" (lợi vẫn rất nhỏ). Muốn trận hời hơn thì tăng \`durationS\` (phương án B), không hạ phí.
- **Chốt tạm:** nghiêng **Phương án B** (\`durationS = 600\`, giữ phí / nguyên liệu) vì tăng giá trị thực cho phiên cày nhóm mà không làm yếu rào kinh tế. **A quyết** — PR này chỉ mô phỏng, chưa đổi \`shared/\`.

## 4. Ghi chú mô hình & mở

- Mô hình đếm secPerKill (theo \`huntRate\` thật) × tỉ lệ rơi (\`avgDrop\`) → giờ cày; qui coin ra giờ theo thu nhập tốt nhất cảnh giới. KHÔNG gồm thời gian tìm quái bất định, sẵn có nguyên liệu dư, hay thời gian thật đặt/trì trận.
- **Nguồn số:** công thức / giá / rơi từ \`shared/\`; giờ cày + thu nhập + thời gian hồi từ \`simulate.ts\` (\`huntRate\` / \`huntRestSec\` / \`monsterEconomy\`); đường tu PN→Trúc Cơ ${n0(pathMinutes)} phút từ \`simulate(2)\`. File KHÔNG đổi mã game.
- **Mô hình rơi đồ (đã sửa theo review C/A):** rơi đồ là MỘT đống chung cho cả xác (\`dropLoot\` tung MỘT lần), nên đội \`party\` người mỗi người chỉ được \`avg/party\` → giờ cày mỗi người = \`qty × party / avg × secPerKill(party)\`. Đội 2 cày vảy mãng gấp ĐÔI, KHÔNG nhanh hơn.
- **Mở:** (1) lợi ích Khốn Trận chưa lượng hoá được trong mô hình giáp lá cà — cần playtest; (2) ước lượng Hộ Trận quy LT chỉ đếm quái thường (KHÔNG gồm trùm / PvP), là cận dưới; (3) lợi ích nhóm giả định tối đa (mọi người đứng trong vùng liên tục) — thật tế thưa hơn; (4) giờ cày Xích Mãng là thời gian đánh ròng (\`secPerKill\`), CHƯA tính chờ hồi sinh / cạnh tranh trùm ngoài hoang → cày thật còn chậm hơn; (5) bot / người chơi thật sẽ tinh chỉnh phí / \`durationS\` nếu cần.
- Tái sinh: \`npm run tran-ban-mo-phong -w server\` (ghi \`docs/TRAN_BAN_MO_PHONG.md\`).
`;
}

// --- CLI: sinh tài liệu ------------------------------------------------------------------------------------------------------------------

/** Sinh \`docs/TRAN_BAN_MO_PHONG.md\` (mặc định) hoặc in stdout (\`--stdout\`) / ghi đường dẫn khác (\`--out <đường>\`). */
function main(): void {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const argv = process.argv;
  const outArg = argv.indexOf("--out");
  const out =
    outArg >= 0 && argv[outArg + 1]
      ? path.resolve(argv[outArg + 1]!)
      : path.resolve(here, "../../../docs/TRAN_BAN_MO_PHONG.md");
  const md = renderTranBan();
  if (argv.includes("--stdout")) {
    console.log(md);
    return;
  }
  writeFileSync(out, md.endsWith("\n") ? md : md + "\n");
  console.log(`Đã ghi ${out} (${md.length} ký tự)`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
