// Độ Kiếp SAU nội dung (#1703, mô hình kinh tế của chương 10, mục 75 đợt 3): săn solo sáu loài Thiên Môn Hạ (Tàn Ảnh Âm Binh, Tàn Ảnh Giao, Tàn Ảnh Lang, Hào Quang Linh, Xích Ảnh Thủ, Tàn Ảnh Hạt),
// nhịp cả cảnh giới, thu nhập Linh thạch so với phí rèn ba món chính bộ IX. CÙNG mô hình với Đại Thừa (`dai-thua-kinh-te.ts`: `Chuong`, `chuongSolo`, `chuongEconomy`...), chỉ thay danh sách loài, công thức và
// cách dựng danh sách săn (`withDoKiep`), nên đổi số quái / đồ / phí thì bảng ở `docs/CAN_BANG.md` đổi theo (`can-bang-sync.test.ts` giữ bản sinh khớp tệp).
// Bảng "Săn solo" là căn cứ chọn `minRealm` của nhiệm vụ chương 10 (lát 10-C): bước giết của chuỗi phải làm được một mình (ô "không an toàn solo" = chưa làm được).
// Chỉ tính quái thường: hai vật CHỈ từ trùm (Côn Bằng Tàn Vũ, Bạch Hổ Sát Cốt) không tính giờ cày; bộ Độ Kiếp là CẢNH GIỚI ĐỈNH nên sau bộ IX thanh tu vi chỉ để tích.
import { DO_KIEP_RECIPES, MONSTER_BY_ID, WILD_MONSTERS, type RecipeDef } from "@tien-gioi/shared";
import {
  chuongBo,
  chuongEconomy,
  chuongFeeHours,
  chuongMaterials,
  chuongPacing,
  chuongSolo,
  renderChuong,
  type Chuong,
} from "./luyen-hu-hop-the-kinh-te";
import { DAI_THUA_MONSTER_IDS, daiThuaEconomy, withDaiThua } from "./dai-thua-kinh-te";

/** Sáu loài thường của Thiên Môn Hạ (`docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 4). */
export const DO_KIEP_MONSTER_IDS = [
  "tan_anh_am_binh",
  "tan_anh_giao",
  "tan_anh_lang",
  "hao_quang_linh",
  "xich_anh_thu",
  "tan_anh_hat",
] as const;

/** Ba món CHÍNH bộ IX (kiếm, bào, phù: mặc được từ Sơ kỳ như các bộ trước); hài / ngọc bội rèn riêng không tính vào phí. */
const CHINH_IX = ["kiem_pha_an", "bao_hao_quang", "phu_phong_an"];

/** Chạy `fn` với quái các cảnh giới trước (kể cả sáu loài Kiếm Trạch), VÀ sáu loài Độ Kiếp Thiên Môn Hạ trong danh sách săn của mô hình, rồi khôi phục (lớp ngoài cùng `withKimDan` lo phần khôi phục). */
export function withDoKiep<T>(fn: () => T): T {
  return withDaiThua(() => {
    for (const id of DO_KIEP_MONSTER_IDS)
      if (!WILD_MONSTERS.includes(MONSTER_BY_ID[id])) WILD_MONSTERS.push(MONSTER_BY_ID[id]);
    return fn();
  });
}

const doKiepRecipes = (): RecipeDef[] =>
  DO_KIEP_RECIPES.filter((r) => CHINH_IX.includes(r.output.itemId));

const DO_KIEP: Chuong = {
  realm: 9,
  ids: DO_KIEP_MONSTER_IDS,
  get recipes() {
    return doKiepRecipes();
  },
  carry: (m) => Math.max(0, daiThuaEconomy(m).tiers.at(-1)!.surplus),
  wrap: withDoKiep,
};

export const doKiepEconomy = (m = 1) => chuongEconomy(DO_KIEP, m);
export const doKiepSolo = () => withDoKiep(() => chuongSolo(DO_KIEP));
export const doKiepPacing = (m = 1) => chuongPacing(DO_KIEP, m);
export const doKiepMaterials = () => chuongMaterials(DO_KIEP);
export const doKiepBo = () => withDoKiep(() => chuongBo(DO_KIEP));
export const doKiepFeeHours = () => chuongFeeHours(doKiepEconomy());
/** Mọi id quái Đại Thừa (để test kiểm `withDoKiep` thêm cả hai chương). */
export const DAI_THUA_VA_DO_KIEP_IDS = [...DAI_THUA_MONSTER_IDS, ...DO_KIEP_MONSTER_IDS];

/** Mục Markdown "Độ Kiếp sau nội dung" cho `docs/CAN_BANG.md`. */
export function renderDoKiepSau(): string {
  const ten = DO_KIEP_MONSTER_IDS.map((id) => MONSTER_BY_ID[id].name).join(", ");
  return `## Độ Kiếp sau nội dung (#1703, kinh tế chương 10)

${renderChuong(DO_KIEP, `Sáu loài Thiên Môn Hạ (\`docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md\` mục 4): ${ten}. Trùm ở mục "Trùm nhiều chiêu trên dữ liệu thật".`, "bộ IX")}`;
}
