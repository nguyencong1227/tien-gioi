// Danh sách MÃ ẨN: thẻ KHÔNG cần duyệt nữa, bỏ khỏi trang duyệt (QUYET_DINH_M3 mục 123).
//   - CHỈ ẩn khỏi trang — KHÔNG xoá hình, mã vẽ, hay dòng manifest (game và trấn mới vẫn dùng những hình này);
//   - KHÔNG ghi tick thay (để Dev I / người duyệt tự quyết nếu thẻ nào đó cần trở lại);
//   - Từ nay thẻ nào hết cần duyệt thì thêm mã vào đây trong CÙNG PR (mục 123.3), mỗi nhóm ghi lý do (`ly_do`).
// Các mã ẩn đến từ bản tự làm (`tu-lam.mjs`): chúng KHÔNG có trong `duyet.json` nên `mergeTuLam` tạo thẻ mới cho chúng; lọc ở `catalogForClient`
// (ranh giới gửi trình duyệt) để thẻ ẩn KHÔNG bao giờ tới trang, dù tới từ `duyet.json` hay manifest.

/**
 * Các nhóm mã ẩn. `tien_to` + `tu`..`den` mở rộng thành dải mã liên tục, số đứng sau gạch nối viết 2 chữ (CD-01..CD-27).
 * `ly_do` ghi tại sao nhóm này không cần duyệt nữa (và ngầm khẳng định hình được GIỮ lại, không xoá).
 */
export const HIDDEN_GROUPS = Object.freeze([
  {
    ten: "Chân dung hộp thoại",
    tien_to: "CD",
    tu: 1,
    den: 27,
    ly_do:
      "Chân dung hộp thoại cũ, không cần duyệt lại; giữ hình vì các bản hộp thoại trước vẫn tham chiếu.",
  },
  {
    ten: "Hài (giày)",
    tien_to: "HAI",
    tu: 4,
    den: 19,
    ly_do: "Mẫu hài (giày) cũ, không cần duyệt lại; giữ hình vì nhân vật / NPC cũ vẫn dùng.",
  },
  {
    ten: "Cảnh trấn sống động",
    tien_to: "KC",
    tu: 7,
    den: 21,
    ly_do:
      "Cảnh trấn 'sống động' phiên bản cũ, không cần duyệt lại; giữ hình vì game và trấn mới vẫn render.",
  },
]);

/** Mở rộng một nhóm thành mảng mã (ví dụ CD-01..CD-27). */
function expandGroup(g) {
  const out = [];
  for (let n = g.tu; n <= g.den; n += 1) out.push(`${g.tien_to}-${String(n).padStart(2, "0")}`);
  return out;
}

/**
 * Toàn bộ mã ẩn (hợp của mọi nhóm), đóng băng — truyền vào `catalogForClient` để lọc.
 * Hiện: CD-01..27 (27) + HAI-04..19 (16) + KC-07..21 (15) = 58 thẻ (mục 123).
 */
export const HIDDEN_CODES = Object.freeze(new Set(HIDDEN_GROUPS.flatMap(expandGroup)));
