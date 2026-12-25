/* global process */
// Sinh hiệu ứng chiêu TRÙM ra TRANG DUYỆT (#2894): `node client/scripts/hieu-ung/gen-ct.mjs --tu-lam [thư mục]` ghi `<mã>/T.png`
// (dải khung) + dòng manifest, giữ nguyên mã khác. Không ghi vào thư mục tài sản của game.
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { CT_RIENG } from "./ct.mjs";
import { ghiTuLam } from "./gen-hu.mjs";

const i = process.argv.indexOf("--tu-lam");
if (i > 0)
  ghiTuLam(
    path.resolve(
      process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
    ),
    Object.fromEntries(Object.entries(CT_RIENG).map(([ma, v]) => [ma, { ...v, khung: v.ve }])),
  );
