# Danh mục cảnh quan theo bản đồ (QUYET_DINH_M3 mục 84)

> Người viết khung: Dev A (17/12/2026). Người điền: Dev D (sáu bản đồ đầu) và Dev G (bảy bản đồ sau), xem bảng chia ở mục 6. Hình do Dev I vẽ SAU, khi người dùng bật lại Fable (mục 82 đang tạm dừng): **tài liệu này và các tệp `<id>.md` KHÔNG chứa hình và KHÔNG vẽ gì**, chỉ là danh sách "vùng nào có những gì" để (1) Dev I biết cần vẽ gì, (2) Dev B viết quy tắc rải + ngân sách hiệu năng (`docs/THIET_KE_CANH_DA_DANG.md`), (3) người dùng duyệt hướng trước khi tốn lượt vẽ.

## 1. Vì sao cần

Người dùng 17/12: cảnh còn quá đơn giản, "chỉ có 1 loại cây, 1 loại cỏ". Hiện trạng đọc từ mã: trang trí sinh theo `client/src/gfx/map-decor.ts` chỉ có 5 loại (`DECOR_KINDS`: cỏ, hoa, sỏi, nấm, bụi) x 2 biến thể, mỗi bản đồ chỉ đổi BẢNG MÀU và mật độ (`MAP_STYLES`); cây là ô logic `T.Tree` với MỘT dáng, đá là `T.Rock` với một dáng. Mỗi bản đồ phải có bộ thực vật và cảnh RIÊNG (nhiều dáng, nhiều cỡ), rải ngẫu nhiên có kiểm soát, khớp va chạm, nhẹ cho điện thoại.

## 2. Mỗi bản đồ một tệp `docs/canh-quan/<id>.md`

`<id>` là id bản đồ thật: 12 bản đồ thường (`MAPS` ở `shared/src/map.ts`: `lac_ha`, `hac_phong`, `am_suong`, `han_van`, `lang_hoang`, `uy_van`, `trieu_khu`, `u_hon_dien`, `kiem_trach`, `thien_mon_ha`, `ho_lam_hai`, `ma_xa_hoang`) và bí cảnh `bi_canh_linh_hu`. Đấu trường chặn đường (`arena_<id>`) dùng lại bộ của bản đồ gốc, không có tệp riêng.

Tệp gồm đúng các mục sau, theo thứ tự này (test `shared/src/canh-quan-doc.test.ts` đọc máy, sai khung là đỏ):

````markdown
# Cảnh quan: <Tên bản đồ> (`<id>`)

> Không khí: 1-3 câu (nền, ánh sáng, cảm giác khi đi qua; xuất phát từ nhãn `MAP_STYLES[<id>].label` và địa danh / lore của vùng).

## Bảng màu
| Vai | Màu | Dùng cho |
...
## Cây
| id | Tên | Dáng | Chân | Cao | Chặn | Biến thể | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
## Thảm thực vật
| id | Tên | Loại | Biến thể | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
## Cảnh
| id | Tên | Loại | Chân | Cao | Chặn | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
## Lớp xa và hiệu ứng
| id | Tên | Loại | Hạt | Ưu tiên | Ghi chú |
## Cụm
| id | Tên | Gồm | Ở đâu | Cỡ cụm | Ghi chú |
## Cảm hứng
(2-4 dòng: mô-típ CHUNG của thể loại tu tiên mà vùng gợi tới; KHÔNG nêu tên tác phẩm, nhân vật, cảnh đặc trưng của một tác phẩm cụ thể)
````

### Cột và giá trị cho phép

