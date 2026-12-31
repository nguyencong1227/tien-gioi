/* global console */
/**
 * Ảnh xem ba trận pháp (#3508): `npx tsx client/scripts/tran-phap/xem-tran-phap.ts <thư mục ra> [mã thẻ]`. TP-01..03 mỗi trận một tờ: trên là đặt thử ngoài trấn (nền ghép bằng
 * `phoiCanh`, KHÔNG phải ảnh chụp trong game), dưới là các pha. TP-04: ba trận cạnh nhau, vùng báo đòn để so, và icon trận bàn.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { T as O, TILE } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { tron } from "../canh-quan/net.mjs";
import { BO_CUC } from "../khu-dan-cu/bo-cuc";
import { phoiCanh } from "../khu-dan-cu/phoi-canh";
import { khungTinh } from "../quai-khung/khung-tinh.mjs";
import { banDo, KHUNG, LOAI, lopDat, PHA, vatDung } from "./tran-phap.mjs";

adoptTiledMapFiles();
const lh = BO_CUC.find((b) => b.map === "lac_ha")!;
const pc = phoiCanh({
  ...lh,
  vung: [...lh.vung, [22, 20, 1, 1], [74, 72, 1, 1]],
  nen: [...lh.nen, [O.Grass, [32, 62, 30, 10]]],
});
const nguoi = (h: string, look: "nam" | "nu", dt = "idle", k = 0) => composeFrame(SIZES.S, LOOKS[look], h, dt, k) as Surface; // prettier-ignore
const quai = (id: string, trai = false) => {
  const s = khungTinh(id, "0") as Surface;
  return trai ? s.flipX() : s;
};
interface Vat { s: Surface; x: number; y: number; z: number } // prettier-ignore

/** Một mảng rừng ngoài trấn `w` x `h`, gốc ở ô (X, Y); trộn được điểm mờ. */
class Canh {
  o: Surface;
  vat: Vat[] = [];
  constructor(public w: number, public h: number, public X: number, public Y: number, cay = true) {
    this.o = new Surface(w, h);
    const [ox, oy] = [(X - pc.X0) * TILE, (Y - pc.Y0) * TILE].map(Math.round) as [number, number]; // lẻ thì đọc ngoài điểm, ra đen
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) this.o.set(x, y, cay ? pc.anh.rgb(ox + x, oy + y) : 0x86a866);
    for (const d of cay ? pc.ds : []) {
      const [x, y] = [d.x - X * TILE, d.y - Y * TILE];
      if (d.z < 0) this.tron(d.s as Surface, x, y);
      else this.vat.push({ s: d.s as Surface, x, y, z: d.z - Y * TILE });
    }
  } // prettier-ignore
  tron(s: Surface, x: number, y: number) {
    for (let b = 0; b < s.h; b++)
      for (let a = 0; a < s.w; a++) {
        const al = s.alpha(a, b);
        const [p, q] = [Math.round(x) + a, Math.round(y) + b];
        if (al && this.o.inside(p, q)) this.o.set(p, q, tron(this.o.rgb(p, q), s.rgb(a, b), al / 255));
      }
  } // prettier-ignore
  dat(s: Surface, x: number, y: number) {
    this.vat.push({ s, x: x - s.w / 2, y: y - s.h, z: y });
    return this;
  }
  tran(loai: string, x: number, y: number, pha = "song", k = 0) {
    this.tron(lopDat(loai, pha, k) as Surface, x - KHUNG.cx, y - KHUNG.cy);
    for (const v of vatDung(loai, pha, k) as { s: Surface; x: number; y: number; cao: number; tam?: boolean }[])
      if (v.tam && !v.cao) this.tron(v.s, x + v.x - v.s.w / 2, y + v.y - v.s.h);
      else this.vat.push({ s: v.s, x: x + v.x - v.s.w / 2, y: y + v.y - v.s.h - v.cao, z: y + v.y });
    return this;
  } // prettier-ignore
  /** Vùng báo đòn tròn của quái như trong game (màu `WARN_FILL`, `WARN_LINE`). */
  baoDon(x: number, y: number, r: number) {
    for (let b = -r - 1; b <= r + 1; b++)
      for (let a = -r - 1; a <= r + 1; a++) {
        const d = Math.hypot(a, b);
        if (d > r + 0.5) continue;
        const [p, q] = [x + a, y + b];
        if (this.o.inside(p, q)) this.o.set(p, q, d > r - 1.5 ? 0xffb090 : tron(this.o.rgb(p, q), 0xff4030, 0.32)); // prettier-ignore
      }
    return this;
  }
  xong(co = 2) {
    for (const v of this.vat.sort((a, b) => a.z - b.z)) this.tron(v.s, v.x, v.y);
    return this.o.scale(co) as Surface;
  }
}
const W = 480;
const CANH: Record<string, () => Surface> = {
  tu_linh: () => new Canh(W, 224, 34, 63.4).tran("tu_linh", 170, 116, "song", 2).dat(nguoi("down", "nam"), 170, 100).dat(nguoi("left", "nu"), 215, 150).dat(quai("lang", true), 400, 130).xong(),
  ho_tran: () => new Canh(W, 224, 34, 63.4).tran("ho_tran", 170, 116, "song", 1).dat(nguoi("right", "nam"), 190, 104).dat(nguoi("right", "nu"), 140, 146).dat(quai("ho", true), 226, 150).dat(quai("lang", true), 390, 100).xong(),
  khon_tran: () => new Canh(W, 224, 34, 63.4).tran("khon_tran", 170, 116, "song", 3).dat(quai("lang"), 140, 104).dat(quai("ho"), 206, 156).dat(nguoi("left", "nam"), 330, 110).dat(nguoi("left", "nu"), 368, 128).xong(),
}; // prettier-ignore

