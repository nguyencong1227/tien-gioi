// Đoạt xá X2: mô phỏng THẦN THỨC — bao lâu đạt ngưỡng phong ấn tàn hồn (>= 25) mỗi cảnh giới, với trần ngày (QUYET_DINH_M3 mục 119, issue #3406).
// CHỈ mô phỏng + viết tài liệu + ĐỀ XUẤT/ĐÁNH GIÁ số, KHÔNG đổi mã trò chơi. Hợp đồng `shared/src/than-thuc.ts` là việc của X1 (#3405, ĐÃ MERGE):
// file này IMPORT nền + trần ngày THẬT từ X1 (không tự đặt lại) và mô phỏng ngưỡng `than_thuc >= 25` của nguồn (chuỗi nhẫn), rồi ĐÁNH GIÁ xem có hợp lý không.
// Sinh `docs/DOAT_XA_MO_PHONG.md` bằng `npm run doat-xa-x2 -w server`.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  DOAT_XA_GAIN_PER_SOURCE,
  DOAT_XA_GAIN_PER_STAT,
  REALMS,
  thanThucBase,
} from "@tien-gioi/shared";

/**
 * Ngưỡng THẦN THỨC để "Dùng thần thức phong ấn tàn hồn" — choice 2 của `ev.tan_hon_thuc_tinh` (chuỗi nhẫn `nhan_co_tan_hon`,
 * xem `docs/THO_NGUYEN_NGUON.md` mục 1.4): `requires: {chi_so: {than_thuc: ">= 25"}}`. Đây là MỘT LỰA CHỌN TÙY CHỌN:
 * choice 1 "Đánh tàn hồn" (combat, DX-2) KHÔNG cần thần thức → người chỉ số thấp VẪN thắng đoạt xá bằng tay chơi (QD_M3 mục 119 B.3).
 * Con số 25 lấy từ NGUỒN VKTT (X2 KHÔNG tự đặt); X1 (#3405) chỉ chốt thang / nền / trần, KHÔNG chốt ngưỡng lựa chọn này.
 */
export const THAN_THUC_SEAL = 25;

/** Sáu cảnh giới phân tích (Phàm Nhân → Hóa Thần): chuỗi tàn hồn yêu cầu cảnh giới >= 1 (Luyện Khí), nên Phàm Nhân chỉ xét để minh hoạ người chỉ số thấp. */
export const DOAT_XA_REALMS = [0, 1, 2, 3, 4, 5] as const;

/**
 * Các NGUỒN CỘNG luyện thần (QD_M3 mục 119 B: "đả tọa, thắng tàn hồn, linh dược riêng"). **Trần ngày của MỘT nguồn = `DOAT_XA_GAIN_PER_SOURCE` (= 2)
 * TỔNG mỗi ngày** (áp bởi `gainThucHai` qua sổ `today[stat:source]`, KHÔNG phải "+2 mỗi lần": dùng nhiều lần vẫn chỉ tới trần 2/ngày cho nguồn đó).
 */
export interface SourceDef {
  /** Id ngắn của nguồn. */
  id: string;
  /** Tên hiển thị. */
  name: string;
  /** Cách thức cộng. */
  how: string;
  /**
   * Nguồn thường xuyên (dùng được mỗi ngày) hay nguồn hiếm? `true` = thường xuyên (đả tọa / linh dược — ĐỀ XUẤT, CHƯA nối mã);
   * `false` = hiếm (thắng tàn hồn, chỉ khi kỳ ngộ xảy ra). ĐÃ nối trong mã hiện tại CHỈ là nguồn `tan_hon` (xem `THAN_THUC_SOURCES`).
   */
  daily: boolean;
}

/**
 * Ba nguồn cộng thần thức. **Hiện trạng máy chủ:** CHỈ nguồn `tan_hon` (thắng tàn hồn, kỳ ngộ) ĐÃ nối — `gainThucHai` chỉ được gọi từ
 * `systems/ky-ngo.ts`; `da_zuo` (đả tọa) và `linh_duoc` (linh dược riêng) là ĐỀ XUẤT, CHƯA nối mã → hôm nay người chơi chỉ luyện thần thức qua thắng tàn hồn (hiếm).
 */
