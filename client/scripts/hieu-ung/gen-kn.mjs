/* global process */
// Sinh khoảnh khắc của NHÂN VẬT ra TRANG DUYỆT (#2895): `node client/scripts/hieu-ung/gen-kn.mjs --tu-lam [thư mục]` ghi `<mã>/T.png`
// (dải khung) + dòng manifest, giữ nguyên mã khác. Không ghi vào thư mục tài sản của game.
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { ghiTuLam } from "./gen-hu.mjs";
import { KHOANH_KHAC_NHAN_VAT } from "./kn.mjs";

const i = process.argv.indexOf("--tu-lam");
if (i > 0)
  ghiTuLam(
    path.resolve(
      process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
    ),
    KHOANH_KHAC_NHAN_VAT,
  );
