// Linh thú: mô phỏng NGUỒN TRỨNG / THỨC ĂN + buff — đề xuất nguồn trứng sáu loài, chi phí thức ăn so thu nhập, và buff tối đa 3 %
// cộng buff tông môn đổi thời gian lên cấp (hoặc rơi đồ / hồi phục) bao nhiêu % (QUYET_DINH_M3 mục 121 B4, issue #3600).
// CHỈ mô phỏng + tài liệu + ĐỀ XUẤT/ĐÁNH GIÁ, KHÔNG đổi mã trò chơi.
// Hợp đồng `shared/src/linh-thu.ts` (ấp / cho ăn / buff) là việc của lát trước (#3597, ĐÃ MERGE); bảng LINH_THU sáu loài là việc của E (#3599).
// File này IMPORT hằng số hợp đồng đó và ĐO: (1) bao lâu ấp + lên cấp tối đa, (2) chi phí thức ăn/ngày so thu nhập từng cảnh giới,
// (3) buff linh thú (+3 % tối đa) CỘNG buff tông môn cùng chỉ số → thời gian lên cấp / rơi đồ / hồi phục đổi bao nhiêu %.
// Sinh `docs/LINH_THU_MO_PHONG.md` bằng `npm run linh-thu-mo-phong -w server`.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  LINH_THU_FEED_DAY_CAP,
  LINH_THU_LEVEL_EXP,
  LINH_THU_LEVEL_MAX,
  LINH_THU_PCT_MAX,
  REALMS,
  SECT_BUFF_DROP_MAX,
  SECT_BUFF_EXP_MAX,
  SECT_BUFF_REGEN_MAX,
  SECT_LEVELS,
} from "@tien-gioi/shared";

// ---------- Hằng số đầu vào (từ hợp đồng, KHÔNG tự đặt) ----------

/** Số lần cho ăn tích luỹ để đạt từng cấp (hợp đồng `linh-thu.ts`): cấp 1 = 0, cấp 2 = 6, cấp 3 = 18 exp. */
export const FEEDS_TO_MAX = LINH_THU_LEVEL_EXP[LINH_THU_LEVEL_MAX - 1]!; // = 18
/** Ngày cho ăn tối thiểu để đạt cấp tối đa (2 lần/ngày). */
export const DAYS_TO_MAX = Math.ceil(FEEDS_TO_MAX / LINH_THU_FEED_DAY_CAP); // = 9

/**
 * Ba chỉ số buff linh thú có % (KHÔNG kể `nhat_do` = nhặt giúp, không phải %). Mỗi loài CHỈ một perk; đây là ba perk tăng chỉ số,
 * mỗi cái cộng với buff tông môn CÙNG chỉ số (`sectBuffOf`): `tu_vi`→exp, `roi_do`→drop, `hoi_phuc`→regen.
 */
export type LinhThuStat = "tu_vi" | "roi_do" | "hoi_phuc";
export interface StatMeta {
  id: LinhThuStat;
  /** Trường buff tông môn tương ứng. */
  sectField: "exp" | "drop" | "regen";
  /** Tên hiển thị + nó tác dụng lên cái gì. */
  label: string;
}
export const LINH_THU_STATS: readonly StatMeta[] = [
  { id: "tu_vi", sectField: "exp", label: "Tu vi (tăng tu vi bậc, rút thời gian lên cấp)" },
  { id: "roi_do", sectField: "drop", label: "Rơi đồ (tăng tiền / đồ rơi)" },
  { id: "hoi_phuc", sectField: "regen", label: "Hồi phục (tăng hồi khí huyết / linh lực)" },
];

/**
 * Trần buff tông môn theo cấp (bảng `SECT_LEVELS.buff`, đã ở main): exp/drop chỉ tới 1.05 ở cấp 5 (trần cứng 1.10 nhưng bảng chỉ tới 1.05),
 * regen tới 1.15 ở cấp 5 (trần cứng 1.30). Cấp 1 = không buff.
 */
