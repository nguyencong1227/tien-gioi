/* global console */
/**
 * Ghép ẢNH MẪU khu dân cư (mục 114): nền do bộ vẽ nền của game (`GroundPainter`) dựng từ ô mới, nhà từ `nha.mjs`, đồ và NPC là hình đang có. KHÔNG phải ảnh chụp trong game.
 *   npx tsx client/scripts/khu-dan-cu/phoi-canh.ts <thư mục ra> [lac_ha|uy_van]
 * Mỗi nơi ba ảnh PNG: toàn cảnh, khung nhìn máy tính 1366x768, điện thoại 390x844 (đúng độ phóng `fitZoom` của game).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { getMap, NPCS, T, TILE } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { GroundPainter } from "../../src/gfx/ground/ground-paint";
import { GROUND_PALETTES } from "../../src/gfx/ground/ground-palette";
import { fitZoom } from "../../src/gfx/scale";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import { veBanDo } from "../canh-quan/to-canh-quan.mjs";
import { VAT } from "../ky-canh/lac-ha.mjs";
import { VAT_TRAN } from "../ky-canh/tran-co-ky-canh.mjs";
import { BO_CUC, nenMoi, trong, type BoCuc } from "./bo-cuc";
import { congPhuong } from "./cong-phuong.mjs";
import * as N from "./nha.mjs";

const GOC = fileURLToPath(new URL("../../..", import.meta.url));
const LE = 5;
type Hinh = { s: Surface; x: number; y: number; z: number; ai?: string };

export const ve: Record<string, (K: any, p: any) => { s: Surface }> = {
  nha: (K, p) => N.nha(p.dan ? N.KIEU.uy_van_dan : K, p),
  tuong_ngang: (K, p) => N.tuongNgang(K, p.n, { thanh: p.thanh, cao: p.thanh ? 36 : 20 }),
  tuong_doc: (K, p) => N.tuongDoc(K, p.n, { thanh: p.thanh, cao: p.thanh ? 36 : 20 }),
  cong: (K, p) => N.cong(K, p),
  cong_phuong: (_, p) => congPhuong(undefined, p.rong),
  tru_cong: (K) => N.truCong(K),
  vong_lau: (K, p) => N.vongLau(K, p),
  gieng: (K) => N.gieng(K),
  dinh: (K) => N.dinh(K),
  dai: () => N.daiLinhCan(),
  cau: (_, p) => N.cauDa(p.n, p.sau, p.go),
  vuon: (_, p) => N.vuonThuoc(p.n, p.m),
  tran: () => N.tranHoThanh(),
  linh_thu: (_, p) => N.linhThu(p.lat),
  san: (_, p) => N.sanGo(p.n, p.m, p),
};

export function phoiCanh(bc: BoCuc, veNen = true) {
  const map = getMap(bc.map)!;
  const { w, h, seed } = map.def;
  const o = nenMoi(bc, map);
  const xs = bc.vung.flatMap(([x, , a]) => [x, x + a]);
  const ys = bc.vung.flatMap(([, y, , b]) => [y, y + b]);
  const X0 = Math.min(...xs) - LE;
  const Y0 = Math.min(...ys) - LE;
  const X1 = Math.max(...xs) + LE;
  const Y1 = Math.min(h, Math.max(...ys) + LE);
  const W = (X1 - X0) * TILE;
  const H = (Y1 - Y0) * TILE;
  const anh = new Surface(W, H);
  // nền thật của game
  const gp = new GroundPainter(o, w, h, seed, GROUND_PALETTES[bc.map]!);
  const M = 256;
  const buf = new Uint8ClampedArray(M * M * 4);
  for (let y = 0; veNen && y < H; y += M)
    for (let x = 0; x < W; x += M) {
      gp.paint(X0 * TILE + x, Y0 * TILE + y, M, buf);
      for (let b = 0; b < M && y + b < H; b++) {
        const n = Math.min(M, W - x);
        anh.data.set(buf.subarray(b * M * 4, (b * M + n) * 4), ((y + b) * W + x) * 4);
      }
    }
  const K = (N.KIEU as Record<string, unknown>)[bc.kieu];
  const ds: Hinh[] = [];
  /** `s` nửa cỡ, chân giữa ở (px, py) thế giới. */
  const dat2 = (s: Surface, px: number, py: number, z = py) =>
    ds.push({ s: s.scale(2), x: Math.round(px - s.w), y: Math.round(py - s.h * 2), z });
  const bong = (x: number, y: number, rx: number, ry: number) => {
    for (let b = -ry; b <= ry; b++)
      for (let a = -rx; a <= rx; a++) {
        if ((a / rx) ** 2 + (b / ry) ** 2 >= 1) continue;
        const i = ((Math.round(y - Y0 * TILE) + b) * W + Math.round(x - X0 * TILE) + a) * 4;
        if (i < 0 || i >= anh.data.length) continue;
        for (let c = 0; c < 3; c++) anh.data[i + c] = anh.data[i + c]! * 0.72;
      }
  };
  for (const c of bc.nha) {
    const [x, y, a, b] = c.o;
    const s = ve[c.v]!(K, c.p ?? {}).s;
    if (c.v === "tuong_doc") {
      ds.push({
        s: s.scale(2),
        x: Math.round((x + a / 2) * TILE - s.w),
        y: (y + b) * TILE - s.h * 2,
        z: y * TILE,
      });
      continue;
    }
    const cx = (x + a / 2) * TILE;
    const day = (y + b) * TILE;
    if (c.dat) dat2(s, cx, c.v === "tran" ? day : c.v === "cau" ? day + 20 : day + 16, -1);
    else {
      if (c.chan?.length && !c.v.startsWith("cong")) bong(cx + 6, day - 4, (a * TILE) / 2 + 8, 12);
      dat2(s, cx, day + 2, day);
    }
  }
  const kho = { ...VAT, ...((VAT_TRAN as Record<string, object>)[bc.map] ?? {}) } as Record<
    string,
    any
  >;
  for (const [v, x, y, lat] of bc.do) {
    const { khung, neo } = kho[v];
    const s: Surface = lat ? khung[1].s.flipX() : khung[1].s;
    const nx = lat ? s.w - neo[0] : neo[0];
    bong(x * TILE, y * TILE, Math.min(26, s.w * 0.5), 7);
    ds.push({
      s: s.scale(2),
      x: Math.round(x * TILE - nx * 2),
      y: Math.round(y * TILE - neo[1] * 2),
      z: y * TILE,
    });
  }
  // cây, đá, cỏ của vùng
  const to = veBanDo(bc.map) as { kind: string; variant: number; surf: Surface }[];
  const slug = (k: string) => k.split(".").pop()!;
  const cay = to.filter((e) => e.kind.includes(".cay.") && e.surf.w <= 40);
  const daNho = to.filter((e) => /\.canh\.da_/.test(e.kind) && e.surf.w === 16 && e.surf.h <= 24);
  const daLon = to.filter((e) => /\.canh\.da_/.test(e.kind) && e.surf.w === 32 && e.surf.h >= 32);
  const daXong = new Set<number>();
  const co = to.filter(
    (e) => e.kind.includes(".tham.") && !/sen|cat|reu|lau|nuoc|vung/.test(e.kind),
  );
  const trongKhu = (x: number, y: number) => bc.vung.some((v) => trong(v, x, y));
  const chon = (l: { surf: Surface }[], x: number, y: number, k: number) =>
    l[Math.floor(bam(x, y, k) * l.length)]!.surf;
  for (const [ten, x, y] of bc.cay) {
    const l = ten === "*" ? cay : cay.filter((e) => slug(e.kind) === ten);
    if (!l.length) throw new Error(`${bc.map}: không có cây ${ten}`);
    bong((x + 0.5) * TILE, (y + 0.9) * TILE, 22, 9);
    dat2(chon(l, x, y, 3), (x + 0.5) * TILE, (y + 1) * TILE);
  }
  const chiem = (x: number, y: number) =>
    bc.nha.some((c) => trong(c.o, x, y)) || bc.duong.some((d) => trong(d, x, y));
  for (let y = Y0; y < Y1; y++)
    for (let x = X0; x < X1; x++) {
      const t = o[y * w + x];
      const lx = (bam(x, y, 21) - 0.5) * 14;
      const ly = (bam(x, y, 22) - 0.5) * 14;
      if (t === T.Tree) {
        bong((x + 0.5) * TILE + lx, (y + 0.9) * TILE + ly, 20, 8);
        dat2(chon(cay, x, y, 5), (x + 0.5) * TILE + lx, (y + 1) * TILE + ly);
      } else if (t === T.Rock && daXong.has(y * w + x)) continue;
      else if (
        t === T.Rock &&
        daLon.length &&
        x + 1 < w &&
        y + 1 < h &&
        [1, w, w + 1].every((d) => o[y * w + x + d] === T.Rock && !daXong.has(y * w + x + d))
      ) {
        for (const d of [0, 1, w, w + 1]) daXong.add(y * w + x + d);
        // lệch nhiều và so le để bãi đá không thành hàng như gạch lát
        dat2(chon(daLon, x, y, 6), (x + 1) * TILE + lx * 2, (y + 2) * TILE + ly * 1.8);
      } else if (t === T.Rock && daNho.length)
        dat2(
          chon(bam(x, y, 9) < 0.45 ? co : daNho, x, y, 6),
          (x + 0.5) * TILE + lx,
          (y + 1) * TILE + ly,
        );
      else if (
        (t === T.Grass || t === T.TallGrass) &&
        !chiem(x, y) &&
        bam(x, y, 8) < (trongKhu(x, y) ? 0.4 : 0.5)
      )
        dat2(
          chon(co, x, y, 7),
          (x + 0.5) * TILE + lx,
          (y + 1) * TILE + ly,
          (y + 1) * TILE + ly - 6,
        );
    }
  // NPC: khung đứng của gói npc-dt
  const dt = path.join(GOC, "client/public/assets/npc-dt");
  const mf = JSON.parse(readFileSync(path.join(dt, "manifest.json"), "utf8")).sheets;
  const goc = path.join(GOC, "client/public/assets/atlas");
  const atlas = decodePNG(readFileSync(`${goc}.png`)) as Surface;
  const khungAtlas = JSON.parse(readFileSync(`${goc}.json`, "utf8")).frames;
  for (const n of NPCS) {
    const p = bc.npc[n.id];
    if (!p) continue;
    // NPC chưa có gói nhiều khung (bảng cáo thị) thì lấy hình trong atlas chính
    const m = mf[n.id] ?? { w: 36, h: 42, neo: [18, 21] };
    const o0 = mf[n.id] ? { x: 0, y: 0 } : khungAtlas[`npc-${n.id}`].frame;
    const t = mf[n.id] ? (decodePNG(readFileSync(path.join(dt, m.tep))) as Surface) : atlas;
    const s = new Surface(m.w, m.h);
    for (let b = 0; b < m.h; b++)
      for (let a = 0; a < m.w; a++) {
        const [x, y] = [o0.x + a, o0.y + b];
        if (t.alpha(x, y)) s.set(a, b, t.rgb(x, y), t.alpha(x, y));
      }
    const [px, py] = [p[0] * TILE, p[1] * TILE];
    bong(px, py + 17, 12, 4);
    ds.push({
      s,
      x: Math.round(px - m.neo[0]),
      y: Math.round(py - m.neo[1]),
      z: py + 18,
      ai: n.id,
    });
  }
  ds.sort((a, b) => a.z - b.z);
  if (veNen) for (const d of ds) anh.blit(d.s, d.x - X0 * TILE, d.y - Y0 * TILE);
  return { anh, X0, Y0, ds };
}