/** Tờ các pha trên nền trơn màu cỏ: hàng đặt, hai hàng sống, hàng sắp hết. */
function to(loai: string) {
  const [cw, ch, lui] = [216, 200, 4];
  const o = new Surface((cw * 4 + lui) , ch * 4 + lui); // prettier-ignore
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.set(x, y, 0x7f9c62);
  const khung = [
    ...Array.from({ length: PHA.dat }, (_, i) => ["dat", i] as const),
    ...Array.from({ length: PHA.song }, (_, i) => ["song", i] as const),
    ...Array.from({ length: PHA.tan }, (_, i) => ["tan", i] as const),
  ];
  khung.forEach(([pha, k], i) => {
    const c = new Canh(cw, ch, 38, 64.4, false);
    c.tran(loai, cw / 2, ch / 2, pha, k);
    o.blit(c.xong(1), lui + (i % 4) * cw, lui + Math.floor(i / 4) * ch);
  });
  for (let i = 1; i < 4; i++) for (let y = 0; y < o.h; y++) for (let p = 0; p < 2; p++) o.set(lui + i * cw - 2 + p, y, 0x1c1a20); // prettier-ignore
  for (const i of [1, 3]) for (let x = 0; x < o.w; x++) for (let p = 0; p < 3; p++) o.set(x, lui + i * ch - 2 + p, 0x1c1a20); // prettier-ignore
  return o;
}
/** Xếp dọc các mảnh cùng bề ngang. */
function chong(ds: Surface[]) {
  const o = new Surface(
    Math.max(...ds.map((s) => s.w)),
    ds.reduce((n, s) => n + s.h + 8, -8),
  );
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.set(x, y, 0x1c1a20);
  let y = 0;
  for (const s of ds) {
    o.blit(s, Math.floor((o.w - s.w) / 2), y);
    y += s.h + 8;
  }
  return o;
}
const TO: Record<string, () => Surface> = {
  "TP-01": () => chong([CANH.tu_linh!(), to("tu_linh")]),
  "TP-02": () => chong([CANH.ho_tran!(), to("ho_tran")]),
  "TP-03": () => chong([CANH.khon_tran!(), to("khon_tran")]),
  "TP-04": () => {
    const c = new Canh(720, 316, 33, 62.6);
    LOAI.forEach((l, i) => c.tran(l, 120 + i * 236, 104, "song", 2));
    c.dat(nguoi("down", "nam"), 132, 84)
      .dat(nguoi("left", "nu"), 380, 100)
      .dat(quai("lang", true), 600, 96);
    c.baoDon(240, 258, 48).dat(quai("ho"), 240, 272).dat(nguoi("left", "nam"), 330, 268).dat(nguoi("right", "nu"), 470, 272); // prettier-ignore
    const t = new Surface(720, 116);
    for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) t.set(x, y, 0x3a3440);
    LOAI.forEach((l, i) => {
      const s = banDo(l) as Surface;
      t.blit(s.scale(4) as Surface, 40 + i * 230, 10);
      t.blit(s, 150 + i * 230, 46);
    });
    return chong([c.xong(2), t.scale(2) as Surface]);
  },
};

const ra = process.argv[2];
if (!ra) throw new Error("thiếu thư mục ra");
mkdirSync(ra, { recursive: true });
for (const [the, ve] of Object.entries(TO)) {
  if (process.argv[3] && process.argv[3] !== the) continue;
  const o = ve();
  writeFileSync(path.join(ra, `${the}.png`), o.toPNG());
  console.log(the, o.w, o.h);
}
