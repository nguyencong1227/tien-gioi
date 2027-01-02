// ĐO byte tải và bộ nhớ của ba vật bay NV-37..39 trước khi nối vào game (#4041; kết quả ở `docs/THIET_KE_NGU_KIEM.md` mục 10.7). Không ghi tệp nào.
//   node client/scripts/avatar/do-ngu-vat.mjs vat              tờ hình của vật (texture GPU)
//   node client/scripts/avatar/do-ngu-vat.mjs nguoi kiem|thien|cuoi   tờ lớp của NGƯỜI ở dáng đó, đủ mọi món đang có trong gói v2 (RAM); `kiem` = ngự kiếm, để đối chiếu với tệp trên đĩa
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { decodedSheetBytes } from "../check-perf-budget.mjs";
import { frameLayers } from "./compose.mjs";
import { cachVe, chiaLuot, GOI_V2, GOI_V2_VET, lookCua } from "./goi-v2-du.mjs";
import { HUONG_VE } from "./goi-v2.mjs";
import { NGOI_VAT, tuTheNgoi } from "./ngoi-vat.mjs";
import { NGU_KIEM, tuTheNguKiem } from "./ngu-kiem.mjs";
import { dangHac, hinhVat, NGU_VAT, tuTheNguVat } from "./ngu-vat.mjs";
import { laHaiTang } from "./phu-kien-2.mjs";
import { SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";
import { vet } from "./the-ngu-vat.mjs";

const S = SIZES.S;
const KB = (n) => (n / 1024).toFixed(1);
const MB = (n) => (n / 1048576).toFixed(2);
const in_ = (s) => process.stdout.write(`${s}\n`);

/** Hộp bao phần có hình, `null` = ô trống. */
function hop(im) {
  let [x1, y1, x2, y2] = [1e9, 1e9, -1, -1];
  for (let y = 0; y < im.h; y++)
    for (let x = 0; x < im.w; x++)
      if (im.alpha(x, y)) {
        [x1, x2] = [Math.min(x1, x), Math.max(x2, x)];
        [y1, y2] = [Math.min(y1, y), Math.max(y2, y)];
      }
  return x2 < 0 ? null : { x: x1, y: y1, w: x2 - x1 + 1, h: y2 - y1 + 1 };
}
const chep = (to, im, B, x0, y0) => {
  for (let y = 0; y < B.h; y++) {
    const s = ((B.y + y) * im.w + B.x) * 4;
    to.data.set(im.data.subarray(s, s + B.w * 4), ((y0 + y) * to.w + x0) * 4);
  }
};
/** Lưới như `phi-kiem.png`: mỗi hàng một hướng, mọi ô cắt theo MỘT hộp bao chung. */
function xepLuoi(hang) {
  const hs = hang.flat().map(hop);
  const [x, y] = [Math.min(...hs.map((h) => h.x)), Math.min(...hs.map((h) => h.y))];
  const B = { x, y, w: Math.max(...hs.map((h) => h.x + h.w)) - x, h: Math.max(...hs.map((h) => h.y + h.h)) - y }; // prettier-ignore
  const to = new Surface(Math.max(...hang.map((h) => h.length)) * B.w, hang.length * B.h);
  hang.forEach((ds, r) => ds.forEach((im, c) => chep(to, im, B, c * B.w, r * B.h)));
  return to;
}
/** Xếp khít: mỗi ô cắt theo hộp bao RIÊNG, xếp kệ cao trước, thử mọi bề rộng tới 1024 và lấy tờ nhỏ nhất. */
function xepKhit(hang) {
  const o = hang.flat().map((im) => [im, hop(im)]).sort((a, b) => b[1].h - a[1].h); // prettier-ignore
  let tot = null;
  for (let W = 256; W <= 1024; W += 16) {
    let [x, y, cao] = [0, 0, 0];
    const cho = o.map(([, b]) => {
      if (x + b.w > W) [x, y, cao] = [0, y + cao, 0];
      const p = [x, y];
      [x, cao] = [x + b.w + 1, Math.max(cao, b.h + 1)];
      return p;
    });
    if (!tot || W * (y + cao) < tot.W * tot.H) tot = { W, H: y + cao, cho };
  }
  const to = new Surface(tot.W, tot.H);
  o.forEach(([im, b], i) => chep(to, im, b, ...tot.cho[i]));
  return to;
}

/** Ô hình KHÁC NHAU của một vật theo hướng. `chon(đoạn)` = các khung giữ lại. */
function oVat(ma, chon) {
  const doan = NGU_VAT[ma].dang === "dung" ? NGU_KIEM : NGOI_VAT;
  return HUONG_VE.map((d) => {
    const ds = [];
    for (const a of Object.keys(doan)) {
      const n = doan[a].khung;
      for (const f of chon(a, n)) {
        const v = tuTheNguVat(ma, a, f, d).vatBay;
        if (!v) continue;
        const pha = (a === "bay" || a === "lo_lung" ? f / n : (f * 1.6) / 8) * 2 * Math.PI;
        const them = ma === "bach_hac" ? dangHac(a, f) : ma === "dai_sen" && v.to < 1 ? { no: Math.max(0, v.to * 2 - 1) } : {}; // prettier-ignore
        const im = hinhVat(ma, d, { bay: a === "bay", pha, to: v.to, ...them });
        // vật trong tay hoặc lượn trước mặt thì chỉ vẽ một lớp (`khungNV`)
        const mot = (v.tay && !d.startsWith("up")) || (v.toi > 5 && d.startsWith("down"));
        for (const k of mot ? ["duoi"] : ["duoi", "tren"])
          if (hop(im[k]) && !ds.some((x) => x.data.every((c, i) => c === im[k].data[i])))
            ds.push(im[k]);
      }
    }
    return ds;
  });
}
const oVet = (ma) =>
  HUONG_VE.map((d) =>
    Array.from({ length: 8 }, (_, f) => {
      const o = new Surface(160, 160);
      vet(o, ma, 80, 80, d, f);
      return o;
    }),
  );
const moi = (a, n) => Array.from({ length: n }, (_, f) => f);
const nua = (a, n) => moi(a, n).filter((f) => f % 2 === 0);

function doVat() {
  const dong = (ten, to, so, png = to.toPNGBang()) =>
    in_(`${ten.padEnd(34)} ${String(so).padStart(3)} ô  tờ ${to.w}x${to.h}  tải ${KB(png.length)} KB  GPU ${MB(to.w * to.h * 4)} MB`); // prettier-ignore
  for (const t of ["phi-kiem.png", "vet-gio.png"]) {
    const b = fs.readFileSync(path.join(GOI_V2_VET, t));
    const [w, h] = [b.readUInt32BE(16), b.readUInt32BE(20)];
    dong(`đang có: ${t}`, { w, h }, 0, b);
  }
  for (const ma of Object.keys(NGU_VAT)) {
    const [du, it, gio] = [oVat(ma, moi), oVat(ma, nua), oVet(ma)];
    const so = (h) => h.flat().length;
    dong(`${ma}: lưới như phi kiếm`, xepLuoi(du), so(du));
    dong(`${ma}: xếp khít`, xepKhit(du), so(du));
    dong(`${ma}: xếp khít, nửa số khung`, xepKhit(it), so(it));
    dong(`${ma}: vệt, lưới`, xepLuoi(gio), so(gio));
    dong(`${ma}: vệt, xếp khít`, xepKhit(gio), so(gio));
  }
}

/** Tờ lớp người ở một dáng, từng món: byte tải (PNG như gói v2) và byte RAM kho giữ. */
function doNguoi(dang) {
  const doan = dang === "kiem" ? NGU_KIEM : NGOI_VAT;
  const tuThe = (a, f, d) => (dang === "kiem" ? tuTheNguKiem(a, f, d) : tuTheNgoi(dang, a, f, d));
  const cot = Object.entries(doan).flatMap(([a, { khung }]) => moi(a, khung).map((f) => [a, f]));
  const tep = fs.readdirSync(GOI_V2).filter((t) => cachVe(t)?.loai === "luoi" && !/-(chieu|chieu_cao|dot_pha|ngu_kiem)\.png$/.test(t)); // prettier-ignore
  const ra = [];
  for (const gioi of ["nam", "nu"])
    for (const luot of chiaLuot(tep, gioi)) {
      const look = lookCua(luot, gioi);
      const to = luot.map(({ lop }) => new Surface(cot.length * S.W, HUONG_VE.length * S.H * (lop === "accessory" && laHaiTang(look.phuKien) ? 2 : 1))); // prettier-ignore
      HUONG_VE.forEach((d, r) =>
        cot.forEach(([a, f], c) => {
          const { parts } = frameLayers(S, look, d, "idle", f, tuThe(a, f, d));
          luot.forEach(({ lop }, i) => {
            const ds = lop === "accessory" && parts.accessorySau ? [parts.accessorySau, parts[lop]] : [parts[lop]]; // prettier-ignore
            ds.forEach((p, t) => to[i].blit(p.layer.paint(), c * S.W, (t * HUONG_VE.length + r) * S.H)); // prettier-ignore
          });
        }),
      );
      luot.forEach(({ tep: ten, lop }, i) => {
        const png = to[i].toPNGBang();
        const ram = decodedSheetBytes(png, { width: to[i].w, height: to[i].h }, { w: S.W, h: S.H });
        ra.push({ ten, lop, gioi, tai: png.length, ram, png });
      });
    }
  const tong = (ds, k) => ds.reduce((n, x) => n + x[k], 0);
  in_(`${dang}: ${cot.length} khung x ${HUONG_VE.length} hướng, ${ra.length} tờ, cả bộ tải ${MB(tong(ra, "tai"))} MB (${tong(ra, "tai")} byte), RAM nếu giữ hết ${MB(tong(ra, "ram"))} MB`); // prettier-ignore
  const LOP = ["body", "boots", "outfit", "cloak", "accessory"];
  const nguoi = (chon) => LOP.map((l) => chon(ra.filter((x) => x.lop === l)));
  const tb = (k) => LOP.reduce((n, l) => n + tong(ra.filter((x) => x.lop === l), k) / ra.filter((x) => x.lop === l).length, 0); // prettier-ignore
  const nang = nguoi((ds) => ds.reduce((a, b) => (b.ram > a.ram ? b : a)));
  in_(`  một người đủ năm lớp, trung bình: tải ${KB(tb("tai"))} KB, RAM ${MB(tb("ram"))} MB; nặng nhất: tải ${KB(tong(nang, "tai"))} KB, RAM ${MB(tong(nang, "ram"))} MB`); // prettier-ignore
  // mười người không trùng món nào: thân chỉ có hai tờ (nam, nữ), lớp khác mười tờ nặng nhất
  const muoi = LOP.flatMap((l) => ra.filter((x) => x.lop === l).sort((a, b) => b.ram - a.ram).slice(0, 10)); // prettier-ignore
  in_(`  mười người khác hết món, nặng nhất: ${muoi.length} tờ, tải ${KB(tong(muoi, "tai"))} KB, RAM ${MB(tong(muoi, "ram"))} MB`); // prettier-ignore
  if (dang !== "kiem") return;
  const lech = ra.filter(({ ten, png }) => !fs.readFileSync(path.join(GOI_V2, ten.replace(".png", "-ngu_kiem.png"))).equals(png)); // prettier-ignore
  in_(`  đối chiếu với tệp \`*-ngu_kiem.png\` trong game: ${ra.length - lech.length}/${ra.length} tờ trùng từng byte; lệch: ${lech.map((x) => x.ten).join(", ") || "không"}`); // prettier-ignore
}

const [viec, dang] = process.argv.slice(2);
if (viec === "nguoi" && ["kiem", "thien", "tua", "dan", "cuoi"].includes(dang)) doNguoi(dang);
else doVat();
