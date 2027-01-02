# Danh mục cảnh quan chờ bản đồ

Tệp ở đây đúng khung của [`docs/canh-quan/README.md`](../canh-quan/README.md) nhưng bản đồ chưa có trong `shared/`, nên chưa đặt vào `docs/canh-quan/` được (test ở đó đòi id bản đồ thật). Khi PR nối bản đồ thêm id vào `shared/`, chuyển tệp sang `docs/canh-quan/` trong cùng PR.

| Tệp | Bản đồ | Issue |
|---|---|---|
| `me_hat_hoang.md` | Mê Hạt Hoang | #3669 |

## Nối Mê Hạt Hoang vào game

Hình đã được người dùng duyệt hết: KC-44 (đồ cảnh đặt tay), KC-48 (nền đất), KC-49 (loài rải), KC-54 và KC-55 (bố cục). Tờ loài rải đã ghi sẵn: `docs/art/tu-lam/canh-quan/to-me_hat_hoang.png` và `.json`. PR nối bản đồ làm các bước:

1. Chuyển `me_hat_hoang.md` sang `docs/canh-quan/`. Trong `client/scripts/canh-quan/dung-to.mjs` chuyển id từ `TO_CHO` lên `TO_BAN_DO`, rồi thêm dòng cùng tên vào `CANH_QUAN_TU_LAM` của `client/scripts/art/dung-tileset-world.py`.
2. Chép bảng màu `MAU_ME_HAT` (`client/scripts/khu-dan-cu/phac-nen-me-hat.ts`) vào `GROUND_PALETTES` và thêm id vào `GROUND_APPROVED_MAPS`. Chưa chép trước vì bảng này nằm trong JS mà tổng JS đang sát trần 608 KB.
3. Bố cục lấy từ `client/scripts/khu-dan-cu/phac-me-hat-rong.ts`; đồ cảnh đặt tay ở `client/scripts/canh-quan/vung/me-hat-hoang.mjs`, nối vào `vat-khu.ts` theo cách của Hàn Giao Lĩnh (`VE_GIAO`).
4. Dựng `tileset_world.png` và `scenery.json` của gói, chạy `check:budget`. Mẫu để theo là các commit Hàn Giao Lĩnh (#3426).
