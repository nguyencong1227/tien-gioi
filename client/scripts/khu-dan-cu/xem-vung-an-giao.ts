/**
 * Vẽ bản phác vùng ẩn Hàn Giao Lĩnh (#3426): `npx tsx client/scripts/khu-dan-cu/xem-vung-an-giao.ts <thư mục ra>`.
 * Ra `an-nen.png` (cả bản đồ, đúng cỡ trong game) và `an-<chỗ>.png` (khung nhìn máy tính). Bảng màu nền là bản thử, chưa có trong game.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { BLOCKING, T, TILE } from "@tien-gioi/shared";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import * as D from "./do-giao.mjs";
import * as V from "./do-vuc.mjs";
import * as P from "./phac-vung-an-giao";
import { khungNhin } from "./phoi-canh";
import { hinhLoai, MAU, veNen } from "./ve-nen-giao";

const ra = process.argv[2] ?? "/var/tmp/han-giao";
mkdirSync(ra, { recursive: true });
const { W, H } = P;
const g = P.luoi();
const o = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? T.Rock : g[y * W + x]!);
const da = (x: number, y: number) => o(x, y) === T.Rock;

// cùng tông đá mộ và băng của bản đồ ngoài, tối hơn hẳn vì ở dưới vực
const MAU_VUC = {
  ...MAU,
  grass: { ...MAU.grass, base: 0x55687a, dark: 0x3f5063, light: 0x7890a0, alt: 0x647a8b, blade: 0x3c5163, tip: 0x8fb0bd, density: 0.12 },
  sand: { base: 0x7f99a8, dark: 0x5e7788, light: 0xa9c3ce },
  stone: { base: 0x4b586b, dark: 0x2b3446, light: 0x6b7b90 },
  water: { base: 0x1f5674, shallow: 0x3f8fae, deep: 0x0d2a42, foam: 0xa8e4ee },
}; // prettier-ignore
const anh = veNen(g, W, H, 20350002, MAU_VUC);

const ds: { s: Surface; x: number; y: number; z: number }[] = [];
const dat = (s: Surface, px: number, py: number, z = py) =>
  ds.push({ s: s.scale(2), x: Math.round(px - s.w), y: Math.round(py - s.h * 2), z });
/** Khoảng cách (ô) tới chỗ không phải đá gần nhất, tối đa 5. */
const sau = (x: number, y: number, a = 1, b = 1) => {
  for (let r = 1; r < 5; r++)
    for (let q = y - r; q < y + b + r; q++)
      for (let p = x - r; p < x + a + r; p++) if (!da(p, q)) return r;
  return 5;
};
/** Độ sáng theo khoảng cách: khối đá tối dần vào trong để mắt nhìn vào lối đi. */
const SANG = [1, 0.92, 0.66, 0.42, 0.26, 0.17];
const toi = (s: Surface, k: number) => {
  const t = new Surface(s.w, s.h);
  for (let i = 0; i < s.data.length; i += 4) {
    t.data[i] = s.data[i]! * k * 0.92;
    t.data[i + 1] = s.data[i + 1]! * k * 0.96;
    t.data[i + 2] = s.data[i + 2]! * Math.min(1, k * 1.08);
    t.data[i + 3] = s.data[i + 3]!;
  }
  return t;
};
// nền dưới đá tối dần liền mạch (nội suy giữa tâm các ô), kẻo thấy rõ từng ô vuông
const nenSang = new Float32Array(W * H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) nenSang[y * W + x] = da(x, y) ? SANG[sau(x, y)]! * 0.6 : 1;
const lay = (x: number, y: number) =>
  nenSang[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))]!;
for (let y = 0; y < anh.h; y++)
  for (let x = 0; x < anh.w; x++) {
    const [u, v] = [(x + 0.5) / TILE - 0.5, (y + 0.5) / TILE - 0.5];
    const [a, b] = [Math.floor(u), Math.floor(v)];
    const [p, q] = [u - a, v - b];
    const k = (lay(a, b) * (1 - p) + lay(a + 1, b) * p) * (1 - q) + (lay(a, b + 1) * (1 - p) + lay(a + 1, b + 1) * p) * q; // prettier-ignore
    const i = (y * anh.w + x) * 4;
    for (let j = 0; j < 3; j++) anh.data[i + j] = anh.data[i + j]! * k;
  }
