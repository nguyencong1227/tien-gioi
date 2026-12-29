// Mô phỏng thu nhập THẾ CỤC (mục 121 B2, `docs/THIET_KE_DOT_5.md`): thế cục bắn thưởng cố định (tối đa 2% thanh bậc + 20 Linh thạch, MỘT lần mỗi linh hồn mỗi lượt) cho người góp đủ ở
// thú triều VÀ bảo vật xuất thế (`thu-trieu.ts`). Đo thu nhập thế cục bơm vào kinh tế mỗi người mỗi ngày so với săn quái tốt nhất cùng bậc, để chốt có nên bật cờ `THE_CUC` ở bản thật.
// Bao gồm CẢ hai loại cho thưởng — thú triều lẫn bảo vật (thưởng NHƯ nhau); huyết nguyệt / lễ hội KHÔNG cho thưởng tham gia nên không tính. Thưởng là theo LINH HỒN, KHÔNG chia quỹ
// (khác trùm thế giới): mỗi người góp đủ nhận TRỌN phần, nên thu nhập = (số sự kiện tham dự) × (phần thưởng cố định).
import {
  KY_NGO_COIN_MAX,
  KY_NGO_TU_VI_PCT_MAX,
  REALMS,
  THE_CUC_EVENTS,
  THE_CUC_SLOT_MS,
  expToNext,
  realmLabel,
  type TheCucDef,
} from "@tien-gioi/shared";
import { bestOption, expectedTotalCoin } from "./simulate";
import { withKimDan } from "./kim-dan-sau";
import { withNguyenAnh } from "./nguyen-anh-kinh-te";
import { withHoaThan } from "./hoa-than-kinh-te";
import { withLuyenHuHopThe } from "./luyen-hu-hop-the-kinh-te";
import { withDaiThua } from "./dai-thua-kinh-te";
import { withDoKiep } from "./do-kiep-kinh-te";

/**
 * `bestOption` chỉ quét `WILD_MONSTERS` mặc định (Phàm→Trúc Cơ); quái cảnh giới cao phải bọc wrapper đúng tầng (pattern các
 * mô phỏng kinh tế khác: `kim-dan-kinh-te.ts` …). Bọc sai → mọi bậc cao đều ra `mang` ~149 tu vi/ph, "phút săn" vô nghĩa.
 * `huntRate` đã loại quái quá mạnh so với cảnh giới người chơi nên chỉ cần bọc đúng tầng là đủ.
 */
export function bestOptionForRealm(realm: number, tier: number): ReturnType<typeof bestOption> {
  switch (realm) {
    case 3:
      return withKimDan(() => bestOption(realm, tier));
    case 4:
      return withNguyenAnh(() => bestOption(realm, tier));
    case 5:
      return withHoaThan(() => bestOption(realm, tier));
    case 6:
    case 7:
      return withLuyenHuHopThe(() => bestOption(realm, tier));
    case 8:
      return withDaiThua(() => bestOption(realm, tier));
    case 9:
      return withDoKiep(() => bestOption(realm, tier));
    default:
      return bestOption(realm, tier);
  }
}

/** Giả định về nhịp thế cục và tỉ lệ tham dự (đổi ở đây nếu khác người chơi thật). */
export const ASSUME_THE_CUC = {
  /**
   * Tỉ lệ sự kiện cho thưởng (thú triều / bảo vật) mà một người chơi điển hình tham dự được: trực tuyến, đang ở đúng bản đồ của sự kiện, không trong bí cảnh / đấu trường / tạm rời.
   * Phần còn lại (offline, sai bản đồ, đang bận) mất thưởng — như luật chia thưởng hiện tại.
   */
  attendRate: 0.5,
} as const;

/** Ngày có bao nhiêu khung thế cục (`THE_CUC_SLOT_MS` là khoảng cách giữa hai khung, "cách nhau vài giờ"). */
export const THE_CUC_SLOTS_PER_DAY = Math.floor((24 * 60 * 60_000) / THE_CUC_SLOT_MS);

/**
 * Xác suất MỘT khung là sự kiện CHO THƯỞNG (thú triều hoặc bảo vật xuất thế): tổng trọng số hai loại đó chia tổng trọng số bảng.
 * Huyết nguyệt / lễ hội không cho thưởng tham gia nên bị loại. Rỗng → 0.
 */
