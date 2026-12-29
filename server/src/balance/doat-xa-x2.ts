// Đoạt xá X2: mô phỏng THẦN THỨC — bao lâu đạt ngưỡng phong ấn tàn hồn (>= 25) mỗi cảnh giới, với trần ngày (QUYET_DINH_M3 mục 119, issue #3406).
// CHỈ mô phỏng + viết tài liệu + ĐỀ XUẤT số cho nền và nguồn cộng, KHÔNG đổi mã trò chơi: hợp đồng `shared/src/than-thuc.ts` là việc của X1 (#3405),
// file này KHÔNG import合 đồng mà tự đặt các hằng số ĐỀ XUẤT (A/D chỉnh sau khi mô phỏng). Sinh `docs/DOAT_XA_MO_PHONG.md` bằng `npm run doat-xa-x2 -w server`.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REALMS } from "@tien-gioi/shared";

/**
 * Ngưỡng THẦN THỨC để "Dùng thần thức phong ấn tàn hồn" — choice 2 của `ev.tan_hon_thuc_tinh` (chuỗi nhẫn `nhan_co_tan_hon`,
 * xem `docs/THO_NGUYEN_NGUON.md` mục 1.4): `requires: {chi_so: {than_thuc: ">= 25"}}`. Đây là MỘT LỰA CHỌN TÙY CHỌN:
 * choice 1 "Đánh tàn hồn" (combat, DX-2) KHÔNG cần thần thức → người chỉ số thấp VẪN thắng đoạt xá bằng tay chơi (QD_M3 mục 119 B.3).
 */
export const THAN_THUC_SEAL = 25;

/** Thang thần thức 0–100 (QD_M3 mục 119 B). */
export const THAN_THUC_SCALE_MAX = 100;

/** Trần ngày mỗi chỉ số: tổng cộng thêm mỗi ngày KHÔNG vượt quá đây (QD_M3 mục 119 B ràng buộc 2; body #3405). */
export const DAILY_CAP = 5;

/** Mỗi nguồn (đả tọa / thắng tàn hồn / linh dược) một lần cộng thêm đây — không ai nguồn + hết trần ngày trong một lần (body #3405). */
export const SOURCE_STEP = 2;

/**
 * NỀN thần thức theo bậc cảnh giới [ĐỀ XUẤT — con số khởi điểm, A/D chỉnh sau mô phỏng]. Lấy từ QD_M3 mục 119 B:
 * "nền theo cảnh giới"; nhân vật cũ nhận mức nền theo cảnh giới hiện tại (không tính ngược). Tăng dần theo cảnh giới vì tu tập lâu → thần thức mạnh.
 * Lưu ý: đây là PHẦN NỀN khi VÀO cảnh giới, KHÔNG cộng bonus quá cảnh giới trước (bonus mất khi chết kiếp — thần thức "về nền", QD_M3 mục 119 B).
 */
export const BASE_THAN_THUC = [5, 10, 15, 20, 25, 28] as const;

/** Sáu cảnh giới có thần thức (Phàm Nhân → Hóa Thần); Luyện Hư trở lên chưa đo ở đây (đặc tả đợt 1 đoạt xá). */
export const DOAT_XA_REALMS = [0, 1, 2, 3, 4, 5] as const;

/** Các NGUỒN CỘNG luyện thần (QD_M3 mục 119 B: "đả tọa, thắng tàn hồn, linh dược riêng"). Mỗi nguồn +SOURCE_STEP mỗi lần, có tần suất riêng. */
export interface SourceDef {
  /** Id ngắn của nguồn. */
  id: string;
  /** Tên hiển thị. */
  name: string;
  /** Cách thức cộng. */
  how: string;
  /** Số lần tối đa một ngày người chơi CÓ THỂ dùng nguồn này (kịch bản cày nặng); mỗi lần +SOURCE_STEP. */
  maxPerDay: number;
}

/** Ba nguồn cộng thần thức — số lần/ngày là ĐỀ XUẤT (tần suất thật sẽ hiệu chỉnh theo playtest / số liệu X1). */
export const THAN_THUC_SOURCES: readonly SourceDef[] = [
  { id: "da_zuo", name: "Đả tọa", how: "tĩnh tọa thiền định mỗi phiên", maxPerDay: 3 },
  { id: "tan_hon", name: "Thắng tàn hồn", how: "đánh tan tàn hồn đoạt xá (DX-1/DX-2), sự kiện hiếm", maxPerDay: 1 },
  { id: "linh_duoc", name: "Linh dược riêng", how: "đan/quả dưỡng thần thức", maxPerDay: 1 },
];

