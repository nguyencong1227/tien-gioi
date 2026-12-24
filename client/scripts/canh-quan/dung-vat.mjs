/* global console */
/**
 * Ghi TỜ VẬT ĐẶT TAY (`MapDef.props`, #2663) của từng gói bản đồ: `client/public/packs/map-<vùng>/props.png` + `props.json`
 * (`{ kinds: { <loại>: { frame, ground?, flat? } }, dress? }`, đọc bởi `client/src/gfx/map-props.ts`). Hình vẽ ở `vung/*.mjs`, bảng `DAT_TAY` chọn hình cho từng loại.
 *
 *   npm run vat-dat-tay -w client              # ghi
 *   npm run vat-dat-tay -w client -- --check   # đỏ (mã 1) nếu tệp lệch bản vẽ lại
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Buffer } from "node:buffer";
import { Surface } from "../avatar/surface.mjs";
import { getMap } from "@tien-gioi/shared";
import { dressRows } from "./xep-han-mai-lu.ts";
import { DAT_TAY, HINH, XEP_CANH } from "./vung/han-mai-lu.mjs";

const { da_khe, ...TRONG_VUNG } = DAT_TAY;
/** Gói -> bảng vật: khe đá nằm trên Hàn Vân, phần còn lại ở Hàn Mai Lư. */
export const TO_VAT = {
  han_van: { DAT_TAY: { da_khe }, XEP_CANH: {}, HINH },
  han_mai_lu: { DAT_TAY: TRONG_VUNG, XEP_CANH, HINH, map: "han_mai_lu" },
};
export const PACKS_DIR = fileURLToPath(new URL("../../public/packs/", import.meta.url));
const KHE = 2;
const RONG = 512;

export function toVat({ DAT_TAY: bang, XEP_CANH: xep, HINH: hinh, map }) {
  const tranh = new Map();
  const them = (slug, m = 0, d = 0) => {
    const ten = `${slug}#${m * hinh[slug].dang + d}`;
    if (!tranh.has(ten)) tranh.set(ten, hinh[slug].ve(m, d).s);
    return ten;
  };
  const vat = Object.entries(bang).map(([id, v]) => [id, v, them(v.hinh), v.nen && them(v.nen)]);
  const canh = Object.entries(xep).flatMap(([slug, mau]) =>
    Array.from({ length: mau * hinh[slug].dang }, (_, i) =>
      them(slug, Math.floor(i / hinh[slug].dang), i % hinh[slug].dang),
    ),
  );
  const o = {};
  let [x, y, cao] = [KHE, KHE, 0];
  const xepHang = [...tranh].sort(([a, s], [b, t]) => t.h - s.h || (a < b ? -1 : 1));
  for (const [ten, s] of xepHang) {
    if (x + s.w + KHE > RONG) [x, y, cao] = [KHE, y + cao + KHE, 0];
    o[ten] = { x, y, w: s.w, h: s.h };
    x += s.w + KHE;
    cao = Math.max(cao, s.h);
  }
  const rong = Math.max(...Object.values(o).map((k) => k.x + k.w)) + KHE;
  const to = new Surface(rong, y + cao + KHE);
  for (const [ten, s] of xepHang) to.blit(s, o[ten].x, o[ten].y);
  const kinds = Object.fromEntries(
    vat.map(([id, v, ten, nen]) => [
      id,
      { frame: o[ten], ...(nen ? { ground: o[nen] } : {}), ...(v.phang ? { flat: true } : {}) },
    ]),
  );
  const dress = map && {
    rects: canh.map((t) => ({ ...o[t], ...(hinh[t.split("#")[0]].phang ? { flat: true } : {}) })),
    at: dressRows(getMap(map), (t) => canh.indexOf(t)),
  };
  const json = `${JSON.stringify({ kinds, ...(dress ? { dress } : {}) })}\n`;
  return { sheet: to, png: to.toPNG(), json };
}

export function run({ check = false, dir = PACKS_DIR } = {}) {
  const lech = [];
  for (const [id, vung] of Object.entries(TO_VAT)) {
    const t = toVat(vung);
    for (const [ten, moi] of [
      ["props.png", t.png],
      ["props.json", Buffer.from(t.json)],
    ]) {
      const p = path.join(dir, `map-${id}`, ten);
      if (fs.existsSync(p) && fs.readFileSync(p).equals(moi)) continue;
      if (check) lech.push(`map-${id}/${ten}`);
      else {
        fs.mkdirSync(path.dirname(p), { recursive: true });
        fs.writeFileSync(p, moi);
        console.log(`ghi map-${id}/${ten} (${moi.length} byte)`);
      }
    }
  }
  return lech;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lech = run({ check: process.argv.includes("--check") });
  if (lech.length) {
    console.error(`Lệch bản vẽ, chạy npm run vat-dat-tay -w client: ${lech.join(", ")}`);
    process.exit(1);
  }
}
