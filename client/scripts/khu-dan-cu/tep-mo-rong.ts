/* global console */
/**
 * Nới tệp bản đồ của game sang cỡ mới từ bản phác đã duyệt (mục 144). Chạy lại nhiều lần cho cùng kết quả:
 *   npx tsx client/scripts/khu-dan-cu/tep-mo-rong.ts hac_phong && npx tsx client/scripts/khu-dan-cu/ap-ban-do.ts hac_phong
 *   npm run map:build -w server -- hac_phong && npx tsx client/scripts/khu-dan-cu/gen-khu-dan-cu.ts && npm run build:packs -w client
 */
import { writeFileSync } from "node:fs";
import process from "node:process";
import { formatTiledJson } from "@tien-gioi/shared";
import { luoiGame } from "./dat-do-rong";
import { AM_SUONG_RONG } from "./phac-am-suong-rong";
import { HAC_PHONG_RONG } from "./phac-hac-phong-rong";
import { luoi, oCu, tepBanDo, tepGame } from "./phac-rong";

const p = [HAC_PHONG_RONG, AM_SUONG_RONG].find((b) => b.id === process.argv[2]);
if (!p) throw new Error("cần id: hac_phong, am_suong");
const tep = tepGame(p.id);
const g = luoiGame(p, luoi(p, oCu(p, tep)));
writeFileSync(new URL(`../../../shared/maps/${p.id}.json`, import.meta.url), formatTiledJson(tepBanDo(p, tep, g))); // prettier-ignore
console.log(`đã nới ${p.id}: ${p.moi.join(" x ")}`);
