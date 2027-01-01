/* global process */
// Tờ mẫu năm trùm Mê Hạt Hoang (QUYET_DINH_M3 mục 134), CHỜ DUYỆT, chưa vào game: `node client/scripts/quai-khung/mau-me-hat.mjs [--tu-lam] [thư mục ra]`.
// Mặc định ghi mỗi con một tờ xem vào `docs/screenshots/me-hat`; `--tu-lam` ghi dải `<mã>/U.png` + manifest trang duyệt vào `docs/art/tu-lam`.
// Năm loài này do Tiên Giới tự đặt, KHÔNG theo nguồn Vạn Kiếp (mục 132.5). Duyệt xong và có dữ liệu thì chuyển sang `loai-trum.mjs`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { ghiTuLam } from "./gen-quai.mjs";
import { toMau } from "./mau-han-giao.mjs";
import { DOC_HOA_TIEN_CHUONG } from "./trum-doc-hoa-tien-chuong.mjs";
import { LUU_SA_NGHI_SU } from "./trum-luu-sa-nghi-su.mjs";
import { ME_HAT_TE_TU } from "./trum-me-hat-te-tu.mjs";
import { SONG_VI_COT_HAT } from "./trum-song-vi-cot-hat.mjs";
import { THOI_NHAT_GIAP_TRUNG } from "./trum-thoi-nhat-giap-trung.mjs";

/** Khoá là id dự kiến trong game. */
export const TRUM_ME_HAT = {
  song_vi_cot_hat: SONG_VI_COT_HAT,
  luu_sa_nghi_su: LUU_SA_NGHI_SU,
  thoi_nhat_giap_trung: THOI_NHAT_GIAP_TRUNG,
  doc_hoa_tien_chuong: DOC_HOA_TIEN_CHUONG,
  me_hat_te_tu: ME_HAT_TE_TU,
};

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const duyet = process.argv.includes("--tu-lam");
  const ra = path.resolve(
    process.argv.slice(2).find((a) => !a.startsWith("--")) ??
      fileURLToPath(
        new URL(`../../../docs/${duyet ? "art/tu-lam" : "screenshots/me-hat"}`, import.meta.url),
      ),
  );
  fs.mkdirSync(ra, { recursive: true });
  if (duyet) ghiTuLam(ra, { loai: TRUM_ME_HAT });
  else
    for (const [id, v] of Object.entries(TRUM_ME_HAT))
      fs.writeFileSync(path.join(ra, `${id}.png`), toMau(v).toPNG());
}
