// Dựng "TỜ CẢNH QUAN" của một bản đồ (mục 84, #2141; `docs/THIET_KE_CANH_DA_DANG.md` mục 2.3): đọc `docs/canh-quan/<id>.md`, vẽ MỌI (loại, biến thể) của bảng
// Cây / Thảm thực vật / Cảnh rồi xếp vào một tờ rộng đúng bằng `tileset_world.png` (396 px) để nối DƯỚI ảnh đó (cùng một texture). Trả tờ + bảng khung
// `{ tên: { x, y, w, h, ax, ay } }` (toạ độ trong tờ; người nối cộng thêm chiều cao ảnh gốc vào `y`) + tên khung của từng loại theo thứ tự biến thể.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { parseCanhQuanMd } from "../canh-quan-md.mjs";
import { mauTuTen } from "./mau.mjs";
import { veCanh } from "./ve-canh.mjs";
import { veCay } from "./ve-cay.mjs";
import { veTham } from "./ve-tham.mjs";
import * as hoLamHai from "./vung/ho-lam-hai.mjs";
import * as uHungLinh from "./vung/u-hung-linh.mjs";
import * as lietHoHoang from "./vung/liet-ho-hoang.mjs";
import * as linhVienSon from "./vung/linh-vien-son.mjs";
import * as lacHa from "./vung/lac-ha.mjs";
import * as hacPhong from "./vung/hac-phong.mjs";
import * as amSuong from "./vung/am-suong.mjs";
import * as hanVan from "./vung/han-van.mjs";
import * as langHoang from "./vung/lang-hoang.mjs";
import * as kiemTrach from "./vung/kiem-trach.mjs";
import * as trieuKhu from "./vung/trieu-khu.mjs";
import * as uHonDien from "./vung/u-hon-dien.mjs";
import * as uyVan from "./vung/uy-van.mjs";
import * as maXaHoang from "./vung/ma-xa-hoang.mjs";
import * as thienMonHa from "./vung/thien-mon-ha.mjs";
import * as linhHu from "./vung/linh-hu.mjs";
import * as hanGiaoLinh from "./vung/han-giao-linh.mjs";
import * as meHatHoang from "./vung/me-hat-hoang-rai.mjs";

/**
 * Bản đồ đã VẼ RIÊNG (QUYET_DINH_M3 mục 96 điểm 5): `HINH[slug] = { dang, ve(màu, dáng) }` thay bộ vẽ chung; mỗi màu của md có `dang` khung liền nhau
 * (khung thứ `màu * dang + dáng`). `CO_CAO` = các khóm thay bụi cỏ cao lặp lại. Bản đồ không có ở đây giữ nguyên từng byte.
 */
export const VUNG = {
  lac_ha: lacHa,
  hac_phong: hacPhong,
  am_suong: amSuong,
  han_van: hanVan,
  lang_hoang: langHoang,
  kiem_trach: kiemTrach,
  trieu_khu: trieuKhu,
  u_hon_dien: uHonDien,
  uy_van: uyVan,
  ma_xa_hoang: maXaHoang,
  thien_mon_ha: thienMonHa,
  bi_canh_linh_hu: linhHu,
  ho_lam_hai: hoLamHai,
  u_hung_linh: uHungLinh,
  liet_ho_hoang: lietHoHoang,
  linh_vien_son: linhVienSon,
  han_giao_linh: hanGiaoLinh,
  me_hat_hoang: meHatHoang,
};
/** Id khung của khóm cỏ cao (không phải loại rải nên không có dòng md). */
export const idCoCao = (mapId) => `${mapId}.tham.o_co_cao`;

export const TO_RONG = 396;
const KHE = 2;
const DOCS = fileURLToPath(new URL("../../../docs/canh-quan/", import.meta.url));
const DOCS_CHO = fileURLToPath(new URL("../../../docs/canh-quan-cho/", import.meta.url));
/** Thư mục chứa md của `mapId`: `docs/canh-quan/`, hoặc `docs/canh-quan-cho/` khi bản đồ chưa có trong `shared/`. */
export const thuMucMd = (mapId) =>
  !fs.existsSync(path.join(DOCS, `${mapId}.md`)) && fs.existsSync(path.join(DOCS_CHO, `${mapId}.md`)) ? DOCS_CHO : DOCS; // prettier-ignore
const ch = (h, i) => (h >> (16 - 8 * i)) & 255;
const mix = (a, b, k) =>
  [0, 1, 2].reduce((acc, i) => (acc << 8) | Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * k), 0);
