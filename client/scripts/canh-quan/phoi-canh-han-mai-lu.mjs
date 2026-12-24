// Phối cảnh vùng ẩn "Hàn Mai Lư" để người dùng xem trước (#2655): ghép hình của `vung/han-mai-lu.mjs` theo tay, KHÔNG phải bản đồ trong game.
// Chạy: node client/scripts/canh-quan/phoi-canh-han-mai-lu.mjs <tệp.png>
import { writeFileSync } from "node:fs";
import process from "node:process";
import { bam, tron, Tranh } from "./net.mjs";
import { HINH } from "./vung/han-mai-lu.mjs";

const W = 416;
const H = 480;
/** Mép dưới của thạch thất: trên là phần nguy hiểm, dưới là khu an toàn quanh lư. */
const RANH = 232;
const CUA_X = 208;

/** Lối mòn từ mép dưới, qua sân lư tới cửa thất. */
const loi = (y) => CUA_X + Math.sin((y - RANH) / 44) * 26 * Math.min(1, (y - RANH) / 60);

function nen(v) {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const song = Math.sin(x * 0.045 + Math.sin(y * 0.06) * 1.8) + Math.sin(y * 0.09 + x * 0.02);
      const h = bam(x >> 1, y >> 1, 5);
      if (y < RANH) {
        // sàn băng: tấm lớn nứt, sáng dần về giữa phòng
        const d = Math.hypot((x - CUA_X) / 190, (y - 130) / 120);
        const [ux, uy] = [x + Math.sin(y * 0.11) * 5, y + Math.sin(x * 0.09) * 4];
        const nut =
          Math.abs((ux + uy * 0.6) % 46) < 0.9 || Math.abs((uy - ux * 0.35 + 400) % 38) < 0.9;
        let c = tron(0x7cb4d8, 0x2c5484, Math.min(1, Math.floor(d * 6) / 6));
        if (song > 1.2) c = tron(c, 0xd0ecf8, 0.18);
        v.px(x, y, nut ? tron(c, 0xe4f6fc, 0.35) : c);
      } else {
        // lối chính + nhánh rẽ vào hiên lư
        const re =
          y > 366 && x < loi(y) && x > 110 ? Math.abs(y - 376 - Math.sin(x * 0.05) * 3) + 4 : 99;
        const dl = Math.min(Math.abs(x - loi(y)), re) + (h - 0.5) * 5;
        let c = song > 1.1 ? 0xf6fafd : song < -1.1 ? 0xd6e3f0 : 0xe6eff8;
        if (h > 0.97) c = 0xffffff;
        if (dl < 11) c = bam(x >> 2, y >> 1, 9) > 0.7 ? 0xb4c0ce : 0xc4d0dd;
        else if (dl < 13) c = 0xcfdbe8;
        v.px(x, y, c);
      }
    }
}

