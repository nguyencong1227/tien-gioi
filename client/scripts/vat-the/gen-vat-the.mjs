/* global console, process */
// Vật thể tương tác (#2941) ra TRANG DUYỆT: `node client/scripts/vat-the/gen-vat-the.mjs --tu-lam [thư mục]` ghi `<mã>/T.png` + `<mã>/H.png` (hình đang có trong game) + dòng manifest
// (giữ nguyên mã khác, đúng thứ tự khoá). Không ghi vào thư mục tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { CAO, CONG, congHienTai, RONG, TEN_VUNG } from "./cong.mjs";
import { N } from "./vt-but.mjs";

const NGAY = "2026-12-25";

/** Dải ngang các khung cùng cỡ. */
function dai(F) {
  const { w, h } = F[0];
  const s = new Surface(w * F.length, h);
  F.forEach((f, k) => {
    for (let y = 0; y < h; y++)
      s.data.set(f.data.subarray(y * w * 4, (y + 1) * w * 4), (y * s.w + k * w) * 4);
  });
  return s.toPNG();
}

export function ghiTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  const thuTu = Object.keys(manifest.ma);
  for (const [ma, v] of Object.entries(CONG)) {
    if (!thuTu.includes(ma)) {
      const truoc = thuTu.findLastIndex((m) => /^(NUOC|SV|TT|VT)-/.test(m));
      thuTu.splice(truoc >= 0 ? truoc + 1 : thuTu.length, 0, ma);
    }
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    const F = Array.from({ length: N }, (_, k) => v.ve(k));
    fs.writeFileSync(path.join(dir, ma, "T.png"), dai(F));
    fs.writeFileSync(path.join(dir, ma, "H.png"), dai([congHienTai()]));
    manifest.ma[ma] = {
      doi_tuong: `Cổng dịch chuyển: ${v.ten}`,
      hien_tai: {
        anh: `${ma}/H.png`,
        chu_thich: "Một hình tròn dùng chung cho mọi vùng, game xoay cả hình.",
        co_goc: [48, 48],
        so_khung: 1,
      },
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich: `${v.ta} Dự kiến: ${v.vung.map((id) => TEN_VUNG[id]).join(", ")}.`,
          co_goc: [RONG, CAO],
          so_khung: N,
          dong_tac: [{ ten: "xoáy", khung: N, ms: 110, lap: true }],
          ngay: NGAY,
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
    console.error("Dùng: gen-vat-the.mjs --tu-lam [thư mục]");
    process.exit(2);
  }
  ghiTuLam(
    path.resolve(
      process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
    ),
  );
}
