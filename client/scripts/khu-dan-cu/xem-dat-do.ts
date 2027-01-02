/**
 * Khung nhìn bản phác Hắc Phong / Âm Sương / Hồ Lâm Hải / Ma Xà Hoang mở rộng có đồ cảnh riêng đặt đúng chỗ (KC-58, KC-59, KC-67, KC-68): `npx tsx client/scripts/khu-dan-cu/xem-dat-do.ts <hac_phong|am_suong|ho_lam_hai|ma_xa_hoang> <thư mục ra>`.
 * Ra `<id>-<số>.png` 1366 x 768, đúng độ phóng trên máy tính. Nền bằng bộ vẽ nền của game, cây cỏ là hình đang dùng của vùng; chưa có quái, ánh sáng, thời tiết.
 * Thêm tham số `toan`: ra 35 mảnh `<id>-t-<x>-<y>.png` (40 x 26 ô, gốc tính theo ô) phủ cả bản đồ để ghép toàn cảnh; nhà và cảnh của phần cũ không có trong mảnh.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { T, TILE } from "@tien-gioi/shared";
import { GroundPainter } from "../../src/gfx/ground/ground-paint";
import { GROUND_PALETTES } from "../../src/gfx/ground/ground-palette";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import { veBanDo } from "../canh-quan/to-canh-quan.mjs";
import { LOAI, xepDo } from "./dat-do-rong";
import { AM_SUONG_RONG } from "./phac-am-suong-rong";
import { HAC_PHONG_RONG } from "./phac-hac-phong-rong";
import type { Diem } from "./phac-han-giao";
import { HO_LAM_HAI_RONG } from "./phac-ho-lam-hai-rong";
import { MA_XA_HOANG_RONG } from "./phac-ma-xa-hoang-rong";
import { luoi } from "./phac-rong";
import { khungNhin } from "./phoi-canh";

const NHIN: Record<string, readonly Diem[]> = {
  hac_phong: [[161, 16], [158, 51], [161, 133], [93, 140], [34, 135], [158, 69]],
  ho_lam_hai: [[161, 21], [167, 76], [167, 146], [96, 146], [32, 141], [96, 155]],
  ma_xa_hoang: [[170, 27], [166, 81], [165, 138], [90, 142], [31, 142], [100, 153]],
  am_suong: [[166, 12], [166, 67], [173, 129], [107, 151], [43, 141], [172, 32]],
}; // prettier-ignore
const p = [HAC_PHONG_RONG, AM_SUONG_RONG, HO_LAM_HAI_RONG, MA_XA_HOANG_RONG].find(
  (b) => b.id === process.argv[2],
)!;
const ra = process.argv[3] ?? "/var/tmp/dat-do";
mkdirSync(ra, { recursive: true });
const [W, H] = p.moi;
const g = luoi(p);
const { do: dsDo, chan, don } = xepDo(p, g);
const gp = new GroundPainter(g, W, H, 20350107, GROUND_PALETTES[p.id]!);
const to = veBanDo(p.id) as { kind: string; surf: Surface }[];
const loc = (r: RegExp, kc: (s: Surface) => boolean = () => true) => to.filter((e) => r.test(e.kind) && kc(e.surf)).map((e) => e.surf); // prettier-ignore
const CAY = loc(/\.cay\./, (s) => s.w <= 40);
const DA_LON = loc(/canh\.da_/, (s) => s.w === 32 && s.h === 32);
const DA_NHO = loc(/canh\.da_/, (s) => s.w === 16 && s.h === 16);
const CO_CAO = loc(/o_co_cao/);
const CO = loc(/\.tham\.(?!o_co_cao)(?!.*(sen|cat|reu|lau|nuoc|beo|say|lau_so))/);
const VEN = loc(/\.tham\..*(lau_tro|say_nuoc|lau_long_cao|lau_so)/);
const DO = dsDo.map(([ten, hat, [x, y]]) => ({ s: (LOAI[ten].ve(hat) as unknown as { s: Surface }).s.scale(2) as Surface, x, y, nuoc: LOAI[ten].nen === "nuoc" })); // prettier-ignore
/** Ô đá nằm dưới thân rắn cuộn: hình đã che, không vẽ đá cuội. */
const phu = (x: number, y: number) => p.id === "ma_xa_hoang" && Math.hypot(x - 97, y - 145) < 23 && dsDo.some(([t]) => t === "khuc_cuon") && g[y * W + x] === T.Rock; // prettier-ignore
const nguoi = composeFrame(SIZES.S, LOOKS.nam, "down", "idle", 0) as Surface;

