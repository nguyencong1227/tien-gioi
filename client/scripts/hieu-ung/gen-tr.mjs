/* global process */
// Sinh DẤU HIỆU TRẠNG THÁI ra TRANG DUYỆT (#2944): `node client/scripts/hieu-ung/gen-tr.mjs --tu-lam [thư mục]` ghi `<mã>/T.png`
// (dải khung), `<mã>/hien-tai.png` (chấm đang dùng trong game) + dòng manifest, giữ nguyên mã khác. Không ghi vào tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { ghiTuLam } from "./gen-hu.mjs";
import { DS_HE } from "./tr-co-loi.mjs";
import { TR, chamHienTai, vongHienTai } from "./tr.mjs";

const i = process.argv.indexOf("--tu-lam");
if (i > 0) {
  const dir = path.resolve(
    process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
  );
  const bang = Object.fromEntries(
    Object.entries(TR).map(([ma, v]) => {
      const anh = `${ma}/hien-tai.png`;
      // trạng thái có lợi: game chỉ có ô chữ ở HUD, ảnh chụp thật nằm sẵn trong kho (không sinh lại)
      if (v.neo[1] === 30) {
        const hien_tai = { anh, chu_thich: "ô chữ ở góc màn hình; trên người chưa có dấu hiệu gì" };
        return [ma, { ...v, hien_tai }];
      }
      const cham = v.trang_thai === "mark" ? DS_HE.map(vongHienTai) : [chamHienTai(v.trang_thai)];
      const s = new Surface(14 * cham.length, 14);
      cham.forEach((c, i) => {
        for (let y = 0; y < 14; y++)
          s.data.set(c.data.subarray(y * 56, y * 56 + 56), (y * s.w + i * 14) * 4);
      });
      fs.mkdirSync(path.join(dir, ma), { recursive: true });
      fs.writeFileSync(path.join(dir, anh), s.toPNG());
      const hien_tai = {
        anh,
        chu_thich:
          v.trang_thai === "mark"
            ? "vòng rỗng 8 px trên thanh máu, chín hệ chỉ khác nhau ở màu"
            : "chấm 8 px trên thanh máu, đang dùng trong game",
        co_goc: [14, 14],
        so_khung: cham.length,
      };
      return [ma, { ...v, hien_tai }];
    }),
  );
  ghiTuLam(dir, bang);
}
