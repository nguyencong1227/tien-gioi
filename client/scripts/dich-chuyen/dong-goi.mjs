// Đóng gói trụ dịch chuyển vào game (mục 131, #3527): vẽ từ `tru-tran.mjs` ra `client/public/assets/dich-chuyen/`. CHỈ ghép vào `main` sau khi người dùng tick TP-05.
// Mỗi tệp là một dải khung ngang (đọc bằng `gfx/strip-sheet.ts`). Chạy: `npm run tru:dong-goi -w client` (ghi), `... -- --kiem` (chỉ kiểm).
import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { lopBe, lopTru, TRANG_THAI } from "./tru-tran.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const DICH = path.join(ROOT, "client/public/assets/dich-chuyen");
const khung = (ve, ...tts) =>
  tts.flatMap((tt) => Array.from({ length: TRANG_THAI[tt] }, (_, k) => () => ve(tt, k)));
/** Tên tệp -> hộp cắt [x, y, rộng, cao] trong khung gốc và các khung. Hộp phải khớp `TRU_TO` ở `client/src/gfx/dich-chuyen/tru-art.ts`. */
export const TO = {
  be: { hop: [4, 80, 88, 55], khung: khung(lopBe, "chua", "mo", "dung") },
  "tru-chua": { hop: [12, 32, 72, 95], khung: khung(lopTru, "chua") },
  "tru-mo": { hop: [29, 15, 38, 88], khung: khung(lopTru, "mo") },
  "tru-dung": { hop: [14, 11, 68, 107], khung: khung(lopTru, "dung") },
};

/** Dựng gói: tên tệp -> tờ. Hình tràn khỏi hộp cắt thì ném lỗi. */
export function dungGoi() {
  return new Map(
    Object.entries(TO).map(([ten, { hop, khung: ds }]) => {
      const [hx, hy, w, h] = hop;
      const to = new Surface(w * ds.length, h);
      ds.forEach((ve, i) => {
        const s = ve();
        for (let y = 0; y < s.h; y++)
          for (let x = 0; x < s.w; x++) {
            if (!s.alpha(x, y)) continue;
            if (x < hx || y < hy || x >= hx + w || y >= hy + h)
              throw new Error(`${ten}: hình tràn khỏi hộp cắt ở ${x},${y}`);
            to.set(i * w + x - hx, y - hy, s.rgb(x, y), s.alpha(x, y));
          }
      });
      return [`${ten}.png`, to];
    }),
  );
}

export function ghiGoi(dich = DICH) {
  fs.mkdirSync(dich, { recursive: true });
  for (const [ten, s] of dungGoi()) fs.writeFileSync(path.join(dich, ten), s.toPNGBang());
}

/** Chỗ lệch giữa gói trên đĩa và mã vẽ (so điểm ảnh, không so byte nén). */
export function kiemGoi(dich = DICH) {
  const goi = dungGoi();
  const co = fs.existsSync(dich) ? fs.readdirSync(dich) : [];
  const loi = co.filter((f) => !goi.has(f)).map((f) => `thừa ${f}`);
  for (const [ten, s] of goi) {
    if (!co.includes(ten)) {
      loi.push(`thiếu ${ten}`);
      continue;
    }
    const d = decodePNG(fs.readFileSync(path.join(dich, ten)));
    if (d.w !== s.w || !Buffer.from(d.data).equals(Buffer.from(s.data))) loi.push(`lệch ${ten}`);
  }
  return loi;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv.includes("--kiem")) ghiGoi();
  const loi = kiemGoi();
  process.stdout.write(loi.length ? `Gói dich-chuyen lệch:\n  ${loi.join("\n  ")}\n` : "Gói dich-chuyen khớp mã vẽ.\n"); // prettier-ignore
  process.exitCode = loi.length ? 1 : 0;
}
