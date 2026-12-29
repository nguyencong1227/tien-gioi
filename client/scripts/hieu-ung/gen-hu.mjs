/* global process */
// Sinh hiệu ứng chiêu tự làm ra TRANG DUYỆT (#2380 lô 3): `node client/scripts/hieu-ung/gen-hu.mjs --tu-lam [thư mục]` ghi
// `<mã>/T.png` (dải khung) + dòng manifest (giữ nguyên mã khác). `--khung <thư mục>` ghi khung thô từng khung `<mã>-<k>.png`
// (và `<mã>-lap.png` = khung ngay SAU khung cuối của hình lặp, để test kiểm vòng lặp khép kín). Không ghi vào thư mục tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { HU_TAT_CA, HU_TU_LAM } from "./hu.mjs";

/** Hình lặp (khung sau khung cuối phải trùng khung 0). */
export const LAP = new Set(["zone"]);

function khungSurface(f) {
  const s = new Surface(f.w, f.h);
  s.data.set(f.data);
  return s;
}

export function dai({ w, h, so_khung, khung }) {
  const s = new Surface(w * so_khung, h);
  for (let k = 0; k < so_khung; k++) {
    const f = khung(k);
    // chép THẲNG từng hàng (giữ alpha bán trong suốt, không trộn)
    for (let y = 0; y < h; y++)
      s.data.set(f.data.subarray(y * w * 4, (y + 1) * w * 4), (y * s.w + k * w) * 4);
  }
  return s;
}

/** Ghi một BẢNG hiệu ứng (`mã -> {w, h, so_khung, khung, chu_thich, ten?, ngay}`, mọi mã chung tiền tố ba ký tự như `HU-`, `CT-`) ra trang duyệt. */
export function ghiTuLam(dir, bang = HU_TAT_CA) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  const thuTu = Object.keys(manifest.ma);
  for (const [ma, v] of Object.entries(bang)) {
    const { w, h, so_khung } = v;
    // mã mới đứng ngay sau mã liền trước nó, mã đã có giữ nguyên chỗ (không xếp lại cả tệp)
    if (!thuTu.includes(ma)) {
      // so theo SỐ: so theo chữ thì HU-100 đứng trước HU-94
      const so = (m) => Number(m.slice(3));
      const truoc = thuTu.findLastIndex((m) => m.startsWith(ma.slice(0, 3)) && so(m) < so(ma));
      const sau = thuTu.findIndex((m) => m > ma);
      thuTu.splice(truoc >= 0 ? truoc + 1 : sau >= 0 ? sau : thuTu.length, 0, ma);
    }
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), dai(v).toPNG());
    // phương án U (tuỳ chọn): bản cho game, thiếu trường nào thì theo T
    const u = v.u && { w, h, so_khung, ngay: "2026-12-25", ...v.u, khung: v.u.ve };
    if (u) fs.writeFileSync(path.join(dir, ma, "U.png"), dai(u).toPNG());
    manifest.ma[ma] = {
      // mã chưa có thẻ ở `duyet.json` (HU-94 trở đi) phải tự khai tên + nhóm (docs/art/tu-lam/README.md)
      ...(v.ten && { doi_tuong: v.ten, nhom: "HU" }),
      ...(v.hien_tai && { hien_tai: v.hien_tai }),
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [w, h],
          so_khung,
          ...(v.dong_tac && { dong_tac: v.dong_tac }),
          ngay: v.ngay,
        },
        ...(u
          ? [{ chu: "U", ten: u.ten, anh: `${ma}/U.png`, chu_thich: u.chu_thich, co_goc: [u.w, u.h], so_khung: u.so_khung, ngay: u.ngay }] // prettier-ignore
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

export function ghiKhung(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [ma, v] of Object.entries(HU_TAT_CA)) {
    for (let k = 0; k < v.so_khung; k++)
      fs.writeFileSync(path.join(dir, `${ma}-${k}.png`), khungSurface(v.khung(k)).toPNG());
    if (LAP.has(HU_TU_LAM[ma]?.hinh))
      fs.writeFileSync(path.join(dir, `${ma}-lap.png`), khungSurface(v.khung(v.so_khung)).toPNG());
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
