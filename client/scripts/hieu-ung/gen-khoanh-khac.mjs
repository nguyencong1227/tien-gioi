/* global console, process */
// Sinh khoảnh khắc của trùm (#2900) ra TRANG DUYỆT: `node client/scripts/hieu-ung/gen-khoanh-khac.mjs --tu-lam [thư mục]` ghi `<mã>/T.png`
// + dòng manifest (giữ nguyên mã khác, đúng thứ tự khoá). Không ghi vào thư mục tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { KHOANH_KHAC } from "./khoanh-khac.mjs";

/** Dải ngang mọi khung của một mã. */
export function dai({ w, h, so_khung, ve }) {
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
  for (const [ma, v] of Object.entries(KHOANH_KHAC)) {
    if (!thuTu.includes(ma)) {
      const truoc = thuTu.findLastIndex((m) => /^(HU|KK|KT)-/.test(m) && m < ma);
      thuTu.splice(truoc >= 0 ? truoc + 1 : thuTu.length, 0, ma);
    }
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), dai(v).toPNG());
    const dongTac = [{ ten: "Một lượt", khung: v.so_khung, ms: v.ms, lap: false }];
    if (v.u) fs.writeFileSync(path.join(dir, ma, "U.png"), dai({ ...v, ...v.u }).toPNG());
    manifest.ma[ma] = {
      doi_tuong: v.ten,
      nhom: "T",
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [v.w, v.h],
          so_khung: v.so_khung,
          dong_tac: dongTac,
          ngay: v.ngay,
        },
        ...(v.u
          ? [{ chu: "U", ten: v.u.ten, anh: `${ma}/U.png`, chu_thich: v.u.chu_thich, co_goc: [v.w, v.h], so_khung: v.so_khung, dong_tac: dongTac, ngay: "2026-12-25" }] // prettier-ignore
          : []),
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
    console.error("Dùng: gen-khoanh-khac.mjs --tu-lam [thư mục]");
    process.exit(2);
  }
  ghiTuLam(
    path.resolve(
      process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
    ),
  );
}
