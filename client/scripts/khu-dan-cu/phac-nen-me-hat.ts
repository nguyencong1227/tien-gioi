/**
 * Ảnh phác NỀN ĐẤT Mê Hạt Hoang (#3669), dựng bằng đúng bộ vẽ nền của game (`GroundPainter`) với bảng màu thử, rồi đặt đồ cảnh KC-44 lên:
 *   npx tsx client/scripts/khu-dan-cu/phac-nen-me-hat.ts <tệp png ra> [rai]
 * Thêm `rai` thì dựng góc ốc đảo với các loài rải tự động (`me-hat-hoang-rai.mjs`), dưới là tờ hình.
 * Bảng màu để ở đây, CHƯA vào `GROUND_PALETTES`: bảng đó chỉ nhận vùng người dùng đã duyệt. Nối bản đồ thì chép `MAU_ME_HAT` sang.
 */
import { writeFileSync } from "node:fs";
import process from "node:process";
import type { GroundPalette } from "../../src/gfx/ground/ground-palette";
import { TILE, TILE_CODE as T } from "../../src/gfx/ground/ground-tile";
import { Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import { nhieu, toHinh, xepCanh } from "../canh-quan/phac-me-hat-hoang.mjs";
import { HINH as RAI, SO_MAU } from "../canh-quan/vung/me-hat-hoang-rai.mjs";
import { veNen } from "./ve-nen-giao";

/** Cát son ngả cam, đường buôn sẫm, sàn đá đỏ, nước giếng lục lam. Khác U Hồn Điện (cát vàng nhạt, đá vàng nâu). */
export const MAU_ME_HAT: GroundPalette = {
  ground: "cat",
  grass: { base: 0xd8a468, dark: 0xbc8450, light: 0xecc088, alt: 0xcc8c58, blade: 0x8c8458, tip: 0xc8c890, density: 0.025, lean: 0.35, specks: [] },
  dirt: { base: 0xb47c4c, dark: 0x8c5838, light: 0xcc9860 },
  sand: { base: 0xecc894, dark: 0xd0a46c, light: 0xf8e0b4 },
  stone: { base: 0xb4684a, dark: 0x703828, light: 0xd88c64 },
  water: { base: 0x3c8c90, shallow: 0x7cc0b0, deep: 0x205c6c, foam: 0xe0f4e4 },
  pebble: { base: 0xa8644a, dark: 0x6c3c30, light: 0xd89870 },
}; // prettier-ignore

const [W, H] = [35, 22];
/** Mã ô nền chính (`T.Grass` của `shared`; `TILE_CODE` chỉ chép các mã khác). */
const CAT = 0;

/** Lưới ô của cảnh phác: cát, đường buôn chạy chéo, sàn đá son, nền lát của thành cũ, hồ nhỏ. */
export function luoi(): Uint8Array {
  const g = new Uint8Array(W * H).fill(CAT);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dat = (c: number) => (g[y * W + x] = c);
      const da = nhieu(x, y * 1.2, 5, 21) + Math.max(0, 1 - Math.hypot((x - 27) / 8, (y - 5) / 5)) * 0.35; // prettier-ignore
      if (da > 0.74) dat(T.Stone);
      // nền lát còn sót quanh cổng và tháp, mẻ lỗ chỗ
      if (x > 3 && x < 18 && y > 5 && y < 9 && bam(x, y, 3) > 0.28) dat(T.Stone);
      const duong = 16.2 - x * 0.2 + Math.sin(x * 0.4) * 0.8;
      if (x < 26 && Math.abs(y - duong) < 1.1) dat(T.Dirt);
      const ho = Math.hypot((x - 17.5) / 3.4, (y - 19.2) / 1.7);
      if (ho < 1.5) dat(T.Sand);
      if (ho < 0.95) dat(T.Water);
    }
  return g;
}

export function canhNen(): Surface {
  const nen = veNen(luoi(), W, H, 11, MAU_ME_HAT as Parameters<typeof veNen>[4]);
  const s = new Surface(W * TILE, 680);
  s.blit(nen, 0, 0);
  return xepCanh(s, { bo: ["xuong_rong_cot@380", "cay_binh@296"] }) as Surface;
}

