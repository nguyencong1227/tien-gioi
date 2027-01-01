/* global process */
// Sinh quái nhiều khung (QUYET_DINH_M3 mục 97) ra TRANG DUYỆT: `node client/scripts/quai-khung/gen-quai.mjs --tu-lam [thư mục]` ghi `<mã>/U.png`
// (MỘT dải ngang, các động tác nối nhau theo thứ tự `DONG_TAC`) + phương án U trong manifest. Phương án T (bản đang dùng) và mã khác GIỮ NGUYÊN.
// Không ghi vào tài sản của game: hình mới chỉ vào game khi người dùng tick U.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { DONG_TAC, TONG_KHUNG } from "./dong-tac.mjs";
import { BACH_NGACH_HO } from "./bach-ngach-ho.mjs";
import { BACH_VAN_MANH_HO } from "./bach-van-manh-ho.mjs";
import { BACH_VAN_THIEU_HO } from "./bach-van-thieu-ho.mjs";
import { BAN_VAN_HO } from "./ban-van-ho.mjs";
import { DA_LANG } from "./da-lang.mjs";
import { HAC_PHONG_LANG } from "./hac-phong-lang.mjs";
import { HAN_LANG } from "./han-lang.mjs";
import { HO } from "./ho.mjs";
import { HO_AU } from "./ho-au.mjs";
import { HO_LY } from "./ho-ly.mjs";
import { HUYET_NGUYET_LANG } from "./huyet-nguyet-lang.mjs";
import { KIM_TRAO_HO } from "./kim-trao-ho.mjs";
import { LANG } from "./lang.mjs";
import { LIET_HO_TUONG } from "./liet-ho-tuong.mjs";
import { NGAN_NGUYET_LANG } from "./ngan-nguyet-lang.mjs";
import { LOAI_TRUM } from "./loai-trum.mjs";
import { LOAI_XUONG_RIENG } from "./loai-xuong-rieng.mjs";
import { HUNG_AU } from "./hung-au.mjs";
import { HAC_HUNG } from "./hac-hung.mjs";
import { THIET_BI_HUNG } from "./thiet-bi-hung.mjs";
import { BAN_SON_HUNG } from "./ban-son-hung.mjs";
import { KIM_BOI_HUNG } from "./kim-boi-hung.mjs";
import { THAI_NHAC_HUNG } from "./thai-nhac-hung.mjs";
import { U_LINH_HUNG } from "./u-linh-hung.mjs";
import { CUU_VI_THIEN_HO } from "./cuu-vi-thien-ho.mjs";
import { HONG_DIEP_HO } from "./hong-diep-ho.mjs";
import { HUYEN_HO } from "./huyen-ho.mjs";
import { NGAN_HO } from "./ngan-ho.mjs";
import { NGU_VI_YEU_HO } from "./ngu-vi-yeu-ho.mjs";
import { NHI_VI_LINH_HO } from "./nhi-vi-linh-ho.mjs";
import { TAN_ANH_LANG } from "./tan-anh-lang.mjs";
import { THO } from "./tho.mjs";
import { THUONG_NGUYET_LANG } from "./thuong-nguyet-lang.mjs";
import { XICH_DIEM_LANG } from "./xich-diem-lang.mjs";

/** Loài đã có bản nhiều khung: id trong game -> `{ ma, w, h, rieng (tên động tác riêng), chu_thich, ngay, ve(dongTac, khung) }`. */
export const QUAI_KHUNG = {
  tho: THO,
  lang: LANG,
  ho: HO,
  suong_ho: HO_LY,
  han_lang: HAN_LANG,
  da_lang: DA_LANG,
  hac_phong_lang: HAC_PHONG_LANG,
  huyet_nguyet_lang: HUYET_NGUYET_LANG,
  xich_diem_lang: XICH_DIEM_LANG,
  thuong_nguyet_lang: THUONG_NGUYET_LANG,
  ngan_nguyet_lang: NGAN_NGUYET_LANG,
  ho_au: HO_AU,
  bach_van_thieu_ho: BACH_VAN_THIEU_HO,
  ho_van: BAN_VAN_HO,
  ho_kim_cuong: KIM_TRAO_HO,
  bach_van_manh_ho: BACH_VAN_MANH_HO,
  ho_liet_vuong: LIET_HO_TUONG,
  bach_ngach_ho: BACH_NGACH_HO,
  tan_anh_lang: TAN_ANH_LANG,
  ngan_ho: NGAN_HO,
  nhi_vi_linh_ho: NHI_VI_LINH_HO,
  hong_diep_ho: HONG_DIEP_HO,
  huyen_ho: HUYEN_HO,
  ngu_vi_yeu_ho: NGU_VI_YEU_HO,
  cuu_vi_thien_ho: CUU_VI_THIEN_HO,
  hung_au: HUNG_AU,
  hung_non: HAC_HUNG,
  thiet_bi_hung: THIET_BI_HUNG,
  ban_son_hung: BAN_SON_HUNG,
  kim_boi_hung: KIM_BOI_HUNG,
  thai_nhac_hung: THAI_NHAC_HUNG,
  hung_u_lanh: U_LINH_HUNG,
  ...LOAI_XUONG_RIENG,
  ...LOAI_TRUM,
};

