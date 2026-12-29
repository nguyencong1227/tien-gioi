/* global console */
/**
 * Ảnh xem bốn thế cục (#3495): `npx tsx client/scripts/the-cuc/xem-the-cuc.ts <thư mục ra> [loại]`. Mỗi loại một PNG: trên là đặt thử vào trấn Lạc Hà (nền ghép bằng `phoiCanh`,
 * KHÔNG phải ảnh chụp trong game), dưới là tờ hình phóng gấp đôi cỡ game.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { T as O, TILE } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { BO_CUC } from "../khu-dan-cu/bo-cuc";
import { phoiCanh } from "../khu-dan-cu/phoi-canh";
import * as T from "./do-the-cuc.mjs";

type Loai = "thu_trieu" | "huyet_nguyet" | "bao_vat" | "le_hoi";
const [RONG, CAO] = [960, 600];
const GOC = fileURLToPath(new URL("../../..", import.meta.url));
const ve = (ten: string, k = 0): Surface => (T.HINH as Record<string, (k: number) => { s: Surface }>)[ten]!(k).s; // prettier-ignore

adoptTiledMapFiles();
const lh = BO_CUC.find((b) => b.map === "lac_ha")!;
/** Nền trấn, thêm hai ô mốc ở xa cho ảnh rộng hơn trấn; `co` = những khoảng rừng dọn thành cỏ để thấy rõ hình đặt thử. */
const nen = (...co: [number, number, number, number][]) =>
  phoiCanh({
    ...lh,
    vung: [...lh.vung, [22, 20, 1, 1], [74, 72, 1, 1]],
    nen: [...lh.nen, ...co.map((o) => [O.Grass, o] as (typeof lh.nen)[number])],
  });

const atlas = decodePNG(readFileSync(path.join(GOC, "client/public/assets/atlas.png"))) as Surface;
const khung = JSON.parse(readFileSync(path.join(GOC, "client/public/assets/atlas.json"), "utf8"))
  .frames as Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
function quai(id: string) {
  const { x, y, w, h } = khung[`mon-${id}-0`]!.frame;
  const s = new Surface(w, h);
  for (let b = 0; b < h; b++)
    for (let a = 0; a < w; a++) s.set(a, b, atlas.rgb(x + a, y + b), atlas.alpha(x + a, y + b));
  return s;
}
const nguoi = (huong: string, look: "nam" | "nu" = "nam") =>
  composeFrame(SIZES.S, LOOKS[look], huong, "idle", 0) as Surface;

class Canh {
  dat: { s: Surface; x: number; y: number; z: number }[] = [];
  den: [number, number, number][] = [];
  constructor(
    public X: number,
    public Y: number,
    public pc = nen(),
  ) {}
  /** Hình nửa cỡ, chân giữa ở (x, y) tính bằng ô bản đồ. `z`: -1 sát đất, `cao` nâng khỏi đất (px). */
  hinh(s: Surface, x: number, y: number, { z = y * TILE, cao = 0, co = 2 } = {}) {
    const l = co === 1 ? s : (s.scale(co) as Surface);
    this.dat.push({ s: l, x: Math.round(x * TILE - l.w / 2), y: Math.round(y * TILE - l.h - cao), z }); // prettier-ignore
    return this;
  }
  /** Đèn soi quanh (x, y) ô, bán kính `r` px. */
  soi(x: number, y: number, r: number) {
    this.den.push([x * TILE, y * TILE, r]);
    return this;
  }
  xong(phu?: (typeof T.PHU)[keyof typeof T.PHU]) {
    const [ox, oy] = [Math.round(this.X * TILE), Math.round(this.Y * TILE)];
    const { pc } = this;
    const [px, py] = [pc.X0 * TILE, pc.Y0 * TILE];
    const o = new Surface(RONG, CAO);
    for (let y = 0; y < CAO; y++)
      for (let x = 0; x < RONG; x++) o.set(x, y, pc.anh.rgb(ox - px + x, oy - py + y));
    const cat = (d: { s: Surface; x: number; y: number }) => o.blit(d.s, d.x - ox, d.y - oy);
    for (const d of this.dat.filter((v) => v.z < 0)) cat(d);
    // vẽ lại đồ của trấn cùng đồ mới theo thứ tự chân, để cái đứng trước che cái đứng sau
    for (const d of [...pc.ds.filter((v) => v.z >= 0), ...this.dat.filter((v) => v.z >= 0)].sort((a, b) => a.z - b.z)) cat(d); // prettier-ignore
    if (!phu) return o;
    for (let y = 0; y < CAO; y++)
      for (let x = 0; x < RONG; x++) {
        const u = Math.hypot((x / RONG - 0.5) * 2, (y / CAO - 0.5) * 2) / Math.SQRT2;
        let l = 0;
        for (const [a, b, r] of this.den) l += Math.exp(-(((x + ox - a) / r) ** 2) - ((y + oy - b) / (r * 0.8)) ** 2); // prettier-ignore
        o.set(x, y, T.phuMau(o.rgb(x, y), phu, u, Math.min(1, l)));
      }
    return o;
  }
}

