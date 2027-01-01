/* global console, process */
// Chép sáu tờ cổng (VT-01..06), cửa bí cảnh (VT-07) và bảy tờ dấu nhiệm vụ / quầng đồ rơi (VT-08..14) ĐÃ DUYỆT (mục 106) từ trang duyệt vào game, giữ nguyên từng byte: `npm run cong -w client`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { anhNut } from "./bao-truoc.mjs";

const TU = fileURLToPath(new URL("../../../docs/art/tu-lam/", import.meta.url));
export const CONG_DIR = fileURLToPath(new URL("../../public/assets/cong/", import.meta.url));
export const DAU_DIR = fileURLToPath(new URL("../../public/assets/dau/", import.meta.url));
export const CUA_DIR = fileURLToPath(new URL("../../public/assets/cua/", import.meta.url));
export const MON_FX_DIR = fileURLToPath(new URL("../../public/assets/mon-fx/", import.meta.url));
export const BAO_TRUOC_DIR = fileURLToPath(
  new URL("../../public/assets/bao-truoc/", import.meta.url),
);
/** Ảnh khe nứt cho shader vùng báo trước đòn (BD-01). */
export function nutPNG() {
  const m = anhNut();
  const s = new Surface(m.w, m.h);
  s.data.set(m.data);
  return s.toPNG();
}
export const MON_FX_MA = [
  ...Array.from({ length: 8 }, (_, i) => `DQ-0${i + 1}`),
  // VQ-05 (đuôi hạt) đã thay bằng VQ-10, xem `dong-goi-don-quai.mjs`
  ...[1, 2, 3, 4, 6, 7].map((i) => `VQ-0${i}`),
];
export const BOSS_MOMENT_DIR = fileURLToPath(
  new URL("../../public/assets/boss-moment/", import.meta.url),
);
export const BOSS_MOMENT_MA = Array.from(
  { length: 36 },
  (_, i) => `KT-${String(i + 1).padStart(2, "0")}`,
);
/** Bốn tờ rồng / rắn vẽ lại, duyệt phương án U ngày 27/12/2026 (QUYET_DINH_M3 mục 115.4); mọi tờ khác là T. */
export const DUNG_U = new Set(["KT-01", "KT-02", "KT-03", "KT-06"]);
export const tepDuyet = (ma) => path.join(ma, DUNG_U.has(ma) ? "U.png" : "T.png");
/** Khoảnh khắc nhân vật đã nối vào game (`gfx/player-moment`); KN-06..12 thêm dần. */
export const KN_DIR = fileURLToPath(new URL("../../public/assets/kn/", import.meta.url));
export const KN_MA = Array.from({ length: 12 }, (_, i) => `KN-${String(i + 1).padStart(2, "0")}`);
export const CONG_MA = ["VT-01", "VT-02", "VT-03", "VT-04", "VT-05", "VT-06"];
export const DAU_MA = ["VT-08", "VT-09", "VT-10", "VT-11", "VT-12", "VT-13", "VT-14"];

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  for (const [dir, cac] of [
    [CONG_DIR, CONG_MA],
    [CUA_DIR, ["VT-07"]],
    [DAU_DIR, DAU_MA],
    [MON_FX_DIR, MON_FX_MA],
    [BOSS_MOMENT_DIR, BOSS_MOMENT_MA],
    [KN_DIR, KN_MA],
  ]) {
    fs.mkdirSync(dir, { recursive: true });
    for (const ma of cac)
      fs.copyFileSync(path.join(TU, tepDuyet(ma)), path.join(dir, `${ma.toLowerCase()}.png`));
  }
  fs.mkdirSync(BAO_TRUOC_DIR, { recursive: true });
  fs.writeFileSync(path.join(BAO_TRUOC_DIR, "nut.png"), nutPNG());
  console.log(
    `đã chép ${CONG_MA.length} tờ cổng, 1 cửa bí cảnh, ${DAU_MA.length} tờ dấu và quầng, ${MON_FX_MA.length} tờ đòn của quái, ${BOSS_MOMENT_MA.length} tờ khoảnh khắc trùm, ${KN_MA.length} tờ khoảnh khắc nhân vật`,
  );
}