export function theCucRewardProb(events: readonly TheCucDef[] = THE_CUC_EVENTS): number {
  const total = events.reduce((s, e) => s + e.weight, 0);
  if (total <= 0) return 0;
  const reward = events
    .filter((e) => e.loai === "thu_trieu" || e.loai === "bao_vat")
    .reduce((s, e) => s + e.weight, 0);
  return reward / total;
}

/** Số sự kiện cho thưởng một người tham dự được mỗi ngày (khung/ngày × xác suất cho thưởng × tỉ lệ tham dự). */
export function theCucEventsPerDay(events: readonly TheCucDef[] = THE_CUC_EVENTS): number {
  return THE_CUC_SLOTS_PER_DAY * theCucRewardProb(events) * ASSUME_THE_CUC.attendRate;
}

export interface TheCucEconomyRow {
  realm: number;
  tier: number;
  label: string;
  /** Thanh tu vi của bậc (expMax). */
  bar: number;
  /** Thưởng tu vi MỘT lượt (2% thanh, làm tròn). */
  expReward: number;
  /** Thưởng Linh thạch MỘT lượt (cố định). */
  coinReward: number;
  /** Nguồn săn tốt nhất của bậc ("đả tọa" nếu không có quái an toàn). */
  huntSource: string;
  /** Tu vi / phút của săn tốt nhất. */
  huntExpPerMin: number;
  /** Linh thạch / phút của săn tốt nhất (0 nếu đả tọa). */
  huntCoinPerMin: number;
  /** Thưởng tu vi quy ra phút săn tốt nhất (một lượt). */
  expEquivMin: number;
  /** Thưởng Linh thạch quy ra phút săn tốt nhất (một lượt; 0 nếu săn tốt nhất là đả tọa). */
  coinEquivMin: number;
  /** Sự kiện cho thưởng tham dự được mỗi ngày. */
  eventsPerDay: number;
  /** Thu nhập tu vi thế cục mỗi ngày, quy ra phút săn tốt nhất. */
  dailyExpEquivMin: number;
  /** Thu nhập Linh thạch thế cục mỗi ngày (cố định × số sự kiện). */
  dailyCoin: number;
  /** Chỉ tính thưởng tham gia (KHÔNG có săn): thế cục đủ bao nhiêu % thanh bậc mỗi ngày. */
  pctBarPerDay: number;
}

/** Thu nhập thế cục của MỘT bậc (realm, tier): thưởng cố định quy ra phút săn tốt nhất cùng bậc + tổng mỗi ngày. */
export function measureTheCucTier(
  realm: number,
  tier: number,
  events: readonly TheCucDef[] = THE_CUC_EVENTS,
): TheCucEconomyRow {
  const bar = expToNext(realm, tier);
  const expReward = Math.round((bar * KY_NGO_TU_VI_PCT_MAX) / 100);
  const coinReward = KY_NGO_COIN_MAX;
  const hunt = bestOptionForRealm(realm, tier);
  const huntExpPerMin = hunt.rate * 60;
  const huntCoinPerMin =
    hunt.source !== "đả tọa" && hunt.secPerKill > 0
      ? (expectedTotalCoin(hunt.source) / hunt.secPerKill) * 60
      : 0;
  const expEquivMin = huntExpPerMin > 0 ? expReward / huntExpPerMin : 0;
  const coinEquivMin = huntCoinPerMin > 0 ? coinReward / huntCoinPerMin : 0;
  const eventsPerDay = theCucEventsPerDay(events);
  return {
    realm,
    tier,
    label: realmLabel(realm, tier),
    bar,
    expReward,
    coinReward,
    huntSource: hunt.source,
    huntExpPerMin,
    huntCoinPerMin,
    expEquivMin,
    coinEquivMin,
    eventsPerDay,
    dailyExpEquivMin: eventsPerDay * expEquivMin,
    dailyCoin: eventsPerDay * coinReward,
    pctBarPerDay: bar > 0 ? ((eventsPerDay * expReward) / bar) * 100 : 0,
  };
}

/** Đo mọi bậc từ Phàm Nhân tới hết Độ Kiếp. */
export function measureTheCuc(events: readonly TheCucDef[] = THE_CUC_EVENTS): TheCucEconomyRow[] {
  const rows: TheCucEconomyRow[] = [];
  for (let realm = 0; realm < REALMS.length; realm++) {
    const tiers = REALMS[realm]!.tiers.length;
    for (let tier = 0; tier < tiers; tier++) rows.push(measureTheCucTier(realm, tier, events));
  }
  return rows;
}

// ---------- Báo cáo Markdown ----------

const f0 = (n: number) => Math.round(n).toLocaleString("vi-VN");
const f1 = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 1 });
const f2 = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const pct1 = (n: number) => `${f1(n * 100)}%`;

