/* global console */
/**
 * Ảnh xem trụ trận dịch chuyển (#3527): `npx tsx client/scripts/dich-chuyen/xem-dich-chuyen.ts <thư mục ra>`.
 * TP-05: ba trạng thái đặt thử ngoài trấn cạnh cổng sang bản đồ khác (nền ghép bằng `phoiCanh`, KHÔNG phải ảnh chụp trong game), dưới là các khung.
 * TP-06: dấu trên bản đồ Lạc Hà cỡ mới (lưới phác của Dev J), bản đồ nhỏ và dấu phóng to.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { getMap, npcsOfMap, T as O, TILE } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { terrainRGBA } from "../../src/map-overview";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { tron } from "../canh-quan/net.mjs";
import { BO_CUC } from "../khu-dan-cu/bo-cuc";
import { DICH_CHUYEN, H as CAO, luoi, W as RONG } from "../khu-dan-cu/phac-lac-ha-rong";
import { phoiCanh } from "../khu-dan-cu/phoi-canh";
import { dauBanDo, KHUNG, lopBe, lopTru, TRANG_THAI } from "./tru-tran.mjs";

adoptTiledMapFiles();
const NEN_TOI = 0x1c1a20;
const nen = (w: number, h: number, c: number) => {
  const o = new Surface(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.set(x, y, c);
  return o;
};
/** Đặt `s` lên `o`, trộn điểm mờ. */
function dan(o: Surface, s: Surface, x: number, y: number) {
  for (let b = 0; b < s.h; b++)
    for (let a = 0; a < s.w; a++) {
      const al = s.alpha(a, b);
      const [p, q] = [Math.round(x) + a, Math.round(y) + b];
      if (al && o.inside(p, q)) o.set(p, q, tron(o.rgb(p, q), s.rgb(a, b), al / 255));
    }
}
const dia = (o: Surface, x: number, y: number, r: number, c: number, v: number) => {
  for (let b = -r - 1; b <= r + 1; b++)
    for (let a = -r - 1; a <= r + 1; a++) {
      const d = Math.hypot(a, b);
      if (d <= r + 0.5 && o.inside(x + a, y + b)) o.set(x + a, y + b, d > r - 0.6 ? v : c);
    }
};
const nguoi = (h: string, look: "nam" | "nu") => composeFrame(SIZES.S, LOOKS[look], h, "idle", 0) as Surface; // prettier-ignore