/** Màu "thuộc lá" (lục trội): biến thể kiểu này là màu TÁN; còn lại (hồng, trắng, tím...) là màu HOA / đốm sáng. */
// gần trắng (trắng ngà, trắng ngọc...) KHÔNG phải màu lá dù lục nhỉnh hơn lam: nếu coi là lá thì cả tán thành một khối trắng phẳng
const laMauLa = (h) =>
  ch(h, 1) >= ch(h, 0) - 6 &&
  ch(h, 1) > ch(h, 2) + 10 &&
  (ch(h, 0) < 215 || ch(h, 1) > ch(h, 0) + 12);

/** Bảng màu của md: `[{ vai, hex }]` theo thứ tự; `tim(/^Đá/)` lấy màu đầu tiên có vai khớp. */
export function bangMau(md) {
  const out = [];
  const i = md.indexOf("## Bảng màu");
  if (i >= 0)
    for (const l of md.slice(i).split("\n").slice(1)) {
      if (l.startsWith("## ")) break;
      const m = /^\|\s*([^|]+?)\s*\|\s*#([0-9a-fA-F]{6})\s*\|/.exec(l);
      if (m) out.push({ vai: m[1], hex: parseInt(m[2], 16) });
    }
  return { ds: out, tim: (re, def) => out.find((x) => re.test(x.vai))?.hex ?? def };
}
const tenBienThe = (v) =>
  v.includes(":")
    ? v
        .split(":", 2)[1]
        .split(",")
        .map((s) => s.trim())
    : [""];
/** Tên khung = `<id loại>#<biến thể>` (id loại là `<bản đồ>.<nhóm>.<slug>` của md): hợp đồng với bộ dựng `scenery.json` của B (#2231), ánh xạ tất định, không phụ thuộc thứ tự vẽ. */
export const tenKhung = (id, i) => `${id}#${i}`;

/** Vẽ mọi khung của bản đồ `mapId`. Trả `[{ name, kind, variant, surf, ax, ay, canh }]` theo thứ tự của md (`canh`: khung của bảng Cảnh). */
export function veBanDo(mapId, docsDir = thuMucMd(mapId)) {
  const md = fs.readFileSync(path.join(docsDir, `${mapId}.md`), "utf-8");
  const { rows, errors } = parseCanhQuanMd(md);
  if (errors.length) throw new Error(`${mapId}.md: ${errors.join("; ")}`);
  const B = bangMau(md);
  const la = B.tim(/^Tán/, 0x628048);
  const da = B.tim(/^Đá/, 0xb3aca0);
  const out = [];
  const la_ = [];
  const them = (kind, variant, surf, canh = false) =>
    out.push({
      name: tenKhung(kind, variant),
      kind,
      variant,
      surf,
      ax: surf.w / 2,
      ay: surf.h,
      canh,
    });
  const vung = VUNG[mapId];
  /** Vẽ loại `id` bằng hình riêng của vùng (`so` màu x số dáng); `false` khi bản đồ chưa vẽ riêng. Loài của md mà thiếu hình riêng là LỖI. */
  const veRieng = (id, so, canh = false) => {
    if (!vung) return false;
    const h = vung.HINH[id.split(".").pop()];
    if (!h) throw new Error(`${id}: chưa có hình riêng trong vung/`);
    for (let m = 0; m < so; m++)
      for (let k = 0; k < h.dang; k++) them(id, m * h.dang + k, h.ve(m, k).s, canh);
    return true;
  };
  for (const r of rows["Cây"]) {
    if (veRieng(r.id, tenBienThe(r["Biến thể"]).length)) continue;
    const [w, d] = r["Chân"].split("x").map(Number);
    tenBienThe(r["Biến thể"]).forEach((ten, i) => {
      const m = mauTuTen(ten);
      la_.push(...m.la);
      const o = {
        dang: r["Dáng"],
        id: r.id,
        w,
        h: Number(r["Cao"]),
        seed: `${r.id}#${i}`,
        leaf: m.hex,
        trunk: 0x6b4a34,
      };
      if (o.dang === "kho") o.trunk = m.hex;
      else if (o.dang === "linh_moc")
        Object.assign(o, {
          leaf: mix(m.hex, 0x1c1830, 0.5),
          accent: mix(m.hex, 0xffffff, 0.45),
          trunk: 0x34303c,
        });
      else if (o.dang === "truc") o.trunk = mix(m.hex, 0xe8e8a0, 0.3);
      // chỉ cây HOA / cây non mới coi biến thể không-phải-màu-lá là màu hoa; dáng khác (cổ thụ "vàng thu", liễu "vàng non"...) thì biến thể là màu TÁN
      else if ((o.dang === "hoa_no" || o.dang === "non") && !laMauLa(m.hex))
        Object.assign(o, { leaf: la, accent: m.hex });
      else if (o.dang === "hoa_no") o.accent = 0xfff0d8;
      if (w !== d) throw new Error(`${r.id}: chân cây ${r["Chân"]} không vuông`);
      them(r.id, i, veCay(o));
    });
  }
  for (const r of rows["Thảm thực vật"]) {
    if (veRieng(r.id, tenBienThe(r["Biến thể"]).length)) continue;
    tenBienThe(r["Biến thể"]).forEach((ten, i) => {
      const m = mauTuTen(ten);
      la_.push(...m.la);
      them(r.id, i, veTham({ loai: r["Loại"], id: r.id, mau: m.hex, la, seed: `${r.id}#${i}` }));
    });
  }
  if (vung) for (let i = 0; i < vung.CO_CAO.so; i++) them(idCoCao(mapId), i, vung.CO_CAO.ve(i).s);
  for (const r of rows["Cảnh"]) {
    if (veRieng(r.id, 1, true)) continue;
    const [w] = r["Chân"].split("x").map(Number);
    them(
      r.id,
      0,
      veCanh({ loai: r["Loại"], id: r.id, w, h: Number(r["Cao"]), da, reu: la, seed: r.id }),
      true,
    );
  }
  if (la_.length)
    throw new Error(
      `${mapId}.md: tên màu có từ lạ (thêm vào mau.mjs): ${[...new Set(la_)].join(", ")}`,
    );
  return out;
}