/** Mục "Thế cục: thu nhập thưởng tham gia" của `docs/CAN_BANG.md` (sinh từ bảng thế cục thật). */
export function renderTheCucEconomy(events: readonly TheCucDef[] = THE_CUC_EVENTS): string {
  const prob = theCucRewardProb(events);
  const epd = theCucEventsPerDay(events);
  const rows = measureTheCuc(events);
  const head = `## Thế cục: thu nhập thưởng tham gia (mục 121 B2)

> Phần này sinh từ \`server/src/balance/the-cuc-kinh-te.ts\`. Thế cục bắn thưởng CỐ ĐỊNH cho người góp đủ ở **thú triều VÀ bảo vật xuất thế** (thưởng NHƯ nhau: tối đa \`KY_NGO_TU_VI_PCT_MAX\`% thanh bậc + \`KY_NGO_COIN_MAX\` Linh thạch, MỘT lần mỗi linh hồn mỗi lượt, KHÔNG chia quỹ). Huyết nguyệt / lễ hội không cho thưởng tham gia. Cột "phút săn" là thu nhập quy ra phút săn quái tốt nhất cùng bậc (căn cứ \`bestOptionForRealm\`, bọc wrapper đúng tầng nên bậc cao săn quái cùng cảnh giới, KHÔNG ra \`mang\`); "sự kiện/ngày" = \`THE_CUC_SLOTS_PER_DAY\` (${THE_CUC_SLOTS_PER_DAY}) × xác suất khung cho thưởng (${pct1(prob)}) × tỉ lệ tham dự (\`${ASSUME_THE_CUC.attendRate}\`) = **${f2(epd)} sự kiện/ngày**. Đổi số thưởng (\`KY_NGO_*\`) hay giả định (\`ASSUME_THE_CUC\`) thì chạy lại \`npm run can-bang -w server\`.
`;
  if (rows.length === 0) return `${head}\n**Chưa có bậc nào.**\n`;
  const titles = [
    "Bậc",
    "Thưởng/lượt: tu vi",
    "Thưởng/lượt: Linh thạch",
    "Săn tốt nhất",
    "Săn: tu vi/ph",
    "Săn: coin/ph",
    "Thưởng quy ra phút săn: tu vi / coin",
    "Sự kiện/ngày",
    "Thu nhập/ngày: phút săn tương đương",
    "Linh thạch/ngày",
    "% thanh bậc/ngày",
  ];
  const value = (r: TheCucEconomyRow): string[] => [
    r.label,
    f0(r.expReward),
    f0(r.coinReward),
    r.huntSource,
    f0(r.huntExpPerMin),
    f0(r.huntCoinPerMin),
    `${f2(r.expEquivMin)} / ${r.coinEquivMin === 0 ? "-" : f2(r.coinEquivMin)}`,
    f2(r.eventsPerDay),
    f1(r.dailyExpEquivMin),
    f0(r.dailyCoin),
    pct1(r.pctBarPerDay / 100),
  ];
  const header = "| " + titles.join(" | ") + " |";
  const sep = "| " + titles.map(() => "---").join(" | ") + " |";
  const table = rows.map((r) => "| " + value(r).join(" | ") + " |").join("\n");
  // Trần: người góp đủ mọi khung (attendRate = 1) → sự kiện/ngày × thưởng cố định (4 lượt/ngày = 8% thanh bậc + 80 Linh thạch).
  const eventsFull = THE_CUC_SLOTS_PER_DAY * prob;
  const fullPct = eventsFull * KY_NGO_TU_VI_PCT_MAX;
  const fullCoin = eventsFull * KY_NGO_COIN_MAX;
  return `${head}

${header}
${sep}
${table}

> **Đọc:** thưởng tham gia cố định nên % thanh bậc/ngày (\`pctBarPerDay\`) gần như không đổi theo bậc (~\`${f2(epd * KY_NGO_TU_VI_PCT_MAX)}%/ngày\` ở attendRate \`${ASSUME_THE_CUC.attendRate}\`; **trần attendRate=1: ${f0(eventsFull)} lượt/ngày = ${f0(fullPct)}% thanh bậc + ${f0(fullCoin)} Linh thạch**). Cột "phút săn tương đương" cho biết thưởng đáng bao nhiêu phút cày quái tốt nhất cùng bậc. Huyết nguyệt / lễ hội KHÔNG cho thưởng tham gia, KHÔNG tính ở đây.
`;
}
