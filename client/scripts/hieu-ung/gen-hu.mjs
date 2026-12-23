/* global process */
// Sinh hiệu ứng chiêu tự làm ra TRANG DUYỆT (#2380 lô 3): `node client/scripts/hieu-ung/gen-hu.mjs --tu-lam [thư mục]` ghi
// `<mã>/T.png` (dải khung) + dòng manifest (giữ nguyên mã khác). `--khung <thư mục>` ghi khung thô từng khung `<mã>-<k>.png`
// (và `<mã>-lap.png` = khung ngay SAU khung cuối của hình lặp, để test kiểm vòng lặp khép kín). Không ghi vào thư mục tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { HINH, HU_NGAY, HU_TU_LAM, veHieuUng } from "./hu.mjs";

/** Hình lặp (khung sau khung cuối phải trùng khung 0). */
export const LAP = new Set(["zone"]);

function khungSurface(f) {
  const s = new Surface(f.w, f.h);
  s.data.set(f.data);
  return s;
}

function dai(ma) {
  const { hinh, he } = HU_TU_LAM[ma];
  const { w, h, so_khung } = HINH[hinh];
  const s = new Surface(w * so_khung, h);
  for (let k = 0; k < so_khung; k++) {
    const f = veHieuUng(hinh, he, k);
    // chép THẲNG từng hàng (giữ alpha bán trong suốt, không trộn)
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
  for (const [ma, v] of Object.entries(HU_TU_LAM)) {
    const { w, h, so_khung } = HINH[v.hinh];
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), dai(ma).toPNG());
    manifest.ma[ma] = {
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [w, h],
          so_khung,
          ngay: HU_NGAY,
        },
      ],
    };
  }
  manifest.ma = Object.fromEntries(
    Object.entries(manifest.ma).sort(([a], [b]) => (a < b ? -1 : 1)),
  );
  const text = JSON.stringify(manifest, null, 2).replace(
    /\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g,
    "[$1, $2]",
  );
  fs.writeFileSync(file, `${text}\n`);
}

export function ghiKhung(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [ma, v] of Object.entries(HU_TU_LAM)) {
    const { so_khung } = HINH[v.hinh];
    for (let k = 0; k < so_khung; k++)
      fs.writeFileSync(
        path.join(dir, `${ma}-${k}.png`),
        khungSurface(veHieuUng(v.hinh, v.he, k)).toPNG(),
      );
    if (LAP.has(v.hinh))
      fs.writeFileSync(
        path.join(dir, `${ma}-lap.png`),
        khungSurface(veHieuUng(v.hinh, v.he, so_khung)).toPNG(),
      );
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const arg = (k) => {
    const i = process.argv.indexOf(k);
    return i < 0
      ? null
      : process.argv[i + 1] && !process.argv[i + 1].startsWith("--")
        ? process.argv[i + 1]
        : "";
  };
  const tuLam = arg("--tu-lam");
  if (tuLam !== null)
    ghiTuLam(
      path.resolve(tuLam || fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url))),
    );
  const khung = arg("--khung");
  if (khung) ghiKhung(path.resolve(khung));
}
