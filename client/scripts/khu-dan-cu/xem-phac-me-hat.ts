/* global console */
/**
 * Vẽ bản phác Mê Hạt Hoang: `npx tsx client/scripts/khu-dan-cu/xem-phac-me-hat.ts <thư mục ra>`. Ra `toan.png` (cả bản đồ, 2048 px ngang)
 * và `khung-<số>.png` (khung nhìn 1366 x 768 đúng độ phóng của máy tính). Nền bằng bộ vẽ nền của game, đồ cảnh là hình của vùng, chưa có ánh sáng và thời tiết.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { T, TILE } from "@tien-gioi/shared";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import { CO_CAO, HINH as RAI, SO_MAU } from "../canh-quan/vung/me-hat-hoang-rai.mjs";
import { HINH } from "../canh-quan/vung/me-hat-hoang.mjs";
import {
  damHat,
  DO,
  H,
  loaiCay,
  luoi,
  luoiChan,
  ME_HAT_RONG,
  oHat,
  vungDoc,
  W,
} from "./phac-me-hat-rong";
import { MAU_ME_HAT } from "./phac-nen-me-hat";
import { buocTuTram } from "./phac-rong";
import { khungNhin } from "./phoi-canh";
import { veNen } from "./ve-nen-giao";

type Loai = { dang: number; tam?: number[]; ve(m: number, d: number): { s: Surface } };
const ra = process.argv[2] ?? "/var/tmp/me-hat";
mkdirSync(ra, { recursive: true });
const g = luoi();
const buoc = buocTuTram(ME_HAT_RONG, luoiChan(g));
for (const [ten, [x, y]] of [...ME_HAT_RONG.khu, ...ME_HAT_RONG.dichChuyen]) console.log(ten, buoc[Math.floor(y) * W + Math.floor(x)]); // prettier-ignore

const anh = veNen(g, W, H, 20350107, MAU_ME_HAT as Parameters<typeof veNen>[4]);
const ds: { s: Surface; x: number; y: number; z: number }[] = [];
const kho = new Map<string, Surface>();
const dat = (s: Surface, tam: number, px: number, py: number, z = py) =>
  ds.push({ s, x: Math.round(px - tam * 2), y: Math.round(py - s.h), z });
/** Loài rải: màu, dáng bốc theo ô. */
const rai = (ten: string, x: number, y: number, rong = 1, cao = 1, nen = false, da = false) => {
  const h = (RAI as Record<string, Loai>)[ten]!;
  const m = Math.floor(bam(x, y, 45) * ((SO_MAU as Record<string, number>)[ten] ?? 1));
  const d = Math.floor(bam(x, y, 42) * h.dang);
  const khoa = `${ten}${m}${d}`;
  if (!kho.has(khoa)) kho.set(khoa, h.ve(m, d).s.scale(2) as Surface);
  const s = kho.get(khoa)!;
  const lech = (k: number) => (bam(x, y, k) - 0.5) * (nen ? 28 : da ? 26 : 12);
  const py = (y + cao) * TILE + lech(44);
  dat(s, s.w / 4, (x + rong / 2) * TILE + lech(43), py, nen ? y * TILE - 8 : py);
};
/** Hình nằm bẹp trên đất, không chặn. */
const decal = (ten: string, x: number, y: number) => {
  const s = (HINH as unknown as Record<string, Loai>)[ten]!.ve(0, x & 1).s.scale(2) as Surface;
  dat(s, s.w / 4, (x + 0.5) * TILE, (y + 1) * TILE, -1);
};
const xong = new Uint8Array(W * H);
const khoi = (x: number, y: number, a: number, b: number, loai: T) => {
  if (x + a > W || y + b > H) return false;
  for (let q = 0; q < b; q++) for (let p = 0; p < a; p++) if (g[(y + q) * W + x + p] !== loai || xong[(y + q) * W + x + p]) return false; // prettier-ignore
  for (let q = 0; q < b; q++) for (let p = 0; p < a; p++) xong[(y + q) * W + x + p] = 1;
  return true;
};
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (xong[y * W + x]) continue;
    const t = g[y * W + x];
    const r = bam(x, y, 41);
    const quanh = (loai: T) => [1, -1, W, -W].some((k) => g[y * W + x + k] === loai);
    if (t === T.Tree) {
      const l = loaiCay(x, y);
      if (l.length > 3 && r < 0.6 && khoi(x, y, 2, 2, T.Tree))
        rai(r < 0.3 ? "huyet_long" : "cay_binh", x, y, 2, 2); // prettier-ignore
      else rai(l[Math.floor(bam(x, y, 46) * l.length)]!, x, y);
    } else if (t === T.Rock) {
      const [ten, a, b] = r < 0.8 && khoi(x, y, 2, 2, T.Rock) ? ["da_to_ong", 2, 2] as const
        : r > 0.72 && khoi(x, y, 1, 2, T.Rock) ? ["tru_non", 1, 2] as const
        : r > 0.55 && khoi(x, y, 2, 1, T.Rock) ? ["phien_da", 2, 1] as const
        : [["da_son", "da_son", "da_gio", "cuoi_son"][Math.floor(bam(x, y, 49) * 4)]!, 1, 1] as const; // prettier-ignore
      // hở vài chỗ và lệch nhiều để bãi đá không thành hàng gạch
      if (a * b > 1 || bam(x, y, 48) > 0.3) rai(ten, x, y, a, b, false, true);
    } else if (t === T.TallGrass) {
      const s = (CO_CAO.ve(Math.floor(r * CO_CAO.so)).s as Surface).scale(2);
      dat(s, s.w / 4, (x + 0.5) * TILE + (bam(x, y, 43) - 0.5) * 26, (y + 1) * TILE + (bam(x, y, 44) - 0.5) * 20); // prettier-ignore
    } else if (t === T.Sand && quanh(T.Water) && y > 16) {
      if (r < 0.45) rai("say_bac", x, y);
    } else if (t === T.Grass && quanh(T.Rock) && r < 0.18) rai("dia_y", x, y, 1, 1, true);
    else if ((t === T.Grass || t === T.Stone) && oHat(x, y) && r < 0.05 + 0.2 * damHat(x, y)) {
      rai(r > 0.02 ? "dia_y" : "vo_hat_trung", x, y, 1, 1, true);
    } else if (t === T.Grass && r < 0.16) {
      const n = bam(x, y, 47);
      rai(n < 0.62 ? "co_kim" : n < 0.76 ? "ngai_bac" : n < 0.84 ? "hoa_cat" : n < 0.9 ? "vo_hat_trung" : n < 0.95 ? "co_lan" : "hoa_hong_cat", x, y, 1, 1, true); // prettier-ignore
    } else if (t === T.Grass && r > 0.992) decal("song_cat", x, y);
  }