type Loai = { dang: number; ve(m: number, d: number): { s: Surface } };
const LOAI = RAI as Record<string, Loai>;
const SO = SO_MAU as Record<string, number>;
/** [loài, ô x, ô y]: góc ốc đảo giữa bãi đá, đặt tay cho dễ nhìn; trong game thì bộ rải tự đặt theo md. */
const OC_DAO: [string, number, number][] = [
  ["cha_la", 12, 6.4], ["cha_la", 13.4, 5.6], ["cha_la", 22.4, 6.2], ["cha_la", 23.6, 7.4], ["cha_la", 11, 11.6], ["cha_la", 24.4, 12.4],
  ["lieu_hong", 15.2, 5.4], ["lieu_hong", 20.4, 5.3], ["lieu_hong", 10.4, 9.2], ["lieu_hong", 24.8, 9.8], ["lieu_hong", 13, 14.2],
  ["say_bac", 14, 6.8], ["say_bac", 14.8, 6.4], ["say_bac", 19.4, 6.2], ["say_bac", 22.2, 7.4], ["say_bac", 12, 9.6], ["say_bac", 12.4, 11], ["say_bac", 22.6, 11.4], ["say_bac", 21.6, 12.4], ["say_bac", 15, 13.2], ["say_bac", 16.2, 13.5],
  ["huyet_long", 4.4, 6], ["huyet_long", 30.5, 15.6], ["cay_binh", 30.6, 5.4], ["cay_binh", 6, 18.4],
  ["xuong_rong_cot", 2, 10.4], ["xuong_rong_cot", 7.4, 9.4], ["xuong_rong_cot", 27.6, 4.6], ["xuong_rong_cot", 33, 9], ["xuong_rong_cot", 19, 19.4], ["xuong_rong_tai", 9.4, 15.4], ["xuong_rong_tai", 26.4, 15.2],
  ["gai_kho", 2.4, 14.6], ["gai_kho", 8.4, 4], ["gai_kho", 33.4, 12.6], ["gai_kho", 24, 19.6],
  ["da_to_ong", 28.4, 9.4], ["da_son", 29.8, 10], ["da_gio", 27.2, 10.2], ["phien_da", 31, 10.6], ["tru_non", 30.4, 8.6], ["cuoi_son", 26.8, 8.8], ["da_to_ong", 5, 13.6], ["da_son", 6.4, 14], ["cuoi_son", 3.6, 14.2], ["tru_non", 7.4, 13.2], ["phien_da", 14, 18.6], ["da_gio", 15.6, 19], ["da_son", 21, 2.6], ["tru_non", 17, 2.8], ["da_son", 10.6, 2],
  ["dia_y", 29.2, 10.6], ["dia_y", 5.8, 14.6], ["vo_hat_trung", 27.8, 11.6], ["vo_hat_trung", 4, 15.8], ["co_lan", 9.6, 18], ["co_lan", 32.4, 18.6],
  ["hoa_cat", 9, 11.2], ["hoa_cat", 26, 11.8], ["hoa_cat", 17.4, 16.6], ["hoa_cat", 11.4, 4.2], ["ngai_bac", 8.4, 7], ["ngai_bac", 20.6, 16.4], ["ngai_bac", 28, 17], ["hoa_hong_cat", 23, 16], ["hoa_hong_cat", 1.6, 7.4],
]; // prettier-ignore

export function canhRai(): Surface {
  const g = new Uint8Array(W * H).fill(CAT);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const ho = Math.hypot((x - 17.3) / 5.6, (y - 9.4) / 3.8) + (nhieu(x, y, 4, 3) - 0.5) * 0.3;
      if (nhieu(x, y * 1.2, 5, 77) > 0.72) g[y * W + x] = T.Stone;
      if (ho < 1.35) g[y * W + x] = T.Sand;
      if (ho < 0.85) g[y * W + x] = T.Water;
    }
  const s = new Surface(W * TILE, 680);
  s.blit(veNen(g, W, H, 5, MAU_ME_HAT as Parameters<typeof veNen>[4]), 0, 0);
  // cỏ kim rải thưa trên cát
  const co: typeof OC_DAO = [];
  for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) if (g[y * W + x] === CAT && bam(x, y, 14) > 0.84) co.push(["co_kim", x + bam(x, y, 15), y + 0.6]); // prettier-ignore
  const them = [...OC_DAO, ...co].map(([ten, x, y], i) => {
    const h = LOAI[ten]!;
    const m = Math.floor(bam(i, 8) * (SO[ten] ?? 1));
    return [h.ve(m, Math.floor(bam(i, 9) * h.dang)).s, x * 16, y * 16];
  });
  return xepCanh(s, { them, dat: [], nguoi: [[250, 226, "nam", "up"], [292, 234, "nu", "down"]] }) as Surface; // prettier-ignore
}

if (process.argv[1]?.endsWith("phac-nen-me-hat.ts")) {
  const [, , ra, rai] = process.argv;
  if (!ra) throw new Error("thiếu tệp ra");
  if (rai) {
    const phang = Object.fromEntries(Object.entries(LOAI).map(([t, h]) => [t, { dang: h.dang * (SO[t] ?? 1), ve: (_m: number, d: number) => h.ve(Math.floor(d / h.dang), d % h.dang) }])); // prettier-ignore
    const [a, b] = [canhRai(), toHinh(phang, 560, 0xd8a468) as Surface];
    const to = new Surface(a.w, a.h + b.h + 8);
    to.fill(0x1c1a24);
    to.blit(a, 0, 0);
    to.blit(b, 0, a.h + 8);
    writeFileSync(ra, to.toPNG());
  } else writeFileSync(ra, canhNen().toPNG());
}