const lech = (x: number, y: number, k: number) => (bam(x, y, k) - 0.5) * 14;
const xong = new Set<number>();
const khoi = (x: number, y: number, a: number, b: number) => {
  for (let q = 0; q < b; q++)
    for (let p = 0; p < a; p++)
      if (x + p >= W || y + q >= H || !da(x + p, y + q) || xong.has((y + q) * W + x + p))
        return false;
  return true;
};
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const t = o(x, y);
    const r = bam(x, y, 41);
    if (t === T.Rock) {
      if (xong.has(y * W + x) || sau(x, y) > 4) continue; // sâu quá thì chỉ còn bóng tối
      const [ten, a, b] = (
        [
          ["da_tang_vay", 2, 2],
          ["tru_bang", 1, 2],
          ["da_dai_vay", 2, 1],
          ["da_vay", 1, 1],
        ] as const
      ).find(
        ([n, p, q]) =>
          (n === "tru_bang" ? r > 0.7 : n !== "da_tang_vay" || r < 0.75) && khoi(x, y, p, q),
      )!;
      for (let q = 0; q < b; q++) for (let p = 0; p < a; p++) xong.add((y + q) * W + x + p);
      const s = hinhLoai(ten === "da_vay" && r < 0.5 ? "da_vay_lam" : ten, x, y);
      dat(
        toi(s, SANG[sau(x, y, a, b)]!),
        (x + a / 2) * TILE + lech(x, y, 43) * 1.8,
        (y + b) * TILE + lech(x, y, 44) * 1.4 - 3,
      );
      continue;
    }
    if (P.chanO(g, x, y) || BLOCKING.has(t)) continue;
    const canhDa = da(x, y - 1) || da(x - 1, y) || da(x + 1, y);
    const [px, py] = [(x + 0.5) * TILE + lech(x, y, 43), (y + 1) * TILE + lech(x, y, 44)];
    if (canhDa && r < 0.4) dat(hinhLoai(r < 0.2 ? "reu_bang" : "bang_vun", x, y), px, py, y * TILE);
    else if (t === T.Grass && r < 0.1)
      dat(hinhLoai(["hoa_muoi", "vay_giao_rung", "vo_oc_xuong_ca", "bang_vun"][Math.floor(bam(x, y, 47) * 4)]!, x, y), px, py, y * TILE); // prettier-ignore
    else if (t === T.Stone && r < 0.05 && y < 16)
      dat(hinhLoai("vay_giao_rung", x, y), px, py, y * TILE);
  }
dat(D.cauXuong(15).s, 24.5 * TILE, 37.5 * TILE, -1);
const ve = { ...D, ...V } as unknown as Record<string, (...p: unknown[]) => { s: Surface }>;
for (const [ten, [x, y], p] of P.DO) dat(ve[ten]!(...p).s, x * TILE, y * TILE);
ds.sort((a, b) => a.z - b.z);

// khung nhìn máy tính, một nhân vật đứng giữa cho thấy cỡ (xếp lớp đúng theo chân như trong game)
const nguoi = composeFrame(SIZES.S, LOOKS.nam, "up", "idle", 0) as Surface;
for (const [ten, x, y] of [
  ["tram", 24.5, 46.5],
  ["cau", 24.5, 32.5],
  ["cua", 24.5, 21.6],
  ["that", 24.5, 10.6],
] as const) {
  const giu = new Surface(anh.w, anh.h);
  giu.data.set(anh.data);
  const co = [...ds, { s: nguoi, x: Math.round(x * TILE - 20), y: Math.round(y * TILE - 46), z: y * TILE }]; // prettier-ignore
  for (const v of co.sort((a, b) => a.z - b.z)) giu.blit(v.s, v.x, v.y);
  writeFileSync(path.join(ra, `an-${ten}.png`), khungNhin({ anh: giu, X0: 0, Y0: 0 }, x, y, 1366, 768).toPNG()); // prettier-ignore
}
for (const v of ds) anh.blit(v.s, v.x, v.y);
writeFileSync(path.join(ra, "an-nen.png"), anh.toPNG());
