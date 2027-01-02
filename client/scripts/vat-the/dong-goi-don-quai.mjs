/* global console, process */
// Xuất bộ đòn quái vẽ lại ĐÃ DUYỆT (QUYET_DINH_M3 mục 144) vào game: `npm run don-quai -w client`. Mỗi hệ một hàng khung, nối nhau thành một dải ngang.
// Thứ tự hệ phải khớp `elements` của `MELEE_SHEETS` (`src/gfx/mon-fx/mon-fx-art.ts`); `mon-fx.test.ts` dựng lại và so từng byte.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { LAO_MANH, MAU, MAU_DON, veMau } from "./don-quai-2.mjs";
import { TRUNG_HE, VE_TRUNG, veTrung } from "./dan-trung.mjs";
import { DON_3 } from "./don-quai-3.mjs";
import { LAO_HO } from "./lao-ho-loai.mjs";
import { MON_FX_DIR } from "./dong-goi-cong.mjs";
import { moi } from "./vt-but.mjs";

/** Mã -> các hệ cần màu riêng; rỗng = một màu cho mọi loài (nọc hạt luôn tím). */
export const HE_DON_2 = { "VQ-08": ["none", "kim"], "VQ-10": [], "VQ-11": ["kim", "moc", "tho"] };
for (const [ma, b] of Object.entries(DON_3)) HE_DON_2[ma] = b.cac_he;
/** Mọi bộ đòn vẽ lại, cả hai đợt. */
export const BO_DON = { ...MAU_DON, ...DON_3 };

/** Tờ của mã `ma`: đoạn đầu của bộ, lần lượt từng hệ. */
export function toDon(ma) {
  const [p] = BO_DON[ma].phan;
  const he = HE_DON_2[ma].length ? HE_DON_2[ma] : [BO_DON[ma].he];
  const o = new Surface(p.w * p.khung * he.length, p.h);
  he.forEach((h, j) => {
    for (let k = 0; k < p.khung; k++) {
      const s = new Surface(p.w, p.h);
      s.data.set(veMau(ma, p, k, false, h).data);
      o.blit(s, (j * p.khung + k) * p.w, 0);
    }
  });
  return o;
}

/** Đạn riêng của loài: mỗi bộ hai tờ, `-bay` và `-trung`; kèm tờ `-trung` của đạn theo hệ. Trả tên tệp (không đuôi) -> hình. */
export const DAN_RIENG = ["DQ-09", "DQ-10"];
export function toDan() {
  const ra = {};
  for (const ma of DAN_RIENG)
    MAU_DON[ma].phan.forEach((p, i) => {
      const o = new Surface(p.w * p.khung, p.h);
      for (let k = 0; k < p.khung; k++) {
        const s = new Surface(p.w, p.h);
        s.data.set(veMau(ma, p, k).data);
        o.blit(s, k * p.w, 0);
      }
      ra[`${ma.toLowerCase()}-${["bay", "trung"][i]}`] = o;
    });
  // hình trúng của đạn theo hệ: `dq-01-trung` .. `dq-08-trung`
  Object.keys(VE_TRUNG).forEach((he, i) => {
    const { w, h, khung } = TRUNG_HE;
    const o = new Surface(w * khung, h);
    for (let k = 0; k < khung; k++) {
      const s = new Surface(w, h);
      s.data.set(veTrung(he, k).data);
      o.blit(s, k * w, 0);
    }
    ra[`dq-0${i + 1}-trung`] = o;
  });
  return ra;
}

/** Hệ của các loài sói, theo thứ tự hàng khung trong tờ gió và tờ táp; bụi, vết cào dùng chung một màu. */
export const HE_LAO = ["none", "thuy", "hoa"];
/** Dải khung của một mảnh đường lao, mỗi hệ một hàng nối nhau. */
function toManh(p, he) {
  const o = new Surface(p.w * p.khung * he.length, p.h);
  he.forEach((h, j) => {
    for (let k = 0; k < p.khung; k++) {
      const s = new Surface(p.w, p.h);
      const m = moi(p.w, p.h);
      p.ve(m, k, { X: p.neo[0], Y: p.neo[1], P: MAU[h] });
      s.data.set(m.data);
      o.blit(s, (j * p.khung + k) * p.w, 0);
    }
  });
  return o;
}
/** Các tờ của cú LAO: bốn mảnh của sói (VQ-09) và hàm táp, rồi mảnh riêng của từng họ (#3779). Trả tên tệp (không đuôi) -> hình. */
export function toLao() {
  const ra = {};
  for (const [ten, p] of Object.entries(LAO_MANH))
    ra[`vq-09-${ten.replace("_", "-")}`] = toManh(p, ten === "gio" ? HE_LAO : ["none"]);
  for (const [kieu, b] of Object.entries(LAO_HO))
    for (const [ten, p] of Object.entries(b.manh))
      ra[`lao-${kieu}-${ten}`] = toManh(p, p.mau ? b.cac_he : [b.cac_he[0]]);
  const tap = MAU_DON["VQ-09"].phan[1];
  const o = new Surface(tap.w * tap.khung * HE_LAO.length, tap.h);
  HE_LAO.forEach((h, j) => {
    for (let k = 0; k < tap.khung; k++) {
      const s = new Surface(tap.w, tap.h);
      s.data.set(veMau("VQ-09", tap, k, false, h).data);
      o.blit(s, (j * tap.khung + k) * tap.w, 0);
    }
  });
  ra["vq-09"] = o;
  return ra;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const to = Object.fromEntries(Object.keys(HE_DON_2).map((ma) => [ma.toLowerCase(), toDon(ma)]));
  for (const [ten, s] of Object.entries({ ...to, ...toLao(), ...toDan() })) {
    const png = s.toPNG();
    fs.writeFileSync(path.join(MON_FX_DIR, `${ten}.png`), png);
    console.log(`${ten}.png ${s.w}x${s.h} ${png.length} byte`);
  }
}
