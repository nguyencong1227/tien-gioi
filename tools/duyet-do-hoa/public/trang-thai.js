// Trạng thái duyệt của một mã (#2801, mục 97: tick cũ KHÔNG tính cho bản mới). Thuần hàm, không chạm DOM: `app.js` dùng và `trang-thai.test.ts` kiểm.

export const laTuLam = (p) => !!p && p.nguon === "tu-lam";

/** Định danh MỘT bản tự làm (chữ + ngày vẽ): vẽ lại cùng chữ vào ngày khác là bản khác. */
export const khoaBan = (p) => `${p.chu}@${p.ngay ?? ""}`;

/** Danh sách ghi vào quyết định lúc tick: mọi bản tự làm XEM ĐƯỢC đang hiện trên thẻ. */
export const banDangHien = (phuongAn) =>
  phuongAn.filter((p) => laTuLam(p) && p.co_hinh).map(khoaBan);

/** Quyết định còn hiệu lực: giữ hình hiện tại, hoặc chọn một phương án còn trên trang (gói ngoài đã gỡ thì hết hiệu lực). */
export const conHieuLuc = (qd, phuongAn) =>
  !!qd && (qd.phuong_an === "GIU" || phuongAn.some((p) => p.chu === qd.phuong_an));

/**
 * Các bản tự làm MỚI HƠN lần duyệt `qd` (người dùng chưa xem khi tick).
 *  - Quyết định có `da_xem` (tick từ sau #2801): mới = không nằm trong danh sách đã xem.
 *  - Quyết định cũ chỉ có `luc`: so NGÀY. Bản KHÁC cái đã chọn vẽ cùng ngày cũng tính là mới (`ngay` không có giờ nên không biết trước hay sau: thà hỏi lại một lần còn hơn giấu);
 *    chính bản đã chọn thì phải vẽ SAU ngày duyệt. Quyết định sửa tay không có `luc`: không có gì để so, giữ nguyên là đã duyệt.
 */
export function banMoi(qd, phuongAn) {
  if (!qd) return [];
  const daXem = Array.isArray(qd.da_xem) ? new Set(qd.da_xem) : null;
  const ngayDuyet = typeof qd.luc === "string" ? qd.luc.slice(0, 10) : "";
  return phuongAn.filter((p) => {
    if (!laTuLam(p) || !p.co_hinh) return false;
    if (daXem) return !daXem.has(khoaBan(p));
    if (!ngayDuyet || !p.ngay) return false;
    return p.chu === qd.phuong_an ? p.ngay > ngayDuyet : p.ngay >= ngayDuyet;
  });
}

export const daDuyetThe = (qd, phuongAn) =>
  conHieuLuc(qd, phuongAn) && banMoi(qd, phuongAn).length === 0;
