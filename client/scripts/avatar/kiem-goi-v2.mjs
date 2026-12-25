// Kiểm gói v2 trong game đúng là hình mã vẽ sinh ra: dùng chung cho ba tệp test `client/src/goi-avatar-v2-sinh-*.test.ts`, mỗi tệp một phần để vitest chạy song song.
import fs from "node:fs";
import path from "node:path";
import { dsGame, GOI_V2, sinhCho, sinhPhan } from "./goi-v2-du.mjs";
import { decodePNG } from "./surface.mjs";

/** Phần (`nam` | `nu` | `chung`) của một tờ v2. */
export const phanCua = (tep) =>
  /^(?:body|boots|outfit|cloak|accessory)-/.test(tep)
    ? /-nam(?:-[a-z_]+)?\.png$/.test(tep)
      ? "nam"
      : "nu"
    : "chung";
/** Hai mặt vẽ giống nhau ở mọi điểm có hình (điểm trong suốt thì bỏ qua màu). */
export function giongTo(a, b) {
  if (a.w !== b.w || a.h !== b.h) return false;
  for (let i = 0; i < a.data.length; i += 4) {
    if (!a.data[i + 3] && !b.data[i + 3]) continue;
    for (let k = 0; k < 4; k++) if (a.data[i + k] !== b.data[i + k]) return false;
  }
  return true;
}
/** Vẽ lại mọi tờ của `phan`: `lech` = tờ khác tệp trong gói (hoặc thiếu tệp), `thieu` = tờ trong gói mà mã không vẽ ra, `so` = số tờ đã so. */
export function kiemPhan(phan, goi = GOI_V2) {
  const { nhom, mon } = JSON.parse(fs.readFileSync(path.join(goi, "manifest.json"), "utf8"));
  const ds = dsGame().filter((f) => {
    const m = /^([a-z]+)(?:-(.+?))?(?:-(?:nam|nu|back|front))?\.png$/.exec(f);
    return mon[m[1]]?.includes(m[2] ?? "1");
  });
  const co = new Set(fs.readdirSync(goi).filter((f) => f.endsWith(".png") && phanCua(f) === phan));
  const lech = [];
  let so = 0;
  const nhan = (ten, _goc, _nhom, to) => {
    so++;
    if (!co.delete(ten) || !giongTo(decodePNG(fs.readFileSync(path.join(goi, ten))), to))
      lech.push(ten);
  };
  sinhPhan(ds, phan, nhan, nhom);
  sinhCho(ds, phan, nhan, nhom); // nhóm đang đưa dở: có tệp mà chưa khai trong bảng kê
  return { lech, thieu: [...co], so };
}