/** Cắt khung nhìn `cw` x `ch` css quanh ô (x, y) rồi phóng như camera của game. */
export function khungNhin(
  pc: { anh: Surface; X0: number; Y0: number },
  x: number,
  y: number,
  cw: number,
  ch: number,
) {
  const z = fitZoom(cw, ch);
  const out = new Surface(cw, ch);
  const kep = (v: number, n: number, m: number) => Math.max(0, Math.min(m - n, v));
  const ox = kep((x - pc.X0) * TILE - cw / z / 2, cw / z, pc.anh.w);
  const oy = kep((y - pc.Y0) * TILE - ch / z / 2, ch / z, pc.anh.h);
  for (let b = 0; b < ch; b++)
    for (let a = 0; a < cw; a++)
      out.set(a, b, pc.anh.rgb(Math.floor(ox + a / z), Math.floor(oy + b / z)));
  return out;
}

if (process.argv[2]) {
  adoptTiledMapFiles();
  const ra = process.argv[2];
  mkdirSync(ra, { recursive: true });
  for (const bc of BO_CUC) {
    if (process.argv[3] && process.argv[3] !== bc.map) continue;
    const pc = phoiCanh(bc);
    const { cx, cy } = getMap(bc.map)!.def.town;
    writeFileSync(path.join(ra, `${bc.map}-toan-canh.png`), pc.anh.toPNG());
    writeFileSync(
      path.join(ra, `${bc.map}-1366x768.png`),
      khungNhin(pc, cx, cy, 1366, 768).toPNG(),
    );
    writeFileSync(path.join(ra, `${bc.map}-390x844.png`), khungNhin(pc, cx, cy, 390, 844).toPNG());
    console.log(bc.map, pc.anh.w, pc.anh.h);
  }
}