/** Lưới ô của `tileset_world.png` (đùn mép: margin 1, spacing 2 -> bước 18 px, 22 cột): khung 16 x 16 của tờ nằm ĐÚNG trên lưới này để dùng được làm Ô của lớp `decor` (có GID). */
export const O_LUOI = 16;
export const BUOC_LUOI = 18;
export const COT_LUOI = 22;
/** Dải không ô nào dùng trong ảnh ô gốc (hàng lưới 14..20, trống ở MỌI bản đồ): chứa bớt khung lớn để ảnh thấp đi 126 px (trần bộ nhớ bậc Thấp). */
export const DAI_TRONG = { y: 252, h: 126 };
const laO = (e) => e.surf.w === O_LUOI && e.surf.h === O_LUOI;
/** CẢNH lớn hơn một ô mà vừa khít số nguyên ô (đá tảng 2x2 = 32 x 32, bến gỗ 32 x 16...): ngoài khung liền ở phần tự do còn được CẮT thành từng ô 16 x 16 trên lưới (`cells`). */
const laNhieuO = (e) => e.canh && !laO(e) && e.surf.w % O_LUOI === 0 && e.surf.h % O_LUOI === 0;

/**
 * Xếp khung thành tờ rộng `TO_RONG`. PHẦN LƯỚI ở trên: mọi khung 16 x 16 (thảm, đá thấp) theo thứ tự của md ở `x = 1 + 18 * col`, `y = 1 + 18 * row`, đùn mép 1 px
 * (bảng khung có thêm `col`, `row`; tờ nối dưới ảnh cao 504 = 28 x 18 nên hàng ô trong ảnh đã nối = 28 + `row`). Ngay sau đó, vẫn trên lưới: BẢN CẮT theo ô của
 * cảnh nhiều ô (`laNhieuO`), khung của nó có thêm `cells: [{ col, row }]` theo thứ tự hàng trước (ô thứ `i` là phần `(i % (w / 16), floor(i / (w / 16)))` của hình),
 * mỗi ô đùn mép riêng. PHẦN TỰ DO ở dưới: khung lớn hơn xếp khít (cao trước, khe `KHE` px quanh mỗi khung để lọc / phóng không lem), một phần vào `DAI_TRONG` (nằm cuối tờ, xem `dai`); `x, y, w, h` của cảnh nhiều ô
 * vẫn là khung LIỀN ở phần này (vẽ bằng Image như cũ).
 */
