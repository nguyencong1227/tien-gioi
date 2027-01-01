/* global console, process */
// Xuất bộ đòn quái vẽ lại ĐÃ DUYỆT (QUYET_DINH_M3 mục 144) vào game: `npm run don-quai -w client`. Mỗi hệ một hàng khung, nối nhau thành một dải ngang.
// Thứ tự hệ phải khớp `elements` của `MELEE_SHEETS` (`src/gfx/mon-fx/mon-fx-art.ts`); `mon-fx.test.ts` dựng lại và so từng byte.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { MAU_DON, veMau } from "./don-quai-2.mjs";
import { MON_FX_DIR } from "./dong-goi-cong.mjs";

/** Mã -> các hệ cần màu riêng; rỗng = một màu cho mọi loài (nọc hạt luôn tím). */
export const HE_DON_2 = { "VQ-08": ["none", "kim"], "VQ-10": [], "VQ-11": ["kim", "moc", "tho"] };

/** Tờ của mã `ma`: đoạn đầu của bộ, lần lượt từng hệ. */
export function toDon(ma) {
  const [p] = MAU_DON[ma].phan;
  const he = HE_DON_2[ma].length ? HE_DON_2[ma] : [MAU_DON[ma].he];
  const o = new Surface(p.w * p.khung * he.length, p.h);
  he.forEach((h, j) => {
    for (let k = 0; k < p.khung; k++) {
      const s = new Surface(p.w, p.h);
      s.data.set(veMau(ma, p, k, false, h).data);
      o.blit(s, (j * p.khung + k) * p.w, 0);
    }
  });
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  for (const ma of Object.keys(HE_DON_2)) {
    const s = toDon(ma);
    const png = s.toPNG();
    fs.writeFileSync(path.join(MON_FX_DIR, `${ma.toLowerCase()}.png`), png);
    console.log(`${ma.toLowerCase()}.png ${s.w}x${s.h} ${png.length} byte`);
  }
}
