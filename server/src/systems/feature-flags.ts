// Log lúc khởi động cho sáu cờ tính năng Đợt 5 (mục 121, mục 119): người vận hành grep được tên cờ sau khi triển khai, và gõ nhầm giá trị thì được cảnh báo thay vì
// lặng lẽ TẮT. Cùng khuôn `boss-config.ts` / `ambush-config.ts`. Bật / tắt vẫn do từng `*-config.ts` quyết; tệp này chỉ nói lại. Thuần hàm (test được).
import { LINH_DUOC, LINH_THU, TRAN_PHAP } from "@tien-gioi/shared";
import { doatXaOn } from "./doat-xa-config";
import { dongPhuOn } from "./dong-phu-config";
import { flagMode } from "./flag-mode";
import { kyNgoOn } from "./ky-ngo-config";
import { linhThuOn } from "./linh-thu-config";
import { theCucOn } from "./the-cuc-config";
import { tranPhapOn } from "./tran-phap-config";

const OFF_VALUES = ["off", "0", "false", "no"];

interface FeatureFlag {
  name: string;
  label: string;
  on: (env: NodeJS.ProcessEnv) => boolean;
  /** Cờ nhận thêm giá trị `gm` (mục 145). */
  gm?: boolean;
  /** Số mục trong bảng dữ liệu mà tính năng cần; bảng rỗng thì bật cũng không chạy. */
  rows?: number;
}

const FLAGS: readonly FeatureFlag[] = [
  { name: "KY_NGO", label: "Kỳ ngộ dọc đường", on: kyNgoOn },
  { name: "DOAT_XA", label: "Đoạt xá", on: doatXaOn, gm: true },
  { name: "THE_CUC", label: "Thế cục", on: theCucOn },
  { name: "DONG_PHU", label: "Động phủ", on: dongPhuOn, gm: true, rows: LINH_DUOC.length },
  { name: "LINH_THU", label: "Linh thú", on: linhThuOn, gm: true, rows: LINH_THU.length },
  { name: "TRAN_PHAP", label: "Trận pháp", on: tranPhapOn, gm: true, rows: TRAN_PHAP.length },
];

const gmOnly = (f: FeatureFlag, env: NodeJS.ProcessEnv) =>
  f.gm === true && flagMode(env[f.name]) === "gm";

/** Một dòng cho mỗi cờ đang BẬT (cho mọi người hoặc chỉ GM); tắt thì không có dòng nào. */
export function featureFlagNotices(env: NodeJS.ProcessEnv): string[] {
  const lines = FLAGS.filter((f) => f.on(env) || gmOnly(f, env)).map((f) =>
    f.rows === 0
      ? `${f.label}: ${f.name}=${gmOnly(f, env) ? "gm" : "on"} nhưng bảng dữ liệu RỖNG: không chạy`
      : `${f.label}: BẬT ${gmOnly(f, env) ? "CHỈ CHO GM " : ""}(${f.name})`,
  );
  // `THO_NGUYEN` có ba mức riêng (off / show / full) nên không nằm trong `FLAGS`
  if (flagMode(env.THO_NGUYEN) === "gm") lines.push("Thọ nguyên: BẬT CHỈ CHO GM (THO_NGUYEN)");
  return lines;
}

/** Cảnh báo: giá trị không phải bật cũng không phải tắt; `LINH_THU` bật mà `DONG_PHU` tắt (không có thức ăn). */
export function featureFlagWarnings(env: NodeJS.ProcessEnv): string[] {
  const warnings = FLAGS.flatMap((f) => {
    const raw = (env[f.name] ?? "").trim();
    if (raw === "" || f.on(env) || gmOnly(f, env) || OFF_VALUES.includes(raw.toLowerCase()))
      return [];
    return [`${f.name}='${raw}' không hợp lệ (dùng on${f.gm ? ", gm" : ""} hoặc off): đang TẮT.`];
  });
  // người có linh thú phải vào được động phủ mới trồng được thức ăn
  const thu = flagMode(env.LINH_THU);
  const phu = flagMode(env.DONG_PHU);
  if (thu !== "off" && (phu === "off" || (phu === "gm" && thu === "on"))) {
    warnings.push(
      "LINH_THU bật mà DONG_PHU tắt: không trồng được thức ăn nên linh thú không lớn lên.",
    );
  }
  return warnings;
}
