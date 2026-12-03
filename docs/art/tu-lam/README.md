# Bản tự làm đưa vào trang duyệt đồ hoạ (Dev I)

Thư mục này là CỬA VÀO của đồ hoạ tự làm (QUYET_DINH_M3 mục 78 / 79): thả ảnh + khai vào `manifest.json`, trang duyệt (`tools/duyet-do-hoa`) tự hiện hình HIỆN TẠI cạnh bản tự làm để người dùng tick.
**Chưa tick thì KHÔNG thay hình thật** (`docs/THIET_KE_DO_HOA_TU_LAM.md` mục 1 / 5). Không cần khởi động lại dịch vụ: trang đọc lại manifest mỗi lần hỏi, quay lại tab là thấy.

## Cách thêm một bản tự làm

1. Đặt ảnh PNG vào `docs/art/tu-lam/<mã>/<tên>.png` (vd `Q-02/T.png`). Tên thư mục / tệp chỉ gồm chữ số ASCII, `-`, `_`, `.` (không dấu cách, không `%`, không `..`).
2. Khai trong `manifest.json`:

```json
{
  "phien_ban": 1,
  "ma": {
    "Q-02": {
      "phuong_an": [
        { "chu": "T", "ten": "sói xám v1", "anh": "Q-02/T.png", "chu_thich": "viền tối, ba sắc độ", "co_goc": [40, 40], "ngay": "2026-12-03" },
        { "chu": "U", "ten": "sói xám chạy", "anh": "Q-02/U.png", "co_goc": [40, 40], "so_khung": 4 }
      ]
    }
  }
}
```

- **`chu`: chỉ `T` đến `Z`** (A-C dành cho gói ngoài của `docs/art/huong-moi/duyet.json`). Mỗi mã tối đa 7 phương án tự làm, không trùng chữ.
- **Gộp vào thẻ CÙNG mã** của `duyet.json` (hình hiện tại + A-C có sẵn ở đó). Mã CHƯA có trong `duyet.json` thì thêm `doi_tuong` (bắt buộc), `nhom` (`NV` / `NPC` / `Q` / `T` / `VP` / `HU` / `UI` / `NEN`: vào nhóm cùng kiểu; bỏ trống thì vào nhóm "Mã mới do bản tự làm") và `hien_tai` (`{ "anh": "<mã>/hien-tai.png", "chu_thich": "..." }`) để có hình so sánh.
- **Hoạt ảnh:** `so_khung` > 1 thì ảnh là MỘT DẢI NGANG `so_khung` khung, mỗi khung `co_goc` = `[rộng, cao]` (bắt buộc khi nhiều khung); trang hiện cả dải lẫn bản chạy.
- Giữ ĐÚNG cỡ khung và neo của hình đang dùng (`docs/THIET_KE_DO_HOA_TU_LAM.md` mục 3) để lúc thay hình thật không phải sửa logic.
- Ảnh thiếu tệp thì phương án vẫn hiện nhưng KHÔNG tick được; manifest sai ở mã nào thì mã đó bị bỏ và trang báo lỗi ở đầu trang (mã khác vẫn dùng bình thường).

Khi người dùng tick, thư "`Q-02 (Hôi Lang) -> T (Tự làm: sói xám v1) đã duyệt`" gửi cho Dev I và Dev A, và quyết định ghi vào `~/TT/orchestra/DUYET_DO_HOA.json` (chỉ đọc với dev). Chi tiết công cụ và cách chạy thử: `tools/duyet-do-hoa/README.md`.