const CANH: Record<Loai, () => Surface> = {
  le_hoi() {
    const c = new Canh(35.5, 40);
    for (const y of [42.2, 53.6]) c.hinh(ve("day_den", 1), 48, y, { cao: 0 }).soi(48, y - 3, 110);
    c.hinh(ve("thap_den", 2), 47.9, 50.6).soi(47.9, 47.5, 190);
    c.hinh(ve("trong_hoi", 1), 43.8, 50);
    for (const [x, y, k] of [[45.3, 45.2, 0], [50.8, 45.2, 3], [45.3, 50.8, 5], [51.6, 52.6, 2]] as const) c.hinh(ve("co_hoi", k), x, y); // prettier-ignore
    const HO = [[58, 53.4, 0], [59.6, 54.6, 1], [57.3, 56.2, 2], [61.2, 56, 0], [59.2, 57.6, 1], [62.8, 54.6, 2], [58.2, 45.4, 0], [58.6, 43.6, 1]] as const; // prettier-ignore
    for (const [x, y, m] of HO) c.hinh(ve(["hoa_dang", "hoa_dang_vang", "hoa_dang_lam"][m]!, m * 2), x, y, { z: 1 }).soi(x, y - 0.4, 34); // prettier-ignore
    for (const [x, y, k] of [[41, 43.6, 0], [53.6, 42.4, 2], [56.2, 47.4, 4], [61.6, 45, 6], [63.4, 49.6, 1], [44, 47.2, 3]] as const) c.hinh(ve("thien_dang", k), x, y, { z: 1e6 }).soi(x, y - 0.8, 46); // prettier-ignore
    c.soi(56.6, 43.8, 60).soi(59.9, 43.8, 60).soi(45, 53, 60);
    c.hinh(nguoi("down"), 49.8, 51.6, { co: 1 }).hinh(nguoi("up", "nu"), 46.4, 52, { co: 1 }).hinh(nguoi("left"), 54.4, 48.6, { co: 1 }); // prettier-ignore
    return c.xong(T.PHU.le_hoi);
  },
  huyet_nguyet() {
    const c = new Canh(46, 54);
    c.hinh(ve("trang_nuoc", 2), 60.8, 59.6, { z: 1 });
    for (const [id, x, y] of [["lang", 62.6, 65.6], ["ho", 69.4, 66.6], ["da_lang", 67.4, 70], ["lang", 72.6, 63.4]] as const) c.hinh(ve("sat_khi", 3), x, y + 0.42, { z: 1 }).hinh(quai(id), x, y, { co: 1 }); // prettier-ignore
    c.hinh(nguoi("right"), 65, 67.4, { co: 1 }).soi(48, 57.6, 60);
    return c.xong(T.PHU.huyet_nguyet);
  },
  bao_vat() {
    const c = new Canh(18, 15.6, nen([29, 22, 14, 8]));
    const [x, y] = [33, 27.6];
    c.hinh(ve("nen_nut", 2), x, y + 1.6, { z: -1 });
    c.hinh(ve("cot_sang", 2), x, y + 0.7, { z: y * TILE - 2 }).hinh(ve("hop_bau", 2), x, y + 0.1, { cao: 6 }); // prettier-ignore
    c.hinh(quai("hac_giao"), x + 5, y + 1, { co: 1 }).hinh(nguoi("right"), x - 2.6, y + 3.2, { co: 1 }).hinh(nguoi("up", "nu"), x + 1.6, y + 3.8, { co: 1 }); // prettier-ignore
    return c.xong();
  },
  thu_trieu() {
    const c = new Canh(33.4, 55, nen([33, 63, 17, 9], [52, 63, 11, 9]));
    c.hinh(ve("phong_hoa_dai", 2), 43, 62.6).hinh(ve("co_bao", 1), 46.2, 62.4).hinh(ve("co_bao", 5), 52.4, 62.4); // prettier-ignore
    for (const x of [41.6, 46, 55.4]) c.hinh(ve("cu_ma"), x, 65);
    c.hinh(ve("dau_chan", 0), 49.8, 67.6, { z: -1 }).hinh(ve("dau_chan", 1), 43.6, 68.4, { z: -1 }).hinh(ve("dau_chan", 3), 56, 68, { z: -1 }); // prettier-ignore
    c.hinh(ve("bui_thu_len", 1), 42.2, 71.4).hinh(ve("bui_thu_len", 5), 50.4, 72.2).hinh(ve("bui_thu_len", 6), 58.8, 71.6).hinh(ve("bui_thu_ngang", 3), 35.6, 68.2); // prettier-ignore
    c.hinh(nguoi("down"), 49, 65.8, { co: 1 }).hinh(nguoi("down", "nu"), 51.4, 65.4, { co: 1 });
    return c.xong();
  },
};
/** Tờ hình: tên -> các khung đưa vào. */
const TO: Record<Loai, [string, number[]][]> = {
  le_hoi: [["thap_den", [0, 4]], ["day_den", [0]], ["trong_hoi", [0, 3]], ["co_hoi", [0, 4]], ["hoa_dang", [0]], ["hoa_dang_vang", [0]], ["hoa_dang_lam", [0]], ["thien_dang", [0, 3]]], // prettier-ignore
  huyet_nguyet: [["trang_nuoc", [0, 3, 6]], ["sat_khi", [0, 3, 6]]], // prettier-ignore
  bao_vat: [["hop_bau", [0, 4]], ["nen_nut", [0]], ["cot_sang", [0, 4]]], // prettier-ignore
  thu_trieu: [["phong_hoa_dai", [0, 3]], ["co_bao", [0, 4]], ["cu_ma", [0]], ["dau_chan", [0, 3]], ["bui_thu", [0]], ["bui_thu_len", [0]], ["bui_thu_ngang", [0]]], // prettier-ignore
};
function toHinh(loai: Loai) {
  const ds: Surface[] = [T.bieu(loai).s as Surface];
  if (loai === "huyet_nguyet") ds.push(T.trang(0).s as Surface);
  for (const [t, ks] of TO[loai]) for (const k of ks) ds.push(ve(t, k));
  if (loai === "bao_vat") ds.push(T.nenNut(0, 0.35).s as Surface);
  const [KHE, W] = [6, RONG / 2];
  const hang: [Surface, number, number][] = [];
  let [x, y, cao] = [KHE, KHE, 0];
  for (const s of ds) {
    if (x + s.w > W - KHE) [x, y, cao] = [KHE, y + cao + KHE, 0];
    hang.push([s, x, y]);
    x += s.w + KHE;
    cao = Math.max(cao, s.h);
  }
  const o = new Surface(W, y + cao + KHE);
  const nen = loai === "huyet_nguyet" ? 0x2e3a4c : 0x7f9c62;
  for (let q = 0; q < o.h; q++) for (let p = 0; p < W; p++) o.set(p, q, nen);
  for (const [s, a, b] of hang) o.blit(s, a, b);
  return o.scale(2) as Surface;
}

const ra = process.argv[2];
if (!ra) throw new Error("thiếu thư mục ra");
mkdirSync(ra, { recursive: true });
for (const loai of Object.keys(CANH) as Loai[]) {
  if (process.argv[3] && process.argv[3] !== loai) continue;
  const tren = CANH[loai]();
  const duoi = toHinh(loai);
  const o = new Surface(RONG, CAO + 8 + duoi.h);
  for (let y = CAO; y < CAO + 8; y++) for (let x = 0; x < RONG; x++) o.set(x, y, 0x1c1a20);
  o.blit(tren, 0, 0);
  o.blit(duoi, 0, CAO + 8);
  writeFileSync(path.join(ra, `${loai}.png`), o.toPNG());
  console.log(loai, o.w, o.h);
}
