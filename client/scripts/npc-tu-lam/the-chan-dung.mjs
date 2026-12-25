// Thẻ CD-01..27 (chân dung hộp thoại NPC) ở trang duyệt. `node client/scripts/npc-tu-lam/the-chan-dung.mjs [thư mục tu-lam] [thư mục ảnh xem]`.
// Hình CHỈ vào game sau khi người dùng tick: gói `atlas-chan_dung_xianxia` không bị đụng tới, ở đây chỉ chép ảnh đang dùng sang cột "đang dùng".
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { CO } from "./chan-dung-khung.mjs";
import { CHAN_DUNG_2 } from "./chan-dung-2.mjs";
import { CHAN_DUNG_3 } from "./chan-dung-3.mjs";
import { CHAN_DUNG_4 } from "./chan-dung-4.mjs";
import { CHAN_DUNG } from "./chan-dung.mjs";

export const CD_NGAY = "2026-12-25";
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

export const TAT_CA = [...CHAN_DUNG, ...CHAN_DUNG_2, ...CHAN_DUNG_3, ...CHAN_DUNG_4];

export function writeChanDung(dir, ds = TAT_CA) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const c of ds) {
    fs.mkdirSync(path.join(dir, c.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, c.ma, "T.png"), c.ve().toPNG());
    // từ lô hai: chưa có chân dung nào trong game: không có cột "đang dùng"
    if (c.cu)
      fs.copyFileSync(
        repo(`client/public/packs/atlas-chan_dung_xianxia/${c.cu}.png`),
        path.join(dir, c.ma, "hien-tai.png"),
      );
    manifest.ma[c.ma] = {
      doi_tuong: `Chân dung hộp thoại: ${c.ten}`,
      nhom: "NPC",
      ...(c.cu && {
        hien_tai: {
          anh: `${c.ma}/hien-tai.png`,
          chu_thich: "đang dùng ở hộp thoại (Xianxia Pixel Pack, CC0)",
        },
      }),
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${c.ma}/T.png`,
          chu_thich: c.chu_thich,
          co_goc: [CO, CO],
          so_khung: 1,
          ngay: CD_NGAY,
        },
      ],
    };
  }
  // `co_goc` viết trên một dòng như Prettier
  fs.writeFileSync(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}

/** Tờ xem x3 trên nền sẫm của hộp thoại, mỗi lô một tờ. */
export function writeChanDungAnh(dir) {
  const cot = 4;
  const o = CO + 8;
  fs.mkdirSync(dir, { recursive: true });
  for (const [ten, ds] of [
    ["CD-chan-dung.png", CHAN_DUNG],
    ["CD-chan-dung-2.png", CHAN_DUNG_2],
    ["CD-chan-dung-3.png", CHAN_DUNG_3],
    ["CD-chan-dung-4.png", CHAN_DUNG_4],
  ]) {
    const to = new Surface(cot * o, 2 * o).fill(0x2a2a36);
    ds.forEach((c, i) => to.blit(c.ve(), (i % cot) * o + 4, Math.floor(i / cot) * o + 4));
    fs.writeFileSync(path.join(dir, ten), to.scale(3).toPNG());
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeChanDung(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeChanDungAnh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