export interface SealRow {
  realm: number;
  name: string;
  /** Nền thần thức khi vào cảnh giới này (`BASE_THAN_THUC[realm]`). */
  base: number;
  /** Phần bonus cần cộng thêm để đạt ngưỡng phong ấn = max(0, THAN_THUC_SEAL − base). */
  need: number;
  /**
   * Ngày chơi để đạt ngưỡng ở kịch bản CÀY NẶNG: mỗi ngày cộng tối đa `DAILY_CAP` (dùng đủ các nguồn tới trần).
   * `need = 0` → 0 ngày (nền đã >= ngưỡng, luôn mở khóa lựa chọn phong ấn).
   */
  daysHeavy: number;
  /** Ngày chơi kịch bản THƯỜNG: mỗi ngày cộng khoảng nửa trần (~3). */
  daysAverage: number;
  /** Ngày chơi kịch bản NHẸ (người ít cày): mỗi ngày cộng ~1; người này có thể KHÔNG bao giờ đạt 25 — và ĐÓ LÀ BÌNH THƯỜNG (vẫn đánh tàn hồn được). */
  daysLight: number;
}

/** Mỗi ngày cộng thêm bao nhiêu thần thức ở kịch bản `pace` (heavy = cày trần ngày; average ≈ 3; light ≈ 1). */
function dailyGain(pace: "heavy" | "average" | "light"): number {
  if (pace === "heavy") return DAILY_CAP; // cày đủ các nguồn tới trần ngày
  if (pace === "average") return 3; // đả tọa vừa + thỉnh thoảng tàn hồn / linh dược
  return 1; // chỉ đả tọa đôi khi — người chơi nhẹ
}

/** Số NGÀY chơi để bonus tích lũy đủ đạt ngưỡng phong ấn ở kịch bản `pace` (need = 0 → 0 ngày). */
function daysToSeal(need: number, pace: "heavy" | "average" | "light"): number {
  if (need <= 0) return 0;
  return Math.ceil(need / dailyGain(pace));
}

