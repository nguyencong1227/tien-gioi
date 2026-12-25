/* global console, process */
// Chép sáu tờ cổng ĐÃ DUYỆT (VT-01..06, mục 106) từ trang duyệt vào game, giữ nguyên từng byte: `npm run cong -w client`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";

const TU = fileURLToPath(new URL("../../../docs/art/tu-lam/", import.meta.url));
export const CONG_DIR = fileURLToPath(new URL("../../public/assets/cong/", import.meta.url));
export const CONG_MA = ["VT-01", "VT-02", "VT-03", "VT-04", "VT-05", "VT-06"];

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  fs.mkdirSync(CONG_DIR, { recursive: true });
  for (const ma of CONG_MA)
    fs.copyFileSync(path.join(TU, ma, "T.png"), path.join(CONG_DIR, `${ma.toLowerCase()}.png`));
  console.log(`đã chép ${CONG_MA.length} tờ cổng`);
}
