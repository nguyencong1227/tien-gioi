/* global console, process */
// Sinh hai tấm MẪU đầu rồng / đầu rắn ra TRANG DUYỆT (#2986): `node client/scripts/hieu-ung/gen-dau-mau.mjs --tu-lam [thư mục]` ghi `<mã>/T.png`
// + dòng manifest, giữ nguyên mã khác. `<mã>/hien-tai.png` là ảnh cắt tĩnh từ hình cũ, không sinh lại. Không ghi vào tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { DAU_MAU, MAU_H, MAU_KHUNG, MAU_W } from "./dau-mau.mjs";
import { dai } from "./gen-khoanh-khac.mjs";

export function ghiTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const [ma, v] of Object.entries(DAU_MAU)) {
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    const tam = dai({ w: MAU_W, h: MAU_H, so_khung: MAU_KHUNG, ve: v.ve });
    fs.writeFileSync(path.join(dir, ma, "T.png"), tam.toPNG());
    manifest.ma[ma] = {
      doi_tuong: v.ten,
      nhom: "T",
      hien_tai: { anh: `${ma}/hien-tai.png`, chu_thich: v.chu_thich_cu },
      phuong_an: [
        {
          chu: "T",
          ten: "mẫu mới",
          anh: `${ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [MAU_W, MAU_H],
          so_khung: MAU_KHUNG,
          dong_tac: [{ ten: "Há miệng", khung: MAU_KHUNG, ms: 120, lap: true }],
          ngay: "2026-12-25",
        },
      ],
    };
  }
  const text = JSON.stringify(manifest, null, 2).replace(
    /\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g,
    "[$1, $2]",
  );
  fs.writeFileSync(file, `${text}\n`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const i = process.argv.indexOf("--tu-lam");
  if (i < 0) {
    console.error("Dùng: gen-dau-mau.mjs --tu-lam [thư mục]");
    process.exit(2);
  }
  ghiTuLam(
    path.resolve(
      process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
    ),
  );
}