const R = 24; // nửa bề ngang mảnh vẽ (ô), đủ trùm khung 1366 x 768
/** Vẽ mảnh 48 x 32 ô có góc tây bắc ở (X0, Y0); `dung` = nơi muốn đặt người so cỡ. */
function ve(X0: number, Y0: number, dung?: Diem): Surface {
  const anh = new Surface(R * 2 * TILE, 32 * TILE);
  const M = 256;
  const buf = new Uint8ClampedArray(M * M * 4);
  for (let y = 0; y < anh.h; y += M)
    for (let x = 0; x < anh.w; x += M) {
      gp.paint(X0 * TILE + x, Y0 * TILE + y, M, buf);
      for (let b = 0; b < M; b++) anh.data.set(buf.subarray(b * M * 4, (b + 1) * M * 4), ((y + b) * anh.w + x) * 4); // prettier-ignore
    }
  const ds: { s: Surface; x: number; y: number; z: number }[] = [];
  const bong = (px: number, py: number, rx: number, ry: number) => {
    for (let b = -ry; b <= ry; b++)
      for (let a = -rx; a <= rx; a++) {
        const [x, y] = [Math.round(px) + a, Math.round(py) + b];
        if (!anh.inside(x, y) || (a / rx) ** 2 + (b / ry) ** 2 >= 1) continue;
        const i = (y * anh.w + x) * 4;
        for (let c = 0; c < 3; c++) anh.data[i + c] = anh.data[i + c]! * 0.72;
      }
  };
  const dat = (s: Surface, px: number, py: number, z = py) =>
    ds.push({ s, x: Math.round(px - s.w / 2), y: Math.round(py - s.h), z });
  const chon = (l: Surface[], x: number, y: number, k: number) => l[Math.floor(bam(x, y, k) * l.length)]!.scale(2) as Surface; // prettier-ignore
  const xong = new Set<number>();
  for (let y = Math.max(0, Y0 - 1); y < Math.min(H - 1, Y0 + 34); y++)
    for (let x = X0; x < X0 + R * 2; x++) {
      const i = y * W + x;
      const t = g[i] === T.Tree && don[i] ? T.Grass : g[i]; // quanh đồ cảnh không để cây
      if (chan[i] || xong.has(i)) continue;
      const lx = (x - X0 + 0.5) * TILE + (bam(x, y, 21) - 0.5) * 16;
      const ly = (y - Y0 + 1) * TILE + (bam(x, y, 22) - 0.5) * 14;
      if (t === T.Tree) {
        bong(lx, ly - 3, 20, 8);
        dat(chon(CAY, x, y, 5), lx, ly);
      } else if (t === T.Rock) {
        if (phu(x, y)) continue;
        const o = [0, 1, W, W + 1].map((d) => i + d);
        if (
          x + 1 < W &&
          o.every((k) => g[k] === T.Rock && !chan[k] && !xong.has(k)) &&
          bam(x, y, 9) < 0.8
        ) {
          for (const k of o) xong.add(k);
          dat(chon(DA_LON, x, y, 6), lx + TILE / 2, ly + TILE);
        } else dat(chon(DA_NHO, x, y, 6), lx, ly);
      } else if (t === T.TallGrass) dat(chon(CO_CAO, x, y, 7), lx, ly);
      else if (
        t === T.Sand &&
        [1, -1, W, -W].some((d) => g[i + d] === T.Water) &&
        bam(x, y, 8) < 0.2
      )
        dat(chon(VEN, x, y, 7), lx, ly);
      else if (t === T.Grass && bam(x, y, 8) < 0.2) dat(chon(CO, x, y, 7), lx, ly, ly - 10);
    }
  for (const d of DO) {
    const [px, py] = [(d.x - X0) * TILE, (d.y - Y0) * TILE];
    if (px < -200 || px > anh.w + 200 || py < -40 || py > anh.h + 300) continue;
    if (!d.nuoc) bong(px + 4, py - 4, Math.round(d.s.w * 0.42), 8);
    dat(d.s, px, py);
  }
  // người đứng ở ô trống gần chỗ muốn nhất
  if (dung) {
    const [cx, cy] = dung;
    const trong = [...Array(441).keys()].map((i) => [cx - 10 + (i % 21), cy - 10 + Math.floor(i / 21)] as const)
    .filter(([x, y]) => [0, 1, 2].every((k) => !chan[(y + k) * W + x] && !chan[(y + k) * W + x + 1] && !chan[(y + k) * W + x - 1]) && [T.Grass, T.Dirt, T.Stone, T.Sand].includes(g[y * W + x]!))
    .sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy))[0]!; // prettier-ignore
    dat(nguoi, (trong[0] + 0.5 - X0) * TILE, (trong[1] + 1 - Y0) * TILE);
  }
  ds.sort((a, b) => a.z - b.z);
  for (const d of ds) anh.blit(d.s, d.x, d.y);
  return anh;
}

const kep = (v: number, tran: number) => Math.max(0, Math.min(tran, v));
if (process.argv[4] === "toan") {
  for (let y = 0; y < H; y += 26)
    for (let x = 0; x < W; x += 40) {
      // vẽ thừa quanh mảnh rồi cắt, để hình đứng ở mép không bị cụt
      const [X0, Y0] = [kep(x - 4, W - R * 2), kep(y - 2, H - 32)];
      const anh = ve(X0, Y0);
      const m = new Surface(Math.min(40, W - x) * TILE, Math.min(26, H - y) * TILE);
      m.blit(anh, (X0 - x) * TILE, (Y0 - y) * TILE);
      writeFileSync(path.join(ra, `${p.id}-t-${x}-${y}.png`), m.toPNG());
    }
} else
  for (const [n, [cx, cy]] of NHIN[p.id]!.entries()) {
    const [X0, Y0] = [kep(cx - R, W - R * 2), kep(cy - 16, H - 32)];
    const khung = khungNhin({ anh: ve(X0, Y0, [cx, cy]), X0, Y0 }, cx, cy, 1366, 768);
    writeFileSync(path.join(ra, `${p.id}-${n + 1}.png`), khung.toPNG());
  }
