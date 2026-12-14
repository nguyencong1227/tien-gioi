// Đại Thừa SAU nội dung (#1703, mô hình kinh tế của chương 9, mục 75 đợt 3): săn solo sáu loài Kiếm Trạch (Âm Binh, Cổ Chiến Khôi Binh, Kiếm Linh, Thiết Giáp Âm Binh, Âm Tướng, Cổ Chiến Khôi Lỗi),
// nhịp cả cảnh giới, thu nhập Linh thạch so với phí rèn ba món chính bộ VIII. CÙNG mô hình với Luyện Hư / Hợp Thể (`luyen-hu-hop-the-kinh-te.ts`: `Chuong`, `chuongSolo`, `chuongEconomy`...), chỉ thay danh sách loài,
// công thức và cách dựng danh sách săn (`withDaiThua`), nên đổi số quái / đồ / phí thì bảng ở `docs/CAN_BANG.md` đổi theo (`can-bang-sync.test.ts` giữ bản sinh khớp tệp).
// Bảng "Săn solo" là căn cứ chọn `minRealm` của nhiệm vụ chương 9 (`shared/src/kiem-trach-chuoi.test.ts`): bước giết của chuỗi phải làm được một mình (ô "không an toàn solo" = chưa làm được).
// Chỉ tính quái thường (cả năm nguyên liệu ba món chính đều có loài thường rơi, kể cả Hỗn Nguyên Kim Tủy từ Cổ Chiến Khôi Lỗi); bốn trùm Kiếm Trạch ở mục "Trùm nhiều chiêu trên dữ liệu thật".
import { DAI_THUA_RECIPES, MONSTER_BY_ID, WILD_MONSTERS, type RecipeDef } from "@tien-gioi/shared";
import {
  chuongBo,
  chuongEconomy,
  chuongFeeHours,
  chuongMaterials,
  chuongPacing,
  chuongSolo,
  hopTheEconomy,
  renderChuong,
  withLuyenHuHopThe,
  type Chuong,
} from "./luyen-hu-hop-the-kinh-te";

/** Sáu loài thường của Kiếm Trạch (`docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 3). */
export const DAI_THUA_MONSTER_IDS = [
  "kiem_linh",
  "co_chien_khoi_binh",
  "am_binh",
  "thiet_giap_am_binh",
  "am_tuong",
  "co_chien_khoi_loi",
] as const;

/** Ba món CHÍNH bộ VIII (kiếm, bào, phù: mặc được từ Sơ kỳ như các bộ trước); hài / tướng lệnh bội rèn riêng không tính vào phí. */
const CHINH_VIII = ["kiem_tan_y", "bao_khoi_giap", "phu_khoi_hach"];

/** Chạy `fn` với quái các cảnh giới trước, VÀ sáu loài Đại Thừa Kiếm Trạch trong danh sách săn của mô hình, rồi khôi phục (lớp ngoài cùng `withKimDan` lo phần khôi phục). */
export function withDaiThua<T>(fn: () => T): T {
  return withLuyenHuHopThe(() => {
    for (const id of DAI_THUA_MONSTER_IDS)
      if (!WILD_MONSTERS.includes(MONSTER_BY_ID[id])) WILD_MONSTERS.push(MONSTER_BY_ID[id]);
    return fn();
  });
}

const daiThuaRecipes = (): RecipeDef[] =>
  DAI_THUA_RECIPES.filter((r) => CHINH_VIII.includes(r.output.itemId));

const DAI_THUA: Chuong = {
  realm: 8,
  ids: DAI_THUA_MONSTER_IDS,
  get recipes() {
    return daiThuaRecipes();
  },
  carry: (m) => Math.max(0, hopTheEconomy(m).tiers.at(-1)!.surplus),
  wrap: withDaiThua,
};

export const daiThuaEconomy = (m = 1) => chuongEconomy(DAI_THUA, m);
export const daiThuaSolo = () => withDaiThua(() => chuongSolo(DAI_THUA));
export const daiThuaPacing = (m = 1) => chuongPacing(DAI_THUA, m);
export const daiThuaMaterials = () => chuongMaterials(DAI_THUA);
export const daiThuaBo = () => withDaiThua(() => chuongBo(DAI_THUA));
export const daiThuaFeeHours = () => chuongFeeHours(daiThuaEconomy());

/** Mục Markdown "Đại Thừa sau nội dung" cho `docs/CAN_BANG.md`. */
export function renderDaiThuaSau(): string {
  const ten = DAI_THUA_MONSTER_IDS.map((id) => MONSTER_BY_ID[id].name).join(", ");
  return `## Đại Thừa sau nội dung (#1703, kinh tế chương 9)

${renderChuong(DAI_THUA, `Sáu loài Kiếm Trạch (\`docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md\` mục 3): ${ten}. Trùm ở mục "Trùm nhiều chiêu trên dữ liệu thật".`, "bộ VIII")}`;
}
