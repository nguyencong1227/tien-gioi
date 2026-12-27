/* global Buffer, console, process */
// Hạt thời tiết (#2901): `--tu-lam [thư mục]` ghi thẻ TT-xx ra trang duyệt; `--game` ghi tờ hình nhúng `client/src/gfx/weather-art/weather-sheet.ts` (chunk nạp lười).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { HAT, O, THOI_TIET, veHat, veThe } from "./thoi-tiet.mjs";

export function ghiTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  const thuTu = Object.keys(manifest.ma);
  for (const [ma, v] of Object.entries(THOI_TIET)) {
    if (!thuTu.includes(ma)) {
      const truoc = thuTu.findLastIndex((m) => /^(NUOC|SV|TT)-/.test(m));
      thuTu.splice(truoc >= 0 ? truoc + 1 : thuTu.length, 0, ma);
    }
    const s = new Surface(v.w * v.so_khung, v.h);
    for (let k = 0; k < v.so_khung; k++) {
      const f = new Surface(v.w, v.h);
      veThe(f, v, k);
      for (let y = 0; y < v.h; y++)
        s.data.set(f.data.subarray(y * v.w * 4, (y + 1) * v.w * 4), (y * s.w + k * v.w) * 4);
    }
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), s.toPNG());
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
          dong_tac: [{ ten: "rơi", khung: v.so_khung, ms: v.ms, lap: true }],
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

/** Tệp TS nhúng: một hàng ô O x O, mỗi dáng một ô; khung `<hạt>-<số>`. */
export function tepGame() {
  const ds = Object.entries(HAT).flatMap(([ten, { mau, hinh }]) =>
    hinh.map((R, i) => ({ ten: `${ten}-${i}`, mau, R })),
  );
  const s = new Surface(O * ds.length, O);
  ds.forEach(({ mau, R }, i) => veHat(s, R, mau, i * O + (O >> 1), O >> 1));
  return `// TỆP SINH TỰ ĐỘNG: node client/scripts/thoi-tiet/gen-thoi-tiet.mjs --game (đừng sửa tay; \`weather-art.test.ts\` canh khớp nguồn).
export const WEATHER_CELL = ${O};
// prettier-ignore
export const WEATHER_FRAMES = ${JSON.stringify(ds.map((d) => d.ten)).replaceAll(",", ", ")} as const;

// prettier-ignore
export const WEATHER_PNG = "data:image/png;base64,${Buffer.from(s.toPNG()).toString("base64")}";
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const i = process.argv.indexOf("--tu-lam");
  if (process.argv.includes("--game"))
    fs.writeFileSync(
      fileURLToPath(new URL("../../src/gfx/weather-art/weather-sheet.ts", import.meta.url)),
      tepGame(),
    );
  else if (i >= 0)
    ghiTuLam(
      path.resolve(
        process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
      ),
    );
  else {
    console.error("Dùng: gen-thoi-tiet.mjs --tu-lam [thư mục] | --game");
    process.exit(2);
  }
}