| Cột | Giá trị |
|---|---|
| `id` | `<id bản đồ>.<nhóm>.<slug>`; nhóm: `cay` / `tham` / `canh` / `xa` / `fx` / `cum`; slug là chữ thường ASCII, số, `_`. Duy nhất trong tệp. Ví dụ `lac_ha.cay.dao_hoa`. |
| `Tên` | Tiếng Việt có dấu, <= 5 từ. Tên cây cỏ thật (tùng, trúc, liễu, đào, sen, lau, dương xỉ...) dùng tự do; tên "linh" (linh mộc, linh thảo) theo Từ điển. |
| `Dáng` (Cây) | `co_thu` (cổ thụ) / `vua` / `non` / `tung_bach` / `truc` / `lieu` / `hoa_no` / `kho` (cây khô) / `linh_moc` (phát sáng) / `khac` |
| `Loại` (Thảm) | `co` / `bui` / `hoa` / `duong_xi` / `nam` / `reu` / `lau_so` / `sen` / `linh_thao` / `khac` |
| `Loại` (Cảnh) | `da_tang` / `vach` / `thac_suoi` / `cau` / `bia` / `tuong` / `dinh_lau` / `den_da` / `cong` / `tan_tich` / `khac` |
| `Loại` (Lớp xa và hiệu ứng) | `xa` (núi mây, chân trời: chỉ là tư liệu, game KHÔNG vẽ, xem `docs/THIET_KE_CANH_DA_DANG.md` mục 6.3) / `hieu_ung` (sương, lá bay, đom đóm, linh khí: hạt hoặc lớp phủ nhẹ) |
| `Chân` | cỡ chân trên MẶT ĐẤT, rộng x sâu theo ô (1 ô = 32 px): `1x1` / `2x1` / `1x2` / `2x2` / `3x3`. Thân cây chỉ tính phần gốc; tán xoè trên đầu KHÔNG tính vào chân |
| `Cao` | số nguyên 1-8: chiều cao tổng (ô) kể cả tán; > `Chân` sâu thì phần dư vẽ ở lớp phủ trên đầu (`over`). **Cây (vật chặn) phải `Cao` >= 2** tới khi có hình cho lớp ô (L4): vật chặn Cao 1 không phải sprite, cảnh quan đếm phủ lệch số ô cây và CẢ bản đồ giữ cây mặc định (bộ dựng `npm run canh-quan -w client` đỏ) |
| `Chặn` | `co` = vật nằm trên ô logic CHẶN sẵn (`T.Tree` / `T.Rock`) và người đi bộ không qua được; `khong` = trang trí thuần hình, đi xuyên qua. **Đồ hoạ không bao giờ đổi va chạm**: vật `Chặn=co` chỉ được đặt trên ô chặn đã có (B ghi quy tắc ở thiết kế rải); chưa cho kiểu ô logic mới. Thảm thực vật luôn không chặn (không có cột). |
| `Biến thể` | `N` hoặc `N: tên, tên` với N từ 1 đến 4: số biến thể màu / dáng (theo vùng, theo "mùa": xuân / hạ / thu / đông / rụng... chỉ là nhãn, game chưa có mùa). Ví dụ `3: xuân, thu, rụng` |
| `Mật độ` | `hiem` / `vua` / `day`: so với các loại KHÁC trong cùng bảng của bản đồ này, không phải con số tuyệt đối (B đặt số ở thiết kế rải). **Vật không chặn ở nơi có rất ít ô hợp (lòng trấn, quanh MỘT cổng, ven bến) thì chọn `day`**: bộ rải gieo theo xác suất từng ô (`hiem` 0,4 %, `vua` 1,2 %, `day` 3 %), nên 150 ô hợp với `hiem` thường ra 0 vật (đo ở `lac_ha`: bia / cổng gỗ `hiem` và `vua` đều 0 vật, `day` ra 1-3) |
| `Mọc ở` | một hoặc nhiều giá trị, ngăn bằng dấu phẩy: `co` / `co_cao` / `dat` / `cat` / `ven_nuoc` / `xa_nuoc` / `nuoc` / `can_da` / `bo_duong` / `trong_tran` / `ngoai_tran` / `gan_cong` / `moi_noi`. Ánh xạ sang ô logic `T` (`shared/src/map.ts`): `co`=Grass, `co_cao`=TallGrass, `dat`=Dirt, `cat`=Sand, `nuoc`=Water, `ven_nuoc`=ô liền kề Water, `xa_nuoc`=KHÔNG liền kề Water (điều kiện hạn chế, VÀ với mọi giá trị khác; khuôn nhiều ô thì mọi ô chân phải cách nước), `can_da`=liền kề Rock, `bo_duong`=liền kề đường đất, `trong_tran`=trong khu an toàn (Stone), `ngoai_tran`=ngoài khu an toàn, `gan_cong`=gần cổng chuyển bản đồ, `moi_noi`=không kén. Bản đồ vẽ nền khác loại ô logic (tuyết phủ cỏ, sa mạc) thì ghi theo CẢNH NHÌN THẤY, B / I ánh xạ lại. **Cách hiểu (A chốt 17/12, theo #2158; bộ rải `client/src/gfx/scenery/` làm đúng như vậy):** các giá trị chia ba nhóm. (a) LOẠI Ô: `co` / `co_cao` / `dat` / `cat` / `nuoc`; (b) KỀ Ô (8 hướng): `ven_nuoc` / `can_da` / `bo_duong`; (c) VỊ TRÍ: `trong_tran` / `ngoai_tran` / `gan_cong` (gần cổng = trong 8 ô). **HOẶC trong cùng nhóm, VÀ giữa các nhóm**: `co, co_cao` = cỏ hoặc cỏ cao; `co, ven_nuoc` = ô cỏ NẰM KỀ nước (không phải "cỏ nói chung hoặc ô kề nước"); `ven_nuoc, can_da` = kề nước hoặc kề đá. Nhóm không nêu thì không ràng buộc. Không nêu loại ô thì nền mặc định là cỏ / cỏ cao / cát (KHÔNG đường đất, không đá lát, không nước). `moi_noi` = mọi ô đi được trừ nước (có cả đường đất) và không ghép với loại ô nào khác. Lòng trấn (đá lát) CHỈ nhận loại có `trong_tran`; `trong_tran` đứng một mình nghĩa là "trên đá lát trong trấn" (không cần ghi thêm loại ô). Vật `Chặn=co` đứng trên ô `T.Tree` / `T.Rock` có sẵn nên nhóm LOẠI Ô không có nghĩa với chúng (cứ ghi `co` / `co_cao` cho đúng cảnh nhìn thấy), còn nhóm KỀ Ô và VỊ TRÍ có nghĩa: liễu ghi `ven_nuoc` thì chỉ mọc ở ô chặn kề nước, trừ khi không loài nào của bảng hợp ô đó thì dùng cả bảng (mọi ô chặn luôn có hình). Giá trị loại trừ nhau không được ghi chung: `moi_noi` với một loại ô khác (kể cả `nuoc`), `trong_tran` với `ngoai_tran`, `trong_tran` với một loại ô (`co` / `co_cao` / `dat` / `cat` / `nuoc`: lòng trấn toàn đá lát nên không bao giờ khớp; muốn "mọi ô trong trấn" ghi `moi_noi, trong_tran`) (test đỏ). |
| `Ưu tiên` | `1` = cốt lõi, có cả ở bậc đồ hoạ Thấp; `2` = từ bậc Vừa trở lên; `3` = chỉ bậc Cao / Rất cao. B dùng cột này để cắt khi ngân sách chật |
| `Hạt` | với `hieu_ung`: một giá trị `WeatherKind` đã có (`petals`, `ash`, `spirit`, `wisp`, `snow`, `dust`, `ember`, `mist`, `sand`, `ashrain`, `glow`, `firefly`, `miasma`) hoặc `moi` (cần B thêm loại hạt mới); với `xa`: `-` |
| `Gồm` (Cụm) | danh sách `id` (ngăn bằng `;`) CỦA CHÍNH TỆP NÀY: những thứ hay đi chung thành một khung cảnh nhỏ. Viết id TRẦN, không bọc dấu huyền (test đỏ: dấu huyền chỉ được bỏ khi bao CẢ ô, như cột `id`) |
| `Ở đâu` (Cụm) | `quanh_tran` / `doc_duong` / `ven_nuoc` / `gan_cong` / `gan_hang` / `bo_ven` / `rai_rac` |
| `Cỡ cụm` | `a-b` (số ô theo cạnh dài) với 1 <= a <= b <= 24 |
| `Ghi chú` | >= 10 ký tự: nhìn ra sao (dáng, màu, chi tiết nhận ra từ xa ở cỡ ~40 px), vì sao hợp vùng |

### Số lượng tối thiểu mỗi bản đồ

| Mục | Bản đồ thường | Bí cảnh |
|---|---|---|
| Cây | >= 6 dòng, >= 4 `Dáng` khác nhau, >= 3 dòng TÊN CHỈ CÓ ở bản đồ này (không bản đồ nào khác dùng cùng `Tên`) | >= 4, >= 3 dáng, >= 2 tên riêng |
| Thảm thực vật | >= 8 dòng, >= 5 `Loại` khác nhau | >= 5, >= 3 loại |
| Cảnh | >= 6 dòng, >= 4 `Loại` khác nhau | >= 4, >= 3 loại |
| Lớp xa và hiệu ứng | >= 4 dòng, >= 1 `xa`, >= 2 `hieu_ung` | >= 3, >= 1, >= 1 |
| Cụm | >= 3 dòng | >= 2 |
| `Ưu tiên` 1 | mỗi bảng Cây / Thảm / Cảnh >= 2 dòng ưu tiên 1 | như thường |
| Chữ ký vật chặn 1x1 ưu tiên 1 | Cây: tổng `Biến thể` của các dòng `Chặn=co`, `Chân=1x1`, ưu tiên 1 >= 3 (hai dòng x 2 biến thể là đủ). Cảnh: các dòng `Chặn=co`, `Chân=1x1`, ưu tiên 1 (bảng Cảnh không có cột Biến thể, mỗi dòng một chữ ký) phải KHÔNG CÓ dòng nào (bản đồ không có đá) hoặc >= 3 dòng | như thường |
| Chữ ký 1x1 ưu tiên 1 phải MỌC ĐƯỢC giữa rừng (B gặp ở `han_van`, 18/12) | Cột `Mọc ở` của vật CHẶN có nhóm kề ô (`ven_nuoc` / `can_da` / `bo_duong`) chỉ cho mọc kề thứ đó, nên ô cây giữa rừng chỉ còn các loài KHÔNG kén ô kề. Bậc Thấp chỉ vẽ ưu tiên 1: cần >= 2 loài Cây (hoặc >= 3 loài đá) `Chặn=co`, `Chân=1x1`, ưu tiên 1 mà `Mọc ở` chỉ có `co` / `moi_noi` (không `bo_duong`...), tổng biến thể >= 3. Thiếu thì `client/scripts/dung-canh-quan.test.ts` đỏ V6 "vật giống hệt liền nhau" lúc sinh `scenery.json`. **Từ 18/12 test khung (`shared/src/canh-quan-doc.test.ts`) canh luật này cho bảng CÂY** (loài `Mọc ở` có `ven_nuoc` / `can_da` / `bo_duong` / `gan_cong` / `trong_tran` không tính vào >= 3 chữ ký); bảng Cảnh (đá) vẫn đỏ muộn lúc sinh. Loài kén ô kề để ưu tiên 2 trở lên |
| Khuôn chặn có Ưu tiên 1 | MỖI khuôn chặn có trong tệp (Cây, hoặc Cảnh `Chặn=co`, theo `Chân`: `1x1`, `2x2`...) cần >= 1 dòng `Ưu tiên` 1. Bậc Thấp chỉ vẽ Ưu tiên 1 mà vị trí khuôn không đổi theo bậc: cổ thụ `2x2` chỉ Ưu tiên 2 thì ô chặn của nó bị bỏ trống ở bậc Thấp (tường tàng hình). `npm run canh-quan -w client` đỏ nếu thiếu | như thường |
| Cây phải `Chặn=co`, `Cao` >= 2 | MỌI dòng bảng Cây: `Chặn=co` (cây là vật chặn; hình thuần ghi ở bảng Thảm thực vật) và `Cao` >= 2 tới khi có hình cho lớp ô (L4). Test khung đỏ ngay ở PR, không đợi tới lúc sinh `scenery.json` |
| Cảnh `Chặn=khong` không `Cao` >= 3 | `sanitizeScenery` cấm vật không chặn cao >= 3 (người đi xuyên qua biến mất giữa tán): cho `Chặn=co` hoặc hạ `Cao` |
| Bảng màu đủ màu của `MAP_STYLES` (B, 18/12) | MỖI màu của `MAP_STYLES[<id>]` có MỘT dòng trong bảng màu md, và md không có màu nào ngoài chúng: ánh phủ (`ambient`), **viền tối (`vignette`)**, sương (`fog`), nước (`water.shimmer`), màu phủ nền (`tileTint`, chỉ `han_van`) và 10 màu trang trí (5 loại x 2). Hay thiếu nhất là vignette: dòng `Viền tối`. Đếm hai chiều (md <= style KHÔNG đủ: A bắt thiếu `#14140a` ở `ma_xa_hoang` dù mọi màu md đều có trong style). `client/scripts/dung-canh-quan.test.ts` canh, KHÔNG có ngoại lệ (mọi md hiện có đều đủ màu) | như thường |
| Tổng Cây + Thảm + Cảnh | <= 40 dòng (mỗi loại x biến thể là khung trong atlas; ngân sách do B chốt, có thể cắt thêm) | <= 30 |
| Trần số loại theo bậc (luật V7, `TIER_MAX_KINDS` ở `client/src/gfx/scenery/scenery-types.ts`) | Đếm dòng Cây + Thảm + Cảnh theo `Ưu tiên`: ưu tiên 1 <= 16 dòng; ưu tiên <= 2 <= **28 dòng**; ưu tiên <= 3 <= 40 dòng. Vượt thì `client/scripts/dung-canh-quan.test.ts` đỏ "V7 N loại ở bậc mid > trần 28" (bộ dựng `npm run canh-quan` và test khung KHÔNG báo: chạy cả hai test trước khi mở PR) | như thường (chưa có số riêng cho bí cảnh) |

## 3. Luật nội dung (cùng luật mọi nội dung game)

- Tiếng Việt có dấu, KHÔNG chữ Hán / CJK; thuật ngữ theo `docs/TU_DIEN_TIEN_GIOI.md`; không chữ trong `BANNED_TERMS` (`shared/src/glossary-banned.ts`: từ hiện đại, tên truyện / game khác). Test chạy cả hai.
- Cảnh vật kiểu "cổng tông môn", "đình", "bia" ghi CHUNG, không gắn tên tông môn người chơi lập. Tên địa danh của mạch truyện (`docs/COT_TRUYEN.md`) dùng được, bỏ chữ Hán.
- Mỗi vùng phải TÁCH được bằng mắt: bộ cây của hai bản đồ không được là cùng một danh sách đổi màu. Vì vậy mỗi bản đồ có ít nhất 3 tên cây riêng (bảng số lượng trên).
- Danh mục chỉ là MÔ TẢ chữ: không đính ảnh, không dán mã vẽ, không tải hình từ ngoài (QUYET_DINH_M3 mục 78). Mục "Cảm hứng" chỉ mô-típ chung của thể loại; tên tác phẩm / nhân vật cụ thể bị từ chối ở review.

## 4. Ai dùng gì

- **Dev I** (khi Fable bật lại, issue #2141): vẽ theo danh mục, ưu tiên 1 trước; mỗi vật một khung hoặc dải khung theo `Chân` / `Cao`, nhuộm biến thể theo cột `Biến thể`.
- **Dev B**: `docs/THIET_KE_CANH_DA_DANG.md` (quy tắc rải tất định, ngân sách) đọc cột `Chặn`, `Mật độ`, `Mọc ở`, `Ưu tiên`, `Cụm`.
- **Dev A**: duyệt trước khi giao Dev I; thêm ca "đủ 13 bản đồ" vào test khi cả D và G xong.

## 5. Cách làm và kiểm

1. Đọc `client/src/gfx/map-style.ts` (nhãn và bảng màu hiện có của bản đồ), `shared/src/map.ts` (`townName` / `wildName`, cổng, hang), lore của vùng ở `docs/COT_TRUYEN.md` / `docs/SO_LORE_*.md`, và mô tả cảnh trong ảnh chụp ở `docs/screenshots/` nếu có.
2. Viết `docs/canh-quan/<id>.md` đúng khung mục 2. KHÔNG sửa mã, KHÔNG sửa `shared/`, KHÔNG đụng test (chỉ A sửa khung).
3. `npm test -w shared` (có `canh-quan-doc.test.ts`), `npm run typecheck`, `npm run lint`, `npx prettier --check .`. Trước khi mở PR chạy TOÀN BỘ `npm test`.
4. PR chỉ có tệp `docs/canh-quan/*.md` (+ `CHANGELOG.md` nếu quy ước); Dev A review, B hoặc C LGTM.

## 6. Chia bản đồ

| Dev | Bản đồ | Issue |
|---|---|---|
| B | `lac_ha` (bản mẫu thật, A chọn 18/12), `hac_phong`, `am_suong`, `han_van`, `lang_hoang`, `uy_van` (A chia lại 18/12: D chưa có md nào sau ~14 giờ; sáu bản đồ đầu của #2144 xong), `kiem_trach`, `trieu_khu` (A chia lại lần 3, 18/12 ~04:25: G chưa có nhánh md nào), `u_hon_dien`, `thien_mon_ha` (A đồng ý chia sớm 18/12 ~05:15: G mới làm `ma_xa_hoang`), và gói `scenery.json` của `ma_xa_hoang` (md của G ở #2201, B sinh gói 18/12 ~07:10), và md `bi_canh_linh_hu` (A giao B 18/12 ~08:30: G chưa đụng sau ~17 giờ; md CHƯA kèm `scenery.json`, xem THIET_KE_CANH_DA_DANG mục 12), và md + gói `ho_lam_hai` (A: sau mốc ~09:00 mà G chưa có nhánh md trên origin thì B làm; `ls-remote` 09:01 chỉ có hai nhánh lore của G; B làm 18/12 ~09:05); mỗi bản đồ thường kèm `scenery.json` sinh ra | #2162, #2144, #2145 |
| G | `ma_xa_hoang` ✅ (đã vào main; `ho_lam_hai` và `bi_canh_linh_hu` chuyển B vì G chưa đẩy nhánh md nào sau mốc ~09:00 18/12) | xem GitHub (nhãn dev-g, mục 84) |
