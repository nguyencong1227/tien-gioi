/**
 * Sinh tờ hình + bố cục kỳ cảnh vào `client/public/assets/ky-canh/<bản đồ>.{png,json}` (tất định; `--check` chỉ so).
 *   npx tsx client/scripts/ky-canh/gen-ky-canh.ts [--check]
 * Mặt đảo do `paintIsland` / `paintIslandShadow` vẽ rồi thu nửa cỡ: điện thoại không phải vẽ đảo lúc chạy, và cỡ điểm ảnh khớp với cây, đá, cổng.
 */
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { TILE } from "@tien-gioi/shared";
import { GROUND_PALETTES } from "../../src/gfx/ground/ground-palette";
import {
  paintIsland,
  paintIslandShadow,
  type IslandArt,
  type IslandDef,
} from "../../src/gfx/ground/sky-island";
import type { KyCanhData, KyCanhVat } from "../../src/gfx/ky-canh/ky-canh-layer";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { O_CHU, type Cau, type Dao, type Vat } from "./bo-cuc";
import * as amSuong from "./bo-cuc-am-suong";
import * as hacPhong from "./bo-cuc-hac-phong";
import * as hanVan from "./bo-cuc-han-van";
import * as hoLamHai from "./bo-cuc-ho-lam-hai";
import * as maXaHoang from "./bo-cuc-ma-xa-hoang";
import * as uHungLinh from "./bo-cuc-u-hung-linh";
import * as lietHoHoang from "./bo-cuc-liet-ho-hoang";
import * as linhHu from "./bo-cuc-linh-hu";
import * as linhVienSon from "./bo-cuc-linh-vien-son";
import * as kiemTrach from "./bo-cuc-kiem-trach";
import * as lacHa from "./bo-cuc-lac-ha";
import * as langHoang from "./bo-cuc-lang-hoang";
import * as thienMonHa from "./bo-cuc-thien-mon-ha";
import * as trieuKhu from "./bo-cuc-trieu-khu";
import * as uHonDien from "./bo-cuc-u-hon-dien";
import * as uyVan from "./bo-cuc-uy-van";
import { VAT as VAT_AM_SUONG } from "./am-suong.mjs";
import { VAT as VAT_HAC_PHONG } from "./hac-phong.mjs";
import { VAT as VAT_HAN_VAN } from "./han-van.mjs";
import { VAT as VAT_HO_LAM_HAI } from "./ho-lam-hai.mjs";
import { VAT as VAT_MA_XA_HOANG } from "./ma-xa-hoang.mjs";
import { VAT as VAT_U_HUNG_LINH } from "./u-hung-linh.mjs";
import { VAT as VAT_LIET_HO_HOANG } from "./liet-ho-hoang.mjs";
import { VAT as VAT_LINH_HU } from "./linh-hu.mjs";
import { VAT as VAT_LINH_VIEN_SON } from "./linh-vien-son.mjs";
import { VAT as VAT_KIEM_TRACH } from "./kiem-trach.mjs";
import { VAT as VAT_LAC_HA } from "./lac-ha.mjs";
import { VAT as VAT_LANG_HOANG } from "./lang-hoang.mjs";
import { TRAN_DAT } from "./bo-cuc-tran";
import { VAT_TRAN } from "./tran-co-ky-canh.mjs";
import type { Tranh } from "../canh-quan/net.mjs";
import { VAT as VAT_THIEN_MON_HA } from "./thien-mon-ha.mjs";
import { VAT as VAT_TRIEU_KHU } from "./trieu-khu.mjs";
import { VAT as VAT_U_HON_DIEN } from "./u-hon-dien.mjs";
import { VAT as VAT_UY_VAN } from "./uy-van.mjs";

export const KY_CANH_DIR = fileURLToPath(new URL("../../public/assets/ky-canh/", import.meta.url));

