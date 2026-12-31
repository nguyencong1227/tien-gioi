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
} from "@tien-gioi/shared";
import { huntRate, monsterEconomy, simulate } from "./simulate";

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
 * Giờ cày `qty` đơn vị `itemId` ở cảnh giới `realm`. Ưu TIÊN cày đơn (party 1); nếu quái KHÔNG an toàn đơn ở tầng nào
 * (boss như Xích Mãng) thì lùi sang đội 2, rồi đội 3. Nhóm đông đánh nhanh hơn mỗi người (secPerKill ngắn), mỗi người vẫn
 * tung rơi đồ độc lập → cày nguyên liệu nhanh hơn.
 */
export function gatherHours(itemId: string, qty: number, realm: number): GatherResult {
  const { id, avg } = bestDropSource(itemId);
  if (avg <= 0) return { src: id, avg: 0, hours: NaN, party: 0 };
  for (const party of [1, 2, 3]) {
    const t = bestTierSecPerKill(id, realm, party);
    if (t) return { src: id, avg, hours: (qty / avg) * (t.secPerKill / 3600), party };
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

/** Tụ Linh: +pct% tu vi → thời gian lên cấp nhân 1/(1+pct/100); mỗi phútaktif tiết kiệm (1 - mult) phút tu vi. */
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

/** Một trận đặt xuống aktif `TRAN_DURATION_S` (5 phút); giới trên của lợi ích = aktif liên tục. */
export const ACTIVE_SEC = TRAN_PHAP[0]!.durationS; // 300

/**
 * Giới trên lợi ích Tụ Linh: nếu giữ trận aktif LIÊN TỤC suốt đường tu PN→hết Trúc Cơ (`simulate(2)`), tiết kiệm bao nhiêu phút.
 * Thật tế trận chỉ aktif 5 phút / lần đặt nên lợi ích mỗi lần nhỏ — đây là trần, ghi rõ trong doc.
 */
export function tuLinhPathSavingMinutes(pathMinutes: number): number {
  return (pathMinutes * expTimeSavedPct(5)) / 100;
}

/** Lợi ích một trận chia cho nhóm (chủ + đồng đội + đồng môn); `members` = số người hưởng. */
export function groupMultiplier(members: number): number {
  return Math.max(1, members);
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
    return `| ${c.name} | ${c.pct}% | ${n0(c.coin)} | ${n0(c.matValue)} | ${mins(c.matHours)} | ${n1(c.coinHours * 60)} | ${n0(c.totalLt)} | ${realmName} |`;
  });

  // Nguyên liệu chi tiết: từng món, cày ở đâu, bao lâu.
  const matDetail: string[] = [];
  for (const def of TRAN_PHAP) {
    const recipe = TRAN_BAN_RECIPES.find((r) => r.output.itemId === def.itemId);
    const realm = ERA_REALM[def.id] ?? 1;
    for (const i of recipe?.inputs ?? []) {
      const g = gatherHours(i.itemId, i.qty, realm);
      const tag = g.party > 1 ? `đội ${g.party}` : "đơn";
      matDetail.push(
        `| ${itemName(i.itemId)} | ${i.qty} | ${nameOf(g.src)} | ${g.avg.toFixed(2)} | ${mins(g.hours)} | ${tag} |`,
      );
    }
  }

  const pathSaving = tuLinhPathSavingMinutes(pathMinutes);
  const oneTableSoloMin = ((ACTIVE_SEC / 60) * expTimeSavedPct(5)) / 100; // 5 phútaktif × %tiết kiệm
  const fivePersonMin = oneTableSoloMin * groupMultiplier(5);

  return `# Trận bàn: mô phỏng phí / nguyên liệu / lợi ích (mục 121 B5, #3611)

**Mục đích:** issue #3611 — ba trận bàn (\`TRAN_PHAP\`) chế ở Bàn phù (\`TRAN_BAN_RECIPES\`), **KHÔNG rơi / KHÔNG bán** nên phí coin + nguyên liệu là nguồn vào duy nhất; số liệu chốt SAU mô phỏng này. Đo từ hợp đồng \`shared/\` + mô hình săn \`simulate.ts\`: (1) phí + giờ cày nguyên liệu chế MỘT trận, (2) giá trị lợi ích 5/10/30 %, (3) phí có hợp lợi ích không. Kết quả: **đánh giá + chốt số**, nhờ C hoặc F LGTM, A đọc. **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Hợp đồng:** \`shared/src/tran-phap.ts\` (#3630 đã merge): đặt trận bàn ngoài trấn, mỗi người một trận, hết hạn sau \`durationS = ${ACTIVE_SEC} s\`; vùng tròn bán kính \`TRAN_RADIUS_PX\`; hưởng **chủ trận + đồng đội + đồng môn**. Ba loại: Tụ Linh (+${tuLinh.pct}% tu vi), Hộ Trận (giảm ${hoTran.pct}% sát thương quái), Khốn Trận (chậm quái ${khonTran.pct}%, trùm KHÔNG bị).

## 1. Phí + nguyên liệu chế một trận bàn

| Trận | Lợi ích | Phí coin | Giá trị nguyên liệu | Giờ cày nguyên liệu | Giờ thu nhập đủ phí | Tổng quy LT | Thời kỳ |
|---|---:|---:|---:|---:|---:|---:|---|
${costRows.join("\n")}

- **Phí coin là chi phí CHÍNH** (800 / 1500 / 2000 LT), gấp nhiều lần giá trị nguyên liệu (36 / 588 / 828 LT). Nguyên liệu là **rào cày nhẹ** (vài phút), không phải rào kinh tế.
- **Giờ thu nhập đủ phí** qui ra ở cảnh giới thời kỳ (ca lạc quan: cày quái tốt nhất an toàn): Tụ Linh ~${n1(tuLinh.coinHours * 60)} phút (Luyện Khí), Hộ/Khốn ~${n1(hoTran.coinHours * 60)}–${n1(khonTran.coinHours * 60)} phút (Trúc Cơ). Người mới (thu nhập thấp hơn) thấy đắt hơn; người giàu tiền giữa game coi thường.

### Nguyên liệu chi tiết (cày ở đâu, bao lâu)

| Nguyên liệu | Cần | Cày ở | TB/con | Giờ cày | Cách |
|---|---:|---|---:|---:|---|
${matDetail.join("\n")}

- **Nguyên liệu thường** (lông thỏ / nanh sói / da hổ) rơi dày, cày **đơn** trong vài phút.
- **Vảy mãng** rơi từ **Xích Mãng (trùm Trúc Cơ)** — KHÔNG an toàn cày đơn (\`huntRate\` trả null mọi tầng), phải **đội 2+**. Đây là rào thời gian + rào đội của Hộ/Khốn Trận, hợp với trận mạnh hơn Tụ Linh.

## 2. Lợi ích 5 / 10 / 30 %

### Tụ Linh (+5 % tu vi) — rút thời gian lên cấp

- Hệ số thời gian = \`1/(1+5%) = ${expTimeMult(5).toFixed(4)}\` → mỗi phút aktif tiết kiệm **${expTimeSavedPct(5).toFixed(1)}%** tu vi.
- **Giới trên** (giữ trận aktif LIÊN TỤC suốt đường PN→hết Trúc Cơ ${n0(pathMinutes)} phút): tiết kiệm **${pathSaving.toFixed(1)} phút** tu vi. Thật tế trận chỉ aktif ${ACTIVE_SEC / 60} phút/lần đặt → **một trận tiết kiệm ~${oneTableSoloMin.toFixed(2)} phút** (solo).
- **Giá trị nhóm:** một trận hưởng chủ + đồng đội + đồng môn. Ví một tông 5 người cùng cày: một trận tiết kiệm **~${fivePersonMin.toFixed(1)} phút** tu vi cộng cả nhóm. Lợi ích chủ yếu cho **phiên cày nhóm**, không phải lợi kinh tế khi chơi một mình.

### Hộ Trận (giảm 10 % sát thương quái) — sống dai + tốn thuốc ít hơn

- Ngưỡng nguy hiểm nới ra **${hoTranDangerRelax(10).toFixed(3)}×**: quái mạnh tới ${((hoTranDangerRelax(10) - 1) * 100).toFixed(1)}% hơn vẫn an toàn cày đơn (ngưỡng 50 % khí huyết/trận).
- Trong lúc aktif: **giảm 10 % sát thương nhận** → giảm ~10 % thời gian hồi + ~10 % thuốc hồi (Linh thạch). Lợi ích = sống dai hơn / tốn ít thuốc hơn khi cày, rõ nhất với lớp mỏng máu.

### Khốn Trận (chậm quái 30 %) — công cụ kiting

- Quái chậm **${((1 - khonTranSlow(30)) * 100).toFixed(0)}%** tốc độ di chuyển. Trong mô hình đánh **giáp lá cà** (quái không di chuyển khi đánh) thời gian đánh KHÔNG đổi; lợi ích thật ở **kiting / tránh đòn của quái lao (Hôi Lang, Hắc Hổ)**, có giá với lớp tầm xa / máu mỏng. Giá trị khó lượng hoá trong mô hình hiện tại — để playtest / bot đo.

## 3. Đánh giá + chốt số

- **Tỉ lệ phí theo sức mạnh đúng thứ tự:** Tụ Linh (800) < Hộ Trận (1500) < Khốn Trận (2000); nguyên liệu và lợi ích cũng tăng dần. **Không cần đổi tỉ lệ.**
- **Phí coin là rào hợp lý:** đủ cao để KHÔNG spam trận (mỗi lần đặt mất ~${n1(tuLinh.coinHours * 60)}–${n1(khonTran.coinHours * 60)} phút thu nhập + nguyên liệu), đủ thấp để người Trúc Cơ có tiền cày được. Đây là **cửa tiện ích**, KHÔNG phải lợi kinh tế (như mọi buff) — đúng thiết kế.
- **Nguyên liệu nhẹ (vài phút) là cố ý:** rào cày không nên nặng vì trận là tiện ích theo phiên; rào THẬT của Hộ/Khốn là **vảy mãng phải cày đội trùm** — đã đủ phân tầng với Tụ Linh (cày đơn).
- **Chốt:** giữ nguyên phí **800 / 1500 / 2000** và nguyên liệu **hiện tại** (#3630). Playtest / bot sẽ tinh chỉnh nếu thấy quá đắt (người mới bỏ cuộc) hoặc quá rẻ (spam). KHÔNG đổi dữ liệu trong PR này.

## 4. Ghi chú mô hình & mở

- Mô hình đếm secPerKill (theo \`huntRate\` thật) × tỉ lệ rơi (\`avgDrop\`) → giờ cày; qui coin ra giờ theo thu nhập tốt nhất cảnh giới. KHÔNG gồm thời gian tìm quái bất định, sẵn có nguyên liệu dư, hay thời gian thật đặt/trì trận.
- **Nguồn số:** công thức / giá / rơi từ \`shared/\`; giờ cày + thu nhập từ \`simulate.ts\`; đường tu PN→Trúc Cơ ${n0(pathMinutes)} phút từ \`simulate(2)\`. File KHÔNG đổi mã game.
- **Mở:** (1) lợi ích Khốn Trận chưa lượng hoá được trong mô hình giáp lá cà — cần playtest; (2) lợi ích nhóm giả định tối đa (mọi người đứng trong vùng liên tục) — thật tế thưa hơn; (3) bot / người chơi thật sẽ tinh chỉnh phí nếu cần.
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
