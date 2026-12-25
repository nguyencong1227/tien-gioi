# Vùng ẩn truyền thừa: vùng mẫu 1 "Hàn Mai Lư" (A chốt, #2655)

Cơ chế: `docs/THIET_KE_VUNG_AN.md`. Khảo sát nội dung và các ý còn lại (Kiếm Đài, Xà Trủng, Yêu Phong Mộ): `docs/VUNG_AN_E_DE_XUAT.md` (PR #2788).
Chỗ nào tài liệu này khác bản khảo sát thì theo tài liệu này. Mẫu 1 chỉ dùng thứ máy chủ ĐÃ có (`HiddenZoneDef`): không điều kiện ban đêm, không vật mang theo, không bẫy.

## 1. Lối vào (bản đồ `han_van`)
- Điều kiện: cảnh giới Nguyên Anh (`reqRealm: 4`; quái Hàn Vân là quái Nguyên Anh) và đứng đúng chỗ đang mở. Thiếu thì im lặng.
- `radius: 40`, `periodMs`: 6 giờ.
- 5 chỗ ứng viên, mỗi chỗ một khe đá `da_khe` GIỐNG HỆT (cùng hình, cùng dấu hiệu cánh mai / tuyết tan). Khe đá là vật đặt tay trong `MapDef.props` của `han_van` (thêm loại `da_khe` vào `PROP_KINDS`, không chặn), nên máy khách vẽ được mà không biết chỗ nào đang mở.
- Chỗ ứng viên ở `server/src/hidden/zones.ts`, cách khe đá một ô về phía nam. Chọn nơi đi được, ngoài trạm và ngoài vùng an toàn của cổng, rải khắp bản đồ. Test canh: mỗi ứng viên có đúng một khe đá và ngược lại.

## 2. Bản đồ `han_mai_lu` (`kind: "hidden"`, tên "Hàn Mai Lư", 48x56 ô)
Toạ độ tính bằng px, điểm neo theo `PropDef` (giữa cạnh đáy). Người dựng được chỉnh vài ô cho khớp đá / cây, và giữ thứ tự nam -> bắc.

| Phần | Vị trí | Ghi chú |
| --- | --- | --- |
| Trạm an toàn (quanh lư) | `town {cx: 24, cy: 46, r: 7}` | người vào xuất hiện ở tâm trạm |
| Lối ra | `exit {x: 768, y: 1664, r: 32}` | phía nam, trong trạm |
| `lu_tranh` | (768, 1344) | |
| `cua_that` | (768, 768) | đường duy nhất lên thạch thất; hai bên là đá, có test đi được |
| `tran_do` | (768, 456) | tâm trận đồ ở (768, 384); cỡ vật tính px thế giới (#2798) |
| Truyền thừa | `heritage {x: 768, y: 384, r: 32}` | giữa trận đồ |

- Quái: `monsterCap { phong_nha: 6, cot_tuong: 4 }` (quái Hàn Vân sẵn có, không thêm số liệu). Không quái nào tới được trạm.
- Nguy hiểm là quái thật: gục thì mất kiếp. Dấu báo trước: câu cảnh báo có sẵn khi bước khỏi trạm, cộng cảnh quan của J (đèn đá tắt đóng băng, kiếm gãy và tay nải trong băng, màu chuyển từ ấm sang lam).

## 3. Phần thưởng (mỗi linh hồn một lần)
- `exp: 0` (không đụng trần tu vi), `coin: 1000`.
- `items`: `bookIdOf("bang_hoa_loan")` x1 (Băng Hoa Loạn, hệ băng, Nguyên Anh), `thien_han_chau` x2.

## 4. Việc tiếp theo
1. K (#2663): loại `da_khe`, bản đồ, `HIDDEN_ZONES`, test. PR tăng `PROTOCOL_VERSION` lên 7 (PR đụng `shared/` làm riêng, một dev khác xem).
2. J (#2742): hình cho `da_khe` và các vật trong vùng.
3. Trước khi đặt `HIDDEN_ZONE_SECRET` ở bản thật: người dùng xem vùng mẫu, `MIN_PROTOCOL_VERSION >= 7`.

---

**Phụ lục khảo sát (Dev G, nguồn VKTT):** `docs/VUNG_AN_G_KHAO_SAT.md` (PR #2957) — khảo sát cách truyện tu tiên GIẤU và bố trí nơi đặt truyền thừa (cửa đá khóa cơ quan / khe nứt ẩn / núi sụt lộ cửa; vào vô tình theo bản đồ đào được; điều kiện cảnh giới + đứng đúng chỗ đúng kỳ + đồng lực; thủ hộ thú + sát trận + vực chết có dấu báo trước), chữ nguyên văn VKTT trích làm ví dụ minh hoạ khuôn. Giữ riêng làm phụ lục (KHÔNG gộp vào tài liệu này theo A); tham khảo khi mở rộng vùng ẩn ngoài mẫu 1.