function canh() {
  const lh = BO_CUC.find((b) => b.map === "lac_ha")!;
  const pc = phoiCanh({
    ...lh,
    vung: [...lh.vung, [22, 20, 1, 1], [74, 72, 1, 1]],
    nen: [...lh.nen, [O.Grass, [32, 62, 30, 10]]],
  });
  const [w, h, X, Y] = [620, 210, 33, 62.6];
  const o = new Surface(w, h);
  const [ox, oy] = [Math.round((X - pc.X0) * TILE), Math.round((Y - pc.Y0) * TILE)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.set(x, y, pc.anh.rgb(ox + x, oy + y));
  const vat: { s: Surface; x: number; y: number; z: number }[] = [];
  const tru: [string, number, number, number][] = [
    ["chua", 0, 90, 138],
    ["mo", 1, 238, 138],
    ["dung", 3, 386, 138],
  ];
  const vuong = (x: number, y: number) => tru.some(([, , a, b]) => Math.hypot(x - a, (y - b) * 1.6) < 62) || Math.hypot(x - 540, y - 140) < 62; // prettier-ignore
  for (const d of pc.ds) {
    const s = d.s as Surface;
    const [x, y] = [d.x - X * TILE, d.y - Y * TILE];
    if (vuong(x + s.w / 2, y + s.h)) continue; // chỗ đặt trụ phải trống
    if (d.z < 0) dan(o, s, x, y);
    else vat.push({ s, x, y, z: d.z - Y * TILE });
  }
  const dat = (s: Surface, x: number, y: number) => vat.push({ s, x: x - s.w / 2, y: y - s.h, z: y }); // prettier-ignore
  for (const [tt, k, x, y] of tru) {
    dan(o, lopBe(tt, k) as Surface, x - KHUNG.cx, y - KHUNG.cy);
    vat.push({ s: lopTru(tt, k) as Surface, x: x - KHUNG.cx, y: y - KHUNG.cy, z: y });
  }
  const cong = decodePNG(readFileSync(fileURLToPath(new URL("../../public/assets/cong/vt-01.png", import.meta.url)))) as Surface; // prettier-ignore
  const c = new Surface(104, 112);
  for (let y = 0; y < 112; y++) for (let x = 0; x < 104; x++) if (cong.alpha(x, y)) c.set(x, y, cong.rgb(x, y), cong.alpha(x, y)); // prettier-ignore
  vat.push({ s: c, x: 540 - 52, y: 150 - 100, z: 150 });
  dat(nguoi("right", "nam"), 40, 172);
  dat(nguoi("left", "nu"), 292, 168);
  dat(nguoi("down", "nam"), 368, 160);
  dat(nguoi("down", "nu"), 408, 162);
  dat(nguoi("left", "nam"), 590, 180);
  for (const v of vat.sort((a, b) => a.z - b.z)) dan(o, v.s, v.x, v.y);
  return o.scale(2) as Surface;
}

/** Các khung trên nền cỏ trơn: chưa mở, tám khung đã mở, tám khung đang dùng; mỗi hàng sáu ô. */
function khung() {
  const ds = Object.entries(TRANG_THAI as Record<string, number>).flatMap(([tt, n]) =>
    Array.from({ length: n }, (_, k) => [tt, k] as const),
  );
  const cot = 6;
  const [w, h] = [KHUNG.w + 8, KHUNG.h];
  const o = nen(cot * w, Math.ceil(ds.length / cot) * h, 0x7f9c62);
  ds.forEach(([tt, k], i) => {
    const [x, y] = [(i % cot) * w + 4, Math.floor(i / cot) * h];
    dan(o, lopBe(tt, k) as Surface, x, y);
    dan(o, lopTru(tt, k) as Surface, x, y);
  });
  return o.scale(2) as Surface;
}

/** Bản đồ Lạc Hà cỡ mới, `s` điểm mỗi ô; ba điểm đầu đã mở. */
function banDo(s: number, to: boolean) {
  const [w, h] = [RONG * s, CAO * s];
  const rgba = terrainRGBA({ terrain: luoi(), w: RONG, h: CAO }, w, h);
  const o = new Surface(w, h);
  for (let i = 0; i < w * h; i++) o.set(i % w, Math.floor(i / w), (rgba[i * 4]! << 16) | (rgba[i * 4 + 1]! << 8) | rgba[i * 4 + 2]!); // prettier-ignore
  const map = getMap("lac_ha")!;
  const cho = (v: number) => Math.round((v / TILE) * s);
  for (const n of npcsOfMap("lac_ha")) dia(o, cho(n.x), cho(n.y), to ? 4 : 2, 0xffd74a, 0x0a0806);
  for (const p of map.portals) dia(o, cho(p.x), cho(p.y), to ? 5 : 3, 0xa8ff78, 0xffffff);
  DICH_CHUYEN.forEach(([, [x, y]], i) => {
    const d = dauBanDo(i < 3, to) as Surface;
    dan(o, d, Math.round(x * s - d.w / 2), Math.round(y * s - d.h / 2));
  });
  return o;
}
function toBanDo() {
  const lon = banDo(3, true);
  const nho = banDo(1, false);
  const o = nen(lon.w + 196, lon.h, 0x2a2630);
  dan(o, lon, 0, 0);
  dan(o, nho, lon.w + 18, 14);
  [[true, true], [false, true], [true, false], [false, false]].forEach(([m, t], i) => {
    const d = dauBanDo(m, t) as Surface;
    dan(o, d.scale(5) as Surface, lon.w + (i % 2 ? 110 : 20), i < 2 ? 200 : 320);
    dan(o, d, lon.w + (i % 2 ? 140 : 50), i < 2 ? 292 : 384);
  }); // prettier-ignore
  return o.scale(2) as Surface;
}

function chong(ds: Surface[]) {
  const o = nen(Math.max(...ds.map((s) => s.w)), ds.reduce((n, s) => n + s.h + 8, -8), NEN_TOI); // prettier-ignore
  let y = 0;
  for (const s of ds) {
    o.blit(s, Math.floor((o.w - s.w) / 2), y);
    y += s.h + 8;
  }
  return o;
}

const ra = process.argv[2];
if (!ra) throw new Error("thiếu thư mục ra");
mkdirSync(ra, { recursive: true });
for (const [the, o] of [["TP-05", chong([canh(), khung()])], ["TP-06", toBanDo()]] as const) {
  writeFileSync(path.join(ra, `${the}.png`), o.toPNG());
  console.log(the, o.w, o.h);
} // prettier-ignore
