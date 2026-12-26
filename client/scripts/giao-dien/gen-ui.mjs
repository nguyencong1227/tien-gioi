/* global process */
// Sinh hình giao diện tự làm ra TRANG DUYỆT (#2381 lô 4): `node client/scripts/giao-dien/gen-ui.mjs --tu-lam [thư mục]` ghi `<mã>/T.png`
// (dải khung) + dòng manifest (giữ nguyên mã khác). `--xem <thư mục>`: thêm bản phóng x6. Không ghi vào thư mục tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { UI_NGAY, UI_TU_LAM } from "./ui.mjs";

/** Ghép các khung cùng cỡ thành một dải ngang (chép thẳng, giữ alpha). */
export function dai(khung) {
  const { w, h } = khung[0];
  const s = new Surface(w * khung.length, h);
  khung.forEach((f, k) => {
    for (let y = 0; y < h; y++)
      s.data.set(f.data.subarray(y * w * 4, (y + 1) * w * 4), (y * s.w + k * w) * 4);
  });
  return s;
}

/** Ghi / thay dòng manifest của các mã trong `moi` (mỗi mã một bản T), giữ nguyên mã khác, xếp theo mã. */
export function ghiManifest(dir, moi) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const [ma, { ten, doi_tuong, nhom, ...con }] of Object.entries(moi))
    // mã chưa có ở trang duyệt cần tên đối tượng và nhóm (README của `docs/art/tu-lam`)
    manifest.ma[ma] = {
      ...(doi_tuong && { doi_tuong, nhom }),
      phuong_an: [{ chu: "T", ten, anh: `${ma}/T.png`, ...con }],
    };
  manifest.ma = Object.fromEntries(
    Object.entries(manifest.ma).sort(([a], [b]) => (a < b ? -1 : 1)),
  );
  const text = JSON.stringify(manifest, null, 2).replace(
    /\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g,
    "[$1, $2]",
  );
  fs.writeFileSync(file, `${text}\n`);
}

export function ghiTuLam(dir) {
  const moi = {};
  for (const [ma, u] of Object.entries(UI_TU_LAM)) {
    const khung = u.khung();
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), dai(khung).toPNG());
    moi[ma] = {
      ten: "tự làm v1",
      chu_thich: u.chu_thich,
      co_goc: [khung[0].w, khung[0].h],
      so_khung: khung.length,
      ngay: u.ngay ?? UI_NGAY,
      ...(u.doi_tuong && { doi_tuong: u.doi_tuong, nhom: u.nhom }),
    };
  }
  ghiManifest(dir, moi);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const arg = (k) => {
    const i = process.argv.indexOf(k);
    if (i < 0) return null;
    const a = process.argv[i + 1];
    return a && !a.startsWith("--") ? a : "";
  };
  const tuLam = arg("--tu-lam");
  if (tuLam !== null)
    ghiTuLam(
      path.resolve(tuLam || fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url))),
    );
  const xem = arg("--xem");
  if (xem) {
    fs.mkdirSync(xem, { recursive: true });
    for (const [ma, u] of Object.entries(UI_TU_LAM))
      fs.writeFileSync(path.join(xem, `${ma}-x6.png`), dai(u.khung()).scale(6).toPNG());
  }
}