export function xepTo(entries) {
  const frames = {};
  const o = entries.filter(laO);
  o.forEach((e, i) => {
    const col = i % COT_LUOI;
    const row = Math.floor(i / COT_LUOI);
    frames[e.name] = {
      x: 1 + BUOC_LUOI * col,
      y: 1 + BUOC_LUOI * row,
      w: O_LUOI,
      h: O_LUOI,
      ax: e.ax,
      ay: e.ay,
      col,
      row,
    };
  });
  // bản cắt theo ô của cảnh nhiều ô: nối tiếp sau các khung 16 x 16 trên lưới
  let soO = o.length;
  const cat = entries.filter(laNhieuO).map((e) => {
    const cells = [];
    for (let i = 0; i < (e.surf.w / O_LUOI) * (e.surf.h / O_LUOI); i++, soO++)
      cells.push({ col: soO % COT_LUOI, row: Math.floor(soO / COT_LUOI) });
    return { e, cells };
  });
  const caoLuoi = Math.ceil(soO / COT_LUOI) * BUOC_LUOI;
  const order = entries
    .filter((e) => !laO(e))
    .sort((a, b) => b.surf.h - a.surf.h || b.surf.w - a.surf.w || (a.name < b.name ? -1 : 1));
  // đường chân trời: mỗi cột nhớ đã chiếm tới đâu; khung vào chỗ cao nhất còn vừa (dải trống trước, rồi phần tự do)
  const vung = (cao) => {
    const day = new Array(TO_RONG).fill(KHE);
    return (w, h) => {
      let tot = null;
      for (let x = KHE; x + w + KHE <= TO_RONG; x++) {
        let y = KHE;
        for (let i = x; i < x + w; i++) y = Math.max(y, day[i]);
        if (y + h + KHE <= cao && (!tot || y < tot.y)) tot = { x, y };
      }
      if (tot)
        for (let i = tot.x - KHE; i < tot.x + w + KHE; i++)
          day[i] = Math.max(day[i], tot.y + h + KHE);
      return tot;
    };
  };
  const trongDai = vung(DAI_TRONG.h);
  const duoi = vung(Infinity);
  let cao = caoLuoi;
  const oDai = [];
  for (const e of order) {
    const f = { x: 0, y: 0, w: e.surf.w, h: e.surf.h, ax: e.ax, ay: e.ay };
    const d = trongDai(f.w, f.h);
    const c = d ?? duoi(f.w, f.h);
    f.x = c.x;
    f.y = c.y + (d ? 0 : caoLuoi);
    if (d) oDai.push(f);
    else cao = Math.max(cao, f.y + f.h + KHE);
    frames[e.name] = f;
  }
  // dải trống nằm CUỐI tờ; `dung-tileset-world.py` và `readSheet` dời nó về chỗ thật trong ảnh ô
  for (const f of oDai) f.y += cao;
  const sheet = new Surface(TO_RONG, cao + DAI_TRONG.h);
  for (const e of entries) sheet.blit(e.surf, frames[e.name].x, frames[e.name].y);
  // Một ô trên lưới = phần 16 x 16 của `surf` từ (ox, oy), ĐÙN MÉP 1 px (như `extrude` của dung-tileset-world.py): chép hàng / cột biên ra ngoài, kể cả bốn góc.
  const veO = (surf, ox, oy, col, row) => {
    for (let dy = -1; dy <= O_LUOI; dy++)
      for (let dx = -1; dx <= O_LUOI; dx++) {
        const sx = ox + Math.min(O_LUOI - 1, Math.max(0, dx));
        const sy = oy + Math.min(O_LUOI - 1, Math.max(0, dy));
        if (surf.alpha(sx, sy))
          sheet.set(
            1 + BUOC_LUOI * col + dx,
            1 + BUOC_LUOI * row + dy,
            surf.rgb(sx, sy),
            surf.alpha(sx, sy),
          );
      }
  };
  for (const e of o) veO(e.surf, 0, 0, frames[e.name].col, frames[e.name].row);
  for (const { e, cells } of cat) {
    frames[e.name].cells = cells;
    const nx = e.surf.w / O_LUOI;
    cells.forEach((c, i) =>
      veO(e.surf, (i % nx) * O_LUOI, Math.floor(i / nx) * O_LUOI, c.col, c.row),
    );
  }
  // tên khung của từng loại theo thứ tự biến thể
  const kinds = {};
  for (const e of entries) (kinds[e.kind] ??= [])[e.variant] = e.name;
  return { sheet, frames, kinds, dai: { tu: cao, den: DAI_TRONG.y, h: DAI_TRONG.h } };
}
