// Đóng gói hình thế cục vào game (mục 121 B2, #3495): vẽ từ `do-the-cuc.mjs` ra `client/public/assets/the-cuc/`. CHỈ ghép vào `main` sau khi người dùng tick KC-38..41.
// Mỗi tệp là một dải khung ngang (đọc bằng `gfx/strip-sheet.ts`). Chạy: `npm run the-cuc:dong-goi -w client` (ghi), `... -- --kiem` (chỉ kiểm).
import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { bieu, HINH } from "./do-the-cuc.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const DICH = path.join(ROOT, "client/public/assets/the-cuc");
/** Tên tệp -> tên hình ở `HINH`, hộp cắt [x, y, rộng, cao] trong khung gốc và số khung. Hộp và số khung phải khớp `TO_HINH` ở `client/src/gfx/the-cuc/to-hinh.ts`. */
export const TO = {
  "sat-khi": { hinh: "sat_khi", hop: [0, 14, 48, 30], so: 8 },
  "trang-nuoc": { hinh: "trang_nuoc", hop: [10, 1, 64, 52], so: 8 },
  "day-den": { hinh: "day_den", hop: [1, 0, 98, 72], so: 8 },
  "thap-den": { hinh: "thap_den", hop: [7, 22, 52, 106], so: 8 },
  "trong-hoi": { hinh: "trong_hoi", hop: [4, 4, 40, 48], so: 8 },
  "co-hoi": { hinh: "co_hoi", hop: [2, 0, 26, 74], so: 8 },
  "hoa-dang": { hinh: "hoa_dang", hop: [2, 5, 30, 18], so: 8 },
  "hoa-dang-vang": { hinh: "hoa_dang_vang", hop: [2, 5, 30, 18], so: 8 },
  "hoa-dang-lam": { hinh: "hoa_dang_lam", hop: [2, 5, 30, 18], so: 8 },
  "thien-dang": { hinh: "thien_dang", hop: [1, 1, 16, 22], so: 8 },
  "phong-hoa-dai": { hinh: "phong_hoa_dai", hop: [9, 0, 60, 132], so: 8 },
  "co-bao": { hinh: "co_bao", hop: [2, 0, 30, 74], so: 8 },
  "cu-ma": { hinh: "cu_ma", hop: [0, 2, 56, 32], so: 1 },
  "dau-chan": { hinh: "dau_chan", hop: [3, 9, 30, 46], so: 8 },
};

/** Bốn huy hiệu trong `bieu.png`, xếp ngang (hình của giao diện, không vào Phaser). Khớp `BIEU_O` ở `client/src/the-cuc-bieu.ts`. */
export const BIEU = ["thu_trieu", "huyet_nguyet", "bao_vat", "le_hoi"];

/** Dựng gói: tên tệp -> tờ. Hình tràn khỏi hộp cắt thì ném lỗi. */
export function dungGoi() {
  const goi = new Map(
    Object.entries(TO).map(([ten, { hinh, hop, so }]) => {
      const [hx, hy, w, h] = hop;
      const to = new Surface(w * so, h);
      for (let i = 0; i < so; i++) {
        const { s } = HINH[hinh](i);
        for (let y = 0; y < s.h; y++)
          for (let x = 0; x < s.w; x++) {
            if (!s.alpha(x, y)) continue;
            if (x < hx || y < hy || x >= hx + w || y >= hy + h)
              throw new Error(`${ten}: hình tràn khỏi hộp cắt ở ${x},${y}`);
            to.set(i * w + x - hx, y - hy, s.rgb(x, y), s.alpha(x, y));
          }
      }
      return [`${ten}.png`, to];
    }),
  );
  const to = new Surface(32 * BIEU.length, 32);
  BIEU.forEach((loai, i) => to.blit(bieu(loai).s, i * 32, 0));
  return goi.set("bieu.png", to);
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
  process.stdout.write(loi.length ? `Gói the-cuc lệch:\n  ${loi.join("\n  ")}\n` : "Gói the-cuc khớp mã vẽ.\n"); // prettier-ignore
  process.exitCode = loi.length ? 1 : 0;
}
