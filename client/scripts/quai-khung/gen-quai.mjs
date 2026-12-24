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
import { LOAI_XUONG_RIENG } from "./loai-xuong-rieng.mjs";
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
  ...LOAI_XUONG_RIENG,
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

export function dai(v) {
  const s = new Surface(v.w * TONG_KHUNG, v.h);
  let o = 0;
  for (const d of DONG_TAC)
    for (let k = 0; k < d.khung; k++, o++) {
      const f = v.ve(d.id, k);
      // chép THẲNG từng hàng (giữ bóng bán trong suốt, không trộn)
      for (let y = 0; y < v.h; y++)
        s.data.set(f.data.subarray(y * v.w * 4, (y + 1) * v.w * 4), (y * s.w + o * v.w) * 4);
    }
  return s;
}

export function ghiTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const v of Object.values(QUAI_KHUNG)) {
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "U.png"), dai(v).toPNG());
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