interface BanDo {
  readonly DAO: readonly Dao[];
  readonly VAT_DAT: readonly Vat[];
  readonly CAU?: readonly Cau[];
  /** Vùng ô ẩn cây cảnh quan khi kỳ cảnh hiện: [x0, y0, x1, y1). */
  readonly TIA_CAY?: readonly [number, number, number, number];
  /** Hình cảnh quan của chính vùng dùng lại trên đảo: tên -> khung ở `scenery.json`. */
  readonly CANH: Readonly<Record<string, string>>;
  readonly VAT: Readonly<Record<string, { khung: Tranh[]; neo: number[] }>>;
}
/** Tên tờ: id bản đồ, hoặc `<id>-tran` (đồ trấn của vùng đã có kỳ cảnh). */
export const BAN_DO: Readonly<Record<string, BanDo>> = {
  thien_mon_ha: { ...thienMonHa, VAT: VAT_THIEN_MON_HA },
  kiem_trach: { ...kiemTrach, VAT: VAT_KIEM_TRACH },
  trieu_khu: { ...trieuKhu, VAT: VAT_TRIEU_KHU },
  u_hon_dien: { ...uHonDien, VAT: VAT_U_HON_DIEN },
  uy_van: { ...uyVan, VAT: VAT_UY_VAN },
  lac_ha: { ...lacHa, VAT: VAT_LAC_HA },
  hac_phong: { ...hacPhong, VAT: VAT_HAC_PHONG },
  am_suong: { ...amSuong, VAT: VAT_AM_SUONG },
  han_van: { ...hanVan, VAT: VAT_HAN_VAN },
  ho_lam_hai: { ...hoLamHai, VAT: VAT_HO_LAM_HAI },
  ma_xa_hoang: { ...maXaHoang, VAT: VAT_MA_XA_HOANG },
  u_hung_linh: { ...uHungLinh, VAT: VAT_U_HUNG_LINH },
  liet_ho_hoang: { ...lietHoHoang, VAT: VAT_LIET_HO_HOANG },
  linh_vien_son: { ...linhVienSon, VAT: VAT_LINH_VIEN_SON },
  bi_canh_linh_hu: { ...linhHu, VAT: VAT_LINH_HU },
  lang_hoang: { ...langHoang, VAT: VAT_LANG_HOANG },
  ...Object.fromEntries(
    Object.entries(TRAN_DAT).map(([id, VAT_DAT]) => [
      `${id}-tran`,
      { DAO: [], CANH: {}, VAT_DAT, VAT: VAT_TRAN[id as keyof typeof VAT_TRAN] },
    ]),
  ),
};
const RONG = 512;
const KHE = 2;
/** Trần số điểm của một tờ (1,2 MB bộ nhớ hình). */
export const TRAN_DIEM = Math.floor((1.2 * 1024 * 1024) / 4);

/** Độ sâu của mặt đảo, vách, thác, cầu đi được: trên bóng đảo (-7), dưới hiệu ứng chiêu dưới đất (-4,5) và cảnh báo đòn (-4). */
export const doSauMat = (mat: number): number => Number((-6.9 + mat / 100).toFixed(2));

export function defCua(d: Dao): IslandDef {
  const w = d.luoi[0]!.length;
  return {
    w,
    h: d.luoi.length,
    tiles: d.luoi.flatMap((h) => [...h].map((c) => O_CHU[c]!)),
    gates: d.len.filter((g) => g.dx || g.dy),
    cliff: d.vach,
    seed: d.hat,
  };
}

/** Thu nửa cỡ: lấy trung bình các điểm đặc trong ô 2 x 2, giữ mép răng cưa (không sinh viền mờ). */
function nua(a: IslandArt) {
  const w = Math.ceil(a.w / 2);
  const h = Math.ceil(a.h / 2);
  const s = new Surface(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const t = [0, 0, 0, 0];
      let n = 0;
      for (let k = 0; k < 4; k++) {
        const px = x * 2 + (k & 1);
        const py = y * 2 + (k >> 1);
        if (px >= a.w || py >= a.h) continue;
        const i = (py * a.w + px) * 4;
        if (!a.data[i + 3]) continue;
        n++;
        for (let c = 0; c < 4; c++) t[c]! += a.data[i + c]!;
      }
      if (n < 2) continue;
      const [r, g, b, al] = t.map((v) => Math.round(v / n)) as [number, number, number, number];
      s.set(x, y, (r << 16) | (g << 8) | b, al);
    }
  return s;
}

