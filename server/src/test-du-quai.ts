// Kiểm số quái của một phòng VỪA MỞ cho test phòng Colyseus thật.
import type { World } from "./world";

/** Số con được phép thiếu ngay lúc mở phòng. Đo 3.000 lượt sinh mỗi bản đồ Tiled: Lang Hoang có 6 lượt thiếu, Uy Vân Kinh 2, các bản đồ yêu tộc 0. */
export const THIEU_LUC_MO = 2;
const LUOT_BU = 5;

/**
 * Phòng phải có ĐÚNG `tong` quái, cho phép thiếu vài con lúc mở: `spawnMonster` bốc chỗ ngẫu nhiên, hết 40 lượt thì không sinh và để nhịp `topUpMonsters`
 * (10 giây) bù. Kiểm thẳng `size === tong` ngay khi vào phòng vì thế đỏ oan. Hàm này gọi chính `topUpMonsters` thay vì ngồi chờ 10 giây.
 * Thừa quái, thiếu quá `THIEU_LUC_MO`, hoặc bù mãi không đủ thì ném lỗi.
 */
export async function kiemDuQuai(w: World, tong: number): Promise<void> {
  const luc = w.state.monsters.size;
  if (luc > tong || luc < tong - THIEU_LUC_MO)
    throw new Error(`phòng '${w.map.def.id}' mở ra có ${luc} quái, mong ${tong}`);
  // nạp động: nạp tĩnh sẽ kéo `store.ts` vào trước khi test đặt DATA_DIR
  const { topUpMonsters } = await import("./systems/monsters");
  for (let i = 0; i < LUOT_BU && w.state.monsters.size < tong; i++) topUpMonsters(w);
  const sau = w.state.monsters.size;
  if (sau !== tong) throw new Error(`phòng '${w.map.def.id}' bù quái xong có ${sau}, mong ${tong}`);
}
