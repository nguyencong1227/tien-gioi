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
- **Nhiều động tác trong một dải:** thêm `dong_tac`: `[{ "ten": "Đi", "khung": 8, "ms": 90, "lap": true }, ...]` theo đúng thứ tự khung, tổng `khung` = `so_khung`; trang chạy riêng từng động tác, có tên. Quái nhiều khung (mục 97) dùng chữ `U`, sinh bằng `node client/scripts/quai-khung/gen-quai.mjs --tu-lam`.
- Giữ ĐÚNG cỡ khung và neo của hình đang dùng (`docs/THIET_KE_DO_HOA_TU_LAM.md` mục 3) để lúc thay hình thật không phải sửa logic.
- Ảnh thiếu tệp thì phương án vẫn hiện nhưng KHÔNG tick được; manifest sai ở mã nào thì mã đó bị bỏ và trang báo lỗi ở đầu trang (mã khác vẫn dùng bình thường).

## Xem trước ở máy mình, và khi nào người dùng thấy

- **Xem trước (không cần chờ ai)**: từ thư mục repo của mình, chạy trang ở cổng riêng và tệp quyết định tạm (KHÔNG đụng `~/TT/orchestra/DUYET_DO_HOA.json` thật), rồi mở `http://127.0.0.1:<cổng>/`:

```bash
DUYET_HOST=127.0.0.1 DUYET_PORT=<cổng trống, vd 8098> DUYET_ALLOW_LOOPBACK=1 DUYET_OUT=/tmp/duyet-thu.json DUYET_SEND=/bin/true npm run duyet-do-hoa
```

  Mặc định nó đọc `docs/art/tu-lam/manifest.json` và ảnh của nhánh đang làm; mã sai hoặc thiếu ảnh hiện ở khung đỏ đầu trang. Test `tools/duyet-do-hoa/tu-lam.test.ts` cũng kiểm manifest THẬT này (đỏ khi chữ trùng `duyet.json` hoặc thiếu tệp), nên `npm test` bắt lỗi trước CI.
- **Người dùng thấy khi nào**: dịch vụ thật chạy từ bản checkout riêng của điều phối (`git pull --ff-only` chỉ khi dịch vụ (khởi động lại)), nên tệp của I tới trang của người dùng sau khi PR merge vào `main` VÀ dịch vụ được khởi động lại. Dev không tự khởi động lại dịch vụ: PR có đụng `docs/art/tu-lam/` thì nhắn A để báo điều phối.

Khi người dùng tick, thư "`Q-02 (Hôi Lang) -> T (Tự làm: sói xám v1) đã duyệt`" gửi cho Dev I và Dev A, và quyết định ghi vào `~/TT/orchestra/DUYET_DO_HOA.json` (chỉ đọc với dev). Chi tiết công cụ và cách chạy thử: `tools/duyet-do-hoa/README.md`.
