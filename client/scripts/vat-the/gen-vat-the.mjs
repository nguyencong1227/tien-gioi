/* global console, process */
// Vật thể tương tác (#2941) ra TRANG DUYỆT: `node client/scripts/vat-the/gen-vat-the.mjs --tu-lam [thư mục]` ghi `<mã>/T.png` + `<mã>/H.png` (hình đang có trong game) + dòng manifest
// (giữ nguyên mã khác, đúng thứ tự khoá). Không ghi vào thư mục tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { BI_CANH } from "./bi-canh.mjs";
import { CAO, CONG, congHienTai, NEO, RONG, TEN_VUNG } from "./cong.mjs";
import { VAT_NHO } from "./vat-nho.mjs";
import { DAN_QUAI } from "./dan-quai.mjs";
import { DON_GAN } from "./don-gan.mjs";
import { BAO_TRUOC } from "./bao-truoc.mjs";
import { N } from "./vt-but.mjs";

const NGAY = "2026-12-25";

/** Mọi vật thể, cùng một dạng khai. `hien_tai.ve` = dựng lại hình đang có bằng mã; `hien_tai.tep` = chữ của trình duyệt, ảnh `H.png` đặt tay (Noto Serif Bold). */
export const VAT_THE = {
  ...Object.fromEntries(
    Object.entries(CONG).map(([ma, v]) => [
      ma,
      {
        ten: `Cổng dịch chuyển: ${v.ten}`,
        chu_thich: `${v.ta} Dự kiến: ${v.vung.map((id) => TEN_VUNG[id]).join(", ")}.`,
        w: RONG,
        h: CAO,
        neo: NEO,
        ve: v.ve,
        dong_tac: [{ ten: "xoáy", khung: N, ms: 110, lap: true }],
        hien_tai: {
          ve: congHienTai,
          w: 48,
          h: 48,
          chu_thich: "Một hình tròn dùng chung cho mọi vùng, game xoay cả hình.",
        },
      },
    ]),
  ),
  ...BI_CANH,
  ...VAT_NHO,
  ...DAN_QUAI,
  ...DON_GAN,
  ...BAO_TRUOC,
};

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
  for (const [ma, v] of Object.entries(VAT_THE)) {
    if (!thuTu.includes(ma)) {
      const truoc = thuTu.findLastIndex((m) => /^(NUOC|SV|TT|VT|DQ|VQ|BD)-/.test(m));
      thuTu.splice(truoc >= 0 ? truoc + 1 : thuTu.length, 0, ma);
    }
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    const so_khung = v.dong_tac.reduce((t, d) => t + d.khung, 0);
    const F = Array.from({ length: so_khung }, (_, k) => v.ve(k));
    fs.writeFileSync(path.join(dir, ma, "T.png"), dai(F));
    const cu = v.hien_tai;
    if (cu?.ve) fs.writeFileSync(path.join(dir, ma, "H.png"), dai([cu.ve()]));
    manifest.ma[ma] = {
      doi_tuong: v.ten,
      ...(cu && {
        hien_tai: {
          anh: `${ma}/H.png`,
          chu_thich: cu.chu_thich,
          co_goc: [cu.w, cu.h],
          so_khung: 1,
        },
      }),
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [v.w, v.h],
          so_khung,
          dong_tac: v.dong_tac,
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
