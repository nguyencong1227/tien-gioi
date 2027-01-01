// Đóng gói mười tám linh thú đã duyệt (LT-01..18) vào game (mục 121 B4, #3504): vẽ từ `linh-thu.mjs`, mỗi loài một tờ `client/public/assets/linh-thu/<id>.png`.
// Hộp cắt và chỗ từng khung lấy từ `client/src/gfx/linh-thu/to-linh-thu.ts`. Chạy: `npm run linh-thu:dong-goi -w client` (ghi), `... -- --kiem` (chỉ kiểm).
import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { boCuc, HOP, LOAI_THU } from "../../src/gfx/linh-thu/to-linh-thu";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { ve } from "./linh-thu.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const THU_MUC = path.join(ROOT, "client/public/assets/linh-thu");
export const tepCua = (id) => path.join(THU_MUC, `${id}.png`);

/** Dựng tờ của một loài. Hình tràn khỏi hộp cắt thì ném lỗi. */
export function dungTo(id) {
  const { w, h, o } = boCuc(id, false);
  const to = new Surface(w, h);
  for (const k of o) {
    const [hx, hy, rong, cao] = HOP[k.id][k.huong];
    const s = ve(k.id, k.dt, k.huong, k.i);
    for (let y = 0; y < s.h; y++)
      for (let x = 0; x < s.w; x++) {
        if (!s.alpha(x, y)) continue;
        if (x < hx || y < hy || x >= hx + rong || y >= hy + cao)
          throw new Error(`${k.ten}: hình tràn khỏi hộp cắt ở ${x},${y}`);
        to.set(k.x + x - hx, k.y + y - hy, s.rgb(x, y), s.alpha(x, y));
      }
  }
  return to;
}

/** Tờ trên đĩa khớp mã vẽ (so điểm ảnh, không so byte nén). */
export function khopMa(id) {
  if (!fs.existsSync(tepCua(id))) return false;
  const [d, s] = [decodePNG(fs.readFileSync(tepCua(id))), dungTo(id)];
  return d.w === s.w && Buffer.from(d.data).equals(Buffer.from(s.data));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv.includes("--kiem")) {
    fs.mkdirSync(THU_MUC, { recursive: true });
    for (const id of LOAI_THU) fs.writeFileSync(tepCua(id), dungTo(id).toPNGBang());
  }
  const lech = LOAI_THU.filter((id) => !khopMa(id));
  process.stdout.write(lech.length ? `Lệch mã vẽ: ${lech.join(", ")}.\n` : "Mọi tờ linh thú khớp mã vẽ.\n"); // prettier-ignore
  process.exitCode = lech.length ? 1 : 0;
}