export const THAN_THUC_SOURCES: readonly SourceDef[] = [
  { id: "da_zuo", name: "Đả tọa", how: "tĩnh tọa thiền định mỗi phiên", daily: true },
  {
    id: "tan_hon",
    name: "Thắng tàn hồn",
    how: "đánh tan tàn hồn đoạt xá (DX-1/DX-2), sự kiện hiếm — ĐÃ nối qua kỳ ngộ",
    daily: false,
  },
  { id: "linh_duoc", name: "Linh dược riêng", how: "đan/quả dưỡng thần thức", daily: true },
];

export interface SealRow {
  realm: number;
  name: string;
  /** Nền thần thức khi vào cảnh giới này (X1 `thanThucBase(realm)` = min(60, 10 + 5 × bậc)). */
  base: number;
  /** Phần bonus cần cộng thêm để đạt ngưỡng phong ấn = max(0, THAN_THUC_SEAL − base). */
  need: number;
  /**
   * Ngày chơi để đạt ngưỡng ở kịch bản CÀY NẶNG: mỗi ngày cộng tối đa `DAILY_HEAVY` (hai nguồn thường xuyên × trần nguồn, kẹp trần chỉ số).
   * `need = 0` → 0 ngày (nền đã >= ngưỡng, luôn mở khóa lựa chọn phong ấn).
   */
  daysHeavy: number;
  /** Ngày chơi kịch bản THƯỜNG. */
  daysAverage: number;
  /** Ngày chơi kịch bản NHẸ (người ít cày); người này có thể KHÔNG bao giờ đạt 25 — và ĐÓ LÀ BÌNH THƯỜNG (vẫn đánh tàn hồn được). */
  daysLight: number;
}

/**
 * Mỗi ngày cộng thêm bao nhiêu thần thức ở kịch bản `pace`. Mô hình theo A (review #3582): **`min(số nguồn hiệu dụng × trần nguồn, trần chỉ số)`** —
 * KHÔNG phải "cày trần chỉ số" như trước. Trần chỉ số `DOAT_XA_GAIN_PER_STAT = 5` CHỈ đạt được khi dùng đủ cả 3 nguồn (gồm nguồn hiếm thắng tàn hồn);
 * KHÔNG có nguồn hiếm thì tối đa `DAILY_HEAVY` (= 2 nguồn thường xuyên × 2 = 4/ngày). `sources` là số nguồn "hiệu dụng" (tính cả dùng không đều):
 * heavy = 2 nguồn thường xuyên đầy đủ; average ≈ 1,5; light ≈ 0,5 (đả tọa đôi khi).
 */
function dailyGain(pace: "heavy" | "average" | "light"): number {
  const sources = pace === "heavy" ? 2 : pace === "average" ? 1.5 : 0.5;
  return Math.min(sources * DOAT_XA_GAIN_PER_SOURCE, DOAT_XA_GAIN_PER_STAT);
}

/** Ngày cày nặng nhất (hai nguồn thường xuyên, KHÔNG có nguồn hiếm tàn hồn) — trần thực tế khi KHÔNG có kỳ ngộ. */
export const DAILY_HEAVY = dailyGain("heavy");

/** Số NGÀY chơi để bonus tích lũy đủ đạt ngưỡng phong ấn ở kịch bản `pace` (need = 0 → 0 ngày). */
function daysToSeal(need: number, pace: "heavy" | "average" | "light"): number {
  if (need <= 0) return 0;
  return Math.ceil(need / dailyGain(pace));
}

/** Bảng mô phỏng: mỗi cảnh giới — nền (X1), phần cần cộng, và số ngày đạt ngưỡng phong ấn tàn hồn ở ba kịch bản chơi. */
export function sealRows(): SealRow[] {
  return DOAT_XA_REALMS.map((realm) => {
    const base = thanThucBase(realm);
    const need = Math.max(0, THAN_THUC_SEAL - base);
    return {
      realm,
      name: REALMS[realm].name,
      base,
      need,
      daysHeavy: daysToSeal(need, "heavy"),
      daysAverage: daysToSeal(need, "average"),
      daysLight: daysToSeal(need, "light"),
    };
  });
}