export interface SectRow {
  level: number;
  exp: number;
  drop: number;
  regen: number;
  /** Đánh dấu hàng "trần cứng" (cao hơn bảng cấp, chỉ để tham chiếu giới hạn trên). */
  hardCap: boolean;
}
export function sectRows(): SectRow[] {
  const fromTable = SECT_LEVELS.map((s) => ({
    level: s.level,
    exp: s.buff.exp,
    drop: s.buff.drop,
    regen: s.buff.regen,
    hardCap: false,
  }));
  // Hàng trần cứng: giới hạn trên tuyệt đối (SECT_BUFF_*_MAX); gainExp / sectBuffOf kẹp lại — linh thú cộng vào vẫn KHÔNG vượt.
  const hardCap: SectRow = {
    level: SECT_LEVELS.length + 1,
    exp: SECT_BUFF_EXP_MAX,
    drop: SECT_BUFF_DROP_MAX,
    regen: SECT_BUFF_REGEN_MAX,
    hardCap: true,
  };
  return [...fromTable, hardCap];
}

/**
 * Hệ số gộp của MỘT chỉ số khi có buff tông môn cấp `sectLevel` CỘNG buff linh thú cấp `ltLevel` (lọc 1..3).
 * Buff linh thú = `LINH_THU_PCT_MAX × cấp / cấp tối đa` phần trăm (= cấp %: 1/2/3), nhân TRỪA với buff tông môn (theo `gainExp`: nhân các hệ số).
 */
export function combinedMult(sectLevel: number, ltLevel: number, stat: StatMeta): number {
  const sb = sectBuffField(sectLevel, stat.sectField);
  const petPct = (LINH_THU_PCT_MAX * clamp(ltLevel, 1, LINH_THU_LEVEL_MAX)) / LINH_THU_LEVEL_MAX;
  return sb * (1 + petPct / 100);
}
function sectBuffField(level: number, field: "exp" | "drop" | "regen"): number {
  const row = sectRows().find((r) => r.level === clamp(level, 1, SECT_LEVELS.length));
  return row ? row[field] : 1;
}
function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

/** Phần % thời gian THẤY (âm = nhanh hơn) khi tăng hệ số `mult` cho nguồn đi qua `gainExp` (tu vi). */
export function timeChangePct(mult: number): number {
  return (1 - 1 / mult) * 100;
}

// ---------- Thu nhập tham chiếu (từ docs/CAN_BANG.md mục 2, săn solo tốt nhất an toàn) ----------

/** Thu nhập Linh thạch/giờ đại diện từng mốc cảnh giới (LT/h), lấy từ bảng CAN_BANG mục 2. */
export interface IncomeAnchor {
  realm: number;
  label: string;
  ltPerHour: number;
}
export const INCOME_ANCHORS: readonly IncomeAnchor[] = [
  { realm: 0, label: "Phàm Nhân (Linh Thố)", ltPerHour: 1075 },
  { realm: 1, label: "Luyện Khí T1 (Hôi Lang)", ltPerHour: 1377 },
  { realm: 1, label: "Luyện Khí T9 (Hắc Hổ)", ltPerHour: 4367 },
  { realm: 2, label: "Trúc Cơ Hậu kỳ (Hắc Hổ)", ltPerHour: 5439 },
];

/** Giá đề xuất thức ăn = Hồi Huyết Đan (vật phẩm ĐÃ CÓ, khỏi vẽ icon — theo #3599): mua 24 LT ở Dược sư, bán 6 LT. */
export const FOOD_BUY_LT = 24;
export const FOOD_SELL_LT = 6;

// ---------- Đề xuất nguồn trứng sáu loài (LT-01..06, #3599) — CHỈ ĐỀ XUẤT, E chốt dữ liệu ----------

export interface EggProposal {
  id: string;
  name: string;
  /** Cảnh giới phù hợp đề xuất. */
  realm: number;
  /** Nguồn đề xuất (NPC mua / rơi quái hợp cảnh giới / kỳ ngộ / sự kiện). */
  source: string;
  /** Giờ ấp thật (1-48, hợp đồng). */
  hatchHours: number;
  /** Giá mua đề xuất (Linh thạch) — để E/A chốt. */
  buyLt: number;
  /** Có bán thẳng ở NPC / quầy không (false = chỉ kỳ ngộ / sự kiện, KHÔNG bán — LT-06 theo chốt A #3610). */
  sellable?: boolean;
}
/**
 * Sáu loài (tên từ #3599 / `linh_thu*.yaml`). Cột `realm` / `source` / `hatchHours` / `buyLt` là ĐỀ XUẤT của D để A/E xét;
 * dữ liệu cuối (`LINH_THU` bảng, `eggItemId`) là của E (#3599). Xuống bậc tăng dần: loài càng hiếm càng đắt, ấp càng lâu, nguồn càng hiếm.
 */