export const dongTacCua = (v) =>
  DONG_TAC.map(({ id, ten, khung, ms, lap }) => ({
    ten: id === "rieng" ? v.rieng : ten,
    khung,
    ms,
    lap,
  }));

/**
 * Nhịp chân ghi vào manifest để client đặt tốc độ khung: `tru` = phần chu kì chân chạm đất, `sai` = quãng chân lùi lúc chạm đất (px),
 * `quang` = quãng thân tiến trong MỘT chu kì động tác (px) = sai / tru; đi đúng quãng đó mỗi chu kì thì chân không trượt.
 */
export const buocCua = (v) => {
  const { dat, saiDi, saiChay, truDi = 0.62, truChay = 0.34 } = v.soDo;
  const nhip = (tru, sai) => ({ tru, sai, quang: Math.round((sai / tru) * 10) / 10 });
  return { dat, di: nhip(truDi, saiDi), chay: nhip(truChay, saiChay) };
};

/** Tên động tác trong game (hợp đồng client `docs/QUAI_NHIEU_KHUNG.md`, #2659). */
const TEN_GAME = {
  tho: "idle",
  di: "walk",
  chay: "run",
  danh: "attack",
  trung: "hurt",
  chet: "die",
  rieng: "special",
};

/**
 * Manifest GAME v1 của một loài, ghi vào gói khi hình được tick. `v.khungCham` = khung đòn chạm đích (mặc định 3), `v.moiMs` = quãng cách động tác riêng
 * (mặc định 9 giây), `v.chayTu` = tốc độ bắt đầu chạy (px/s, chỉ khai khi loài chạy lạ; vắng thì client tự suy từ quãng chân).
 */
export function manifestGame(v) {
  const m = { v: 1, w: v.w, h: v.h };
  for (const { id, khung, ms } of DONG_TAC) m[TEN_GAME[id]] = { n: khung, ms };
  const b = buocCua(v);
  m.walk.stride = b.di.quang;
  m.run.stride = b.chay.quang;
  m.attack.hit = v.khungCham ?? 3;
  m.special.name = v.rieng;
  m.special.everyMs = v.moiMs ?? 9000;
  if (v.chayTu !== undefined) m.runFrom = v.chayTu;
  return m;
}

/** Dải mọi khung của một loài. `khung` = các khung đã vẽ sẵn theo thứ tự `DONG_TAC` (test dùng lại, khỏi vẽ hai lần); vắng thì vẽ. */
export function dai(v, khung) {
  const s = new Surface(v.w * TONG_KHUNG, v.h);
  let o = 0;
  for (const d of DONG_TAC)
    for (let k = 0; k < d.khung; k++, o++) {
      const f = khung?.[o] ?? v.ve(d.id, k);
      // chép THẲNG từng hàng (giữ bóng bán trong suốt, không trộn)
      for (let y = 0; y < v.h; y++)
        s.data.set(f.data.subarray(y * v.w * 4, (y + 1) * v.w * 4), (y * s.w + o * v.w) * 4);
    }
  return s;
}

/** Ghi ảnh + manifest vào `dir`; `anh` = false thì chỉ manifest; `loai` = bảng loài khác (hình chờ duyệt chưa vào `QUAI_KHUNG`). */
export function ghiTuLam(dir, { anh = true, loai = QUAI_KHUNG } = {}) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const v of Object.values(loai)) {
    if (anh) {
      fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
      fs.writeFileSync(path.join(dir, v.ma, "U.png"), dai(v).toPNG());
    }
    const cu = manifest.ma[v.ma] ?? { phuong_an: [] };
    const phuongAn = cu.phuong_an.filter((p) => p.chu !== "U");
    phuongAn.push({
      chu: "U",
      ten: "tự làm v2, nhiều khung",
      anh: `${v.ma}/U.png`,
      chu_thich: v.chu_thich,
      co_goc: [v.w, v.h],
      so_khung: TONG_KHUNG,
      dong_tac: dongTacCua(v),
      buoc: buocCua(v),
      ngay: v.ngay,
    });
    manifest.ma[v.ma] = {
      ...v.the,
      ...cu,
      phuong_an: phuongAn.sort((a, b) => (a.chu < b.chu ? -1 : 1)),
    };
  }
  manifest.ma = Object.fromEntries(
    Object.entries(manifest.ma).sort(([a], [b]) => (a < b ? -1 : 1)),
  );
  const text = JSON.stringify(manifest, null, 2).replace(
    /\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g,
    "[$1, $2]",
  );
  fs.writeFileSync(file, `${text}\n`);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const i = process.argv.indexOf("--tu-lam");
  if (i >= 0)
    ghiTuLam(
      path.resolve(
        process.argv[i + 1] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
      ),
    );
}