type Hinh = { ten: string; khung: InstanceType<typeof Surface>[]; neo: readonly [number, number] };

export function sinh(map: string): {
  png: Buffer;
  json: string;
  sheet: InstanceType<typeof Surface>;
  data: KyCanhData;
} {
  const { DAO, VAT_DAT, CANH, VAT, TIA_CAY } = BAN_DO[map]!;
  const pal = GROUND_PALETTES[map]!;
  const hinh: Hinh[] = [];
  for (const [ten, v] of Object.entries(VAT))
    hinh.push({ ten, khung: v.khung.map((t) => t.s), neo: v.neo as [number, number] });
  for (const d of DAO) {
    const a = paintIsland(defCua(d), pal);
    hinh.push({ ten: `dao_${d.ten}`, khung: [nua(a)], neo: [a.ox / 2, a.oy / 2] });
    const b = paintIslandShadow(defCua(d), pal);
    hinh.push({ ten: `bong_${d.ten}`, khung: [nua(b)], neo: [b.ox / 2, b.oy / 2] });
  }
  // cây, đèn, trụ: cắt đúng khung cảnh quan của vùng
  const goi = new URL(`../../public/packs/map-${map.replace(/-tran$/, "")}/`, import.meta.url);
  const to = decodePNG(fs.readFileSync(new URL("tileset_world.png", goi)));
  const khung = JSON.parse(fs.readFileSync(new URL("scenery.json", goi), "utf8")).frames;
  for (const [ten, k] of Object.entries(CANH)) {
    const f = khung[k];
    if (!f) throw new Error(`không có khung cảnh quan ${k}`);
    const s = new Surface(f.w, f.h);
    for (let y = 0; y < f.h; y++)
      for (let x = 0; x < f.w; x++) {
        const i = ((f.y + y) * to.w + f.x + x) * 4;
        if (to.data[i + 3])
          s.set(x, y, (to.data[i]! << 16) | (to.data[i + 1]! << 8) | to.data[i + 2]!, 255);
      }
    hinh.push({ ten, khung: [s], neo: [f.w / 2, f.h] });
  }

  // xếp khít: cao trước, mỗi khung vào chỗ cao nhất còn vừa
  const o = hinh.flatMap((h) => h.khung.map((s, i) => ({ h, i, s })));
  o.sort((a, b) => b.s.h - a.s.h || b.s.w - a.s.w);
  const xep = (rong: number) => {
    const day = new Array<number>(rong).fill(KHE);
    let cao = 0;
    const cho = o.map(({ h, i, s }) => {
      let x = KHE;
      let y = Infinity;
      for (let a = KHE; a + s.w + KHE <= rong; a++) {
        let b = KHE;
        for (let k = a; k < a + s.w; k++) b = Math.max(b, day[k]!);
        if (b < y) [x, y] = [a, b];
      }
      for (let k = x - KHE; k < x + s.w + KHE; k++) day[k] = Math.max(day[k]!, y + s.h + KHE);
      cao = Math.max(cao, y + s.h + KHE);
      return { h, i, s, x, y };
    });
    return { rong, cao, cho };
  };
  // bề rộng mặc định; tờ quá trần thì thử các bề rộng khác, lấy tờ ít điểm nhất
  let tot = xep(RONG);
  if (tot.rong * tot.cao > TRAN_DIEM)
    for (let r = RONG + 32; r <= 1024; r += 32) {
      const x = xep(r);
      if (x.rong * x.cao < tot.rong * tot.cao) tot = x;
    }
  const { rong, cao, cho } = tot;
  const rect: KyCanhData["khung"] = {};
  for (const h of hinh) rect[h.ten] = { neo: h.neo, o: [] };
  for (const { h, i, s, x, y } of cho) rect[h.ten]!.o[i] = [x, y, s.w, s.h];
  const sheet = new Surface(rong, cao);
  // chép nguyên điểm (kể cả độ mờ): `blit` hoà với nền trống nên làm mây xám đi
  for (const { s, x: x0, y: y0 } of cho)
    for (let y = 0; y < s.h; y++)
      sheet.data.set(s.data.subarray(y * s.w * 4, (y + 1) * s.w * 4), ((y0 + y) * rong + x0) * 4);

  const vat: KyCanhVat[] = [];
  const px = (v: number) => Math.round(v * TILE);
  const nhunCua = new Map(DAO.map((d) => [d.ten, d.nhun]));
  for (const d of DAO) {
    const cuoi = d.y + d.luoi.length;
    vat.push({
      v: `bong_${d.ten}`,
      x: px(d.x),
      y: px(d.y) + d.bong,
      z: "bong",
      ...(d.nhun[0] ? { nhun: d.nhun } : {}),
    });
    vat.push({
      v: `dao_${d.ten}`,
      x: px(d.x),
      y: px(d.y),
      z: d.mat === undefined ? px(d.y) : doSauMat(d.mat),
      ...(d.nhun[0] ? { nhun: d.nhun } : {}),
      day: px(cuoi) + d.vach,
    });
  }
  for (const m of VAT_DAT) {
    const nhun = m.dao ? nhunCua.get(m.dao) : m.nhun;
    if (m.dao && !nhun) throw new Error(`vật ${m.v}: không có đảo ${m.dao}`);
    vat.push({
      v: m.v,
      x: px(m.x),
      y: px(m.y),
      z: m.dat ? "dat" : m.mat !== undefined ? doSauMat(m.mat) : px(m.y) + Math.round(m.z ?? 0),
      ...(nhun ? { nhun } : {}),
      ...(m.cap ? { cap: m.cap } : {}),
      ...(m.pha ? { pha: m.pha } : {}),
      ...(m.lat ? { lat: true } : {}),
      ...(m.mo ? { mo: m.mo } : {}),
      ...(m.cong ? { cong: true } : {}),
      ...(m.troi ? { troi: m.troi } : {}),
      ...(m.vong ? { vong: [px(m.vong[0]), px(m.vong[1]), m.vong[2], m.vong[3]] as const } : {}),
    });
  }
  const data: KyCanhData = {
    map,
    w: rong,
    h: cao,
    khung: rect,
    vat,
    ...(TIA_CAY ? { tia: TIA_CAY } : {}),
  };
  return { png: sheet.toPNG(), json: `${JSON.stringify(data)}\n`, sheet, data };
}

export function run(check: boolean): string[] {
  const lech: string[] = [];
  for (const map of Object.keys(BAN_DO)) {
    const r = sinh(map);
    for (const [ten, noi] of [
      [`${map}.png`, r.png],
      [`${map}.json`, Buffer.from(r.json)],
    ] as const) {
      const f = KY_CANH_DIR + ten;
      if (fs.existsSync(f) && fs.readFileSync(f).equals(noi)) continue;
      if (check) lech.push(ten);
      else {
        fs.mkdirSync(KY_CANH_DIR, { recursive: true });
        fs.writeFileSync(f, noi);
        console.log(`ghi ${ten} (${noi.length} byte, tờ ${r.data.w} x ${r.data.h})`);
      }
    }
  }
  return lech;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lech = run(process.argv.includes("--check"));
  if (lech.length) {
    console.error(`kỳ cảnh LỆCH bản sinh lại: ${lech.join(", ")} (chạy gen-ky-canh.ts)`);
    process.exit(1);
  }
}