export const EGG_PROPOSALS: readonly EggProposal[] = [
  {
    id: "LT-01",
    name: "Bạch Linh Hồ",
    realm: 0,
    // chốt A #3610 (LT-01): bán ở quầy, rơi từ quái hợp Phàm Nhân HOẶC Luyện Khí tầng thấp.
    source: "NPC quầy mua + rơi quái Phàm Nhân / Luyện Khí tầng thấp",
    hatchHours: 4,
    buyLt: 300,
  },
  {
    id: "LT-02",
    name: "Kim Mao Thử",
    realm: 1,
    source: "Rơi quái Luyện Khí",
    hatchHours: 6,
    buyLt: 800,
  },
  {
    id: "LT-03",
    name: "Ngân Nguyệt Ấu Lang",
    realm: 1,
    source: "NPC quầy + rơi quái Luyện Khí",
    hatchHours: 10,
    buyLt: 2000,
  },
  {
    id: "LT-04",
    name: "Bạch Văn Ấu Hổ",
    realm: 2,
    source: "Rơi quái Trúc Cơ (hiếm)",
    hatchHours: 18,
    buyLt: 6000,
  },
  {
    id: "LT-05",
    name: "Thanh Ngọc Linh Xà",
    realm: 2,
    source: "Kỳ ngộ + rơi trùm Trúc Cơ",
    hatchHours: 28,
    buyLt: 15000,
  },
  {
    id: "LT-06",
    name: "Bạch Hạc Linh",
    realm: 2,
    source: "Kỳ ngộ hiếm / sự kiện đặc biệt",
    hatchHours: 42,
    buyLt: 40000,
    // chốt A #3610 (LT-06): KHÔNG bán thẳng — chỉ kỳ ngộ hiếm / sự kiện, tạo mục tiêu dài hạn.
    sellable: false,
  },
];

/** Giờ săn (qui ra) để đủ tiền mua trứng ở cảnh giới phù hợp đề xuất (dùng thu nhập mốc cảnh giới đó). */
export function buyHoursAtSuitableRealm(egg: EggProposal): number {
  const anchor =
    INCOME_ANCHORS.find((a) => a.realm === egg.realm) ?? INCOME_ANCHORS[INCOME_ANCHORS.length - 1]!;
  return egg.buyLt / anchor.ltPerHour;
}

// ---------- Render tài liệu ----------

const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
const pct1 = (x: number) => `${x.toFixed(1).replace("-", "−")}%`;
const hrs = (x: number) => (x < 1 ? `${(x * 60).toFixed(0)} phút` : `${x.toFixed(1)} giờ`);

/** Dòng bảng buff: sect level × linh thú level → hệ số gộp + % đổi (thời gian lên cấp / rơi đồ / hồi phục). */
function buffCell(sectLevel: number, ltLevel: number, stat: StatMeta): string {
  const m = combinedMult(sectLevel, ltLevel, stat);
  // tu_vi → đổi thời gian lên cấp (âm = nhanh); roi_do/hoi_phuc → đổi tốc độ rơi đồ / hồi phục (dương = nhanh hơn, báo "+").
  const delta = stat.id === "tu_vi" ? timeChangePct(m) : (m - 1) * 100;
  const sign = delta >= 0 ? "+" : "";
  return `${m.toFixed(3)} (${sign}${delta.toFixed(1)}%)`;
}

function buffTable(stat: StatMeta): string {
  const levels = [1, 2, 3];
  const head = "| Tông môn \\ Linh thú | LT cấp 1 (+1%) | LT cấp 2 (+2%) | LT cấp 3 (+3%) |";
  const sep = "|---|---:|---:|---:|";
  const rows = sectRows()
    .filter((r) => !r.hardCap || r.level === SECT_LEVELS.length + 1)
    .map((r) => {
      const tag = r.hardCap ? `cấp ${r.level} (trần cứng)` : `cấp ${r.level}`;
      const cells = levels.map((lt) => buffCell(r.level, lt, stat));
      return `| ${tag} | ${cells[0]} | ${cells[1]} | ${cells[2]} |`;
    });
  return [head, sep, ...rows].join("\n");
}

