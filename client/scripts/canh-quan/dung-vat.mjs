/* global console */
/**
 * Ghi TỜ VẬT ĐẶT TAY (`MapDef.props`, #2663) của từng gói bản đồ: `client/public/packs/map-<vùng>/props.png` + `props.json`
 * (`{ kinds: { <loại>: { frame, ground?, flat? } } }`, đọc bởi `client/src/gfx/map-props.ts`). Hình vẽ ở `vung/*.mjs`, bảng `DAT_TAY` chọn hình cho từng loại.
 *
 *   node client/scripts/canh-quan/dung-vat.mjs           # ghi
 *   node client/scripts/canh-quan/dung-vat.mjs --check   # đỏ (mã 1) nếu tệp lệch bản vẽ lại
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Buffer } from "node:buffer";
import { Surface } from "../avatar/surface.mjs";
import { DAT_TAY, HINH } from "./vung/han-mai-lu.mjs";

/** Gói -> bảng vật. Hàn Mai Lư mượn gói Hàn Vân, và khe đá nằm ngay trên Hàn Vân. */
export const TO_VAT = { han_van: { DAT_TAY, HINH } };
export const PACKS_DIR = fileURLToPath(new URL("../../public/packs/", import.meta.url));
const KHE = 2;

export function toVat({ DAT_TAY: bang, HINH: hinh }) {
  const ten = [
    ...new Set(Object.values(bang).flatMap((v) => (v.nen ? [v.hinh, v.nen] : [v.hinh]))),
  ];
  const tranh = ten.map((t) => ({ t, s: hinh[t].ve(0, 0).s }));
  tranh.sort((a, b) => b.s.h - a.s.h || (a.t < b.t ? -1 : 1));
  const o = {};
  let x = KHE;
  for (const { t, s } of tranh) {
    o[t] = { x, y: KHE, w: s.w, h: s.h };
    x += s.w + KHE;
  }
  const to = new Surface(x, Math.max(...tranh.map(({ s }) => s.h)) + 2 * KHE);
  for (const { t, s } of tranh) to.blit(s, o[t].x, o[t].y);
  const kinds = Object.fromEntries(
    Object.entries(bang).map(([id, v]) => [
      id,
      {
        frame: o[v.hinh],
        ...(v.nen ? { ground: o[v.nen] } : {}),
        ...(v.phang ? { flat: true } : {}),
      },
    ]),
  );
  return { sheet: to, png: to.toPNG(), json: `${JSON.stringify({ kinds }, null, 2)}\n` };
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
    console.error(
      `Lệch bản vẽ, chạy node client/scripts/canh-quan/dung-vat.mjs: ${lech.join(", ")}`,
    );
    process.exit(1);
  }
}
