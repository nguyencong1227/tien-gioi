/* global console, process */
// Hai tờ của bảng Động phủ trong game (KC-42, KC-43 đã duyệt, mục 132): `npm run dong-phu -w client`.
// `phong.png` = cả phòng trừ bốn luống; `luong.png` = dải chín khung 32x32: trống, rồi bốn loài đang mọc, rồi bốn loài đã chín (thứ tự `LINH_DUOC`).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { canhPhong, HINH } from "./vung/dong-phu.mjs";

export const DONG_PHU_DIR = fileURLToPath(
  new URL("../../public/assets/dong-phu/", import.meta.url),
);

export function toPhong() {
  return canhPhong({ tt: null });
}
export function toLuong() {
  const to = new Surface(32 * 9, 32);
  to.blit(HINH.luong.ve(0, 0).s, 0, 0);
  for (const tt of [1, 2])
    for (let loai = 0; loai < 4; loai++)
      to.blit(HINH.luong.ve(loai, tt).s, 32 * (1 + loai + (tt - 1) * 4), 0);
  return to;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  fs.mkdirSync(DONG_PHU_DIR, { recursive: true });
  for (const [ten, s] of [
    ["phong", toPhong()],
    ["luong", toLuong()],
  ]) {
    const png = s.toPNG();
    fs.writeFileSync(path.join(DONG_PHU_DIR, `${ten}.png`), png);
    console.log(`${ten}.png ${s.w}x${s.h} ${png.length} byte`);
  }
}