/** [slug, màu, dáng, x giữa chân, y chân, lật] */
const dat = [
  ["dai_truyen_thua", 0, 0, 208, 84],
  ["tru_tran", 0, 0, 136, 104],
  ["tru_tran", 0, 0, 280, 104],
  ["tru_tran", 0, 0, 120, 160],
  ["tru_tran", 0, 1, 296, 160],
  ["tru_tran", 0, 0, 160, 196],
  ["tru_tran", 0, 0, 256, 196],
  ["cum_bang", 0, 0, 58, 98],
  ["cum_bang", 0, 3, 92, 142],
  ["cum_bang", 0, 1, 352, 100],
  ["cum_bang", 0, 3, 330, 186],
  ["cum_bang", 0, 2, 374, 150],
  ["cum_bang", 0, 2, 52, 178],
  ["vat_dong_bang", 0, 0, 98, 206],
  ["vat_dong_bang", 0, 1, 366, 210],
  ["co_suong", 1, 2, 72, 122],
  ["co_suong", 1, 1, 318, 128],
  ["co_suong", 1, 0, 232, 206],
  ["cua_that", 0, 0, CUA_X, 252],
  ["vat_dong_bang", 0, 0, 154, 276],
  ["cum_bang", 0, 2, 262, 270],
  ["den_da", 0, 1, 176, 290],
  ["den_da", 0, 1, 248, 296],
  ["den_da", 0, 0, 166, 366],
  ["den_da", 0, 0, 236, 440],
  ["lu_tranh", 0, 0, 116, 370],
  ["mai_co", 0, 0, 52, 372],
  ["mai_co", 0, 1, 292, 372],
  ["mai_co", 1, 2, 352, 330],
  ["mai_co", 0, 2, 72, 454],
  ["mai_co", 1, 0, 380, 440],
  ["ban_dan", 0, 0, 274, 392],
  ["rao_tre", 0, 0, 36, 414],
  ["rao_tre", 0, 0, 68, 414],
  ["rao_tre", 0, 0, 100, 414],
  ["rao_tre", 0, 1, 132, 414],
  ["rao_tre", 0, 0, 282, 424],
  ["rao_tre", 0, 1, 314, 424],
  ["da_doi_tuyet", 0, 0, 322, 288],
  ["da_doi_tuyet", 0, 1, 76, 292],
  ["da_doi_tuyet", 0, 2, 158, 462],
  ["da_doi_tuyet", 0, 0, 300, 472],
  ["co_suong", 0, 1, 172, 404],
  ["co_suong", 0, 2, 246, 350],
  ["co_suong", 0, 0, 330, 396],
  ["co_suong", 0, 1, 128, 440],
  ["co_suong", 0, 2, 270, 452],
  ["co_suong", 0, 0, 180, 336],
];
// tùng khép hai bên khu an toàn
for (let i = 0; i < 9; i++)
  for (const h of [0, 1]) {
    const y = 286 + i * 25 + Math.round(bam(i, h, 11) * 8);
    const x = 8 + bam(i, h, 13) * 16;
    dat.push(["tung_ganh_tuyet", 0, Math.floor(bam(i, h, 15) * 3), h ? W - x : x, y]);
  }
// vách băng khép phòng: lưng phòng một hàng, hai bên, và hàng chắn hai phía cửa
for (let i = 0; i < 13; i++) {
  dat.push(["vach_bang", 0, i % 3, 16 + i * 32, 46]);
  if (i !== 6) dat.push(["vach_bang", 0, (i + 1) % 3, 16 + i * 32, 246]);
}
for (let i = 0; i < 5; i++)
  for (const x of [4, W - 4])
    dat.push(["vach_bang", 0, (i * 2 + (x > 9 ? 1 : 0)) % 3, x, 84 + i * 32]);

export function phoiCanh() {
  const v = new Tranh(W, H);
  nen(v);
  const san = HINH.tran_do.ve(0, 1);
  const len = (t, x0, y0) => {
    for (let y = 0; y < t.h; y++)
      for (let x = 0; x < t.w; x++) if (t.dac(x, y)) v.px(x0 + x, y0 + y, t.mau(x, y));
  };
  len(san, CUA_X - 48, 104);
  dat.sort((a, b) => a[4] - b[4]);
  // bóng đổ trước, để không bóng nào đè lên hình
  for (const [slug, m, d, x, y] of dat) {
    const t = HINH[slug].ve(m, d);
    const rx = t.w * 0.46;
    for (let j = -4; j <= 4; j++)
      for (let i = -rx; i <= rx; i++)
        if (
          (i / rx) ** 2 + (j / 4) ** 2 < 1 &&
          y + j < H &&
          y + j >= 0 &&
          x + i + 3 >= 0 &&
          x + i + 3 < W
        ) {
          const [a, b] = [Math.round(x + i + 3), y + j - 1];
          if (b >= 0 && a < W) v.px(a, b, tron(v.mau(a, b), 0x24406c, 0.16));
        }
  }
  for (const [slug, m, d, x, y] of dat) {
    const t = HINH[slug].ve(m, d);
    len(t, Math.round(x - t.w / 2), y - t.h);
  }
  return v;
}

if (process.argv[2]) writeFileSync(process.argv[2], phoiCanh().s.toPNG());
