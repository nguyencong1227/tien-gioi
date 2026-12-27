/* global console, process */
// Sinh vật nền (#2901) ra TRANG DUYỆT: `node client/scripts/sinh-vat/gen-sinh-vat.mjs --tu-lam [thư mục]` ghi `<mã>/T.png` + dòng manifest
// (giữ nguyên mã khác, đúng thứ tự khoá). Không ghi vào thư mục tài sản của game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { SINH_VAT } from "./sinh-vat.mjs";

/** Dải ngang mọi khung của một loài. */
function dai({ w, h, so_khung, ve }) {
  const s = new Surface(w * so_khung, h);
  for (let k = 0; k < so_khung; k++) {
    const f = ve(k);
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
  const thuTu = Object.keys(manifest.ma);
  for (const [ma, v] of Object.entries(SINH_VAT)) {
    if (!thuTu.includes(ma)) {
      const truoc = thuTu.findLastIndex((m) => /^(NUOC|SV)-/.test(m));
      thuTu.splice(truoc >= 0 ? truoc + 1 : thuTu.length, 0, ma);
    }
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), dai(v).toPNG());
    manifest.ma[ma] = {
      doi_tuong: v.ten,
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [v.w, v.h],
          so_khung: v.so_khung,
          dong_tac: v.dong_tac,
          ngay: v.ngay,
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

/** Tờ hình cho game: mỗi loài một hàng (thứ tự `SINH_VAT`), 8 khung + khung thứ 9 là bóng đất (loài bay dùng). */
export function toGame() {
  const ds = Object.values(SINH_VAT);
  const { w, h, so_khung, neo } = ds[0];
  const s = new Surface(w * (so_khung + 1), h * ds.length);
  ds.forEach((v, j) => {
    const d = dai(v);
    for (let y = 0; y < h; y++)
      s.data.set(d.data.subarray(y * d.w * 4, (y + 1) * d.w * 4), (j * h + y) * s.w * 4);
    for (let y = -2; y <= 2; y++)
      for (let x = -6; x <= 6; x++)
        if ((x / 6.4) ** 2 + (y / 2.3) ** 2 <= 1)
          s.data[((j * h + neo[1] - 1 + y) * s.w + w * so_khung + neo[0] + x) * 4 + 3] = 90;
  });
  return s;
}

/** Tờ hình trong game: tệp riêng, không nhúng vào mã (base64 tốn ~4 KB gzip của trần JS). */
export const TO_GAME = fileURLToPath(
  new URL("../../public/assets/sinh-vat/sinh-vat.png", import.meta.url),
);

/** Tệp TS: bảng loài + cỡ ô, cho chunk nạp lười của `client/src/gfx/critters/`. */
export function tepGame() {
  const { w, h, so_khung, neo } = Object.values(SINH_VAT)[0];
  const rows = Object.entries(SINH_VAT).map(
    ([ma, v]) =>
      `  { code: ${JSON.stringify(ma)}, maps: ${JSON.stringify(v.vung).replaceAll(",", ", ")}, idleMs: ${v.dong_tac[0].ms}, goMs: ${v.dong_tac[1].ms} },`,
  );
  return `// TỆP SINH TỰ ĐỘNG: node client/scripts/sinh-vat/gen-sinh-vat.mjs --game (đừng sửa tay; \`critters.test.ts\` canh khớp nguồn).
// prettier-ignore
export const CRITTER_ROWS = [
${rows.join("\n")}
] as const;

export const CRITTER_SHEET = { w: ${w}, h: ${h}, cols: ${so_khung + 1}, shadow: ${so_khung}, ax: ${neo[0]}, ay: ${neo[1]} } as const;
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const i = process.argv.indexOf("--tu-lam");
  const game = process.argv.includes("--game");
  if (i < 0 && !game) {
    console.error("Dùng: gen-sinh-vat.mjs --tu-lam [thư mục] | --game");
    process.exit(2);
  }
  if (game) {
    fs.writeFileSync(
      fileURLToPath(new URL("../../src/gfx/critters/critter-sheet.ts", import.meta.url)),
      tepGame(),
    );
    fs.mkdirSync(path.dirname(TO_GAME), { recursive: true });
    fs.writeFileSync(TO_GAME, toGame().toPNG());
  } else
    ghiTuLam(
      path.resolve(
        process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
      ),
    );
}