const n0 = (x: number) => Math.round(x).toLocaleString("en-US");

/** Mục Markdown `docs/DOAT_XA_MO_PHONG.md`. */
export function renderDoatXa(): string {
  const rows = sealRows();
  const alreadyAt = rows.filter((r) => r.need === 0);
  const needCultivate = rows.filter((r) => r.need > 0);
  const sealRealm = rows.find((r) => r.need === 0)?.name ?? "—";

  const cell = (days: number, zeroLabel: string) =>
    days === 0 ? zeroLabel : days === Infinity ? "không đạt" : `${days} ngày`;

  const rowsText = rows.map(
    (r) =>
      `| ${r.name} | ${n0(r.base)} | ${n0(r.need)} | ${cell(r.daysHeavy, "ngày (nền đủ)")} | ${cell(r.daysAverage, "-")} | ${cell(r.daysLight, "-")} |`,
  );

  return `# Đoạt xá X2: mô phỏng Thần thức — bao lâu đạt ngưỡng phong ấn tàn hồn (mục 119, #3406)

**Mục đích:** issue #3406 (Đoạt xá X2) — đo **bao lâu thì người chơi đạt ngưỡng thần thức để mở khóa lựa chọn "phong ấn tàn hồn"** (\`than_thuc >= ${THAN_THUC_SEAL}\`, từ \`ev.tan_hon_thuc_tinh\` choice 2 trong chuỗi nhẫn, xem \`docs/THO_NGUYEN_NGUON.md\` mục 1.4) theo từng cảnh giới, với trần ngày. Kết quả: **đánh giá sự hợp lý của hợp đồng X1 (#3405, đã merge) + đề xuất điều chỉnh nếu cần**. **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Nguồn số liệu:** nền thần thức theo cảnh giới và trần ngày lấy từ hợp đồng X1 \`shared/src/than-thuc.ts\` (ĐÃ MERGE, #3405): \`thanThucBase(realm) = min(60, 10 + 5 × bậc cảnh giới)\`, trần ngày mỗi chỉ số \`DOAT_XA_GAIN_PER_STAT = ${DOAT_XA_GAIN_PER_STAT}\`, trần ngày mỗi nguồn \`DOAT_XA_GAIN_PER_SOURCE = ${DOAT_XA_GAIN_PER_SOURCE}\` (**tổng mỗi NGÀY cho một nguồn**, KHÔNG phải "+2 mỗi lần": dùng nhiều lần vẫn chỉ tới ${DOAT_XA_GAIN_PER_SOURCE}/ngày nguồn đó). Ngưỡng phong ấn \`25\` lấy từ NGUỒN VKTT (KHÔNG phải X1 hay X2 tự đặt).

**Luật cứng (QD_M3 mục 119, THIET_KE_THO_NGUYEN mục 6):** đoạt xá chỉ là kỳ ngộ; thua KHÔNG mất kiếp; KHÔNG cộng vào máu / công / tốc độ, KHÔNG tác dụng trong thách đấu / chặn đường / PK. **Chỉ số thấp vẫn thắng được đoạt xá bằng tay chơi** — lựa chọn "Đánh tàn hồn" (DX-2, combat) KHÔNG cần thần thức; thần thức chỉ mở thêm lựa chọn "phong ấn" dễ hơn.

## 1. Các hằng số đầu vào

| Hằng số | Giá trị | Nguồn |
|---|---:|---|
| Ngưỡng phong ấn tàn hồn (\`THAN_THUC_SEAL\`) | ${THAN_THUC_SEAL} | \`ev.tan_hon_thuc_tinh\` choice 2 (\`docs/THO_NGUYEN_NGUON.md\` 1.4) |
| Nền thần thức theo cảnh giới (X1 \`thanThucBase\`) | \`min(60, 10 + 5 × bậc)\` | \`shared/src/than-thuc.ts\` (#3405, ĐÃ MERGE) |
| Trần ngày mỗi chỉ số (X1 \`DOAT_XA_GAIN_PER_STAT\`) | ${DOAT_XA_GAIN_PER_STAT} | \`shared/src/than-thuc.ts\` (#3405) |
| Trần ngày mỗi nguồn (X1 \`DOAT_XA_GAIN_PER_SOURCE\`) | ${DOAT_XA_GAIN_PER_SOURCE} | \`shared/src/than-thuc.ts\` (#3405) |

**Ba nguồn cộng luyện thần** (QD_M3 mục 119 B): Đả tọa (tĩnh tọa), Thắng tàn hồn (DX-1/DX-2, hiếm), Linh dược riêng (đan dưỡng thần). Mỗi nguồn tối đa +${DOAT_XA_GAIN_PER_SOURCE} **mỗi ngày** (kẹp trần chỉ số ${DOAT_XA_GAIN_PER_STAT}).

> **Hiện trạng máy chủ:** CHỈ nguồn **Thắng tàn hồn** ĐÃ nối — \`gainThucHai\` hiện chỉ được gọi từ \`systems/ky-ngo.ts\` (kỳ ngộ). **Đả tọa và Linh dược riêng CHƯA nối mã** (là đề xuất) → hôm nay người chơi chỉ có thể luyện thần thức qua thắng tàn hồn (hiếm). Các con số dưới đây mô hình hoá viễn cảnh ĐÃ nối đủ các nguồn.

## 2. Kết quả mô phỏng — ngày chơi để đạt \`than_thuc >= ${THAN_THUC_SEAL}\`

\`need\` = phần bonus cần cộng thêm = max(0, ${THAN_THUC_SEAL} − nền). Mỗi ngày cộng = \`min(số nguồn hiệu dụng × trần nguồn ${DOAT_XA_GAIN_PER_SOURCE}, trần chỉ số ${DOAT_XA_GAIN_PER_STAT})\`. Ba kịch bản: **Cày nặng** (2 nguồn thường xuyên — đả tọa + linh dược — mỗi ngày tới trần: ${DAILY_HEAVY}/ngày; muốn đạt trần chỉ số ${DOAT_XA_GAIN_PER_STAT} phải dùng thêm nguồn hiếm thắng tàn hồn), **Thường** (~3 mỗi ngày), **Nhẹ** (~1 mỗi ngày — người ít cày, CÓ THỂ không bao giờ đạt, và đó là bình thường vì vẫn đánh tàn hồn được).

| Cảnh giới | Nền | Cần cộng | Cày nặng | Thường | Nhẹ |
|---|---:|---:|---|---|---|
${rowsText.join("\n")}

## 3. Đọc kết quả & đề xuất

- **Cảnh giới đã đủ nền (\`need = 0\`):** ${alreadyAt.length > 0 ? alreadyAt.map((r) => r.name).join(", ") : "không có"} — người chơi ở đây luôn mở khóa lựa chọn phong ấn, KHÔNG cần cày. Ngưỡng phong ấn bắt đầu đủ nền từ **${sealRealm}**.
- **Cảnh giới cần cày (\`need > 0\`):** ${needCultivate.map((r) => `${r.name} (nền ${r.base}, cần +${r.need})`).join(", ") || "không có"} — cột "Cày nặng" giả sử dùng đủ 2 nguồn thường xuyên mỗi ngày tới trần (${DAILY_HEAVY}/ngày); thực tế thường DÀI HƠN vì nguồn có tần suất giới hạn, nguồn hiếm thắng tàn hồn KHÔNG phải ngày nào cũng có, và người chơi KHÔNG cày thần thức liên tục.
- **Người chỉ số thấp (kịch bản Nhẹ):** có thể KHÔNG bao giờ đạt ${THAN_THUC_SEAL} — KHÔNG sao, vì họ luôn **đánh tàn hồn** (DX-2 combat) để thắng đoạt xá. Thần thức cao chỉ làm dễ hơn (QD_M3 mục 119 B.3).

**Đánh giá sự hợp lý của hợp đồng X1 (base \`10 + 5 × bậc\`):**
1. Chuỗi tàn hồn yêu cầu cảnh giới >= 1 (Luyện Khí), nên đối tượng chính là **Luyện Khí** (nền ${rows[1]!.base}, cần cày ${rows[1]!.daysHeavy} ngày cày nặng) và **Trúc Cơ** (nền ${rows[2]!.base}, cần ${rows[2]!.daysHeavy} ngày). Với base X1, cả hai đạt ngưỡng trong **${rows[2]!.daysHeavy}-${rows[1]!.daysHeavy} ngày cày nặng** (2 nguồn thường xuyên); hợp lý: KHÔNG quá nhanh (mất ý nghĩa cày) lẫn quá chậm (ngưỡng gần như không mở khóa).
2. **Phàm Nhân** (nền ${rows[0]!.base}, cần ${rows[0]!.daysHeavy} ngày cày nặng) không gặp chuỗi (yêu cầu cảnh giới >= 1) — chỉ được xét làm ví dụ người chỉ số thấp nhẹ nhất.
3. Trần ngày nhỏ (mỗi nguồn +${DOAT_XA_GAIN_PER_SOURCE}/ngày, mỗi chỉ số tổng +${DOAT_XA_GAIN_PER_STAT}/ngày) đảm bảo KHÔNG cày trong một buổi (QD_M3 mục 119 B ràng buộc 2): ngay cả cày nặng (2 nguồn thường xuyên) cũng phải **vài ngày chơi thật** (Luyện Khí ${rows[1]!.daysHeavy}, Trúc Cơ ${rows[2]!.daysHeavy}); thực tế dài hơn khi nguồn hiếm thắng tàn hồn không thường xuyên và người chơi KHÔNG cày thần thức liên tục.
4. Thần thức **về nền khi chết kiếp** (KHÔNG giữ bonus qua kiếp, QD_M3 mục 119 B) → người chơi KHÔNG tích lũy thần thức vĩnh viễn qua nhiều kiếp.

**Đề xuất (cho A):** base X1 \`10 + 5 × bậc\` đã hợp lý với ngưỡng 25 — Luyện Khí/Trúc Cơ cần ${rows[2]!.daysHeavy}-${rows[1]!.daysHeavy} ngày cày nặng (2 nguồn thường xuyên). KHÔNG cần đổi base. Nếu A muốn ngưỡng "phong ấn" khó hơn (chậm mở khóa), có thể tăng \`THAN_THUC_SEAL\` lên (vd 30 → Trúc Cơ cần thêm ~1 ngày) thay vì đổi base; để A chốt.

## 4. Ghi chú mô hình

- Mô hình đơn giản: bonus tích lũy theo ngày, mỗi ngày cộng = \`min(số nguồn hiệu dụng × trần nguồn ${DOAT_XA_GAIN_PER_SOURCE}, trần chỉ số ${DOAT_XA_GAIN_PER_STAT})\` (theo \`gainThucHai\` thật), đếm ngày tới ngưỡng. KHÔNG gồm hiệu ứng thời gian thật (tần suất sự kiện tàn hồn, số linh dược có sẵn) — sẽ tinh chỉnh khi playtest.
- Nguồn số (nền / trần ngày) là của X1 (#3405, ĐÃ MERGE); ngưỡng phong ấn 25 là của nguồn VKTT. X2 KHÔNG đổi mã trò chơi, chỉ mô phỏng + đánh giá.
- Hợp đồng \`shared/src/than-thuc.ts\` (thang, hàm kẹp, trần ngày, giữ qua kiếp) là việc của X1 (#3405); file này IMPORT những hằng số đó.
- Tái sinh tài liệu: \`npm run doat-xa-x2 -w server\` (ghi \`docs/DOAT_XA_MO_PHONG.md\`).
`;
}

// --- CLI: sinh tài liệu ------------------------------------------------------------------------------------------------------------------

/** Sinh \`docs/DOAT_XA_MO_PHONG.md\` (mặc định) hoặc in ra stdout (\`--stdout\`) / ghi đường dẫn khác (\`--out <đường>\`). */
function main(): void {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const argv = process.argv;
  const outArg = argv.indexOf("--out");
  const out =
    outArg >= 0 && argv[outArg + 1]
      ? path.resolve(argv[outArg + 1]!)
      : path.resolve(here, "../../../docs/DOAT_XA_MO_PHONG.md");
  const md = renderDoatXa();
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
