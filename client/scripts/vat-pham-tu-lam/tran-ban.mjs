// Icon ba trận bàn (#3611): chính là icon đã phác trên thẻ TP-04 (`banDo` ở `tran-phap/tran-phap.mjs`), nay thành vật phẩm trong túi nên có thẻ VP riêng.
import { banDo } from "../tran-phap/tran-phap.mjs";

/** Vẽ một icon lên `s` (24x24, đang trống). */
export function veTranBan(s, loai) {
  s.data.set(banDo(loai).data);
  return s;
}

export const TRAN_BAN_NGAY = "2027-01-01";
/** Id vật phẩm (`shared/src/items.ts`) kèm mã thẻ duyệt. Hình đã vào game (vật phẩm mới, không có hình cũ để giữ); người dùng chọn khác thì vẽ lại. */
export const ICON_TRAN_BAN = {
  tran_ban_tu_linh: {
    ma: "VP-287",
    ten: "Tụ Linh Trận Bàn",
    loai: "tu_linh",
    chu_thich: "24x24: bàn ngọc tròn, dấu xoáy sáng ở giữa; cùng hình với trận bàn trên thẻ TP-01",
  },
  tran_ban_ho_tran: {
    ma: "VP-288",
    ten: "Huyền Quy Hộ Trận",
    loai: "ho_tran",
    chu_thich:
      "24x24: bàn đồng vuông vát góc, dấu khiên sáng; cùng hình với trận bàn trên thẻ TP-02",
  },
  tran_ban_khon_tran: {
    ma: "VP-289",
    ten: "Thiên La Khốn Trận",
    loai: "khon_tran",
    chu_thich: "24x24: bàn sắt sáu cạnh, dấu lưới đan chéo; cùng hình với trận bàn trên thẻ TP-03",
  },
};