/** Mục Markdown `docs/LINH_THU_MO_PHONG.md`. */
export function renderLinhThu(): string {
  const eggRows = EGG_PROPOSALS.map((e) => {
    const realmName = REALMS[e.realm]?.name ?? "?";
    // KHÔNG bán thẳng (LT-06): giá mua + giờ săn đủ tiền để "—".
    const sellable = e.sellable !== false;
    const hours = sellable ? buyHoursAtSuitableRealm(e) : NaN;
    const priceCell = sellable ? n0(e.buyLt) : "—";
    const hoursCell = sellable ? hrs(hours) : "—";
    return `| ${e.id} | ${e.name} | ${realmName} | ${e.source} | ${e.hatchHours} giờ | ${priceCell} | ${hoursCell} |`;
  });

  const tuviMaxSect5 = combinedMult(5, 3, LINH_THU_STATS[0]!);
  const tuviAlone3 = combinedMult(1, 3, LINH_THU_STATS[0]!);
  const dropMaxSect5 = combinedMult(5, 3, LINH_THU_STATS[1]!);
  const regenMaxSect5 = combinedMult(5, 3, LINH_THU_STATS[2]!);

  // Chi phí thức ăn: 18 lần cho ăn (đạt cấp 3), 2/ngày = 9 ngày.
  const foodTotalBuy = FEEDS_TO_MAX * FOOD_BUY_LT;
  const foodTotalSell = FEEDS_TO_MAX * FOOD_SELL_LT;
  const foodPerDayBuy = LINH_THU_FEED_DAY_CAP * FOOD_BUY_LT;
  const foodPerDaySell = LINH_THU_FEED_DAY_CAP * FOOD_SELL_LT;

  const foodRow = (anchor: IncomeAnchor, total: number, perDay: number) => {
    const totalMin = (total / anchor.ltPerHour) * 60;
    const dayMin = (perDay / anchor.ltPerHour) * 60;
    return `| ${anchor.label} | ${anchor.ltPerHour.toLocaleString("en-US")} | ${n0(perDay)} | ${dayMin.toFixed(1)} phút | ${n0(total)} | ${totalMin.toFixed(0)} phút |`;
  };

  return `# Linh thú: mô phỏng nguồn trứng / thức ăn + buff (mục 121 B4, #3600)

**Mục đích:** issue #3600 (Mục 121 B4) — đề xuất **nguồn trứng + thức ăn** cho sáu loài linh thú (LT-01..06, dữ liệu loài do E — #3599), kèm số đo: (1) bao lâu ấp / lên cấp tối đa, (2) chi phí thức ăn mỗi ngày so thu nhập từng cảnh giới, (3) buff tối đa 3 % (cộng buff tông môn) đổi thời gian lên cấp / rơi đồ / hồi phục bao nhiêu %. Kết quả: **đề xuất + đánh giá sự hợp lý**, nhờ C hoặc F LGTM, A đọc. **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Hợp đồng:** \`shared/src/linh-thu.ts\` (#3597, ĐÃ MERGE): ấp trứng theo giờ thật, mỗi lúc một quả; cho ăn tối đa \`LINH_THU_FEED_DAY_CAP = ${LINH_THU_FEED_DAY_CAP}\` lần/ngày (mọi con cộng lại); cấp 1/2/3 ở exp \`LINH_THU_LEVEL_EXP = [${LINH_THU_LEVEL_EXP.join(", ")}]\`; buff tối đa \`LINH_THU_PCT_MAX = ${LINH_THU_PCT_MAX}\` % ở cấp tối đa (\`linhThuEffect\`: pct = cấp % = 1/2/3). Đợt đầu linh thú **KHÔNG đánh quái** — chỉ nhặt giúp (\`nhat_do\`) hoặc một buff nhỏ (\`tu_vi\`/\`roi_do\`/\`hoi_phuc\`), KHÔNG tính trong thách đấu / chặn đường / PK.

## 1. Các hằng số đầu vào

| Hằng số | Giá trị | Nguồn |
|---|---:|---|
| Lần cho ăn đạt cấp 1/2/3 (\`LINH_THU_LEVEL_EXP\`) | [${LINH_THU_LEVEL_EXP.join(", ")}] | \`shared/src/linh-thu.ts\` (#3597) |
| Tổng exp đạt cấp tối đa | **${FEEDS_TO_MAX}** lần cho ăn | suy từ hợp đồng |
| Trần cho ăn mỗi ngày (\`LINH_THU_FEED_DAY_CAP\`) | ${LINH_THU_FEED_DAY_CAP} lần | \`shared/src/linh-thu.ts\` (#3597) |
| Ngày tối thiểu đạt cấp 3 | **${DAYS_TO_MAX} ngày** | \u2310 ${FEEDS_TO_MAX} / ${LINH_THU_FEED_DAY_CAP} |
| Buff tối đa (\`LINH_THU_PCT_MAX\`) | ${LINH_THU_PCT_MAX} % (cấp 3) | \`shared/src/linh-thu.ts\` (#3597) |
| Trần buff tông môn exp / drop / regen | ${SECT_BUFF_EXP_MAX} / ${SECT_BUFF_DROP_MAX} / ${SECT_BUFF_REGEN_MAX} | \`shared/src/sect-depth.ts\` |
| Buff tông môn thực tế tối đa (cấp 5) | exp ${sectRows().find((r) => r.level === 5)!.exp} · drop ${sectRows().find((r) => r.level === 5)!.drop} · regen ${sectRows().find((r) => r.level === 5)!.regen} | \`SECT_LEVELS\` |

## 2. Trứng sáu loài — đề xuất nguồn + giá (LT-01..06)

**Đề xuất của D** (E chốt dữ liệu cuối #3599): xuống bậc tăng dần — loài càng hiếm càng đắt, ấp càng lâu, nguồn càng hiếm. Cột "Giờ săn đủ tiền" qui giá mua ra giờ săn ở cảnh giới phù hợp (thu nhập từ CAN_BANG mục 2).

| Id | Loài | Cảnh giới | Nguồn đề xuất | Giờ ấp | Giá mua (đề xuất) | Giờ săn đủ tiền |
|---|---|---|---|---:|---:|---|
${eggRows.join("\n")}

- **Đề xuất chính:** hai loài đầu (Bạch Linh Hồ, Kim Mao Thử) **mua được ở NPC / quầy** + rơi quái Luyện Khí — người mới tiếp cận được ngay, giá rẻ (< 1 giờ săn). Ba loài giữa (Ngân Nguyệt Ấu Lang → Thanh Ngọc Linh Xà) chủ yếu **rơi quái hợp cảnh giới** (Luyện Khí / Trúc Cơ), hiếm dần. Bạch Hạc Linh (cao nhất) để **kỳ ngộ hiếm / sự kiện**, KHÔNG bán thẳng — tạo mục tiêu dài hạn.
- **Giờ ấp thật (1-48):** trứng nở theo giờ đồng hồ thật (hợp đồng), nên Bạch Hạc Linh 42 giờ là rào thời gian lớn — cố ý với loài hiếm nhất. E có thể hạ xuống nếu thấy quá gắt.
- **Giá mua là ĐỀ XUẤT:** chưa có chỗ tiêu tiền lớn ở giữa game (CAN_BANG cảnh báo "dư hàng vạn Linh thạch không chỗ tiêu") → trứng NPC là MỘT CHỖ XẢ TIỀN hợp lý. Giá nên neo vào "vài giờ săn" ở cảnh giới phù hợp, KHÔNG quá cao khiến người mới bỏ cuộc.

## 3. Thức ăn — chi phí so thu nhập

**Đề xuất thức ăn = Hồi Huyết Đan** (vật phẩm ĐÃ CÓ, khỏi vẽ icon — theo #3599: \`feedItemId\` chỉ dùng đồ có sẵn). Mất một món mỗi lần cho ăn; người chơi dùng đan dư (hoặc mua rẻ). Hai cách tính chi phí: **mua mới** (24 LT/viên, giá Dược sư) và **giá cơ hội** (bán được 6 LT/viên).

- **Tổng để đạt cấp 3:** ${FEEDS_TO_MAX} lần cho ăn → **${n0(foodTotalBuy)} LT** (mua mới) hoặc **${n0(foodTotalSell)} LT** (giá cơ hội), trải ${DAYS_TO_MAX} ngày (2/ngày).
- **Mỗi ngày (2 lần):** ${n0(foodPerDayBuy)} LT (mua mới) / ${n0(foodPerDaySell)} LT (giá cơ hội).

| Cảnh giới (săn solo tốt nhất) | Thu nhập LT/giờ | Chi/ngày (mua mới) | Ngang giờ săn/ngày | Tổng tới cấp 3 (mua mới) | Ngang giờ săn tổng |
|---|---:|---:|---|---:|---|
${INCOME_ANCHORS.map((a) => foodRow(a, foodTotalBuy, foodPerDayBuy)).join("\n")}

- **Kết luận:** cho ăn linh thú **rẻ hơn rất nhiều so thu nhập** ở MỌI cảnh giới — tối đa ~2,7 phút săn/ngày ở Phàm Nhân (mua mới), và chỉ ~5–24 phút săn TỔNG để đạt cấp 3. **Không phải rào cản kinh tế**; linh thú là tiện ích, không phải gánh nặng. Người chơi giàu tiền (giữa game dư hàng vạn LT) càng coi thường.

## 4. Buff — cộng với buff tông môn đổi bao nhiêu %

Buff linh thú cấp \`L\` = \`L\` % (1/2/3), **nhân chồng** với buff tông môn CÙNG chỉ số (theo \`gainExp\`: các hệ số nhân chồng). Ba perk tăng chỉ số: **tu vi** (rút thời gian lên cấp), **rơi đồ** (tăng tiền/đồ), **hồi phục** (tăng hồi HP/MP). Dưới: hệ số gộp + % đổi (tu vi báo % đổi THỜI GIAN lên cấp, âm = nhanh hơn; rơi đồ / hồi phục báo % tăng tốc).

**Tu vi (rút thời gian lên cấp):**
${buffTable(LINH_THU_STATS[0]!)}

- Chỉ **cấp 3 + tông môn cấp 5** mới tới ~\`${tuviMaxSect5.toFixed(3)}\` (\`${pct1(timeChangePct(tuviMaxSect5))}\` thời gian lên cấp). Một mình linh thú (không tông môn): cấp 3 = \`${tuviAlone3.toFixed(3)}\` (\`${pct1(timeChangePct(tuviAlone3))}\`).
- **Rơi đồ (roi_do), cấp 3 + tông môn cấp 5:** \`${dropMaxSect5.toFixed(3)}\` (\`+${((dropMaxSect5 - 1) * 100).toFixed(1)}%\` tiền / đồ rơi).
- **Hồi phục (hoi_phuc), cấp 3 + tông môn cấp 5:** \`${regenMaxSect5.toFixed(3)}\` (\`+${((regenMaxSect5 - 1) * 100).toFixed(1)}%\` hồi HP/MP; regen tông môn trần cao hơn — 1.30 — nên combo này lớn nhất trong ba).

**Đánh giá:** buff linh thú **nhỏ có chủ ý** (tối đa 3 %) — đúng luật "đợt đầu chỉ buff nhỏ, KHÔNG đánh quái". Cộng với buff tông môn (tông môn đã là hệ thống cày dài hạn) vẫn chỉ ~8 % ở mức cao nhất, KHÔNG phá cân bằng tu luyện (CAN_BANG: Luyện Khí→Trúc Cơ ~2,7 giờ). **Không cần điều chỉnh** trần 3 %; nếu A muốn linh thú ảnh hưởng yếu hơn nữa, giữ nguyên — nó đã yếu.

## 5. Ghi chú mô hình & mở

- Mô hình đơn giản: đếm lần cho ăn / ngày (theo \`linhThuFeed\` thật), nhân hệ số buff (theo \`gainExp\` thật), qui ra giờ săn theo CAN_BANG. KHÔNG gồm thời gian thật (tần suất kỳ ngộ, sẵn có đan), playtest sẽ tinh chỉnh.
- **Nguồn số:** thu nhập từ \`docs/CAN_BANG.md\` mục 2; buff tông môn từ \`SECT_LEVELS\`; hằng số linh thú từ \`shared/src/linh-thu.ts\`. File KHÔNG đổi mã game.
- **Đề xuất (cho A/E):** (1) thức ăn = Hồi Huyết Đan (đồ có sẵn); (2) trứng NPC rẻ cho 2 loài đầu + rơi quái / kỳ ngộ cho loài sau; (3) giá trứng neo "vài giờ săn" ở cảnh giới phù hợp, là chỗ xả tiền giữa game. Dữ liệu cuối (bảng \`LINH_THU\`, \`eggItemId\`, giá chốt) do E (#3599).
- Tái sinh: \`npm run linh-thu-mo-phong -w server\` (ghi \`docs/LINH_THU_MO_PHONG.md\`).
`;
}

// --- CLI: sinh tài liệu ------------------------------------------------------------------------------------------------------------------

/** Sinh \`docs/LINH_THU_MO_PHONG.md\` (mặc định) hoặc in stdout (\`--stdout\`) / ghi đường dẫn khác (\`--out <đường>\`). */
function main(): void {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const argv = process.argv;
  const outArg = argv.indexOf("--out");
  const out =
    outArg >= 0 && argv[outArg + 1]
      ? path.resolve(argv[outArg + 1]!)
      : path.resolve(here, "../../../docs/LINH_THU_MO_PHONG.md");
  const md = renderLinhThu();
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
