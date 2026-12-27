/* global process */
// Sinh hiệu ứng chiêu TRÙM ra TRANG DUYỆT (#2894): `node client/scripts/hieu-ung/gen-ct.mjs --tu-lam [thư mục]` ghi `<mã>/T.png`
// (dải khung; mã có `doc` thêm `T-len.png`, `T-xuong.png` cho đòn lên / xuống, #3337) + dòng manifest, giữ nguyên mã khác. Không ghi vào thư mục tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { CT_RIENG } from "./ct.mjs";
import { theHuong } from "./ct-but.mjs";
import { dai, ghiTuLam } from "./gen-hu.mjs";

const i = process.argv.indexOf("--tu-lam");
if (i > 0) {
  const dir = path.resolve(
    process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
  );
  ghiTuLam(
    dir,
    Object.fromEntries(Object.entries(CT_RIENG).map(([ma, v]) => [ma, { ...v, khung: v.ve }])),
  );
  for (const [ma, v] of Object.entries(CT_RIENG))
    if (v.doc)
      for (const h of ["len", "xuong"])
        fs.writeFileSync(path.join(dir, ma, `T-${h}.png`), dai(theHuong(v, h)).toPNG());
}