/** Bảng mô phỏng: mỗi cảnh giới — nền, phần cần cộng, và số ngày đạt ngưỡng phong ấn tàn hồn ở ba kịch bản chơi. */
export function sealRows(): SealRow[] {
  return DOAT_XA_REALMS.map((realm) => {
    const base = BASE_THAN_THUC[realm]!;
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
const nameOf = (realm: number) => REALMS[realm].name;

/** Mục Markdown `docs/DOAT_XA_MO_PHONG.md`. */
export function renderDoatXa(): string {
  const rows = sealRows();
  const alreadyAt = rows.filter((r) => r.need === 0);
  const needCultivate = rows.filter((r) => r.need > 0);

  const rowsText = rows.map(
    (r) =>
      `| ${r.name} | ${n0(r.base)} | ${n0(r.need)} | ${r.daysHeavy === 0 ? "ngay (nền đủ)" : `${r.daysHeavy} ngày`} | ${r.daysAverage === 0 ? "—" : `${r.daysAverage} ngày`} | ${r.daysLight === 0 ? "—" : r.daysLight === Infinity ? "không đạt" : `${r.daysLight} ngày`} |`,
  );

  return `# Đoạt xá X2: mô phỏng Thần thức — bao lâu đạt ngưỡng phong ấn tàn hồn (mục 119, #3406)

**Mục đích:** issue #3406 (Đoạt xá X2) — đo **bao lâu thì người chơi đạt ngưỡng thần thức để mở khóa lựa chọn "phong ấn tàn hồn"** (\`than_thuc >= ${THAN_THUC_SEAL}\`, từ \`ev.tan_hon_thuc_tinh\` choice 2 trong chuỗi nhẫn, xem \`docs/THO_NGUYEN_NGUON.md\` mục 1.4) theo từng cảnh giới, với trần ngày. Kết quả: **đề xuất số cho nền và nguồn cộng** để A chốt合 đồng \`shared/src/than-thuc.ts\` (X1, #3405). **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Luật cứng (QD_M3 mục 119, THIET_KE_THO_NGUYEN mục 6):** đoạt xá chỉ là kỳ ngộ; thua KHÔNG mất kiếp; KHÔNG cộng vào máu / công / tốc độ, KHÔNG tác dụng trong thách đấu / chặn đường / PK. **Chỉ số thấp vẫn thắng được đoạt xá bằng tay chơi** — lựa chọn "Đánh tàn hồn" (DX-2, combat) KHÔNG cần thần thức; thần thức chỉ mở thêm lựa chọn "phong ấn" dễ hơn.

## 1. Các hằng số đầu vào (ĐỀ XUẤT — A/D chỉnh sau)

| Hằng số | Giá trị | Nguồn |
|---|---:|---|
| Ngưỡng phong ấn tàn hồn (\`THAN_THUC_SEAL\`) | ${THAN_THUC_SEAL} | \`ev.tan_hon_thuc_tinh\` choice 2 (\`docs/THO_NGUYEN_NGUON.md\` 1.4) |
| Thang thần thức | 0–${THAN_THUC_SCALE_MAX} | QD_M3 mục 119 B |
| Trần ngày mỗi chỉ số (\`DAILY_CAP\`) | ${DAILY_CAP} | QD_M3 mục 119 B ràng buộc 2; body #3405 |
| Mỗi nguồn mỗi lần (\`SOURCE_STEP\`) | ${SOURCE_STEP} | body #3405 ("mỗi nguồn +2") |
| Nền theo cảnh giới (\`BASE_THAN_THUC\`) | ${BASE_THAN_THUC.join(" / ")} | QD_M3 mục 119 B ("nền theo cảnh giới") — ĐỀ XUẤT |

**Ba nguồn cộng luyện thần** (QD_M3 mục 119 B): Đả tọa (tĩnh tọa), Thắng tàn hồn (DX-1/DX-2, hiếm), Linh dược riêng (đan dưỡng thần). Mỗi nguồn +${SOURCE_STEP} mỗi lần, tần suất ĐỀ XUẤT (sẽ hiệu chỉnh theo playtest).

## 2. Kết quả mô phỏng — ngày chơi để đạt \`than_thuc >= ${THAN_THUC_SEAL}\`

\`need\` = phần bonus cần cộng thêm = max(0, ${THAN_THUC_SEAL} − nền). Ba kịch bản: **Cày nặng** (mỗi ngày cộng trần \`DAILY_CAP = ${DAILY_CAP}\`), **Thường** (~${dailyGain("average")} mỗi ngày), **Nhẹ** (~${dailyGain("light")} mỗi ngày — người ít cày, CÓ THỂ không bao giờ đạt, và đó là bình thường vì vẫn đánh tàn hồn được).

| Cảnh giới | Nền | Cần cộng | Cày nặng | Thường | Nhẹ |
|---|---:|---:|---|---|---|
${rowsText.join("\n")}

## 3. Đọc kết quả & đề xuất

- **Cảnh giới đã đủ nền (\`need = 0\`):** ${alreadyAt.length > 0 ? alreadyAt.map((r) => r.name).join(", ") : "không có"} — người chơi ở đây luôn mở khóa lựa chọn phong ấn, KHÔNG cần cày.
- **Cảnh giới cần cày (\`need > 0\`):** ${needCultivate.map((r) => `${r.name} (nền ${r.base}, cần +${r.need})`).join(", ") || "không có"} — số ngày ở cột "Cày nặng" là CẬN DƯỚI (giả sử cày trần ngày mỗi ngày); thực tế dài hơn vì nguồn có tần suất giới hạn và người chơi KHÔNG cày thần thức liên tục.
- **Người chỉ số thấp (kịch bản Nhẹ):** có thể KHÔNG bao giờ đạt ${THAN_THUC_SEAL} — KHÔNG sao, vì họ luôn **đánh tàn hồn** (DX-2 combat) để thắng đoạt xá. Thần thức cao chỉ làm dễ hơn (QD_M3 mục 119 B.3).

**Đề xuất điều chỉnh (cho A chốt合 đồng X1):**
1. Nền theo cảnh giới nên để người **Luyện Khí / Trúc Cơ** (đối tượng chính của chuỗi tàn hồn, requires cảnh giới >= 1) cần cày vừa phải (vài ngày cày nặng) — KHÔNG quá nhanh (mất ý nghĩa cày) lẫn quá chậm (ngưỡng gần như không mở khóa).
2. Trần ngày \`DAILY_CAP = ${DAILY_CAP}\` với mỗi nguồn +${SOURCE_STEP} đảm bảo KHÔNG thành việc cày (QD_M3 mục 119 B ràng buộc 2): đạt ngưỡng phải mất nhiều ngày chơi thật.
3. Thần thức **về nền khi chết kiếp** (không giữ bonus qua kiếp, QD_M3 mục 119 B) → người chơi KHÔNG tích luyỹ thần thức vĩnh viễn qua nhiều kiếp.

## 4. Ghi chú mô hình

- Mô hình đơn giản: bonus tích lũy theo ngày, mỗi ngày cộng theo kịch bản chơi, đếm ngày tới ngưỡng. KHÔNG gồm hiệu ứng thời gian thật (tần suất sự kiện tàn hồn, số linh dược có sẵn) — sẽ tinh chỉnh khi X1 hợp đồng có thật.
- Số nền / nguồn / trần ngày là ĐỀ XUẤT khởi điểm (QD_M3 mục 119 B: "con số là khởi điểm, A và D được chỉnh sau khi mô phỏng"); A chốt合 đồng \`shared/src/than-thuc.ts\` (X1) rồi D tinh chỉnh lại nếu cần.
- Hợp đồng \`shared/src/than-thuc.ts\` (thang, hàm kẹp, trần ngày, giữ qua kiếp) là việc của X1 (#3405); file này KHÔNG import合 đồng đó.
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
