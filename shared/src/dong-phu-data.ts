// Bảng linh dược Động phủ (QUYET_DINH_M3 mục 121 B3 lát 2, #3560): cây chín theo giờ thật trong 4 luống (`dong-phu.ts`).
// Hợp đồng đã vào main (#3558); đây là DỮ LIỆU đầu tiên. Server bật bằng cờ `DONG_PHU`, chưa nối sinh/harvest (việc sau).
//
// Ràng buộc (theo quyết định của A ở comment issue #3560 — thân issue CŨ "không thêm vật phẩm" đã bỏ):
// - Bốn thảo dược MỚI trong items.ts: nấm chi đỏ / sâm / lan băng / cúc vàng, ĐÚNG THỨ TỰ này (khớp `LOAI` 0..3 của hình
//   động phủ Dev N vẽ). Mỗi loại là nguyên liệu của >= 1 công thức luyện ở Lò đan (`DONG_PHU_HERB_RECIPES` trong recipes.ts).
// - KHÔNG bán được cho NPC: không vào `ITEM_VALUE` -> `sellPrice` = 0 (miễn giá ở data-integrity.test.ts `khong_gia`); gieo rồi
//   bán lại KHÔNG sinh Linh thạch.
// - KHÔNG quái nào rơi: trồng trong luống, không lấy từ đồ rơi (test khẳng định rời với DROP_TABLES).
// - Không lấy nguyên liệu bậc cao / đồ trùm: thảo dược là cây cỏ tự trồng, KHÔNG phải bộ phận quái.
import { sellPrice } from "./currency";
import { LinhDuocDef } from "./dong-phu";

/**
 * Bốn loại linh dược trồng được trong Động phủ, trải Luyện Khí -> Kim Đan. Mỗi loại là một nguyên liệu luyện đan MỚI
 * (không phải đồ quái rơi), thu từ luống. Chọn số gieo / giờ chín / số thu tăng dần theo chất thảo dược, trong khung hợp đồng.
 */
export const LINH_DUOC: readonly LinhDuocDef[] = [
  // Nấm Chi Đỏ (Luyện Khí): mũ đỏ, dễ trồng nhất — thu nhanh, nhiều. Linh dược đầu cho người mới mở Động phủ.
  { id: "thu_nam_chi_do", itemId: "nam_chi_do", seedCost: 5, growHours: 2, qty: 4 },
  // Sâm (Luyện Khí – Trúc Cơ): rễ lá xoè, bồi bổ — chậm hơn nấm.
  { id: "thu_sam", itemId: "sam", seedCost: 15, growHours: 4, qty: 3 },
  // Lan Băng (Trúc Cơ): cánh trong như băng, giá trị cao — thu ít hơn.
  { id: "thu_lan_bang", itemId: "lan_bang", seedCost: 40, growHours: 8, qty: 2 },
  // Cúc Vàng (Kim Đan): nở muộn, hiếm — thu ít, giá trị cao nhất.
  { id: "thu_cuc_vang", itemId: "cuc_vang", seedCost: 80, growHours: 12, qty: 2 },
];

/**
 * Kiểm chéo: mọi linh dược KHÔNG sinh tiền khi gieo rồi bán lại cho NPC. Thảo dược sellPrice = 0 (không bán được) nên
 * `seedCost >= qty x sellPrice` luôn đúng; giữ lại như chốt chặn phòng ai vô tình cho thảo dược giá bán > 0.
 */
export function checkLinhDuocNoProfit(table: readonly LinhDuocDef[] = LINH_DUOC): string[] {
  const out: string[] = [];
  for (const h of table) {
    const sell = sellPrice(h.itemId) * h.qty;
    if (h.seedCost < sell)
      out.push(`${h.id}: gieo lời ${sell - h.seedCost} khi bán lại (${h.itemId})`);
  }
  return out;
}
