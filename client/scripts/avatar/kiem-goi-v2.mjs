// Kiểm gói v2 trong game đúng là hình mã vẽ sinh ra: dùng chung cho các tệp test `client/src/goi-avatar-v2-sinh-*.test.ts`, mỗi tệp một phần (nam / nữ chia thêm hai nửa theo nhóm động tác) để vitest chạy song song.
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
/** Nhóm động tác của một tờ lưới khung v2 (`<tờ>-nam-chieu.png` -> `chieu`; không có đuôi -> `co_ban`). */
export const nhomCua = (tep) => /-(?:nam|nu)-([a-z_]+)\.png$/.exec(tep)?.[1] ?? "co_ban";
/** Các nhóm của nửa 1; nửa 2 là MỌI nhóm còn lại, nên nhóm mới (hoặc tên lạ) luôn có tệp kiểm. */
const NUA_1 = ["co_ban", "chieu_cao"];
/** Hai mặt vẽ giống nhau ở mọi điểm có hình (điểm trong suốt thì bỏ qua màu). */
export function giongTo(a, b) {
  if (a.w !== b.w || a.h !== b.h) return false;
  for (let i = 0; i < a.data.length; i += 4) {
    if (!a.data[i + 3] && !b.data[i + 3]) continue;
    for (let k = 0; k < 4; k++) if (a.data[i + k] !== b.data[i + k]) return false;
  }
  return true;
}
/** Vẽ lại mọi tờ của `phan`: `lech` = tờ khác tệp trong gói (hoặc thiếu tệp), `thieu` = tờ trong gói mà mã không vẽ ra, `so` = số tờ đã so.
 * `nua` (1 | 2): chỉ kiểm nửa đó của phần, 0 = cả phần. */
export function kiemPhan(phan, nua = 0, goi = GOI_V2) {
  const thuoc = (n) => !nua || NUA_1.includes(n) === (nua === 1);
  const { nhom, mon } = JSON.parse(fs.readFileSync(path.join(goi, "manifest.json"), "utf8"));
  const ds = dsGame().filter((f) => {
    const m = /^([a-z]+)(?:-(.+?))?(?:-(?:nam|nu|back|front))?\.png$/.exec(f);
    return mon[m[1]]?.includes(m[2] ?? "1");
  });
  const co = new Set(
    fs
      .readdirSync(goi)
      .filter((f) => f.endsWith(".png") && phanCua(f) === phan && thuoc(nhomCua(f))),
  );
  const lech = [];
  let so = 0;
  const nhan = (ten, _goc, _nhom, to) => {
    so++;
    if (!co.delete(ten) || !giongTo(decodePNG(fs.readFileSync(path.join(goi, ten))), to))
      lech.push(ten);
  };
  sinhPhan(ds, phan, nhan, nhom.filter(thuoc));
  if (nua !== 1) sinhCho(ds, phan, nhan, nhom); // nhóm đang đưa dở: có tệp mà chưa khai trong bảng kê
  return { lech, thieu: [...co], so };
}
