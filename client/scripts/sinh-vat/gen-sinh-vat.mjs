/* global console, process */
// Sinh vật nền (#2901) ra TRANG DUYỆT: `node client/scripts/sinh-vat/gen-sinh-vat.mjs --tu-lam [thư mục]` ghi `<mã>/T.png` + dòng manifest
// (giữ nguyên mã khác, đúng thứ tự khoá). Không ghi vào thư mục tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { SINH_VAT } from "./sinh-vat.mjs";

/** Dải ngang mọi khung của một loài. */
function dai({ w, h, so_khung, ve }) {
  const s = new Surface(w * so_khung, h);
  for (let k = 0; k < so_khung; k++) {
    const f = ve(k);
    for (let y = 0; y < h; y++)
      s.data.set(f.data.subarray(y * w * 4, (y + 1) * w * 4), (y * s.w + k * w) * 4);
  }
  return s;
}

export function ghiTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  const thuTu = Object.keys(manifest.ma);
  for (const [ma, v] of Object.entries(SINH_VAT)) {
    if (!thuTu.includes(ma)) {
      const truoc = thuTu.findLastIndex((m) => /^(NUOC|SV)-/.test(m));
      thuTu.splice(truoc >= 0 ? truoc + 1 : thuTu.length, 0, ma);
    }
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), dai(v).toPNG());
    manifest.ma[ma] = {
      doi_tuong: v.ten,
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [v.w, v.h],
          so_khung: v.so_khung,
          dong_tac: v.dong_tac,
          ngay: v.ngay,
        },
      ],
    };
  }
  manifest.ma = Object.fromEntries(thuTu.map((ma) => [ma, manifest.ma[ma]]));
  const text = JSON.stringify(manifest, null, 2).replace(
    /\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g,
    "[$1, $2]",
  );
  fs.writeFileSync(file, `${text}\n`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const i = process.argv.indexOf("--tu-lam");
  if (i < 0) {
    console.error("Dùng: gen-sinh-vat.mjs --tu-lam [thư mục]");
    process.exit(2);
  }
  ghiTuLam(
    path.resolve(
      process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
    ),
  );
}
