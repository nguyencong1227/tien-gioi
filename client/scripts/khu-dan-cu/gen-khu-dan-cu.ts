/* global console */
/**
 * Sinh tờ hình + chỗ đặt của khu dân cư vào `client/public/assets/khu-dan-cu/<bản đồ>.{png,json}` và `<bản đồ>-dong.png` (tất định; `--check` chỉ so).
 *   npx tsx client/scripts/khu-dan-cu/gen-khu-dan-cu.ts [--check]
 */
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { BO_CUC } from "./bo-cuc";
import { dongTo, veTo } from "./dong-to";

export const KHU_DAN_CU_DIR = fileURLToPath(
  new URL("../../public/assets/khu-dan-cu/", import.meta.url),
);

export function run(check: boolean): string[] {
  const lech: string[] = [];
  for (const bc of BO_CUC) {
    const to = dongTo(bc);
    for (const [ten, noi] of [
      [`${bc.map}.png`, veTo(to.chinh).toPNG() as Buffer],
      [`${bc.map}-dong.png`, veTo(to.phu).toPNG() as Buffer],
      [`${bc.map}.json`, Buffer.from(`${JSON.stringify(to.data)}\n`)],
    ] as const) {
      const f = KHU_DAN_CU_DIR + ten;
      if (fs.existsSync(f) && fs.readFileSync(f).equals(noi)) continue;
      lech.push(ten);
      if (check) continue;
      fs.mkdirSync(KHU_DAN_CU_DIR, { recursive: true });
      fs.writeFileSync(f, noi);
      console.log(
        `ghi ${ten} (${noi.length} byte; tờ chính ${to.chinh.mb.toFixed(2)} MB, tờ chuyển động ${to.phu.mb.toFixed(2)} MB)`,
      );
    }
  }
  return lech;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lech = run(process.argv.includes("--check"));
  if (process.argv.includes("--check") && lech.length) {
    console.error(`khu dân cư LỆCH bản sinh lại: ${lech.join(", ")} (chạy gen-khu-dan-cu.ts)`);
    process.exit(1);
  }
}
