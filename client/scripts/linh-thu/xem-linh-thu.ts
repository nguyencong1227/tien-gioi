/* global console */
/**
 * Ảnh xem mọi linh thú (#3504): `npx tsx client/scripts/linh-thu/xem-linh-thu.ts <thư mục ra> [id]`. Mỗi con một PNG: trên là đi theo người ở trấn Lạc Hà (nền ghép bằng `phoiCanh`,
 * KHÔNG phải ảnh chụp trong game), dưới là mọi khung phóng gấp ba.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { TILE } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { BO_CUC } from "../khu-dan-cu/bo-cuc";
import { phoiCanh } from "../khu-dan-cu/phoi-canh";
import { khungTinh } from "../quai-khung/khung-tinh.mjs";
import { DONG_TAC, HUONG, KHUNG, MOI_LOAI, ve, veTrung } from "./linh-thu.mjs";

const [RONG, CAO, PHONG] = [480, 200, 2];
adoptTiledMapFiles();
const pc = phoiCanh(BO_CUC.find((b) => b.map === "lac_ha")!);

/** Quái đánh được cùng họ, để so dáng. */
const quai = (id: string) => khungTinh(id, "0") as Surface;
type Look = "nam" | "nu";
const nguoi = (huong: string, look: Look, dt = "idle", k = 0) =>
  composeFrame(SIZES.S, LOOKS[look], huong, dt, k) as Surface;
/** Con vật ở hướng bất kì, hướng trái là lật gương của `ngang`. */
const con = (id: string, dt: string, huong: string, i: number): Surface =>
  huong === "left"
    ? (ve(id, dt, "ngang", i) as Surface).flipX()
    : (ve(id, dt, huong, i) as Surface);

/** Trấn Lạc Hà, ba cặp người + linh thú: đứng nghỉ, đi ngang, đi lên. `goc` = ô trên trái. */
function canh(id: string) {
  const [X, Y] = [36.6, 43.6];
  const [ox, oy] = [Math.round(X * TILE), Math.round(Y * TILE)];
  const dat: { s: Surface; x: number; y: number; z: number }[] = [];
  /** `lui` = phần khung dưới chân. */
  const them = (s: Surface, x: number, y: number, lui = 0) =>
    dat.push({ s, x: Math.round(ox + x - s.w / 2), y: Math.round(oy + y - s.h + lui), z: oy + y });
  const lui = KHUNG.h - KHUNG.dat;
  them(nguoi("down", "nam"), 90, 110);
  them(con(id, "nghi", "down", 0), 122, 114, lui);
  them(nguoi("right", "nu", "walk", 1), 262, 132);
  them(con(id, "di", "ngang", 2), 222, 136, lui);
  them(nguoi("up", "nam", "walk", 2), 368, 92);
  them(con(id, "di", "up", 2), 372, 126, lui);
  them(nguoi("left", "nu"), 150, 178);
  them(con(id, "nghi", "left", 1), 186, 180, lui);
  if (id === "bach_linh_ho") them(quai("nhi_vi_linh_ho"), 320, 180);
  if (id === "ngan_nguyet_au_lang") {
    them(quai("lang"), 320, 180);
    them(quai("ngan_nguyet_lang"), 400, 180);
  }
  if (id === "thanh_ngoc_linh_xa") them(quai("thanh_lan_xa"), 320, 180);
  if (id === "bach_van_au_ho") them(quai("ho"), 320, 180);
  if (id === "tu_dien_au_hau") them(quai("vien_con"), 320, 180);
  if (id === "thuc_thiet_au_thu") them(quai("hung_non"), 320, 180);
  if (id === "ngoc_tho") them(quai("tho"), 320, 180);
  const o = new Surface(RONG, CAO);
  for (let y = 0; y < CAO; y++)
    for (let x = 0; x < RONG; x++) o.set(x, y, pc.anh.rgb(ox - pc.X0 * TILE + x, oy - pc.Y0 * TILE + y)); // prettier-ignore
  for (const d of [...pc.ds.filter((v) => v.z >= 0), ...dat].sort((a, b) => a.z - b.z)) o.blit(d.s, d.x - ox, d.y - oy); // prettier-ignore
  return o.scale(PHONG) as Surface;
}
/** Tờ khung: mỗi hàng một hướng, 4 khung nghỉ + 8 khung đi; cuối là trứng và người cùng tỉ lệ. */
function to(id: string) {
  const W = (RONG * PHONG) / 3;
  const [cw, ch] = [Math.floor(W / 8), KHUNG.h - 6];
  const o = new Surface(W, ch * 4 + 54);
  for (let y = 0; y < o.h; y++) for (let x = 0; x < W; x++) o.set(x, y, 0x7f9c62);
  const dat = (s: Surface, cot: number, hang: number) => o.blit(s, Math.round(cot * cw + (cw - s.w) / 2), hang * ch); // prettier-ignore
  // hàng nghỉ: hai khung mỗi hướng; ba hàng đi đủ tám khung
  HUONG.forEach((h, j) => {
    for (const [c, i] of [[0, 0], [1, 2]] as const) dat(con(id, "nghi", h, i), j * 2.6 + c, 0); // prettier-ignore
    for (let i = 0; i < DONG_TAC.di; i++) dat(con(id, "di", h, i), i, j + 1);
  });
  const day = ch * 4 + 50;
  const chan = (s: Surface, x: number, lui = 0) => o.blit(s, x, day - s.h + lui);
  chan(veTrung(id) as Surface, 20, 3);
  chan((veTrung(id) as Surface).scale(2) as Surface, 56, 6);
  chan(nguoi("down", "nam"), 150);
  chan(con(id, "nghi", "down", 0), 186, KHUNG.h - KHUNG.dat);
  chan(nguoi("right", "nu"), 236);
  chan(con(id, "nghi", "ngang", 0), 268, KHUNG.h - KHUNG.dat);
  return o.scale(3) as Surface;
}

const ra = process.argv[2];
if (!ra) throw new Error("thiếu thư mục ra");
mkdirSync(ra, { recursive: true });
for (const { id, the } of MOI_LOAI) {
  if (process.argv[3] && process.argv[3] !== id) continue;
  const [tren, duoi] = [canh(id), to(id)];
  const o = new Surface(RONG * PHONG, tren.h + 8 + duoi.h);
  for (let y = tren.h; y < tren.h + 8; y++) for (let x = 0; x < o.w; x++) o.set(x, y, 0x1c1a20);
  o.blit(tren, 0, 0);
  o.blit(duoi, 0, tren.h + 8);
  writeFileSync(path.join(ra, `${the}.png`), o.toPNG());
  console.log(the, id, o.w, o.h);
}
