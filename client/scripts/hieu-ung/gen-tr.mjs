/* global process */
// Sinh DẤU HIỆU TRẠNG THÁI ra TRANG DUYỆT (#2944): `node client/scripts/hieu-ung/gen-tr.mjs --tu-lam [thư mục]` ghi `<mã>/T.png`
// (dải khung), `<mã>/hien-tai.png` (chấm đang dùng trong game) + dòng manifest, giữ nguyên mã khác. Không ghi vào tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { ghiTuLam } from "./gen-hu.mjs";
import { TR, chamHienTai } from "./tr.mjs";

const i = process.argv.indexOf("--tu-lam");
if (i > 0) {
  const dir = path.resolve(
    process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
  );
  const bang = Object.fromEntries(
    Object.entries(TR).map(([ma, v]) => {
      const c = chamHienTai(v.trang_thai);
      const s = new Surface(c.w, c.h);
      s.data.set(c.data);
      fs.mkdirSync(path.join(dir, ma), { recursive: true });
      fs.writeFileSync(path.join(dir, ma, "hien-tai.png"), s.toPNG());
      const hien_tai = {
        anh: `${ma}/hien-tai.png`,
        chu_thich: "chấm 8 px trên thanh máu, đang dùng trong game",
        co_goc: [c.w, c.h],
        so_khung: 1,
      };
      return [ma, { ...v, hien_tai }];
    }),
  );
  ghiTuLam(dir, bang);
}