const vung = vungDoc(g).map(([d, c]) => ["vung_doc", d, c] as const);
for (const [ten, d, [x, y]] of [...DO, ...vung]) {
  const h = (HINH as unknown as Record<string, Loai>)[ten]!;
  const s = h.ve(0, d).s;
  dat(s.scale(2) as Surface, h.tam?.[d] ?? s.w / 2, x * TILE, y * TILE, ten === "vung_doc" ? -1 : y * TILE); // prettier-ignore
}
ds.sort((a, b) => a.z - b.z);
for (const v of ds) anh.blit(v.s, v.x, v.y);
console.log("hình", ds.length);

// toàn cảnh: thu 3072 px còn 2048 px (ba điểm thành hai, trung bình theo diện tích)
const to = new Surface(W * 32 / 3, H * 32 / 3); // prettier-ignore
const k = anh.w / to.w;
for (let y = 0; y < to.h; y++)
  for (let x = 0; x < to.w; x++) {
    const c = [0, 0, 0];
    let tong = 0;
    for (let b = Math.floor(y * k); b < (y + 1) * k; b++)
      for (let a = Math.floor(x * k); a < (x + 1) * k; a++) {
        const w = (Math.min(b + 1, (y + 1) * k) - Math.max(b, y * k)) * (Math.min(a + 1, (x + 1) * k) - Math.max(a, x * k)); // prettier-ignore
        const i = (b * anh.w + a) * 4;
        tong += w;
        for (let j = 0; j < 3; j++) c[j]! += anh.data[i + j]! * w;
      }
    const m = c.map((v) => Math.round(v / tong));
    to.set(x, y, (m[0]! << 16) | (m[1]! << 8) | m[2]!);
  }
writeFileSync(path.join(ra, "toan.png"), to.toPNG());
const nguoi = composeFrame(SIZES.S, LOOKS.nam, "down", "idle", 0) as Surface;
const KHUNG = [[29, 64], [70, 60], [114, 32], [152, 76], [150, 138], [90, 126]] as const; // prettier-ignore
for (const [x, y] of KHUNG) anh.blit(nguoi, Math.round(x * TILE - 20), Math.round(y * TILE - 46));
for (const [i, [x, y]] of KHUNG.entries())
  writeFileSync(path.join(ra, `khung-${i + 1}.png`), khungNhin({ anh, X0: 0, Y0: 0 }, x, y, 1366, 768).toPNG()); // prettier-ignore
