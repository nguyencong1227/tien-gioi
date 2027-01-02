# Cân bằng tu luyện (bảng tính)

> File này sinh tự động từ `server/src/balance/simulate.ts`. Sửa số liệu trong `shared/` rồi chạy
> `npm run can-bang -w server` để cập nhật. Test `server/src/balance/simulate.test.ts` giữ đường cong trong mục tiêu.

## Kết quả

- Hết Luyện Khí (sẵn sàng Trúc Cơ): **51 phút** (mục tiêu ~1 giờ)
- Hết Trúc Cơ (sẵn sàng Kim Đan): **2 giờ 42 phút** (mục tiêu ~3 giờ)
- Cả Kim Đan (sau nội dung M6, bảng ở mục "Kim Đan sau nội dung"): **3.8 giờ** săn bãi mới, **3.8 giờ** tối ưu (mục tiêu M6 5-7 giờ; QUYET_DINH_M3 mục 30 chủ ý rút còn ~4 giờ: tu vi x2, máu x1,5); kinh tế, trang bị và PK ở mục 6-8 của mục đó

| Bậc | Thanh tu vi | Săn gì | Số quái | Phút ở bậc này | Cộng dồn |
|---|---:|---|---:|---:|---:|
| Phàm Nhân | 40 | tho | 10 | 1.4 | 9 phút |
| Luyện Khí Tầng 1 | 280 | lang | 18 | 4.2 | 14 phút |
| Luyện Khí Tầng 2 | 308 | lang | 21 | 4.5 | 18 phút |
| Luyện Khí Tầng 3 | 339 | lang | 24 | 4.9 | 23 phút |
| Luyện Khí Tầng 4 | 373 | lang | 28 | 5.2 | 28 phút |
| Luyện Khí Tầng 5 | 410 | lang | 31 | 5.7 | 34 phút |
| Luyện Khí Tầng 6 | 451 | ho | 9 | 4.2 | 38 phút |
| Luyện Khí Tầng 7 | 496 | ho | 11 | 3.9 | 42 phút |
| Luyện Khí Tầng 8 | 546 | ho | 12 | 4.1 | 46 phút |
| Luyện Khí Tầng 9 | 600 | ho | 15 | 4.8 | 51 phút |
| Trúc Cơ Sơ kỳ | 4400 | ho | 108 | 29.1 | 1 giờ 20 phút |
| Trúc Cơ Trung kỳ | 5060 | ho | 127 | 32.8 | 1 giờ 53 phút |
| Trúc Cơ Hậu kỳ | 5819 | ho | 198 | 49.4 | 2 giờ 42 phút |

Bảng trên dừng ở hết Trúc Cơ (quái và đồ gốc: Linh Thố, Hôi Lang, Hắc Hổ, Xích Mãng). Cảnh giới Kim Đan (ba bậc, ba quái mới, trùm Hắc Giao, ba bộ trang bị, phí rèn) ở mục "Kim Đan sau nội dung (M6)" cuối tệp: săn solo, trùm theo đội, nhịp, luân hồi, tổ đội, kinh tế, trang bị, PK và bí cảnh. Cảnh giới Nguyên Anh (bốn quái Hàn Vân, trùm Thiên Hàn Vương, bộ IV, phí rèn) ở mục "Nguyên Anh sau nội dung (M7.5 / M7.9)".

## Giả định

- Mỗi bậc, người chơi chọn nguồn tu vi nhanh nhất mà an toàn: săn một loại quái, hoặc chỉ đả tọa.
- Săn quái: chỉ dùng Kiếm chém (có tính bạo kích trung bình ×1.08), quái đánh trúng 80% số đòn,
  bỏ qua loại quái mà mỗi trận mất quá 50% khí huyết. Sau mỗi trận đả tọa hồi khí huyết (vẫn được tu vi đả tọa).
- Thời gian tìm quái kế tiếp: tho 6s, lang 8s, ho 12s, mang 90s, suong_ho 10s, thach_quy 12s, doc_thiem 14s, ngan_ho 10s, nhi_vi_linh_ho 12s, hong_diep_ho 12s, huyen_ho 10s, ngu_vi_yeu_ho 12s, cuu_vi_thien_ho 14s, thanh_lan_mang 10s, thanh_lan_xa 12s, xa_tram 12s, bich_lan_xa 13s, xa_ma_mang 14s, kim_lan_mang 14s, ngoc_dien_ho_co 90s, van_tuong_ho_vuong 90s, hac_giao 90s, han_lang 10s, phong_nha 10s, cot_tuong 12s, doc_tuoc 14s, thien_han_vuong 90s, da_lang 10s, hac_phong_lang 10s, huyet_nguyet_lang 12s, xich_diem_lang 12s, thuong_nguyet_lang 14s, ngan_nguyet_lang 14s, luyen_huyet_de_tu 10s, nga_quy 10s, cuong_thi 12s, huyet_mi 12s, huyet_anh 14s, huyet_sat_chan_truyen 14s, huyet_hai_lao_ma 90s, huyet_ma_ho_phap 90s, lang_vuong 90s, thien_lang_vuong 90s, hung_au 10s, hung_non 11s, hung_u_lanh 12s, thiet_bi_hung 12s, ban_son_hung 13s, kim_boi_hung 13s, thai_nhac_hung 14s, ho_au 10s, bach_van_thieu_ho 10s, ho_van 11s, ho_kim_cuong 12s, bach_van_manh_ho 12s, ho_liet_vuong 13s, bach_ngach_ho 13s, da_vien 10s, vien_con 10s, vien_linh 11s, thong_ty_vien 11s, vien_tinh_anh 12s, thinh_kinh_bach_vien 12s, bach_mi_vien_ton 13s.
- Thưởng tu vi của chuỗi nhiệm vụ chính chia đều cho các bậc của cảnh giới tương ứng; đi lại + nói chuyện cả chuỗi: 8 phút.
- Đột phá thất bại mất 30% thanh tu vi, tính theo số lần thất bại kỳ vọng.
- Trang bị: mặc món tốt nhất đủ cảnh giới ở mỗi ô (giả định đã rèn kịp; nguyên liệu rơi trong lúc săn, không tính thời gian đi rèn). Không mặc gì thì chậm hơn khoảng 10%.
- Chưa tính: nhiệm vụ lặp, đan dược, thời gian chết. Đánh theo đội: xem mục "Đi theo đội" bên dưới.
- Tụ Khí Đan (+5% thanh) cố ý hiếm: rơi 1% từ Hắc Hổ, thưởng nhiệm vụ, không đổi được ở Lão dược sư.
  Ước khoảng 11 viên trong 3 giờ đầu, cộng lại chừng nửa thanh Trúc Cơ (rút ngắn khoảng 20 phút).

## Đi theo đội (tổ đội, #74)

Tu vi mỗi giờ của **mỗi thành viên** khi đi theo đội so với đánh một mình (1.00× = bằng nhau). Mỗi bên chọn loại quái
tốt nhất mà đủ an toàn (trong ngoặc là quái đội chọn). Mô hình (`huntRate(..., party)` trong `simulate.ts`): `n` người cùng cảnh giới
đánh chung, sát thương cộng dồn nên trận ngắn `n` lần, quái chỉ đánh một mục tiêu nên mỗi người chịu 1/`n` sát thương (đội đánh được quái
mà một người không dám), thời gian tìm quái không đổi, tu vi mỗi con nhân `partyExpShare(n)` (chia đều, thưởng 15% mỗi người thêm).
Không tính: nhiều đội tranh cùng một con trùm (số quái có hạn và chờ hồi sinh), thời gian tập hợp đội, người cầm đầu mạnh hơn.

| Bậc | Một mình săn | Đội 2 | Đội 3 | Đội 4 |
|---|---|---:|---:|---:|
| Phàm Nhân bậc 1 | tho | 0.95× (lang) | 0.83× (lang) | 1.15× (ho) |
| Luyện Khí bậc 1 | lang | 1.10× (ho) | 1.04× (ho) | 0.98× (ho) |
| Luyện Khí bậc 2 | lang | 1.13× (ho) | 1.04× (ho) | 0.96× (ho) |
| Luyện Khí bậc 3 | lang | 1.15× (ho) | 1.03× (ho) | 0.94× (ho) |
| Luyện Khí bậc 4 | lang | 1.17× (ho) | 1.03× (ho) | 0.93× (ho) |
| Luyện Khí bậc 5 | lang | 1.19× (ho) | 1.03× (ho) | 0.91× (ho) |
| Luyện Khí bậc 6 | ho | 0.83× (ho) | 0.70× (ho) | 0.62× (ho) |
| Luyện Khí bậc 7 | ho | 0.75× (ho) | 0.62× (ho) | 1.79× (mang) |
| Luyện Khí bậc 8 | ho | 0.73× (ho) | 1.96× (mang) | 1.72× (mang) |
| Luyện Khí bậc 9 | ho | 0.71× (ho) | 1.89× (mang) | 1.65× (mang) |
| Trúc Cơ bậc 1 | ho | 2.22× (mang) | 1.78× (mang) | 1.53× (mang) |
| Trúc Cơ bậc 2 | ho | 2.19× (mang) | 1.73× (mang) | 1.48× (mang) |
| Trúc Cơ bậc 3 | ho | 2.51× (mang) | 1.97× (mang) | 1.68× (mang) |

Đọc bảng: lớn hơn 1.5× thường là bậc mà đội đánh được Xích Mãng (trùm) còn một người chưa dám; nhỏ hơn 1× là bậc mà chia tu vi
làm đội chậm hơn đánh một mình (thời gian tìm quái không rút ngắn được). Cao nhất: **2.51×** (Trúc Cơ bậc 3, đội 2); thấp nhất:
**0.62×** (Luyện Khí bậc 6, đội 4); **13/39** ô vượt 1.5×. Đây là số đo của mô hình, **chưa phải quyết định cân bằng**:
mục tiêu "không quá ~1.5×" của #74 chưa đạt ở những ô trên. Xem câu hỏi trong `~/TT/orchestra/questions.md` (thưởng tu vi của đội).

## Kinh tế Linh thạch (Sprint 5, #102)

Mô hình kinh tế dựa trên hợp đồng `shared/src/currency.ts`: tiền rơi trực tiếp (`COIN_DROPS`), tiền bán đồ rơi (`DROP_TABLES` × `sellPrice`), và giá mua đan hồi phục tại cửa hàng Lão dược sư (`buyPrice("hoi_huyet_dan") = 24` Linh thạch).

### 1. Kỳ vọng Linh thạch từ mỗi con quái

| Quái | Cấp | Máu | Tiền rơi TB | Bán đồ rơi TB | Tổng LT / con | Đồ bán có giá |
|---|---:|---:|---:|---:|---:|---|
| Linh Thố (`tho`) | 0 | 40 | 1.20 | 1.34 | **2.54** | Lông thỏ (1 LT), Hồi huyết đan (6 LT) |
| Hôi Lang (`lang`) | 1 | 140 | 2.80 | 3.15 | **5.95** | Nanh sói (2 LT), Hồi huyết đan (6 LT), Hồi linh đan (6 LT) |
| Hắc Hổ (`ho`) | 7 | 600 | 11.20 | 12.87 | **24.07** | Da hổ (9 LT), Đan hồi phục (6 LT), Tụ khí đan (45 LT) |
| Xích Mãng (`mang`) | 12 | 4000 | 225.00 | 271.41 | **496.41** | Vảy mãng (60 LT), Tụ khí đan (45 LT), Hồi huyết đan (6 LT) |

### 2. Thu nhập Linh thạch mỗi giờ khi săn một loại quái

Giả định người chơi đánh đơn lẻ (solo), dùng Kiếm chém, đả tọa hồi phục khí huyết sau trận, mặc trang bị tốt nhất theo bậc (`bestGear`). Chỉ hiển thị những loại quái đủ an toàn để săn đơn (mất ≤ 50% HP mỗi trận). Cột "Hồi huyết đan / giờ" tính theo giá mua ở Dược sư (24 LT/viên).

| Bậc | Quái săn | Diệt / giờ | Tiền rơi / giờ | Bán đồ / giờ | Tổng LT / giờ | Hồi huyết đan / giờ |
|---|---|---:|---:|---:|---:|---:|
| Phàm Nhân | Linh Thố | 442 | 531 | 594 | **1,124** | 46.9 |
| Luyện Khí Tầng 1 | Linh Thố | 508 | 609 | 682 | **1,291** | 53.8 |
| Luyện Khí Tầng 1 | Hôi Lang | 257 | 720 | 811 | **1,531** | 63.8 |
| Luyện Khí Tầng 2 | Linh Thố | 521 | 626 | 700 | **1,325** | 55.2 |
| Luyện Khí Tầng 2 | Hôi Lang | 281 | 788 | 886 | **1,674** | 69.8 |
| Luyện Khí Tầng 3 | Linh Thố | 529 | 635 | 710 | **1,345** | 56.1 |
| Luyện Khí Tầng 3 | Hôi Lang | 297 | 833 | 937 | **1,770** | 73.7 |
| Luyện Khí Tầng 4 | Linh Thố | 540 | 648 | 725 | **1,373** | 57.2 |
| Luyện Khí Tầng 4 | Hôi Lang | 319 | 894 | 1,005 | **1,899** | 79.1 |
| Luyện Khí Tầng 5 | Linh Thố | 547 | 656 | 734 | **1,390** | 57.9 |
| Luyện Khí Tầng 5 | Hôi Lang | 334 | 934 | 1,051 | **1,985** | 82.7 |
| Luyện Khí Tầng 6 | Linh Thố | 553 | 664 | 743 | **1,407** | 58.6 |
| Luyện Khí Tầng 6 | Hôi Lang | 348 | 976 | 1,097 | **2,073** | 86.4 |
| Luyện Khí Tầng 6 | Hắc Hổ | 133 | 1,492 | 1,715 | **3,207** | 133.6 |
| Luyện Khí Tầng 7 | Linh Thố | 566 | 679 | 760 | **1,439** | 60.0 |
| Luyện Khí Tầng 7 | Hôi Lang | 376 | 1,054 | 1,186 | **2,240** | 93.3 |
| Luyện Khí Tầng 7 | Hắc Hổ | 168 | 1,883 | 2,165 | **4,048** | 168.7 |
| Luyện Khí Tầng 8 | Linh Thố | 570 | 683 | 765 | **1,448** | 60.3 |
| Luyện Khí Tầng 8 | Hôi Lang | 385 | 1,077 | 1,211 | **2,288** | 95.3 |
| Luyện Khí Tầng 8 | Hắc Hổ | 180 | 2,018 | 2,320 | **4,338** | 180.8 |
| Luyện Khí Tầng 9 | Linh Thố | 573 | 688 | 770 | **1,458** | 60.7 |
| Luyện Khí Tầng 9 | Hôi Lang | 393 | 1,101 | 1,238 | **2,339** | 97.4 |
| Luyện Khí Tầng 9 | Hắc Hổ | 193 | 2,167 | 2,490 | **4,657** | 194.1 |
| Trúc Cơ Sơ kỳ | Linh Thố | 581 | 697 | 780 | **1,478** | 61.6 |
| Trúc Cơ Sơ kỳ | Hôi Lang | 410 | 1,149 | 1,293 | **2,442** | 101.7 |
| Trúc Cơ Sơ kỳ | Hắc Hổ | 223 | 2,499 | 2,872 | **5,370** | 223.8 |
| Trúc Cơ Trung kỳ | Linh Thố | 583 | 700 | 783 | **1,483** | 61.8 |
| Trúc Cơ Trung kỳ | Hôi Lang | 415 | 1,163 | 1,309 | **2,472** | 103.0 |
| Trúc Cơ Trung kỳ | Hắc Hổ | 232 | 2,603 | 2,992 | **5,594** | 233.1 |
| Trúc Cơ Hậu kỳ | Linh Thố | 586 | 703 | 786 | **1,489** | 62.0 |
| Trúc Cơ Hậu kỳ | Hôi Lang | 420 | 1,176 | 1,323 | **2,499** | 104.1 |
| Trúc Cơ Hậu kỳ | Hắc Hổ | 241 | 2,699 | 3,102 | **5,801** | 241.7 |

### 3. Nhận xét & phân tích cân bằng kinh tế

- **So sánh các bãi quái cùng cấp (Linh Thố vs Hôi Lang - khu vực khởi đầu ngoài trấn):**
  - Cả Thỏ (level 0) và Sói (level 1) đều là quái săn ở giai đoạn đầu game. Hôi Lang cho **5.95 LT/con** (gấp ~2.3× so với Thỏ 2.54 LT/con), nhưng đánh lâu hơn và mất máu nhiều hơn.
  - Tỷ lệ thu nhập Linh thạch mỗi giờ giữa Sói và Thỏ dao động từ **1.19×** (Luyện Khí Tầng 1: Sói 1,531 vs Thỏ 1,291 LT/h) đến **1.68×** (Trúc Cơ Hậu kỳ: Sói 2,499 vs Thỏ 1,489 LT/h).
  - **Đánh giá:** Không có bãi nào lệch quá 2× (> ~2×) so với bãi cùng cấp. Mức chênh 1.19× – 1.68× là hợp lý: vừa đủ để khuyến khích người chơi tiến sang bãi Sói khi đủ mạnh, vừa không làm bãi Thỏ bị phế bỏ.
- **Đường mua đan bằng tiền vs Đổi nguyên liệu (`TRADES`):**
  - Đổi nguyên liệu tại Lão dược sư: 5 Lông thỏ (`long_tho`) lấy 1 Hồi Huyết Đan. Lông thỏ rơi 50% số lượng 1–2 (kỳ vọng 0.75 lông/con), cần hạ trung bình **~6.7 con thỏ** để đổi được 1 viên đan.
  - Mua đan bằng tiền: Giá mua là **24 Linh thạch**. Mỗi con thỏ cho trung bình **2.54 LT** (gồm 1.20 LT tiền rơi + 1.34 LT bán đồ). Cần hạ trung bình **~9.4 con thỏ** (hoặc ~12.3 con nếu không bán viên đan nhặt được) để đủ tiền mua 1 viên đan.
  - **Đánh giá:** Đường đổi nguyên liệu (6.7 con thỏ) **rẻ hơn đáng kể** (~1.4× – 1.8×) so với mua thẳng bằng tiền (9–12 con thỏ). Đây là thiết kế cố ý: đổi đồ là đường rẻ nhất cho người mới bắt đầu và người chịu khó gom nguyên liệu; cửa hàng tiền tệ đóng vai trò tiện lợi, xả tiền tích lũy khi không muốn gom nguyên liệu.
- **Quái cấp cao & Thiếu hụt chỗ tiêu tiền (Linh thạch sink):**
  - Hắc Hổ (cấp 2, an toàn từ Luyện Khí Tầng 6): thu nhập tăng mạnh từ ~2,570 LT/h lên ~4,650 LT/h ở Trúc Cơ.
  - Xích Mãng (trùm cấp 3): cho kỳ vọng tới 496.4 LT/con nhưng không an toàn khi solo trước Kim Đan; thích hợp đi săn theo tổ đội (xem mục "Đi theo đội" ở trên).
  - **Lưu ý cân bằng:** Hiện tại cửa hàng Lão dược sư chỉ bán 2 loại đan hồi phục cơ bản (24 LT/viên), trang bị chỉ rèn qua nguyên liệu rơi mà không tốn tiền. Người chơi từ Luyện Khí hậu kỳ đến Trúc Cơ sẽ nhanh chóng tích lũy hàng ngàn đến hàng vạn Linh thạch mà **gần như không có chỗ tiêu** từ giữa game. Cần bổ sung các chỗ xả tiền lớn (mua bí kíp, phí nâng cấp/rèn trang bị cao cấp, phí dịch chuyển, vào bí cảnh hoặc đấu giá) trong các sprint tiếp theo của M3.


## Luân hồi & Điểm Duyên (M3.2, #151)

Mô phỏng cân bằng hệ thống Luân hồi theo thiết kế tại `docs/THIET_KE_LUAN_HOI.md` (mục 5 & 6) và hợp đồng `shared/src/reincarnation.ts`:
- Điểm Duyên tính theo: `calcDuyen = floor(stepPts + timePts + bossPts)`.
- Mở khóa vĩnh viễn tại Tam Sinh Thạch: Dư âm tu hành (`du_am`, 10 nấc: +10% đến +100% tốc độ tu luyện).

### 1. Duyên nhận được và tốc độ Duyên / giờ theo mốc kết thúc (Kiếp 1)

Ước tính theo mốc thời gian săn quái đơn lẻ hiệu quả nhất (thanh tu vi bậc đó còn 0%):

| Chết ngay khi vừa đạt | Phút | Duyên (0 trùm) | Duyên / giờ (0 trùm) | Duyên (hạ trùm) | Duyên / giờ (hạ trùm) |
|---|---:|---:|---:|---:|---:|
| Luyện Khí tầng 1 | 9 | 1 | 6.4 | 7 | **44.7** |
| Luyện Khí tầng 5 | 28 | 11 | 23.4 | 17 | **36.2** |
| Luyện Khí tầng 9 | 46 | 21 | 27.3 | 27 | **35.2** |
| Trúc Cơ sơ kỳ | 51 | 23 | 27.1 | 29 | **34.2** |
| Trúc Cơ trung kỳ | 80 | 38 | 28.5 | 44 | **33.0** |
| Trúc Cơ hậu kỳ | 113 | 54 | 28.7 | 60 | **31.9** |
| Hết Trúc Cơ (thanh đầy) | 162 | 69 | 25.5 | 78 | **28.9** |

Đọc bảng: Tính từ Luyện Khí tầng 5 trở đi (bỏ qua giai đoạn mới vào game), Duyên / giờ (0 trùm) nhỏ nhất là **23.4** (Luyện Khí tầng 5), lớn nhất là **28.7** (Trúc Cơ hậu kỳ), tỷ lệ lớn / nhỏ là **1.23×**. Đỉnh Duyên / giờ rơi vào Trúc Cơ hậu kỳ (~28.7 Duyên/h, gấp ~1.13× so với cày hết Trúc Cơ).

### 2. Tiến trình luân hồi qua chuỗi kiếp (1..N) khi mở dần "Dư âm tu hành"

Giả định người chơi kiếp nào cũng cày trọn vẹn đến hết Trúc Cơ (hạ 2 trùm) và dồn Duyên nâng cấp `du_am` (+10% đến +100%):

| Kiếp | Dư âm tu hành | Tốc độ tu luyện | Thời gian chơi | Duyên nhận | Duyên còn lại | Duyên / giờ | So với kiếp 1 | Hành động tại Tam Sinh Thạch |
|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | Nấc 3 | +30% | 2 giờ 42 phút | +75 | 19 | **27.7** | 1.00× | Lên nấc 3 (+30%) |
| 2 | Nấc 5 | +50% | 2 giờ 7 phút | +74 | 0 | **35.1** | 1.26× | Lên nấc 5 (+50%) |
| 3 | Nấc 5 | +50% | 1 giờ 51 phút | +72 | 72 | **39.0** | 1.41× | Chờ đủ 80 Duyên |
| 4 | Nấc 6 | +60% | 1 giờ 51 phút | +72 | 64 | **39.0** | 1.41× | Lên nấc 6 (+60%) |
| 5 | Nấc 7 | +70% | 1 giờ 44 phút | +71 | 20 | **40.8** | 1.47× | Lên nấc 7 (+70%) |
| 6 | Nấc 7 | +70% | 1 giờ 39 phút | +70 | 90 | **42.6** | 1.53× | Chờ đủ 165 Duyên |
| 7 | Nấc 7 | +70% | 1 giờ 39 phút | +70 | 160 | **42.6** | 1.53× | Chờ đủ 165 Duyên |
| 8 | Nấc 8 | +80% | 1 giờ 39 phút | +70 | 65 | **42.6** | 1.53× | Lên nấc 8 (+80%) |
| 9 | Nấc 8 | +80% | 1 giờ 34 phút | +70 | 135 | **44.8** | 1.62× | Chờ đủ 235 Duyên |
| 10 | Nấc 8 | +80% | 1 giờ 34 phút | +70 | 205 | **44.8** | 1.62× | Chờ đủ 235 Duyên |
| 11 | Nấc 9 | +90% | 1 giờ 34 phút | +70 | 40 | **44.8** | 1.62× | Lên nấc 9 (+90%) |
| 12 | Nấc 9 | +90% | 1 giờ 29 phút | +69 | 109 | **46.4** | 1.67× | Chờ đủ 335 Duyên |
| 13 | Nấc 9 | +90% | 1 giờ 29 phút | +69 | 178 | **46.4** | 1.67× | Chờ đủ 335 Duyên |
| 14 | Nấc 9 | +90% | 1 giờ 29 phút | +69 | 247 | **46.4** | 1.67× | Chờ đủ 335 Duyên |
| 15 | Nấc 9 | +90% | 1 giờ 29 phút | +69 | 316 | **46.4** | 1.67× | Chờ đủ 335 Duyên |
| 16 | Nấc 10 | +100% | 1 giờ 29 phút | +69 | 50 | **46.4** | 1.67× | Lên nấc 10 (+100%) |
| 17 | Nấc 10 | +100% | 1 giờ 25 phút | +69 | 119 | **48.7** | 1.75× | Đã đạt tối đa (+100%) |

### 3. Nhận xét & Đánh giá cân bằng luân hồi

- **Tính chất ngang bằng giữa các cách chơi (chết ở bậc nào):**
  - Người chơi cày chay chết ở Luyện Khí tầng 5 (28 phút): **23.4 Duyên/h** (0 trùm) / **36.2 Duyên/h** (hạ trùm).
  - Người chơi cày tới Trúc Cơ sơ kỳ (51 phút): đạt đỉnh **27.1 Duyên/h** (0 trùm) / **34.2 Duyên/h** (hạ trùm).
  - Người chơi cày hết Trúc Cơ (162 phút): **25.5 Duyên/h** (0 trùm) / **28.9 Duyên/h** (hạ trùm).
  - **Đánh giá:** Mục tiêu thiết kế ("mọi cách chơi tương đương", mục 5 của docs/THIET_KE_LUAN_HOI.md) **đạt**: từ Luyện Khí tầng 5 trở đi mọi mốc nằm trong 23.4–28.7 Duyên/h (chênh 1.23×, ngưỡng 1.3×), không có bậc nào đáng để cố ý chết sớm; chết ở Luyện Khí tầng 1 (9 phút) chỉ nhận 1 Duyên.
- **Tiến trình tăng trưởng qua các kiếp (Progression pacing):**
  - Cần **16 kiếp** trọn vẹn để đạt tối đa nấc 10 Dư âm tu hành (+100% tốc độ tu luyện). Tổng thời gian chơi khoảng **~27 giờ**.
  - Tốc độ Duyên mỗi giờ tăng từ **27.7 Duyên/h** (kiếp 1) lên **48.7 Duyên/h** (khi max Dư âm tu hành), tương đương tỷ lệ **1.75×**.
  - **Đánh giá:** Tỷ lệ tăng trưởng **1.75×** nằm trong mục tiêu thiết kế (không vượt quá ~2.0× so với kiếp đầu), đem lại cảm giác nhân vật chuyển kiếp ngày càng mạnh mẽ và tu luyện thần tốc, nhưng kiểm soát tốt không gây lạm phát hay phá vỡ chiều sâu lối chơi.


## Bí cảnh Linh Hư (M3.4, 4c-2, #203)

Mô phỏng ở `server/src/balance/dungeon.ts`; test `dungeon.test.ts` giữ các mục tiêu bên dưới. **Số liệu đang dùng:** trùm `yeu_vuong`
100000 máu, đòn 16 mỗi 1.5 giây, 4500 tu vi; thưởng hoàn thành 700 Linh thạch + đồ;
ngưỡng bậc 9 (Luyện Khí tầng 9), trần bậc 12 (hết Trúc Cơ; Kim Đan trở lên quá dễ, xem mục Kim Đan trước M6); giới hạn 12 phút; đội 2-4 người.

**Mục tiêu (thiết kế):** đội 3 người ở đúng ngưỡng hạ trùm trong 5-8 phút và không ai chết; đội 2 người không kịp giờ; một người không
hạ nổi; một lượt thưởng bằng khoảng 15-20 phút săn quái tốt nhất cùng bậc. Trùm là một **bao máu**: đòn nhẹ nhưng trận dài, nên cần đan
và đồng đội (chết trong bí cảnh là mất kiếp, nên chọn số liệu để ca khó nhất cũng không ai chết).

### 1. Trận đánh trùm (mô phỏng bằng chính mã server)

`fightBoss` dựng một thế giới thật, đặt trùm ở tâm hang, người chơi đứng cạnh đánh thường liên tục (`slash`), uống Hồi Huyết Đan khi khí huyết
dưới 50% (`useItem`, hồi chiêu 8 giây), mỗi người mang 8 viên; AI quái, sát thương, bạo kích đều là mã thật (hạt giống cố
định). **Ca khó:** đứng yên, không né, trùm trúng 100% đòn. Người chơi thật né được nhưng mất thời gian đánh theo cùng tỉ lệ nên xác suất
sống không đổi; thời gian thật = thời gian mô phỏng / 0.6 (giả định `bossUptime`, chưa kiểm bằng người chơi thật). Cả lượt = đi 30
giây + dọn quái nhỏ (3 giây tìm mỗi con, đánh 80% thời gian) + trùm. Bậc cả đội: ngưỡng, trang bị tốt nhất đủ bậc. 20 trận mỗi dòng.

| Đội | Hạ được trùm | Trùm (giây mô phỏng) | Trùm (phút thật) | Cả lượt (phút) | Người chết / trận |
|---|---:|---:|---:|---:|---:|
| 1 người | 0% | – | – | – | 1.00 |
| 2 người | 100% | 407 | 11.3 | 13.4 ⚠️ quá giờ | 1.00 |
| 3 người | 100% | 216 | 6.0 | 8.0 | 0.00 |
| 4 người | 100% | 162 | 4.5 | 6.4 | 0.00 |

### 2. Một lượt thưởng đáng bao nhiêu phút săn

Linh thạch ròng = thưởng hoàn thành + giá bán đồ thưởng kỳ vọng + phần chia từ tiền / đồ trùm rơi và quái nhỏ − 8 đan (8 × giá mua). Tu vi = trùm + quái nhỏ theo
`partyExpShare`. So với săn quái tốt nhất cùng bậc (mục tiêu 17.5 phút).

| Đội | Linh thạch ròng / người | = phút săn | Tu vi / người | = phút săn |
|---|---:|---:|---:|---:|
| 2 người | 1246 | 18.6 | 2816 | 23.4 |
| 3 người | 1074 | 16.0 | 2122 | 17.7 |
| 4 người | 989 | 14.7 | 1776 | 14.8 |

Tối đa 3 lượt thưởng mỗi ngày (`DUNGEON_DAILY_REWARDS`) nên bí cảnh là một lựa chọn thêm chứ không thay được việc săn quái.


## Vô Nhai Uyên (tháp bí cảnh, mục 83, T2.4)

Mô phỏng ở `server/src/balance/thap.ts` bằng CHÍNH mã server (`startFloor`, `towerKilled`, `tickTowerRun`, `slash`, AI quái, `useItem`); test `thap.test.ts` giữ các cổng bên dưới. Đọc bảng quái
`TOWER_POOLS`, kế hoạch tầng `TOWER_PLAN` và thưởng `TOWER_REWARD` (`shared/src/tower.ts`) nên đổi bảng rồi chạy lại là ra số mới. **Bảng quái và thưởng hiện là bản MẪU** (T1); Dev D chỉnh ở lát T3 (#2054) theo các số này.

**Giả định:** đội ở bậc Nguyên Anh tầng 5 (dải thấp, tầng 1-20) hoặc Hóa Thần tầng 5 (dải cao, tầng 21-40), trang bị tốt nhất đủ bậc, mỗi người mang 8 Hồi Huyết Đan (uống khi khí huyết dưới 50%).
**Ca khó:** không né, mỗi người dịch ngay tới con gần nhất; thời gian thật = giây mô phỏng / 0.7 (`uptime`) + 2 giây mỗi con mục tiêu để tìm / tới. Chết trong tháp không mất kiếp nhưng là thua tầng.
**Mục tiêu (thiết kế mục 6):** thu nhập / phút của một tầng (Linh thạch ròng sau đan, chỉ tính thưởng tầng vì quái tháp không rơi Linh thạch / đồ) so với săn quái tốt nhất cùng bậc nằm trong
[0.6, 1.2]: không vượt săn quá ~20 % (tối đa `TOWER_DAILY_FLOORS` tầng thưởng mỗi ngày), không thấp tới mức vô nghĩa. Săn tốt nhất cùng bậc: 986 Linh thạch / phút ở dải thấp,
2644 ở dải cao (không tính sách chiêu).

### 1. Bốn mươi tầng, đội 3 người

| Tầng | Tên | Loại | Hệ | Thắng | Phút thật | Đan / trận | Thưởng (ròng) | Tỉ số so với săn |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 1 | Trung Châu Di Hồn | lau_la | kim | 100% | 0.5 | 0.0 | 165 | 0.33 |
| 2 | Phế Đô Thủ Tướng | lau_la | kim | 100% | 1.1 | 4.0 | 69 | 0.07 |
| 3 | Trầm Hải Cô Hồn | tinh_anh | kim | 100% | 0.2 | 0.0 | 229 | 0.96 |
| 4 | Thiên Cung Thủ Môn | tinh_anh | kim | 100% | 0.4 | 0.0 | 229 | 0.66 |
| 5 | Cửu Tiêu Bại Tướng | trum | kim | 100% | 0.8 | 4.3 | 327 | 0.41 |
| 6 | Vạn Cổ Tù Hồn | lau_la | moc | 100% | 0.3 | 1.0 | 141 | 0.42 |
| 7 | Lạc Khư Cựu Chủ | lau_la | moc | 100% | 0.6 | 0.0 | 165 | 0.29 |
| 8 | Đoạn Kiếp Tàn Hồn | tinh_anh | moc | 100% | 0.6 | 0.3 | 221 | 0.36 |
| 9 | Chấp Niệm Bất Diệt | tinh_anh | moc | 100% | 0.5 | 3.3 | 149 | 0.32 |
| 10 | Tử Hải Vương Giả | trum | moc | 100% | 0.8 | 2.0 | 383 | 0.49 |
| 11 | U Uyên Thủ Lộ | lau_la | thuy | 100% | 0.8 | 1.0 | 141 | 0.18 |
| 12 | Vô Chủ Trấn Linh | lau_la | thuy | 100% | 0.5 | 3.0 | 93 | 0.18 |
| 13 | Cố Quốc Hộ Linh | tinh_anh | thuy | 100% | 0.2 | 0.0 | 229 | 1.02 |
| 14 | Lôi Kiếp Dư Hồn | tinh_anh | thuy | 100% | 0.8 | 0.7 | 213 | 0.27 |
| 15 | Huyết Chiến Tàn Phách | trum | thuy | 100% | 0.9 | 4.7 | 319 | 0.38 |
| 16 | Thiên Trụ Thủ Vệ | lau_la | hoa | 100% | 0.5 | 0.0 | 165 | 0.33 |
| 17 | Thất Ức Cổ Hồn | lau_la | hoa | 100% | 0.5 | 3.0 | 93 | 0.18 |
| 18 | Thiên Niên Oán Niệm | tinh_anh | hoa | 100% | 0.4 | 0.0 | 229 | 0.58 |
| 19 | Đại Uyên Thủ Mộ | tinh_anh | hoa | 100% | 0.4 | 0.0 | 229 | 0.66 |
| 20 | Hắc Triều Cự Phách | trum | hoa | 100% | 0.9 | 4.7 | 319 | 0.38 |
| 21 | Tiên Khư Di Thần | lau_la | tho | 100% | 0.8 | 0.0 | 305 | 0.15 |
| 22 | Cửu U Tù Giả | lau_la | tho | 100% | 0.6 | 0.0 | 305 | 0.19 |
| 23 | Bích Hải Trầm Vương | tinh_anh | tho | 100% | 0.2 | 0.0 | 438 | 0.99 |
| 24 | Cổ Chiến Tàn Hồn | tinh_anh | tho | 100% | 0.5 | 0.0 | 438 | 0.32 |
| 25 | Vô Danh Cường Giả | trum | tho | 100% | 0.8 | 4.0 | 662 | 0.30 |
| 26 | Thất Hồn Lạc Phách | lau_la | kim | 100% | 0.3 | 0.0 | 305 | 0.34 |
| 27 | Trấn Uyên Thủ Tướng | lau_la | kim | 100% | 0.6 | 0.0 | 305 | 0.19 |
| 28 | Tứ Hải Bá Chủ | tinh_anh | kim | 100% | 0.2 | 1.7 | 398 | 0.74 |
| 29 | Diệt Môn Dư Hận | tinh_anh | kim | 100% | 0.3 | 0.0 | 438 | 0.55 |
| 30 | Nghịch Thiên Bại Giả | trum | kim | 100% | 0.8 | 3.0 | 686 | 0.32 |
| 31 | Thượng Cổ Cuồng Hồn | lau_la | moc | 100% | 0.4 | 0.0 | 305 | 0.28 |
| 32 | Băng Phong Cổ Hồn | lau_la | moc | 100% | 0.7 | 0.0 | 305 | 0.16 |
| 33 | Thọ Tận Cô Hồn | tinh_anh | moc | 100% | 0.2 | 0.0 | 438 | 0.75 |
| 34 | Phi Thăng Bại Hồn | tinh_anh | moc | 100% | 0.3 | 0.0 | 438 | 0.51 |
| 35 | Đọa Tiên Tàn Niệm | trum | moc | 100% | 0.4 | 0.0 | 758 | 0.69 |
| 36 | Thiên Phạt Dư Hồn | lau_la | thuy | 100% | 0.5 | 0.0 | 305 | 0.23 |
| 37 | Hoàng Tuyền Quá Khách | lau_la | thuy | 100% | 0.5 | 3.0 | 233 | 0.19 |
| 38 | Thần Triều Cựu Thần | tinh_anh | thuy | 100% | 0.2 | 0.0 | 438 | 0.83 |
| 39 | Vong Quốc Hộ Pháp | tinh_anh | thuy | 100% | 0.3 | 0.0 | 438 | 0.55 |
| 40 | Thâm Uyên Lãnh Chủ | trum | thuy | 100% | 0.4 | 2.0 | 710 | 0.65 |

### 2. Cỡ đội (thắng / phút thật / tỉ số so với săn), tầng đại diện

| Tầng | 1 người | 2 người | 3 người | 4 người |
|---|---:|---:|---:|---:|
| 2 (lau_la, kim) | 100% / 2.7 ph / 0.00 | 100% / 1.5 ph / 0.05 | 100% / 1.1 ph / 0.07 | 100% / 1.0 ph / 0.06 |
| 4 (tinh_anh, kim) | 100% / 0.7 ph / 0.34 | 100% / 0.4 ph / 0.57 | 100% / 0.4 ph / 0.66 | 100% / 0.3 ph / 0.71 |
| 5 (trum, kim) | 100% / 2.3 ph / 0.10 | 100% / 1.2 ph / 0.27 | 100% / 0.8 ph / 0.41 | 100% / 0.6 ph / 0.67 |
| 22 (lau_la, tho) | 100% / 1.0 ph / 0.11 | 100% / 0.7 ph / 0.16 | 100% / 0.6 ph / 0.19 | 100% / 0.6 ph / 0.21 |
| 24 (tinh_anh, tho) | 100% / 1.1 ph / 0.15 | 100% / 0.6 ph / 0.29 | 100% / 0.5 ph / 0.32 | 100% / 0.4 ph / 0.38 |
| 25 (trum, tho) | 0% / – ph / – | 100% / 1.3 ph / 0.18 | 100% / 0.8 ph / 0.30 | 100% / 0.7 ph / 0.41 |

### 3. Đội 4 người (cổng của test)

Đội 4 người thua hoặc có người chết ở **0 / 40** tầng. Tỉ số thu nhập / săn của đội 4 người: nhỏ nhất **0.06**, lớn nhất **1.18** (trần 1.2).


## PK thách đấu (M3.5, 5c, #217)

Mô phỏng ở `server/src/balance/pk.ts`; test `pk.test.ts` giữ mục tiêu. **Số liệu đang dùng:** `PK_DAMAGE_MULT` 0.125 (sát thương người lên người = `atk` × hệ số kỹ năng × hệ số này).

**Mục tiêu (thiết kế):** hai người **cùng bậc** đánh thường liên tục hết khí huyết nhau trong 25-45 giây (đủ để có cảm giác đấu, không kéo lê), không đan, không đả tọa (bị khoá trong trận).

### 1. Hai người cùng bậc

`duelOnce` dựng một `World` thật, hai người nhận / thách bằng chính `duelChallenge` / `duelAnswer`, rồi đứng cạnh nhau đánh thường (`slash`) mỗi lần hồi chiêu cho tới khi trận kết thúc; sát thương, bạo kích, đếm ngược và `tickDuels` là mã server thật, `Math.random` có hạt giống. Trang bị tốt nhất đủ bậc. **Ca liên tục:** không né, đánh 100% thời gian; người chơi thật không đánh liên tục nên trận thật dài hơn. 20 trận mỗi dòng; test kiểm mọi bậc (tầng đầu, giữa, cuối của từng cảnh giới); bảng chỉ hiện tầng đầu mỗi cảnh giới và bậc cuối cùng.

| Bậc | Giây đánh (trung vị) | Nhỏ nhất - lớn nhất |
|---|---:|---:|
| Phàm Nhân tầng 1 (bậc 0) | 35.6 | 34.4 - 37.6 |
| Luyện Khí tầng 1 (bậc 1) | 31.6 | 30.0 - 33.2 |
| Trúc Cơ tầng 1 (bậc 10) | 32.0 | 30.8 - 33.6 |
| Kim Đan tầng 1 (bậc 13) | 32.8 | 31.2 - 34.4 |
| Nguyên Anh tầng 1 (bậc 16) | 34.0 | 32.4 - 35.2 |
| Hóa Thần tầng 1 (bậc 19) | 34.4 | 33.6 - 36.0 |
| Luyện Hư tầng 1 (bậc 22) | 35.2 | 34.4 - 36.8 |
| Hợp Thể tầng 1 (bậc 25) | 36.4 | 35.2 - 37.6 |
| Đại Thừa tầng 1 (bậc 28) | 37.2 | 36.0 - 38.4 |
| Độ Kiếp tầng 1 (bậc 31) | 38.0 | 36.8 - 39.2 |
| Độ Kiếp tầng 3 (bậc 33) | 38.8 | 37.2 - 40.0 |

`atk` và `maxHp` tăng gần cùng tỉ lệ theo bậc nên **một hệ số chung** đủ cho mọi bậc (chậm dần nhẹ vì `maxHp` tăng nhỉnh hơn).

### 2. Chênh bậc (không hiệu chỉnh)

| Chênh | Bên mạnh hơn thắng | Giây đánh (trung vị) |
|---|---:|---:|
| cùng bậc (Luyện Khí tầng 5) | 60% (bên đánh trước) | 30.4 |
| 1 tầng | 100% | 27.2 |
| 2 tầng | 100% | 20.0 |
| 3 tầng | 100% | 17.6 |

Không có hiệu chỉnh chênh lệch: bên mạnh hơn hầu như luôn thắng và nhanh hơn (trận này không có né / đan / kỹ năng nên ít bất ngờ); người yếu hơn có quyền từ chối lời thách. Hai người cùng bậc: bên **đánh trước** trong cùng một tick thắng thường hơn (đòn hạ khí huyết về 0 kết thúc trận ngay), nên tỉ lệ thắng của người thứ nhất ở dòng "cùng bậc" trên 50% là hiệu ứng thứ tự xử lý, không phải lợi thế bậc. Nếu muốn trận công bằng giữa người chênh bậc thì cần chuẩn hoá chỉ số về bậc thấp hơn: việc riêng, chờ người dùng quyết (câu hỏi 4 ở `questions.md`).


## Thưởng tu vi nhiệm vụ một lần (M66.4, #1333)

Nhiệm vụ **chính** (chuỗi `next`) và **việc phụ** (không bắt buộc) thưởng tu vi MỘT LẦN. Bảng dưới so **trước / sau** bước 2 (#1362): mỗi nhiệm vụ chính
nâng lên sàn 5 % thanh bậc nhận, việc phụ 2 %; trần 10 % (chuỗi chính); việc phụ 8 % Trúc Cơ / Kim Đan, 6 % Hóa Thần, 5 % còn lại (mục 94.3; ngưỡng ở `shared/src/quest-caps.ts`).
"Tổng thanh" = tổng `expToNext` qua 3 bậc của cảnh giới. Nhiệm vụ lặp hằng ngày (`daily`, Bảng cáo thị — dòng thu nhập lặp mỗi ngày) KHÔNG tính ở đây.

| Cảnh giới | Tổng thanh | Chuỗi chính TRƯỚC | Chuỗi chính SAU | Việc phụ TRƯỚC | Việc phụ SAU | Tổng 1-lần SAU |
|---|---:|---:|---:|---:|---:|---:|
| Trúc Cơ | 15,279 | 1.31% (200) | 2.23% (340) | 1.96% (300) | 7.59% (1,159) | **9.81%** |
| Kim Đan | 166,680 | 3.48% (5,800) | 8.40% (14,000) | 2.40% (4,000) | 5.47% (9,110) | **13.86%** |
| Nguyên Anh | 1,000,080 | 4.92% (49,200) | 9.47% (94,700) | 1.95% (19,500) | 4.03% (40,284) | **13.50%** |

**Hoàn thành MỌI nhiệm vụ một lần** (chuỗi chính + việc phụ) thưởng thêm **Trúc Cơ 9.81% / Kim Đan 13.86% / Nguyên Anh 13.50%** tổng thanh — tức phần tu vi bonus rút ngắn cảnh giới đó chừng ấy %
(nghĩa đen về phía tu vi; thời gian thật rút ngắn ÍT HƠN vì còn thời gian đi lại, nói chuyện và chính việc săn quái trong nhiệm vụ — A đo Kim Đan ~4,2 → 3,9 giờ,
~7 %). Trước #1362 các cảnh giới chỉ thưởng 1-lần 3.27 / 5.88 / 6.87% (Trúc Cơ / Kim Đan / Nguyên Anh).

> Lưu ý cân bằng: thưởng 1-lần sau #1362 đạt **13.86%** tổng thanh ở Kim Đan — vượt ngưỡng báo A ~12 % (comment #1333: trên ~12 %
> thì báo trước khi chốt). A đã chốt (18/12 #2036) nới trần tổng thưởng 1-lần thành **13 %** cho hai việc phụ sứ giả Huyền Vũ Môn ở exp sàn (Nguyên Anh hết ngân sách việc phụ,
> KHÔNG thêm việc phụ Nguyên Anh nào nữa nếu chưa hỏi A); mục 94.3 (#2641) nới tiếp trần lên **16,5 %**; `daily` giữ nguyên nên không thành đường tắt cày tu vi lặp.


## Kim Đan trước M6 (#402)

Số đo bằng đúng mô hình và mã server ở trên, với **nội dung hiện có** (Linh Thố, Hôi Lang, Hắc Hổ, Xích Mãng; chưa có quái / đồ / nhiệm vụ cho Kim Đan).
Ảnh chụp cố định ở `server/src/balance/kim-dan-truoc.json` (sinh bằng `npm run can-bang:kim-dan-truoc -w server`): không đổi khi M6 thêm nội dung,
để #406 so "trước / sau". Giả định thời gian tìm Xích Mãng 90 giây là của mô hình (bản đồ chỉ có 2 con); Hắc Phong Cốc có 6 con.

### 1. Cả cảnh giới: đúng mục tiêu nhưng hình dạng sai

Theo `simulate()` (có chuỗi nhiệm vụ, có đột phá thất bại), Kim Đan mất **6.4 giờ**. Con số này nằm trong mục tiêu đề xuất (5-7 giờ) **chỉ nhờ một đường tắt**:

| Bậc | Thanh | Săn tốt nhất (solo, an toàn) | Tu vi / giờ |
|---|---:|---|---:|
| Kim Đan Sơ kỳ | 26,400 | Hắc Hổ | 6,424 |
| Kim Đan Trung kỳ | 30,360 | Xích Mãng | 30,510 |
| Kim Đan Hậu kỳ | 34,914 | Xích Mãng | 31,364 |

Sơ kỳ phải cày Hắc Hổ rất lâu; từ Kim Đan Trung kỳ Xích Mãng (cấp 12, 4000 máu) thành an toàn khi solo (mô hình: mất ≤ 50% khí huyết mỗi trận) và cho **30,510 tu vi / giờ, gấp 6.1 lần Hắc Hổ** (5,014): mục tiêu "tu vi / giờ không quá ~1,5× bãi đúng bậc" bị vượt xa. `KILL_EXP_FREE_GAP` chưa trừ gì vì Xích Mãng chỉ thấp hơn người chơi 1-3 bậc. **Độ nhạy:** "an toàn" dựa trên giả định người chơi né được một phần đòn; nếu mọi đòn của Xích Mãng đều trúng thì Kim Đan Trung kỳ sát ngưỡng (không còn an toàn solo) và đường tắt chỉ bắt đầu từ Kim Đan Hậu kỳ.

### 2. Mỗi loài (solo)

| Bậc | Loài | Tu vi / giờ | Linh thạch / giờ | Con / giờ |
|---|---|---:|---:|---:|
| Kim Đan Sơ kỳ | Linh Thố | 590 | 1,430 | 588 |
| Kim Đan Sơ kỳ | Hôi Lang | 1,293 | 2,280 | 426 |
| Kim Đan Sơ kỳ | Hắc Hổ | 6,424 | 4,887 | 253 |
| Kim Đan Sơ kỳ | Xích Mãng | không an toàn solo | – | – |
| Kim Đan Trung kỳ | Linh Thố | 591 | 1,434 | 590 |
| Kim Đan Trung kỳ | Hôi Lang | 1,301 | 2,297 | 429 |
| Kim Đan Trung kỳ | Hắc Hổ | 5,014 | 5,007 | 259 |
| Kim Đan Trung kỳ | Xích Mãng | 30,510 | 15,510 | 34 |
| Kim Đan Hậu kỳ | Linh Thố | 592 | 1,437 | 591 |
| Kim Đan Hậu kỳ | Hôi Lang | 1,308 | 2,312 | 432 |
| Kim Đan Hậu kỳ | Hắc Hổ | 3,783 | 5,113 | 265 |
| Kim Đan Hậu kỳ | Xích Mãng | 31,364 | 15,958 | 35 |

### 3. Đường tắt Tụ Khí Đan

Tụ Khí Đan cộng **5% `expMax`** mỗi viên (hồi chiêu 60 giây = tối đa 60 viên / giờ). Ở Kim Đan, mỗi viên đáng 1,320-1,746 tu vi, trong khi Xích Mãng cho 900 tu vi và rơi 60% x 1-2 viên. Cột "nguồn cung / dùng" là số viên mỗi giờ (rơi / thực dùng sau giới hạn hồi chiêu); cột cuối là thời gian đầy MỘT thanh nếu chỉ săn loài đó.

| Bậc | Loài săn | Con / giờ | Đan: nguồn cung / dùng | Tu vi / viên | Tu vi / giờ (săn + đan) | Một thanh (không đan → có đan) |
|---|---|---:|---|---:|---:|---|
| Kim Đan Sơ kỳ | Hắc Hổ | 253 | 2.5 / 2.5 | 1,320 | 9,767 | 4.1 giờ → 2.7 giờ |
| Kim Đan Trung kỳ | Xích Mãng (tìm 90 s) | 34 | 30.3 / 30.3 | 1,518 | 76,525 | 60 phút → 24 phút |
| Kim Đan Trung kỳ | Xích Mãng (tìm 30 s) | 77 | 69.1 / 60.0 | 1,518 | 160,635 | 26 phút → 11 phút |
| Kim Đan Hậu kỳ | Xích Mãng (tìm 90 s) | 35 | 31.2 / 31.2 | 1,746 | 85,810 | 67 phút → 24 phút |
| Kim Đan Hậu kỳ | Xích Mãng (tìm 30 s) | 82 | 73.8 / 60.0 | 1,746 | 178,988 | 28 phút → 12 phút |

Mô hình chưa tính: thời gian tập hợp, chết, Xích Mãng bị người khác hạ trước (một bản đồ nhiều người tranh 2-6 con). Nhưng chiều hướng rõ: đan không phải phần thưởng hiếm ở Kim Đan mà là nguồn tu vi chính.

### 4. Bí cảnh Linh Hư (ngưỡng bậc 9; TRƯỚC M6 chưa có trần bậc, nay trần bậc 12) với đội Kim Đan

Mô phỏng bằng mã server thật (`fightBoss`, ca khó: đứng yên, không né), 20 trận mỗi dòng. Mục tiêu thiết kế ở bậc ngưỡng: một người không hạ nổi; đội 2 người không kịp giờ (12 phút); đội 3 người 5-8 phút.

| Bậc | Đội | Hạ được trùm | Phút thật | Người chết / trận |
|---|---:|---:|---:|---:|
| Kim Đan Sơ kỳ | 1 | 100% | 7.9 | 0.0 |
| Kim Đan Sơ kỳ | 2 | 100% | 4.0 | 0.0 |
| Kim Đan Sơ kỳ | 3 | 100% | 2.6 | 0.0 |
| Kim Đan Sơ kỳ | 4 | 100% | 2.0 | 0.0 |
| Kim Đan Trung kỳ | 1 | 100% | 6.9 | 0.0 |
| Kim Đan Trung kỳ | 2 | 100% | 3.5 | 0.0 |
| Kim Đan Trung kỳ | 3 | 100% | 2.3 | 0.0 |
| Kim Đan Trung kỳ | 4 | 100% | 1.7 | 0.0 |
| Kim Đan Hậu kỳ | 1 | 100% | 6.0 | 0.0 |
| Kim Đan Hậu kỳ | 2 | 100% | 3.0 | 0.0 |
| Kim Đan Hậu kỳ | 3 | 100% | 2.0 | 0.0 |
| Kim Đan Hậu kỳ | 4 | 100% | 1.5 | 0.0 |

Đội nhỏ nhất mở được (2 người) hạ trùm 100% số trận trong 3.0-4.0 phút, 0.0 người chết: mục tiêu "đội 2 người không kịp giờ" bị phá ở mọi bậc Kim Đan (và một người Kim Đan cũng thắng, chỉ bị luật cỡ đội chặn). Phần Linh thạch của một lượt thưởng (700) chỉ bằng ~2.7 phút săn Xích Mãng ở Kim Đan Trung kỳ, nhưng lượt thưởng còn 2 Tụ Khí Đan chắc chắn (mục 3).

### 5. Kết luận và hướng xử lý (đề xuất, chốt ở #403 / #405 / #406)

1. **Nhịp tổng đúng nhưng hình dạng sai:** Sơ kỳ rất chậm, rồi Xích Mãng + Tụ Khí Đan làm hai bậc sau trôi qua trong vài chục phút. Nội dung Kim Đan mới (Sương Hồ / Thạch Quy / Độc Thiềm / Hắc Giao) phải tạo bãi đúng bậc cho CẢ ba bậc và làm Xích Mãng hết là đường tắt.
2. **Tụ Khí Đan tính theo % thanh là bẫy khi thanh nhảy ×6:** cách xử lý ứng viên (đo ở #406): (a) bảng rơi quái cũ (nhất là Xích Mãng 60%) giảm mạnh hoặc bỏ `tu_khi_dan`; (b) đan cộng một lượng cố định theo cảnh giới của đan (đan mới cho Kim Đan, đan cũ chỉ cộng % thanh của bậc Luyện Khí / Trúc Cơ); (c) hạ `pct` còn ~1%. Cần ghi rõ lý do trong PR hợp đồng #403.
3. **Bí cảnh Linh Hư cần trần bậc (`maxStep`, tuỳ chọn trong `DungeonDef`) hoặc chỉ số trùm theo bậc đội:** nếu không, người Kim Đan quay lại hạ trùm trong vài phút (3 lượt thưởng / ngày). Chốt ở #405 (PR `shared/` riêng, B review).
4. Số trên là mô hình (chưa kiểm bằng người chơi thật): bot của C (#410) kiểm lại hai đường tắt bằng đo thật.


## Kim Đan sau nội dung (M6, #403)

Tính SỐNG từ `shared/` bằng mô hình ở trên (khác mục "Kim Đan trước M6": đó là ảnh chụp cố định). Quái mới: Sương Hồ (cấp 13, nhanh, đàn), Thạch Quy (cấp 14, dày, đòn nhẹ), Độc Thiềm (cấp 15, đòn nặng, máu thấp), trùm Hắc Giao (cấp 18, đội 3-4 người).
Trang bị mỗi bộ ~29% chỉ số gốc ở bậc đầu mặc được. **Thanh Kim Đan 48000 / 55200 / 63480** (trước M6: 26400 / 30360 / 34914). **Tụ Khí Đan có trần 300 tu vi mỗi viên** và Xích Mãng rơi 0.3 x 1 (trước: 0.6 x 1-2): ba thay đổi này thay cho "đường tắt" ở "Kim Đan trước M6" (mục 3 và 5).

### 1. Săn solo (tu vi / giờ kể cả đan rơi, Linh thạch / giờ, con / giờ, khí huyết mất / trận)

Mục tiêu: không bãi nào cho tu vi / giờ vượt ~1,5x bãi mới tốt nhất cùng bậc, Linh thạch / giờ không vượt ~2x. Quái mới KHÔNG an toàn cho người Trúc Cơ hậu kỳ (mất > 50% khí huyết / trận) nên quái mới không làm đổi nhịp Luyện Khí / Trúc Cơ (hết Luyện Khí 51 phút, hết Trúc Cơ 2 giờ 42 phút cộng dồn).

| Bậc | Loài | Tu vi / giờ | Linh thạch / giờ | Con / giờ | Khí huyết mất |
|---|---|---:|---:|---:|---:|
| Kim Đan Sơ kỳ | Xích Mãng | 33,407 | 16,584 | 33 | 45% |
| Kim Đan Sơ kỳ | Sương Hồ | 34,746 | 8,592 | 151 | 46% |
| Kim Đan Sơ kỳ | Thạch Quy | 35,131 | 7,617 | 80 | 49% |
| Kim Đan Sơ kỳ | Độc Thiềm | không an toàn solo (97% khí huyết / trận) | – | – | – |
| Kim Đan Trung kỳ | Xích Mãng | 34,502 | 17,157 | 35 | 32% |
| Kim Đan Trung kỳ | Sương Hồ | 39,534 | 9,851 | 173 | 33% |
| Kim Đan Trung kỳ | Thạch Quy | 40,301 | 8,774 | 92 | 35% |
| Kim Đan Trung kỳ | Độc Thiềm | không an toàn solo (70% khí huyết / trận) | – | – | – |
| Kim Đan Hậu kỳ | Xích Mãng | 35,378 | 17,616 | 35 | 24% |
| Kim Đan Hậu kỳ | Sương Hồ | 44,081 | 11,051 | 194 | 24% |
| Kim Đan Hậu kỳ | Thạch Quy | 45,544 | 9,949 | 104 | 26% |
| Kim Đan Hậu kỳ | Độc Thiềm | không an toàn solo (51% khí huyết / trận) | – | – | – |

### 2. Trùm Hắc Giao theo cỡ đội (tu vi / giờ MỖI người, trong ngoặc khí huyết mất / trận)

| Bậc | 1 người | Đội 2 | Đội 3 | Đội 4 | Đội 3 so với săn solo tốt nhất |
|---|---:|---:|---:|---:|---:|
| Kim Đan Sơ kỳ | không an toàn (900%) | không an toàn (225%) | không an toàn (100%) | không an toàn (56%) | – |
| Kim Đan Trung kỳ | không an toàn (650%) | không an toàn (163%) | không an toàn (72%) | 60,853 (41%) | – |
| Kim Đan Hậu kỳ | không an toàn (473%) | không an toàn (118%) | không an toàn (53%) | 64,399 (30%) | – |

### 3. Nhịp cả cảnh giới Kim Đan (phút; có chuỗi nhiệm vụ hiện có, có đột phá thất bại)

"Tối ưu" = người chơi săn bãi tốt nhất kể cả Xích Mãng; "bãi mới" = không đụng Xích Mãng. Tổng: **3.8 giờ** (tối ưu), **3.8 giờ** (bãi mới); mục tiêu M6 5-7 giờ (QUYET_DINH_M3 mục 30 chủ ý rút còn ~4 giờ: tu vi x2, máu x1,5). Trước M6: 6.4 giờ nhưng nhờ đường tắt (Sơ kỳ 4,1 giờ rồi hai bậc sau ~2,3 giờ).

| Bậc | Thanh | Tối ưu: nguồn | phút | Bãi mới: nguồn | phút |
|---|---:|---|---:|---|---:|
| Kim Đan Sơ kỳ | 48,000 | Thạch Quy | 68.8 | Thạch Quy | 68.8 |
| Kim Đan Trung kỳ | 55,200 | Thạch Quy | 70.7 | Thạch Quy | 70.7 |
| Kim Đan Hậu kỳ | 63,480 | Thạch Quy | 89.5 | Thạch Quy | 89.5 |

### 4. Luân hồi khi cày tới hết Kim Đan (#406)

Cùng mô hình với mục "Luân hồi & Điểm Duyên" (Duyên theo `calcDuyen`, thời gian là nhịp ở mục 3, bãi tốt nhất, hạ 2 trùm; mốc "hết" hạ 3 trùm). `duyenPerStep(3)` được hạ từ **60 xuống 40** (PR shared riêng): ở 60, Duyên / giờ (0 trùm) ở Kim Đan hậu kỳ lên 31.4 (gấp ~1.4x Luyện Khí tầng 5, vượt ngưỡng 1.3x); thanh Kim Đan dài ~5 giờ chứ không 5 lần Trúc Cơ (~2 giờ) nên 12 x 5 trả quá tay.

| Chết ngay khi vừa đạt | Phút | Duyên (0 trùm) | Duyên / giờ (0 trùm) | Duyên (hạ trùm) | Duyên / giờ (hạ trùm) |
|---|---:|---:|---:|---:|---:|
| Luyện Khí tầng 5 | 28 | 11 | 23.4 | 17 | **36.2** |
| Luyện Khí tầng 9 | 46 | 21 | 27.3 | 27 | **35.2** |
| Trúc Cơ sơ kỳ | 51 | 23 | 27.1 | 29 | **34.2** |
| Trúc Cơ trung kỳ | 80 | 38 | 28.5 | 44 | **33.0** |
| Trúc Cơ hậu kỳ | 113 | 54 | 28.7 | 60 | **31.9** |
| Hết Trúc Cơ (thanh đầy) | 162 | 69 | 25.5 | 78 | **28.9** |
| Kim Đan sơ kỳ | 162 | 69 | 25.5 | 75 | **27.7** |
| Kim Đan trung kỳ | 231 | 109 | 28.3 | 115 | **29.9** |
| Kim Đan hậu kỳ | 302 | 149 | 29.6 | 155 | **30.8** |
| Hết Kim Đan (thanh đầy) | 391 | 189 | 29.0 | 198 | **30.4** |

Từ Luyện Khí tầng 5 tới hết Kim Đan, Duyên / giờ (0 trùm) nhỏ nhất **23.4** (Luyện Khí tầng 5), lớn nhất **29.6** (Kim Đan hậu kỳ): tỉ lệ **1.27x** (ngưỡng 1.3x, đạt). Mọi mốc Kim Đan nằm trong dải của Luyện Khí / Trúc Cơ nên không có điểm dừng nào đáng cố ý chết.

Tiến trình qua kiếp khi KIẾP NÀO CŨNG cày trọn tới hết Kim Đan (hạ 2 trùm) và dồn Duyên vào Dư âm tu hành:

| Kiếp | Dư âm tu hành | Tốc độ tu luyện | Thời gian chơi (phút) | Duyên nhận | Duyên còn lại | Duyên / giờ | So với kiếp 1 | Hành động tại Tam Sinh Thạch |
|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | Nấc 5 | +50% | 391 | +195 | 46 | **29.9** | 1.00x | Lên nấc 5 (+50%) |
| 2 | Nấc 7 | +70% | 263 | +195 | 46 | **44.4** | 1.48x | Lên nấc 7 (+70%) |
| 3 | Nấc 8 | +80% | 233 | +195 | 76 | **50.1** | 1.68x | Lên nấc 8 (+80%) |
| 4 | Nấc 9 | +90% | 221 | +195 | 36 | **53.0** | 1.77x | Lên nấc 9 (+90%) |
| 5 | Nấc 9 | +90% | 210 | +195 | 231 | **55.8** | 1.87x | Chờ đủ 335 Duyên |
| 6 | Nấc 10 | +100% | 210 | +195 | 91 | **55.8** | 1.87x | Lên nấc 10 (+100%) |
| 7 | Nấc 10 | +100% | 200 | +195 | 286 | **58.6** | 1.96x | Đã đạt tối đa (+100%) |

Duyên / giờ tăng từ **29.9** (kiếp 1) lên **58.6** khi đạt tối đa: **1.96x** (ngưỡng ~2.0x, đạt). Một kiếp tới hết Kim Đan nhận 195 Duyên (so với 75 khi chỉ tới hết Trúc Cơ) vì dài 2.4 lần: cùng Duyên / giờ. Mô hình BỎ QUA nhiệm vụ lặp và phí rèn (không đổi Duyên). Giữ nguyên luật luân hồi đã chốt.

### 5. Đi theo đội ở Kim Đan (#406; KHÔNG đổi quy tắc chia tu vi)

Cùng mô hình với mục "Đi theo đội" (tu vi / giờ MỖI thành viên so với săn solo tốt nhất; trong ngoặc là quái tốt nhất mà đội đủ an toàn đánh, kể cả trùm Hắc Giao).

| Bậc | Một mình săn | Đội 2 | Đội 3 | Đội 4 |
|---|---|---:|---:|---:|
| Kim Đan Sơ kỳ | Thạch Quy | 1.20x (Độc Thiềm) | 1.08x (Độc Thiềm) | 0.98x (Độc Thiềm) |
| Kim Đan Trung kỳ | Thạch Quy | 1.13x (Độc Thiềm) | 0.99x (Độc Thiềm) | 1.51x (Hắc Giao) |
| Kim Đan Hậu kỳ | Thạch Quy | 1.07x (Độc Thiềm) | 0.91x (Độc Thiềm) | 1.41x (Hắc Giao) |

Cao nhất **1.51x**, thấp nhất **0.91x**: ở Kim Đan đội 3-4 hạ Hắc Giao được ~1.0-1.2x săn solo (dưới ngưỡng 1.5x của #74, khác Trúc Cơ tới 2.5x), còn đội 2 chậm hơn solo (~0.8x: chưa đủ người hạ trùm, chia tu vi, thời gian tìm quái không rút ngắn). Mô hình này KHÔNG tính đan: mục 9 (mã server thật, có Đại Hồi Huyết Đan) cho thấy đội 2 và cả một người ở Hậu kỳ cũng hạ được trùm. Đây là số đo, câu hỏi chia tu vi của người dùng vẫn chờ; test khoá cận dưới ~0.65x (đội nhỏ chậm hơn solo ở Sơ kỳ là hiện trạng, giống Luyện Khí bậc 6-9, không được xấu thêm).

### 6. Kinh tế Kim Đan: chỗ tiêu Linh thạch so với thu nhập (#406)

Thu nhập theo nhịp "bãi mới" ở mục 3 (săn solo, mỗi bậc một loài tốt nhất): tiền rơi cộng bán đồ rơi, TRỪ nguyên liệu của ba bộ (người chơi giữ lại để rèn). Chi: phí rèn `RecipeDef.coin` (mỗi bộ rèn được từ bậc ghi ở cột đầu, tiền trả khi rèn). Cột "Cộng dồn / Phí cộng dồn" so sánh tiền có được tới hết bậc với phí cộng dồn của các bộ mặc được tới bậc kế; tiền có được gồm cả **12,355** Linh thạch kiếm ở Luyện Khí / Trúc Cơ CÙNG kiếp (ví chỉ đặt lại lúc đầu thai và ở đó gần như không có chỗ tiêu); bộ III chỉ mặc được ở Hậu kỳ nên phí của nó tính vào cuối Hậu kỳ. Săn trùm theo đội lấy Giao Lân kiếm ít tiền hơn solo (tiền rơi của trùm chia 4 người: ~2,731 Linh thạch / giờ mỗi người): phần hụt đã trừ vào thu nhập Hậu kỳ.

| Bậc | Nguồn | Phút | Linh thạch / giờ (khả dụng) | Kiếm trong bậc | Cộng dồn | Phí rèn cộng dồn | Dư / thiếu |
|---|---|---:|---:|---:|---:|---:|---:|
| Kim Đan Sơ kỳ | Thạch Quy | 69 | 5,823 | 6,680 | 19,035 | 9,500 | +9,535 |
| Kim Đan Trung kỳ | Thạch Quy | 71 | 6,708 | 7,906 | 26,940 | 31,500 | -4,560 |
| Kim Đan Hậu kỳ | Thạch Quy | 90 | 7,606 | 6,882 | 33,823 | 78,500 | -44,677 |

Chi cho từng bộ (nguyên liệu tính MỖI NGƯỜI; trùm đi theo đội 4 người, mỗi mảnh rơi chung nên cả đội cần 4 lần số lượng):

| Bộ | Món | Phí rèn | Nguyên liệu | Phút cày solo | Phút săn trùm theo đội | So với thời gian ở bậc |
|---|---:|---:|---|---:|---:|---:|
| Bộ I (từ Sơ kỳ) | 3 | 9,500 | 42 Sương mao, 20 Quy giáp | 42.3 | 0.0 | 62% |
| Bộ II (từ Trung kỳ) | 3 | 22,000 | 48 Quy giáp, 20 Độc nang | 51.6 | 0.0 | 73% |
| Bộ III (từ Hậu kỳ) | 3 | 47,000 | 19 Giao lân, 30 Độc nang | 14.7 | 55.0 | 78% |

Tổng phí rèn ba bộ **78,500** Linh thạch so với **33,823** có được từ đầu kiếp tới hết Kim Đan: thiếu 44,677 (~5.9 giờ săn Hậu kỳ sau khi hết Kim Đan). Bộ I mua đủ trong Sơ kỳ (dư 9,535 cuối bậc) và bộ II trong Trung kỳ (thiếu 4,560); bộ III (47,000, 60% tổng phí) là mục tiêu cuối game: người chơi KHÔNG dư hàng vạn Linh thạch không có chỗ tiêu như cảnh báo cũ của mục "Kinh tế Linh thạch", và cũng không bị chặn (thiếu chừng 5.9 giờ). Cột cuối: cày nguyên liệu chiếm tối đa 78% thời gian bậc và các giờ đó vẫn kiếm tu vi, nên nguyên liệu không phải nút cổ chai, tiền mới là.
Đan cấp 2 (`dai_hoi_huyet_dan` / `dai_hoi_linh_dan`, 120 Linh thạch / viên ở Lái buôn Vọng Sương) là chỗ xả TUỲ CHỌN thêm vào: mô hình không tính vì không giả định người chơi uống đan (đả tọa hồi khí huyết). Mô hình cũng bỏ qua nhiệm vụ lặp và phí rèn ở nhịp tu luyện (mục 3), phần Linh thạch / đồ thưởng của nhiệm vụ.

**Qua kiếp.** Bảng trên là kiếp 1 (không Dư âm tu hành). Khi kiếp nào cũng cày tới hết Kim Đan và nâng Dư âm tu hành (mục 4), bậc ngắn lại theo hệ số tốc độ nhưng Linh thạch theo số quái hạ nên KHÔNG tăng, còn `applyRebirth` đưa ví về tối đa `coinCarryCap` (400 khi đủ Kim nang) và túi rỗng:

| Kiếp | Dư âm tu hành | Phút cả kiếp | Linh thạch có được | Rèn đủ phí | Cày nguyên liệu bộ III so với Hậu kỳ |
|---|---:|---:|---:|---|---:|
| 1 | Nấc 5 | 391 | 33,823 | bộ I + II | 78% |
| 2 | Nấc 7 | 263 | 21,060 | bộ I | 117% |
| 3 | Nấc 8 | 233 | 18,244 | bộ I | 132% |
| 4 | Nấc 9 | 221 | 17,231 | bộ I | 140% |
| 5 | Nấc 9 | 210 | 16,324 | bộ I | 148% |
| 6 | Nấc 10 | 210 | 16,324 | bộ I | 148% |
| 7 | Nấc 10 | 200 | 15,507 | bộ I | 156% |

Không kiếp nào trả đủ cả ba bộ (kiếp 1 chỉ tới bộ I + II); từ kiếp 2 trở đi chỉ trả đủ bộ I (kiếp 7: 15,507 Linh thạch, cày nguyên liệu bộ III chiếm 156% Hậu kỳ nên không kịp trong bậc). Đây là CHỦ Ý hay không là câu hỏi cho người dùng (ghi ở `questions.md`): đường giữ đồ là **Ký vật** (3 nấc, tổng 225 Duyên ~ 1.2 kiếp Kim Đan; nấc 3 giữ lại cả ba món đang mặc), nên bộ rèn ở kiếp trước đi theo sang kiếp sau và Linh thạch chỉ cần cho phần còn thiếu; Linh thạch KHÔNG tích lũy qua kiếp (ví về tối đa 400) nên "dư hàng vạn" ở kiếp sau không thành vấn đề tích tụ. Mô hình chưa tính người chơi kiếp sau rèn lại từ đầu (không Ký vật).

### 7. Trang bị: ba bộ tăng sức mạnh đều, không bộ nào bắt buộc hay vô dụng (#406)

Sức mạnh gốc mỗi bộ (kiếm +công, bào +khí huyết, phù +linh lực / tốc): bộ I: công 32, khí huyết 360; bộ II: công 38, khí huyết 425; bộ III: công 44, khí huyết 500. Bảng dưới: tu vi / giờ solo tốt nhất và khí huyết mất mỗi trận khi solo Độc Thiềm (loài đòn nặng nhất) nếu người chơi chỉ có trang bị tới từng bộ.

| Bậc | Trang bị | Tu vi / giờ (loài tốt nhất) | Khí huyết mất / trận (Độc Thiềm) |
|---|---|---:|---:|
| Sơ kỳ | không bộ Kim Đan nào | 6,502 (Hắc Hổ) | 119% |
| Sơ kỳ | tới bộ I | 35,131 (Thạch Quy) | 97% |
| Trung kỳ | không bộ Kim Đan nào | 36,327 (Thạch Quy) | 90% |
| Trung kỳ | tới bộ I | 39,147 (Thạch Quy) | 75% |
| Trung kỳ | tới bộ II | 40,301 (Thạch Quy) | 70% |
| Hậu kỳ | không bộ Kim Đan nào | 40,850 (Thạch Quy) | 67% |
| Hậu kỳ | tới bộ I | 43,431 (Thạch Quy) | 58% |
| Hậu kỳ | tới bộ II | 44,489 (Thạch Quy) | 54% |
| Hậu kỳ | tới bộ III | 45,544 (Thạch Quy) | 51% |

Đọc bảng: tỉ lệ tu vi / giờ giữa không có bộ nào và đủ bộ mặc được là 19% ở Sơ kỳ (19% nếu chỉ săn bãi mới), 90% ở Trung kỳ (90% nếu chỉ săn bãi mới), 90% ở Hậu kỳ (90% nếu chỉ săn bãi mới): không bộ nào BẮT BUỘC cho nhịp (luôn còn loài an toàn, thấp nhất 19%: một số loài chỉ an toàn khi đã có bộ đầu, Xích Mãng ở Sơ kỳ và Độc Thiềm ở Trung kỳ), nhưng mỗi bộ đều làm nhanh hơn và bớt nguy hiểm (khí huyết mất / trận giảm ở mọi hàng): không bộ nào VÔ DỤNG. Ở Hậu kỳ đủ ba bộ nhanh hơn không có bộ nào **11.5%** và bớt ~17 điểm phần trăm khí huyết mất. Bộ III đắt nhất (60% tổng phí) nhưng chỉ thêm ~2.4% tu vi / giờ so với bộ II: giá trị của nó nằm ở sức mạnh (công 44 so với 38, PK và trùm), cố ý là chỗ xả Linh thạch cuối game. Công / khí huyết gốc tăng đều giữa các bộ (+19% / +16% công, +18% / +18% khí huyết).

### 8. PK và bí cảnh ở Kim Đan (#406)

**PK.** Cùng mô hình với mục "PK thách đấu" (`duelOnce`: mã server thật, đánh thường liên tục, 20 trận mỗi dòng). Hai người CÙNG bậc Kim Đan mặc CÙNG bộ trang bị: trận đều nằm trong mục tiêu 25-45 giây ở mọi bậc và mọi bộ.

| Bậc | Trang bị (cả hai) | Giây đánh (trung vị) | Nhỏ nhất - lớn nhất |
|---|---|---:|---:|
| Kim Đan Sơ kỳ | không bộ Kim Đan nào | 32.4 | 31.2 - 34.0 |
| Kim Đan Sơ kỳ | bộ I | 32.8 | 31.2 - 34.4 |
| Kim Đan Trung kỳ | không bộ Kim Đan nào | 32.8 | 31.6 - 34.4 |
| Kim Đan Trung kỳ | bộ I | 32.8 | 31.6 - 34.4 |
| Kim Đan Trung kỳ | bộ II | 32.8 | 31.6 - 34.4 |
| Kim Đan Hậu kỳ | không bộ Kim Đan nào | 33.2 | 32.0 - 34.8 |
| Kim Đan Hậu kỳ | bộ I | 33.2 | 32.0 - 34.8 |
| Kim Đan Hậu kỳ | bộ II | 33.2 | 32.0 - 34.8 |
| Kim Đan Hậu kỳ | bộ III | 33.2 | 32.0 - 34.8 |

Cùng bậc nhưng KHÁC bộ: bên mặc bộ cao hơn thắng 100% số trận (như chênh một tầng ở mục "Chênh bậc"), trận ngắn hơn một chút. Linh thạch (phí rèn bộ III ~47.000, mục 6) mua được lợi thế PK quyết định so với người cùng bậc chưa rèn; PK là thách đấu hai bên đồng ý (người yếu hơn từ chối được), và câu hỏi chuẩn hoá chỉ số về bậc / bộ thấp hơn vẫn chờ người dùng (câu hỏi 4 ở `questions.md`).

| Bậc | Trận | Bên mạnh thắng | Giây đánh (trung vị) |
|---|---|---:|---:|
| Kim Đan Sơ kỳ | bộ I thách không bộ Kim Đan nào | 100% | 29.6 |
| Kim Đan Trung kỳ | bộ II thách bộ I | 100% | 32.0 |
| Kim Đan Trung kỳ | bộ II thách không bộ Kim Đan nào | 100% | 29.2 |
| Kim Đan Hậu kỳ | bộ III thách bộ II | 100% | 32.4 |
| Kim Đan Hậu kỳ | bộ III thách không bộ Kim Đan nào | 100% | 28.8 |

**Bí cảnh Linh Hư.** Không bị nội dung M6 làm đổi: bí cảnh có trần bậc 12 (hết Trúc Cơ, PR #428) và người Kim Đan bắt đầu từ bậc 13 nên KHÔNG vào được (`member_high`); bảng "Bí cảnh Linh Hư" ở trên (bậc 9-12) vẫn đúng nguyên. Phân tích đội Kim Đan phá bí cảnh (trước khi có trần) ở mục "Kim Đan trước M6", phần 4.

### 9. Đối chiếu mô hình với mã server thật (#406 mục 7)

Độc lập với số đo bằng bot của C (#410): dựng `World` thật (`hunt-check.ts`), người chơi mặc trang bị tốt nhất đứng cạnh quái, đánh thường mỗi lần hồi chiêu, quái dùng AI thật; **không né, không di chuyển** (ca khó, như mục "PK" và "Bí cảnh"). Thời gian tìm quái đo riêng ở mục 10 (`search-check.ts`); không kiểm người chơi thật (cần bot).

**Săn quái thường (solo, 12 trận mỗi dòng).** Thời gian trận theo mô hình = máu / (công x hệ số chém x bạo kích trung bình / hồi chiêu); khí huyết mất theo mô hình đã nhân tỉ lệ trúng 0.8 (giả định người chơi né ~20%), nên cột cuối so mã thật (không né) với mô hình chia 0.8.

| Bậc | Quái | Giây (mô hình) | Giây (thật) | Tỉ lệ | Khí huyết mất (mô hình) | Khí huyết mất (thật, không né) | Thật / mô hình không né |
|---|---|---:|---:|---:|---:|---:|---:|
| Luyện Khí Tầng 5 | Hôi Lang | 1.8 | 1.7 | 0.92x | 18 | 28 (9%) | 1.23x |
| Trúc Cơ Hậu kỳ | Hắc Hổ | 2.1 | 2.1 | 0.96x | 55 | 83 (7%) | 1.20x |
| Kim Đan Sơ kỳ | Xích Mãng | 10.3 | 10.1 | 0.98x | 720 | 999 (62%) | 1.11x |
| Kim Đan Sơ kỳ | Sương Hồ | 6.2 | 6.0 | 0.98x | 741 | 900 (56%) | 0.97x |
| Kim Đan Sơ kỳ | Thạch Quy | 25.1 | 24.9 | 0.99x | 780 | 998 (62%) | 1.02x |
| Kim Đan Trung kỳ | Xích Mãng | 8.8 | 8.8 | 1.01x | 614 | 855 (45%) | 1.11x |
| Kim Đan Trung kỳ | Sương Hồ | 5.3 | 5.2 | 1.00x | 631 | 900 (47%) | 1.14x |
| Kim Đan Trung kỳ | Thạch Quy | 21.4 | 21.3 | 0.99x | 665 | 860 (45%) | 1.03x |
| Kim Đan Hậu kỳ | Xích Mãng | 7.5 | 7.6 | 1.02x | 526 | 722 (32%) | 1.10x |
| Kim Đan Hậu kỳ | Sương Hồ | 4.5 | 4.4 | 0.99x | 541 | 750 (34%) | 1.11x |
| Kim Đan Hậu kỳ | Thạch Quy | 18.3 | 18.5 | 1.01x | 570 | 771 (34%) | 1.08x |
| Nguyên Anh Sơ kỳ | Hàn Lang | 6.4 | 6.0 | 0.95x | 1,345 | 1,799 (62%) | 1.07x |
| Nguyên Anh Sơ kỳ | Cốt Tượng | 25.9 | 26.1 | 1.01x | 1,570 | 2,333 (80%) | 1.19x |
| Nguyên Anh Trung kỳ | Hàn Lang | 5.6 | 5.6 | 1.01x | 1,186 | 1,566 (47%) | 1.06x |
| Nguyên Anh Trung kỳ | Phong Nha | 5.4 | 5.2 | 0.97x | 1,340 | 1,854 (56%) | 1.11x |
| Nguyên Anh Trung kỳ | Cốt Tượng | 22.8 | 22.9 | 1.00x | 1,402 | 2,082 (63%) | 1.19x |
| Nguyên Anh Hậu kỳ | Hàn Lang | 4.9 | 4.8 | 0.98x | 1,044 | 1,346 (35%) | 1.03x |
| Nguyên Anh Hậu kỳ | Phong Nha | 4.8 | 4.8 | 1.02x | 1,180 | 1,545 (41%) | 1.05x |
| Nguyên Anh Hậu kỳ | Cốt Tượng | 20.1 | 20.1 | 1.00x | 1,214 | 1,727 (45%) | 1.14x |

**Không đối chiếu 7 ca** mà mô hình coi là KHÔNG an toàn solo (mất > 50% khí huyết mỗi trận; QUYET_DINH_M3 mục 30, máu x1,5): Độc Thiềm (Kim Đan Sơ kỳ), Độc Thiềm (Kim Đan Trung kỳ), Độc Thiềm (Kim Đan Hậu kỳ), Phong Nha (Nguyên Anh Sơ kỳ), Độc Tước (Nguyên Anh Sơ kỳ), Độc Tước (Nguyên Anh Trung kỳ), Độc Tước (Nguyên Anh Hậu kỳ) — người chơi thật đứng đánh một mình ở các ca này là chết, nên "hạ được quái" không còn là phép thử có nghĩa (cần đội).

Thời gian hạ quái khớp mô hình trong **0.92x - 1.02x** (mục tiêu lệch <= ~25%): tốc độ tu vi / giờ và Linh thạch / giờ của mục 1 (phụ thuộc thời gian trận) đáng tin ở phần này. Khí huyết mất của mã thật bằng **0.97x - 1.23x** mô hình không né (mô hình giả định né 20%, nên mã thật không né mất nhiều hơn mô hình 22-54%; phần dư ngoài hệ số né là làm tròn: quái đánh phát đầu ngay khi vào tầm nên số đòn là làm tròn LÊN, rõ nhất ở trận ngắn). Hệ quả: tiêu chí "an toàn" (mất <= 50% khí huyết mỗi trận) dựa trên giả định né; người KHÔNG né mất nhiều hơn số ở mục 1, vd Kim Đan Hậu kỳ Thạch Quy: **34%** thay vì 26%; vẫn sống (đả tọa / đan hồi giữa các trận) nhưng sát ngưỡng khi gặp hai con cùng lúc.

**Trùm Hắc Giao theo đội, mã thật.** Mô hình mục 2 chia sát thương đều cho cả đội (`/ n`); mã thật thì trùm CHỈ đánh một mục tiêu (người nó đã nhắm), nên người bị nhắm chịu gần hết sát thương (cột "Không đan": có người chết ở đội 3 - 4); Đại Hồi Huyết Đan (hồi 70%, hồi chiêu 10 giây, 120 Linh thạch) cứu được. Chính sách như `dungeon.ts` (`ASSUME_DUNGEON`): đứng đánh liên tục, uống đan khi khí huyết dưới 50%. Hai cột đan: mang 8 viên (chính sách của bí cảnh) và đủ đan (30 viên, không còn là giới hạn). 6 trận mỗi ô.

| Bậc | Đội | Không đan | 8 viên / người | Đủ đan (30 viên / người) |
|---|---:|---|---|---|
| Sơ kỳ | 1 | không hạ được (1.0 chết / trận) | không hạ được (1.0 chết / trận) | 100% hạ, 193 giây, 0.0 chết / trận, 19.0 đan |
| Sơ kỳ | 2 | không hạ được (2.0 chết / trận) | 100% hạ, 98 giây, 0.8 chết / trận, 8.0 đan | 100% hạ, 96 giây, 0.0 chết / trận, 9.0 đan |
| Sơ kỳ | 3 | không hạ được (3.0 chết / trận) | 100% hạ, 64 giây, 0.0 chết / trận, 6.0 đan | 100% hạ, 64 giây, 0.0 chết / trận, 6.0 đan |
| Sơ kỳ | 4 | không hạ được (4.0 chết / trận) | 100% hạ, 48 giây, 0.0 chết / trận, 4.3 đan | 100% hạ, 48 giây, 0.0 chết / trận, 4.3 đan |
| Trung kỳ | 1 | không hạ được (1.0 chết / trận) | không hạ được (1.0 chết / trận) | 100% hạ, 164 giây, 0.0 chết / trận, 14.3 đan |
| Trung kỳ | 2 | không hạ được (2.0 chết / trận) | 100% hạ, 82 giây, 0.0 chết / trận, 7.0 đan | 100% hạ, 82 giây, 0.0 chết / trận, 7.0 đan |
| Trung kỳ | 3 | không hạ được (3.0 chết / trận) | 100% hạ, 54 giây, 0.0 chết / trận, 4.8 đan | 100% hạ, 54 giây, 0.0 chết / trận, 4.8 đan |
| Trung kỳ | 4 | 100% hạ, 52 giây, 2.0 chết / trận | 100% hạ, 40 giây, 0.0 chết / trận, 3.0 đan | 100% hạ, 40 giây, 0.0 chết / trận, 3.0 đan |
| Hậu kỳ | 1 | không hạ được (1.0 chết / trận) | không hạ được (1.0 chết / trận) | 100% hạ, 140 giây, 0.0 chết / trận, 10.7 đan |
| Hậu kỳ | 2 | không hạ được (2.0 chết / trận) | 100% hạ, 70 giây, 0.0 chết / trận, 5.0 đan | 100% hạ, 70 giây, 0.0 chết / trận, 5.0 đan |
| Hậu kỳ | 3 | 33% hạ, 70 giây, 2.7 chết / trận | 100% hạ, 47 giây, 0.0 chết / trận, 3.0 đan | 100% hạ, 47 giây, 0.0 chết / trận, 3.0 đan |
| Hậu kỳ | 4 | 100% hạ, 39 giây, 1.0 chết / trận | 100% hạ, 35 giây, 0.0 chết / trận, 2.0 đan | 100% hạ, 35 giây, 0.0 chết / trận, 2.0 đan |

**Trùm Thiên Hàn Vương theo đội, mã thật (Nguyên Anh, M7.9).** Cùng cách đo như Hắc Giao: đội cùng bậc đứng cạnh trùm đánh thường liên tục (KHÔNG né: trùm lao và đập đất vòng 140 px đều trúng), uống Thượng Hồi Huyết Đan (hồi 90 %) khi khí huyết dưới 50%, ca khó. Kết quả cùng dạng với Hắc Giao: KHÔNG đan thì Sơ kỳ không đội nào hạ được, Trung / Hậu kỳ chỉ đội 4 (và đội 3 Hậu kỳ một nửa số trận) hạ được mà còn người chết, tức cần đan; với 8 viên đội 2 trở lên hạ được, không ai chết ở cả ba bậc; một người cần đủ đan ở Sơ kỳ (Trung / Hậu kỳ hạ được cả với 8 viên, giống Hắc Giao). Số cuối do M7.9 hiệu chỉnh khi có bot thật (C).

| Bậc | Đội | Không đan | 8 viên / người | Đủ đan (30 viên / người) |
|---|---:|---|---|---|
| Sơ kỳ | 1 | không hạ được (1.0 chết / trận) | không hạ được (1.0 chết / trận) | 100% hạ, 181 giây, 0.0 chết / trận, 14.8 đan |
| Sơ kỳ | 2 | không hạ được (2.0 chết / trận) | 100% hạ, 90 giây, 0.0 chết / trận, 9.0 đan | 100% hạ, 90 giây, 0.0 chết / trận, 9.0 đan |
| Sơ kỳ | 3 | không hạ được (3.0 chết / trận) | 100% hạ, 59 giây, 0.0 chết / trận, 8.7 đan | 100% hạ, 59 giây, 0.0 chết / trận, 8.7 đan |
| Sơ kỳ | 4 | không hạ được (4.0 chết / trận) | 100% hạ, 44 giây, 0.0 chết / trận, 6.0 đan | 100% hạ, 44 giây, 0.0 chết / trận, 6.0 đan |
| Trung kỳ | 1 | không hạ được (1.0 chết / trận) | không hạ được (1.0 chết / trận) | 100% hạ, 159 giây, 0.0 chết / trận, 13.0 đan |
| Trung kỳ | 2 | không hạ được (2.0 chết / trận) | 100% hạ, 79 giây, 0.0 chết / trận, 8.0 đan | 100% hạ, 79 giây, 0.0 chết / trận, 8.0 đan |
| Trung kỳ | 3 | không hạ được (3.0 chết / trận) | 100% hạ, 52 giây, 0.0 chết / trận, 6.0 đan | 100% hạ, 52 giây, 0.0 chết / trận, 6.0 đan |
| Trung kỳ | 4 | không hạ được (4.0 chết / trận) | 100% hạ, 40 giây, 0.0 chết / trận, 6.0 đan | 100% hạ, 40 giây, 0.0 chết / trận, 6.0 đan |
| Hậu kỳ | 1 | không hạ được (1.0 chết / trận) | không hạ được (1.0 chết / trận) | 100% hạ, 140 giây, 0.0 chết / trận, 11.0 đan |
| Hậu kỳ | 2 | không hạ được (2.0 chết / trận) | 100% hạ, 70 giây, 0.0 chết / trận, 6.0 đan | 100% hạ, 70 giây, 0.0 chết / trận, 6.0 đan |
| Hậu kỳ | 3 | không hạ được (3.0 chết / trận) | 100% hạ, 46 giây, 0.0 chết / trận, 5.0 đan | 100% hạ, 46 giây, 0.0 chết / trận, 5.0 đan |
| Hậu kỳ | 4 | 100% hạ, 39 giây, 1.8 chết / trận | 100% hạ, 35 giây, 0.0 chết / trận, 4.0 đan | 100% hạ, 35 giây, 0.0 chết / trận, 4.0 đan |

**Vì sao một người hạ được.** Sát thương trùm lên MỘT người (trúng 100%, không né) là **5.8% / 4.9% / 4.2%** khí huyết mỗi giây ở Sơ / Trung / Hậu kỳ, còn đan hồi **7.0%** mỗi giây: ở CẢ BA bậc sát thương < tốc độ hồi nên một người bền vững nếu đủ đan. Trần 8 viên chỉ là giới hạn mang, không phải của luật: ở cột "8 viên" solo Sơ kỳ không hạ được và Trung kỳ hạ được ít, nhưng đủ đan thì hạ được 100%, 0 chết ở mọi bậc.

**Chi phí MỖI NGƯỜI để có 19 Giao Lân (một bộ III).** Đồ rơi của trùm là MỘT chủ (cùng giả định mục 6), nên cả đội cần `số người x 19`, mỗi trận rơi trung bình 3: số trận tăng theo cỡ đội và mỗi trận ngắn lại tương ứng nên **thời gian mỗi người gần như KHÔNG đổi theo cỡ đội**; cái đổi là **số đan** (đủ đan, mỗi người mang theo):

| Bậc | Đội | Giây / trận | Số trận cả đội | Phút mỗi người | Đan mỗi người |
|---|---:|---:|---:|---:|---:|
| Sơ kỳ | 1 | 193 | 6.3 | 20.4 | 120.3 (14,440 Linh thạch) |
| Sơ kỳ | 2 | 96 | 12.7 | 20.4 | 57.0 (6,840 Linh thạch) |
| Sơ kỳ | 3 | 64 | 19.0 | 20.2 | 38.0 (4,560 Linh thạch) |
| Sơ kỳ | 4 | 48 | 25.3 | 20.1 | 27.4 (3,293 Linh thạch) |
| Trung kỳ | 1 | 164 | 6.3 | 17.3 | 90.8 (10,893 Linh thạch) |
| Trung kỳ | 2 | 82 | 12.7 | 17.3 | 44.3 (5,320 Linh thạch) |
| Trung kỳ | 3 | 54 | 19.0 | 17.2 | 30.6 (3,673 Linh thạch) |
| Trung kỳ | 4 | 40 | 25.3 | 17.1 | 19.0 (2,280 Linh thạch) |
| Hậu kỳ | 1 | 140 | 6.3 | 14.8 | 67.6 (8,107 Linh thạch) |
| Hậu kỳ | 2 | 70 | 12.7 | 14.9 | 31.7 (3,800 Linh thạch) |
| Hậu kỳ | 3 | 47 | 19.0 | 14.8 | 19.0 (2,280 Linh thạch) |
| Hậu kỳ | 4 | 35 | 25.3 | 14.7 | 12.7 (1,520 Linh thạch) |

**Hệ số công trùm: không có hệ số chung nào vừa chặn solo vừa giữ đội an toàn.** Nhân công trùm (đủ đan, 4 trận mỗi ô) để bắt buộc đội:

| Công trùm | Hậu kỳ, một người | Hậu kỳ, đội 3 | Hậu kỳ, đội 4 | Sơ kỳ, đội 4 |
|---|---|---|---|---|
| x1 (150) | 100%, 0.0 chết | 100%, 0.0 chết | 100%, 0.0 chết | 100%, 0.0 chết |
| x1.4 (210) | 100%, 0.0 chết | 100%, 0.0 chết | 100%, 0.0 chết | 100%, 1.0 chết |
| x1.7 (255) | 100%, 0.0 chết | 100%, 0.0 chết | 100%, 0.0 chết | 100%, 2.3 chết |
| x2 (300) | 0% (1.0 chết) | 100%, 1.0 chết | 100%, 0.5 chết | 0% (4.0 chết) |
| x2.5 (375) | 0% (1.0 chết) | 0% (3.0 chết) | 100%, 2.5 chết | 0% (4.0 chết) |

**Nhận định.** Mục tiêu M6 "đội 3-4 người hạ được, không ai chết; một người không hạ nổi" (`PHAN_CONG_M6.md` mục 4): đội 3-4 hạ được và không ai chết khi có đan (đạt); "một người không hạ nổi" **không đạt**: một người hạ được ở mọi bậc nếu đủ đan (Hậu kỳ solo 68 đan ~ 8,107 Linh thạch cho 19 Giao Lân). Đội KHÔNG nhanh hơn theo người (14.8 phút solo so với 14.7 phút đội 4 ở Hậu kỳ); lợi thế của đội là **ít đan hơn ~5.3 lần** (13 so với 68 viên mỗi người), tức 6,587 Linh thạch chênh mỗi bộ III. Tăng công trùm KHÔNG giải được: hệ số đủ chặn solo Hậu kỳ thì đội 4 Sơ kỳ đã có người chết (bảng trên). Chốt cho người dùng (`questions.md` câu 3): giữ nguyên (đội là cách RẺ đan, không phải cách duy nhất), hoặc giảm hiệu lực / kéo dài hồi chiêu Đại Hồi Huyết Đan (đụng cả bí cảnh và PK), hoặc công trùm theo cỡ đội (cần mã mới).

### 10. Thời gian tìm quái (#406 mục 7)

Phần mục 9 không kiểm. `ASSUME.searchSec` (giây từ lúc hạ con này tới lúc chạm con kế tiếp) quyết định tu vi / giờ của MỌI bãi, nhưng trước đây chỉ là con số đoán. Đây là số đo bằng mã server thật (`search-check.ts`): dựng `World` của từng bản đồ (quái sinh bằng `spawnInitial`, hồi sinh bằng `topUpMonsters` mỗi 10 giây, AI quái thật gồm phát hiện + đuổi), một thợ săn bất tử săn đúng một loài: tới con GẦN NHẤT THEO ĐƯỜNG ĐI (Dijkstra trên lưới ô, tránh tường và nước), tới tầm thì đánh `slash` thật. Thời gian tìm = các giây không có con nào trong tầm đánh, tính từ lúc hạ con trước (bỏ 2 lần hạ đầu: đi từ trấn ra bãi). Loài thường: 3 cách rải quái (hạt giống) x 12 lần hạ. Trùm (Xích Mãng, Hắc Giao: chỉ 2-6 con cả bản đồ nên thời gian tìm phụ thuộc mạnh vào chỗ chúng được rải): 12 hạt giống x 6 lần hạ (với 3 hạt giống số Xích Mãng nhiễu: review của B ở #459).

Bốn mức hiểu biết của thợ săn (đo càng thật thì càng chậm): **biết hết bản đồ** (cận dưới tuyệt đối: vị trí mọi con luôn hiện ra) và ba cỡ màn hình thật theo luật `fitZoom` của client (`client/src/gfx/scale.ts`, vùng nhìn CHỮ NHẬT quanh người chơi): **máy tính 1280x720** (1138x640 px), **điện thoại ngang 844x390** (1125x520 px: nhìn rộng gần bằng máy tính, thấp hơn) và **điện thoại dọc 390x844** (508x1100 px: hẹp nhất). Chỉ thấy con trong vùng nhìn; không thấy con nào thì QUÉT: đi (theo đường ngắn nhất) tới ô thô 256 px gần nhất thuộc vùng loài đó sinh ra (độ nguy hiểm đủ, ngoài khu an toàn: người chơi biết quái ở vùng nào) mà chưa nhìn tới trong lượt quét này (nhìn hết một vòng thì quét lại). Lần đầu bản đồ được đo bằng đi ngẫu nhiên (#459): đuôi dài làm số đo nhiễu (một lần lạc 500 giây kéo cả trung bình), nên đổi thành quét có trí nhớ; không còn tung ngẫu nhiên nào ngoài chỗ quái được rải. Mỗi ô: trung bình giây (trung vị).

| Bản đồ | Loài | Số con | Giả định (s) | Biết hết bản đồ | Máy tính 1280x720 (nhìn 1138x640 px) | Điện thoại ngang 844x390 (nhìn 1125x520 px) | Điện thoại dọc 390x844 (nhìn 508x1100 px) |
|---|---|---:|---:|---:|---:|---:|---:|
| Lạc Hà Trấn | Linh Thố | 40 | 6 | 1.5 (0.8) | 1.5 (1.1) | 2.1 (1.0) | 1.4 (0.7) |
| Lạc Hà Trấn | Hôi Lang | 30 | 8 | 2.4 (2.0) | 2.3 (1.8) | 2.9 (1.9) | 3.6 (2.3) |
| Lạc Hà Trấn | Hắc Hổ | 16 | 12 | 3.0 (1.8) | 3.9 (2.3) | 4.0 (2.3) | 4.2 (2.6) |
| Lạc Hà Trấn | Xích Mãng | 2 | 90 | 11.0 (12.7) | 15.0 (14.0) | 15.9 (14.5) | 24.2 (18.1) |
| Hắc Phong Cốc | Hôi Lang | 20 | 8 | 4.5 (4.3) | 4.2 (3.8) | 5.4 (3.7) | 4.3 (3.4) |
| Hắc Phong Cốc | Hắc Hổ | 36 | 12 | 1.8 (1.6) | 2.2 (1.8) | 2.4 (1.9) | 2.5 (2.0) |
| Hắc Phong Cốc | Xích Mãng | 6 | 90 | 4.0 (3.2) | 6.2 (2.9) | 6.0 (3.9) | 6.6 (3.9) |
| Âm Sương Trạch | Sương Hồ | 24 | 10 | 3.2 (2.6) | 3.1 (2.0) | 3.3 (2.4) | 3.7 (2.5) |
| Âm Sương Trạch | Thạch Quy | 18 | 12 | 2.7 (2.1) | 0.4 (0.4) | 0.4 (0.3) | 0.3 (0.3) |
| Âm Sương Trạch | Độc Thiềm | 18 | 14 | 5.7 (4.4) | 0.4 (0.3) | 0.4 (0.3) | 0.4 (0.3) |
| Âm Sương Trạch | Hắc Giao | 6 | 90 | 5.7 (5.2) | 9.2 (7.2) | 9.8 (8.4) | 8.8 (7.2) |
| Hàn Vân Lĩnh | Hàn Lang | 20 | 10 | 3.5 (3.6) | 5.6 (3.9) | 5.2 (3.8) | 4.9 (4.7) |
| Hàn Vân Lĩnh | Phong Nha | 16 | 10 | 3.6 (2.7) | 3.7 (2.5) | 4.3 (2.4) | 5.1 (2.9) |
| Hàn Vân Lĩnh | Cốt Tượng | 12 | 12 | 4.1 (3.4) | 4.8 (3.6) | 5.1 (4.1) | 6.9 (4.3) |
| Hàn Vân Lĩnh | Độc Tước | 12 | 14 | 3.0 (2.4) | 4.7 (3.8) | 5.6 (3.7) | 3.8 (2.6) |
| Hàn Vân Lĩnh | Thiên Hàn Vương | 2 | 90 | 7.3 (7.0) | 21.0 (13.2) | 24.8 (18.0) | 24.0 (14.2) |

- **Mô hình KHÔNG lạc quan:** thợ săn biết hết bản đồ (cận dưới) đo tối đa **0.56x** giả định (ngưỡng #406: mô hình lạc quan nếu > 1.25x). `search-check.test.ts` giữ điều này: ai hạ `ASSUME.searchSec` xuống dưới cận dưới thì test đỏ.
- **Loài thường: giả định nằm trên cận dưới và quanh các mức nhìn thật.** Đo / giả định: 0.03x - 0.56x ở máy tính 1280x720; 0.03x - 0.68x ở điện thoại ngang 844x390; 0.03x - 0.57x ở điện thoại dọc 390x844 (quét theo vùng sinh: người thật có thể khéo hơn nhờ nhớ chỗ quái hay đứng, hoặc vụng hơn vì do dự). Không sửa số nào.
- **Xích Mãng (giả định 90 giây) và Hắc Giao (90 giây) là chỗ nhạy:** Xích Mãng đo 6 - 15 giây ở máy tính 1280x720; 6 - 16 giây ở điện thoại ngang 844x390; 7 - 24 giây ở điện thoại dọc 390x844 (quái thưa: 2 con ở Lạc Hà Trấn, 6 con ở Hắc Phong Cốc); Hắc Giao (6 con) 9 giây ở máy tính 1280x720; 10 giây ở điện thoại ngang 844x390; 9 giây ở điện thoại dọc 390x844.

**Nhịp tu luyện nhạy với giả định này.** Cùng `simulate(3)` như mục "Kim Đan sau nội dung" (một người, quái an toàn nhanh nhất mỗi bậc; "tối ưu" kể cả Xích Mãng, "bãi mới" không đụng Xích Mãng), thay `ASSUME.searchSec` bằng số đo từng mức nhìn (loài ở nhiều bản đồ: lấy bản đồ chậm hơn). Phút cộng dồn tới hết Luyện Khí và Trúc Cơ, rồi phút RIÊNG cảnh giới Kim Đan (mục tiêu: 5-7 giờ):

| Giả định tìm quái | Hết Luyện Khí (cộng dồn) | Hết Trúc Cơ (cộng dồn) | Riêng Kim Đan (tối ưu) | Riêng Kim Đan (bãi mới) | Nguồn nhanh nhất ở Kim Đan (tối ưu) | Xích Mãng / bãi mới tốt nhất (Sơ / Trung / Hậu) |
|---|---:|---:|---:|---:|---|---:|
| Mô hình (giả định hiện tại) | 51 | 162 | 229 (3.8 giờ) | 229 (3.8 giờ) | Thạch Quy | 0.95 / 0.86 / 0.78 |
| Biết hết bản đồ | 32 | 78 | 71 (1.2 giờ) | 157 (2.6 giờ) | Xích Mãng | 2.58 / 2.43 / 2.30 |
| Máy tính 1280x720 (nhìn 1138x640 px) | 32 | 85 | 83 (1.4 giờ) | 156 (2.6 giờ) | Xích Mãng | 2.25 / 2.09 / 1.94 |
| Điện thoại ngang 844x390 (nhìn 1125x520 px) | 35 | 89 | 85 (1.4 giờ) | 158 (2.6 giờ) | Xích Mãng | 2.21 / 2.05 / 1.90 |
| Điện thoại dọc 390x844 (nhìn 508x1100 px) | 32 | 87 | 109 (1.8 giờ) | 160 (2.7 giờ) | Xích Mãng | 1.81 / 1.63 / 1.46 |

Tiêu chí #406 mục 1 ("không nguồn nào vượt ~1,5x bãi mới tốt nhất cùng bậc", cột cuối): mô hình ĐẠT (tối đa 0.95x); biết hết bản đồ KHÔNG ĐẠT (tối đa 2.58x); máy tính 1280x720 KHÔNG ĐẠT (tối đa 2.25x); điện thoại ngang 844x390 KHÔNG ĐẠT (tối đa 2.21x); điện thoại dọc 390x844 KHÔNG ĐẠT (tối đa 1.81x).

**So công bằng: hiệu chỉnh theo độ vụng của loài thường.** Thợ săn là thuật toán (biết loài sống ở vùng nào, đường đi hoàn hảo, không bao giờ dừng), nên mọi số đo ở trên đều nhanh hơn giả định của mô hình; mô hình đã chừa cho người chơi thật một khoảng thời gian tìm quái lớn hơn thợ săn (do dự, đả tọa, nhặt đồ, tranh quái). So Xích Mãng / Hắc Giao với số đo THÔ là so không công bằng (mô hình cho chúng 90 giây, không chừa khoảng ấy). Bảng dưới giữ giả định mô hình cho loài thường và đặt Xích Mãng / Hắc Giao = số đo (bản đồ chậm hơn) cộng độ vụng. Độ vụng chỉ ước lượng được từ các loài thường (trung vị trên 36 dòng: 8 loài x 3 cỡ màn hình, 3 hạt giống) và **dạng của nó là giả thuyết chưa kiểm chứng**, nên cho hai dạng: NHÂN (người chậm gấp k lần thợ săn ở mọi nơi) và CỘNG (người mất thêm b giây cố định mỗi lần tìm). Một hệ số CHUNG cho cả ba cỡ màn hình, vì số đo thô của trùm gần y hệt giữa ba cỡ (Xích Mãng Lạc Hà 15.0 / 15.9 / 24.2 giây) nên hệ số riêng từng cỡ chỉ thêm nhiễu của loài thường. Thật nằm đâu đó giữa hai dạng; **số đo của bot / người (#410) mới phân xử được**.

| Giả thuyết độ vụng | Mức nhìn | Xích Mãng (s, giả định 90) | Hắc Giao (s, giả định 90) | Riêng Kim Đan (tối ưu) | Riêng Kim Đan (bãi mới) | Xích Mãng / bãi mới tốt nhất (Sơ / Trung / Hậu) |
|---|---|---:|---:|---:|---:|---:|
| Nhân (người chậm gấp 3.0x) | Máy tính 1280x720 (nhìn 1138x640 px) | 45 | 27 | 167 (2.8 giờ) | 229 (3.8 giờ) | 1.64 / 1.52 / 1.41 |
| Nhân (người chậm gấp 3.0x) | Điện thoại ngang 844x390 (nhìn 1125x520 px) | 47 | 29 | 175 (2.9 giờ) | 229 (3.8 giờ) | 1.57 / 1.45 / 1.34 |
| Nhân (người chậm gấp 3.0x) | Điện thoại dọc 390x844 (nhìn 508x1100 px) | 72 | 26 | 226 (3.8 giờ) | 229 (3.8 giờ) | 1.14 / 1.04 / 0.94 |
| Cộng (người mất thêm 7 giây) | Máy tính 1280x720 (nhìn 1138x640 px) | 22 | 16 | 102 (1.7 giờ) | 229 (3.8 giờ) | 2.59 / 2.48 / 2.37 |
| Cộng (người mất thêm 7 giây) | Điện thoại ngang 844x390 (nhìn 1125x520 px) | 23 | 17 | 105 (1.7 giờ) | 229 (3.8 giờ) | 2.53 / 2.41 / 2.30 |
| Cộng (người mất thêm 7 giây) | Điện thoại dọc 390x844 (nhìn 508x1100 px) | 31 | 16 | 128 (2.1 giờ) | 229 (3.8 giờ) | 2.10 / 1.97 / 1.85 |

Tiêu chí #406 mục 1 sau hiệu chỉnh (tối đa của ba bậc; ĐẠT khi <= 1,5x), nhân: máy tính 1280x720 1.64x KHÔNG ĐẠT; điện thoại ngang 844x390 1.57x KHÔNG ĐẠT; điện thoại dọc 390x844 1.14x ĐẠT. Cộng: máy tính 1280x720 2.59x KHÔNG ĐẠT; điện thoại ngang 844x390 2.53x KHÔNG ĐẠT; điện thoại dọc 390x844 2.10x KHÔNG ĐẠT. Xích Mãng tìm mỗi 45-72 giây (nhân) hoặc 22-31 giây (cộng) chứ không phải 90; nhịp Kim Đan "tối ưu" ra 2.8-3.8 giờ (nhân) hoặc 1.7-2.1 giờ (cộng), mục tiêu 5-7. Có dòng ĐẠT, có dòng KHÔNG ĐẠT: xem từng dòng ở cột cuối. Lấy bản đồ CHẬM hơn của Xích Mãng (Lạc Hà Trấn, 2 con) là cách nghiêng về phía mô hình: người chơi chọn Hắc Phong Cốc (6 con) sẽ tìm nhanh hơn (số đo thô 6.0-6.6 giây so với 15.0-24.2 giây).

**Ngưỡng hoà vốn cho #410.** Chạy `simulate` với `ASSUME.searchSec.mang` = T (thời gian TÌM: từ lúc hạ con trước tới lúc chạm con kế, KHÔNG gồm trận và đả tọa hồi sức), tiêu chí #406 mục 1 đạt khi T >= **51 giây** (mô hình hiện tại: 90 giây, tối đa 0.95x). Trận + đả tọa hồi sức của Xích Mãng theo mô hình thêm 17.8 / 14.2 / 11.4 giây mỗi con (Sơ / Trung / Hậu kỳ), nên nếu bot đo từ lúc hạ tới lúc hạ con kế (kill-to-kill) thì phải trừ khoảng đó trước khi so với ngưỡng (khoảng 68 / 65 / 62 giây kill-to-kill ở ba bậc). Bot (#410) là thuật toán như thợ săn ở đây, nên so số đo THỜI GIAN TÌM của bot với ngưỡng đó phải trừ độ vụng: bot đo NGẮN hơn ~17 giây (giả thuyết nhân) hoặc ~44 giây (giả thuyết cộng) thì Xích Mãng nhanh quá mức tiêu chí; dài hơn thì đạt.

Đọc bảng: nhịp Kim Đan là hàm của giả định tìm quái. Mô hình ra 3.8 giờ (tối ưu) / 3.8 giờ (bãi mới); thợ săn máy tính 1280x720 1.4 / 2.6 giờ, điện thoại ngang 844x390 1.4 / 2.6 giờ, điện thoại dọc 390x844 1.8 / 2.7 giờ; biết hết bản đồ 1.2 / 2.6 giờ. Phần lớn chênh lệch tới từ Xích Mãng (nguồn nhanh nhất của cả ba bậc ở kịch bản tối ưu: Thạch Quy): giả định 90 giây cho nó là một con số đoán và là cái quyết định nhịp "tối ưu". **Kết luận (chốt trước phát hành 0.2.0, #406 mục 7): GIỮ NGUYÊN `ASSUME.searchSec`, mật độ và EXP Xích Mãng; chấp nhận đường tắt Xích Mãng và theo dõi bằng số liệu thật.** Lý do: (1) số đo là thợ săn thuật toán, không phải người, nên chỉ là cận dưới (mô hình không lạc quan); người chơi chậm hơn bao nhiêu thì không ai biết: hai giả thuyết hiệu chỉnh ở trên cho thời gian TÌM Xích Mãng 45-72 giây (nhân) và 22-31 giây (cộng), so với ngưỡng hoà vốn 51 giây (đạt / không đạt tiêu chí 1,5x theo từng giả thuyết: xem đoạn sau bảng hiệu chỉnh); nhịp "bãi mới" (người không cày Xích Mãng) là 3.8 giờ, mục tiêu 5-7 giờ. (2) Chỉnh mật độ hay EXP Xích Mãng bây giờ là căn theo MỘT trong hai giả thuyết trái nhau, kéo theo chạy lại mô phỏng luân hồi, nhiệm vụ và trang bị ngay trước phát hành: rủi ro cao hơn lợi ích. Bot (`bots.ts`) cũng không phân xử được vì cũng là thuật toán, nên phần "bot săn Kim Đan" của #410 được thay bằng chính phép đo này (thợ săn trong `World` thật, vùng nhìn chữ nhật như client) cùng `hunt-check` (mục 9). (3) Đường tắt đã biết và đã chặn bớt (Tụ Khí Đan trần 300 tu vi mỗi viên, Xích Mãng rơi ít hơn, #403 / #425; ca "tìm nhanh" 30 giây có trong `kim-dan.ts`). **Sau phát hành:** tệp lưu ghi `life.playMs` cùng cảnh giới / bậc; nếu trung vị người chơi hết Kim Đan trong dưới ~4 giờ thì chỉnh ở bản 0.2.x theo thứ tự (a) giảm mật độ / kéo dài hồi sinh Xích Mãng (`shared/`, PR riêng, B review), (b) chỉnh EXP; KHÔNG sửa `ASSUME.searchSec` cho tới khi có số đo người thật. Số hạt giống nhiều hơn (12 cho trùm) và thợ săn khoá mục tiêu / quét vòng đã loại các lần kẹt hàng nghìn giây mô phỏng của bản đầu (#459).

## Nguyên Anh sau nội dung (M7.5 / M7.9)

Tính SỐNG từ `shared/` bằng mô hình ở trên. Quái mới ở Hàn Vân: Hàn Lang (cấp 16, gồng lao), Phong Nha (17, bắn đạn), Cốt Tượng (17, dày, đập đất), Độc Tước (18, đòn nặng + độc), trùm Thiên Hàn Vương (21, đội 3-4 người). Thanh Nguyên Anh 288,000 / 331,200 / 380,880. Thời gian tìm quái lấy theo loài Kim Đan cùng vai (`ASSUME.searchSec`): Hàn Vân thưa hơn Âm Sương nên là cận lạc quan, `search-check.ts` chưa đo Hàn Vân. Mô hình KHÔNG tính chiêu / hệ / trạng thái (chỉ Kiếm chém, như mọi mục trên) và không tính đồ ba ô riêng (`ASSUME.useOwnerGear` tắt; độ nhạy ở mục 5).

### 1. Săn solo (tu vi / giờ, Linh thạch / giờ gồm bán đồ rơi, con / giờ, khí huyết mất / trận)

| Bậc | Loài | Tu vi / giờ | Linh thạch / giờ | Con / giờ | Khí huyết mất |
|---|---|---:|---:|---:|---:|
| Nguyên Anh Sơ kỳ | Hàn Lang | 198,974 | 23,776 | 150 | 46% |
| Nguyên Anh Sơ kỳ | Phong Nha | không an toàn solo (52% khí huyết / trận) | – | – | – |
| Nguyên Anh Sơ kỳ | Cốt Tượng | 202,666 | 25,045 | 78 | 49% |
| Nguyên Anh Sơ kỳ | Độc Tước | không an toàn solo (97% khí huyết / trận) | – | – | – |
| Nguyên Anh Trung kỳ | Hàn Lang | 221,840 | 26,531 | 167 | 36% |
| Nguyên Anh Trung kỳ | Phong Nha | 248,718 | 32,047 | 163 | 40% |
| Nguyên Anh Trung kỳ | Cốt Tượng | 226,751 | 28,035 | 88 | 38% |
| Nguyên Anh Trung kỳ | Độc Tước | không an toàn solo (75% khí huyết / trận) | – | – | – |
| Nguyên Anh Hậu kỳ | Hàn Lang | 244,902 | 29,313 | 184 | 27% |
| Nguyên Anh Hậu kỳ | Phong Nha | 275,963 | 35,585 | 180 | 31% |
| Nguyên Anh Hậu kỳ | Cốt Tượng | 252,311 | 31,208 | 97 | 29% |
| Nguyên Anh Hậu kỳ | Độc Tước | không an toàn solo (58% khí huyết / trận) | – | – | – |

### 2. Trùm Thiên Hàn Vương theo cỡ đội (tu vi / giờ MỖI người, trong ngoặc khí huyết mất / trận)

| Bậc | 1 người | Đội 2 | Đội 3 | Đội 4 |
|---|---:|---:|---:|---:|
| Nguyên Anh Sơ kỳ | không an toàn (742%) | không an toàn (186%) | không an toàn (82%) | 351,314 (46%) |
| Nguyên Anh Trung kỳ | không an toàn (574%) | không an toàn (144%) | không an toàn (64%) | 369,631 (36%) |
| Nguyên Anh Hậu kỳ | không an toàn (442%) | không an toàn (110%) | 414,184 (49%) | 387,088 (28%) |

### 3. Nhịp cả cảnh giới Nguyên Anh (phút; có chuỗi nhiệm vụ hiện có, có đột phá thất bại)

Tổng: **3.9 giờ** solo; mục tiêu 6-9 giờ (`docs/PHAN_CONG_M7.md` mục 10; QUYET_DINH_M3 mục 30 chủ ý rút còn ~4 giờ: tu vi x2, máu x1,5). Mô hình bỏ qua nhiệm vụ lặp và thời gian đi lại ngoài `ASSUME.questOverheadSec`.

| Bậc | Thanh | Nguồn tốt nhất | Phút |
|---|---:|---|---:|
| Nguyên Anh Sơ kỳ | 288,000 | Cốt Tượng | 71.9 |
| Nguyên Anh Trung kỳ | 331,200 | Phong Nha | 69.0 |
| Nguyên Anh Hậu kỳ | 380,880 | Phong Nha | 95.1 |

### 4. Kinh tế Nguyên Anh: thu nhập so với phí rèn bộ IV

Thu nhập theo nhịp mục 3 (săn solo, mỗi bậc nguồn tốt nhất): tiền rơi cộng bán đồ rơi, TRỪ nguyên liệu bộ IV (người chơi giữ lại để rèn). Ví mang vào Nguyên Anh = phần dư cuối Kim Đan (**0** Linh thạch; thiếu thì ví về 0). Cả năm món bộ IV mặc được từ Sơ kỳ nên toàn bộ phí đáo hạn ở bậc đầu. Săn trùm theo đội lấy Thiên Hàn Châu (vũ khí cần 2) kiếm ít hơn solo (tiền rơi trùm chia 4 người: ~7,471 / 7,861 / 8,233 Linh thạch / giờ mỗi người ở Sơ / Trung / Hậu kỳ): phần hụt đã trừ.

| Bậc | Nguồn | Phút | Linh thạch / giờ (khả dụng) | Kiếm trong bậc | Cộng dồn | Phí rèn cộng dồn | Dư / thiếu |
|---|---|---:|---:|---:|---:|---:|---:|
| Nguyên Anh Sơ kỳ | Cốt Tượng | 72 | 19,765 | 22,399 | 22,399 | 43,500 | -21,101 |
| Nguyên Anh Trung kỳ | Phong Nha | 69 | 21,076 | 24,253 | 46,652 | 43,500 | +3,152 |
| Nguyên Anh Hậu kỳ | Phong Nha | 95 | 23,403 | 37,079 | 83,731 | 43,500 | +40,231 |

| Bộ | Món | Phí rèn | Nguyên liệu | Phút cày solo | Phút săn trùm theo đội | So với thời gian ở bậc |
|---|---:|---:|---|---:|---:|---:|
| Bộ IV (từ Sơ kỳ) | 5 | 43,500 | 38 Hàn Lang mao, 2 Thiên Hàn châu, 22 Tượng cốt, 18 Phong Nha vũ, 6 Độc tước nang | 54.7 | 6.3 | 85% |

Tổng phí rèn bộ IV **43,500** Linh thạch = **2.2 giờ** thu nhập Sơ kỳ (so với Kim Đan: bộ III một mình 47,000 Linh thạch ~ 6.2 giờ thu nhập Hậu kỳ, ba bộ 78,500 ~ 10.3 giờ). Có được 83,731 tới hết Nguyên Anh: dư 40,231. Đan cấp 3 (`thuong_hoi_huyet_dan`, 360 Linh thạch / viên) là chỗ xả TUỲ CHỌN: 55 viên / giờ thu nhập Sơ kỳ.

**Đọc bảng.** Bộ IV trả đủ từ Nguyên Anh Trung kỳ (dư 3,152 cuối bậc; cuối Sơ kỳ còn thiếu 21,101); cày nguyên liệu chiếm tối đa 85% thời gian bậc nên nguyên liệu không phải nút cổ chai, tiền mới là. **CHƯA CHỐT (câu hỏi ở `questions.md`):** vì cả năm món cùng mặc được từ Sơ kỳ (khác Kim Đan: ba bộ rải ba bậc), sau khi rèn xong Linh thạch còn dư **40,231** (0.9x phí bộ IV) tới hết cảnh giới mà chỉ có đan cấp 3 (112 viên) và kho tông môn làm chỗ tiêu: đúng cảnh báo "dư hàng vạn Linh thạch không có chỗ tiêu" của mục "Kinh tế Linh thạch" (Kim Đan thì thiếu 44,677 cuối cảnh giới). Hướng đề xuất: tách bộ IV thành ba bậc (Sơ / Trung / Hậu kỳ, phí tăng dần như Kim Đan) hoặc nâng phí; chưa đổi vì đụng `shared/` (công thức, món đồ, `reqTier`) và phải chờ số đo bot thật của C.

### 5. Độ nhạy với đồ ba ô riêng (`ASSUME.useOwnerGear`)

Mọi mục trên đo với `useOwnerGear = false`: người chơi chỉ mặc ba ô công khai (vũ khí, bào, phù), KHÔNG tính hài, ngọc bội, pháp bảo (M7.4; `OWNER_EQUIP_SLOTS`: hài thêm tốc độ + `guard` giảm sát thương nhận, ngọc bội thêm khí huyết / linh lực / giảm hồi chiêu). Đó là giả định BẢO THỦ (người mới chưa rèn kịp) và là lý do mọi chốt cân bằng cũ vẫn đúng; bật cờ lên làm vài ca "một người không hạ nổi trùm" lệch. Bảng dưới đo SỐNG cả hai cấu hình (mô hình, không tính chiêu / hệ / trạng thái) để thấy mức lệch trước khi quyết có chỉnh số trùm / thanh tu vi hay giữ cờ tắt:

| Chỉ số | Không đồ ô riêng (mặc định) | Có đồ ô riêng |
|---|---:|---:|
| Hết Trúc Cơ (phút cộng dồn; mục tiêu ~180) | 162 | 162 |
| Riêng Kim Đan, bãi mới (giờ; mục tiêu 5-7) | 3.8 | 3.4 |
| Riêng Nguyên Anh (giờ; mục tiêu 6-9) | 3.9 | 3.5 |
| Đội nhỏ nhất đánh Hắc Giao an toàn (Sơ / Trung / Hậu kỳ Kim Đan) | 5 / 4 / 4 | 4 / 4 / 3 |
| Đội nhỏ nhất đánh Thiên Hàn Vương an toàn (Sơ / Trung / Hậu kỳ Nguyên Anh) | 4 / 4 / 3 | 4 / 4 / 3 |
| Khí huyết mất / trận, solo Độc Thiềm Hậu kỳ Kim Đan (%) | 51 | 42 |
| Khí huyết mất / trận, solo Độc Tước Hậu kỳ Nguyên Anh (%) | 58 | 50 |

Đọc bảng: có đồ ô riêng thì nhịp nhanh hơn 1 phút (Trúc Cơ), 0.4 giờ (Kim Đan), 0.5 giờ (Nguyên Anh) và solo bớt 9 / 8 điểm phần trăm khí huyết: mô hình lệch NHỎ. Độ lệch nằm ở các ngưỡng cứng. **Thử bật cờ (A, 15/11/2026): 10 ca đỏ**, chia ba nhóm: (1) mô hình: nhịp Nguyên Anh xuống dưới 6 giờ, Thiên Hàn Vương Sơ kỳ đội 3 đã hạ được (test ghim đội 4), Trúc Cơ cộng dồn lệch 1 phút so với số ghim; (2) mã server thật: bí cảnh (một người hạ được trùm ở bậc 11, thêm đan thì đỡ hơn mức test ghim), `hunt-check` trùm theo đội (Hắc Giao, Thiên Hàn Vương); (3) `search-check`: thợ săn seed 2 không hạ được con nào ở Âm Sương khi tốc độ đổi (thợ săn nhạy với tốc độ, chưa phải lỗi của đồ). Vì vậy giữ cờ **TẮT** (giả định bảo thủ: người mới chưa rèn kịp hài / ngọc bội / pháp bảo); bật thì phải chỉnh cùng lúc số trùm (công / máu), dải bậc bí cảnh và ngưỡng nhịp, chưa làm vì cần số đo bot thật của C để biết người chơi thật mặc bao nhiêu đồ ô riêng ở từng bậc.


## Hóa Thần sau nội dung (D1 #1466 lát A3)

Tính SỐNG từ `shared/` bằng mô hình ở trên. Sáu sói Lang Hoang (`docs/QUAI_HOA_THAN_DE_XUAT.md` mục 3): Dã Lang (cấp 19, gồng lao), Hắc Phong Lang (20, bắn đạn), Huyết Nguyệt Lang (21, gồng lao nhanh), Xích Diễm Lang (21, đòn nặng), Thương Nguyệt Lang (20, dày, đập đất), Ngân Nguyệt Lang (21, đòn nặng nhất). Người chơi mặc bộ V (kiếm / bào / phù, `docs/KHUNG_HOA_THAN.md` mục 4.2). Chưa có trùm (lát B) nên chưa có mục trùm theo đội.

### 1. Săn solo (tu vi / giờ, Linh thạch / giờ gồm bán đồ rơi, con / giờ, khí huyết mất / trận)

| Bậc | Loài | Tu vi / giờ | Linh thạch / giờ | Con / giờ | Khí huyết mất |
|---|---|---:|---:|---:|---:|
| Hóa Thần Sơ kỳ | Dã Lang | 1,149,414 | 80,278 | 171 | 33% |
| Hóa Thần Sơ kỳ | Hắc Phong Lang | 1,309,500 | 72,438 | 151 | 47% |
| Hóa Thần Sơ kỳ | Huyết Nguyệt Lang | không an toàn solo (56% khí huyết / trận) | – | – | – |
| Hóa Thần Sơ kỳ | Xích Diễm Lang | không an toàn solo (78% khí huyết / trận) | – | – | – |
| Hóa Thần Sơ kỳ | Thương Nguyệt Lang | 1,146,341 | 78,335 | 74 | 49% |
| Hóa Thần Sơ kỳ | Ngân Nguyệt Lang | không an toàn solo (126% khí huyết / trận) | – | – | – |
| Hóa Thần Trung kỳ | Dã Lang | 1,262,105 | 88,159 | 187 | 26% |
| Hóa Thần Trung kỳ | Hắc Phong Lang | 1,459,450 | 80,743 | 168 | 37% |
| Hóa Thần Trung kỳ | Huyết Nguyệt Lang | 1,227,633 | 70,923 | 141 | 43% |
| Hóa Thần Trung kỳ | Xích Diễm Lang | không an toàn solo (61% khí huyết / trận) | – | – | – |
| Hóa Thần Trung kỳ | Thương Nguyệt Lang | 1,274,152 | 87,076 | 82 | 38% |
| Hóa Thần Trung kỳ | Ngân Nguyệt Lang | không an toàn solo (97% khí huyết / trận) | – | – | – |
| Hóa Thần Hậu kỳ | Dã Lang | 1,376,112 | 96,133 | 204 | 20% |
| Hóa Thần Hậu kỳ | Hắc Phong Lang | 1,614,371 | 89,326 | 186 | 28% |
| Hóa Thần Hậu kỳ | Huyết Nguyệt Lang | 1,357,198 | 78,420 | 156 | 33% |
| Hóa Thần Hậu kỳ | Xích Diễm Lang | 1,975,264 | 84,265 | 132 | 47% |
| Hóa Thần Hậu kỳ | Thương Nguyệt Lang | 1,412,767 | 96,556 | 91 | 29% |
| Hóa Thần Hậu kỳ | Ngân Nguyệt Lang | không an toàn solo (75% khí huyết / trận) | – | – | – |

### 2. Nhịp cả cảnh giới Hóa Thần (phút; có chuỗi nhiệm vụ hiện có, có đột phá thất bại)

Tổng: **3.7 giờ** solo; mục tiêu ~4,6 giờ theo mô hình khung (`docs/KHUNG_HOA_THAN.md` mục 3), ~4 giờ theo QUYET_DINH_M3 mục 30 (tu vi x2, máu x1,5). Mô hình bỏ qua nhiệm vụ lặp và thời gian đi lại.

| Bậc | Thanh | Nguồn tốt nhất | Phút |
|---|---:|---|---:|
| Hóa Thần Sơ kỳ | 1,728,000 | Hắc Phong Lang | 66.0 |
| Hóa Thần Trung kỳ | 1,987,200 | Hắc Phong Lang | 69.9 |
| Hóa Thần Hậu kỳ | 2,285,280 | Xích Diễm Lang | 86.2 |

### 3. Kinh tế Hóa Thần: thu nhập so với phí rèn bộ V

Thu nhập theo nhịp mục 2 (săn solo, mỗi bậc nguồn tốt nhất): tiền rơi cộng bán đồ rơi, TRỪ nguyên liệu bộ V (người chơi giữ lại để rèn). Ví mang vào Hóa Thần = phần dư cuối Nguyên Anh (**40,231** Linh thạch). Cả ba món bộ V mặc được từ Sơ kỳ nên toàn bộ phí đáo hạn ở bậc đầu.

| Bậc | Nguồn | Phút | Linh thạch / giờ (khả dụng) | Kiếm trong bậc | Cộng dồn | Phí rèn cộng dồn | Dư / thiếu |
|---|---|---:|---:|---:|---:|---:|---:|
| Hóa Thần Sơ kỳ | Hắc Phong Lang | 66 | 53,078 | 58,408 | 98,638 | 79,800 | +18,838 |
| Hóa Thần Trung kỳ | Hắc Phong Lang | 70 | 59,163 | 68,923 | 167,561 | 79,800 | +87,761 |
| Hóa Thần Hậu kỳ | Xích Diễm Lang | 86 | 67,284 | 96,611 | 264,172 | 79,800 | +184,372 |

| Nguyên liệu bộ V | Cần | Cày ở | Phút cày solo |
|---|---:|---|---:|
| Nanh Trăng | 24 | Huyết Nguyệt Lang | 13.6 |
| Hồn Tinh Thiên Lang | 2 | Thương Nguyệt Lang | 16.2 |
| Da Lang Hoang | 18 | Dã Lang | 8.4 |
| Cốt Lang Vương | 14 | Thương Nguyệt Lang | 15.1 |

Tổng phí rèn bộ V **79,800** Linh thạch = **1.5 giờ** thu nhập Sơ kỳ; cày đủ nguyên liệu mất **53.4 phút** solo (**81%** thời gian Sơ kỳ).

**Đọc bảng.** Bộ V trả đủ từ Hóa Thần Sơ kỳ (dư 18,838 cuối bậc). Số khởi đầu: lát B (trùm) và đo lại bằng bot / người chơi thật sẽ chỉnh tiếp.

## Luyện Hư sau nội dung (#1663 lát 7-A3)

Tính SỐNG từ `shared/` bằng mô hình ở trên (như mục Hóa Thần). Sáu loài Triều Khư (`docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 3): Hàn Giao Ấu, Nịch Hồn, Hải U Linh, Thủy Thi, Huyền Băng Giao, Hàn Giao Hộ Vệ. Trùm ở mục "Trùm nhiều chiêu trên dữ liệu thật".

### 1. Săn solo (tu vi / giờ, Linh thạch / giờ gồm bán đồ rơi, con / giờ, khí huyết mất / trận)

Chỗ AN TOÀN solo (mất <= 50 % khí huyết / trận) đầu tiên của từng loài: Hàn Giao Ấu từ Sơ kỳ; Nịch Hồn từ Sơ kỳ; Hải U Linh từ Trung kỳ; Thủy Thi từ Sơ kỳ; Huyền Băng Giao không bậc nào; Hàn Giao Hộ Vệ từ Trung kỳ. Đây là căn cứ chọn `minRealm` của bước giết trong nhiệm vụ chương 7-8.

| Bậc | Loài | Tu vi / giờ | Linh thạch / giờ | Con / giờ | Khí huyết mất |
|---|---|---:|---:|---:|---:|
| Luyện Hư Sơ kỳ | Hàn Giao Ấu | 7,012,710 | 254,193 | 174 | 30% |
| Luyện Hư Sơ kỳ | Nịch Hồn | 6,918,588 | 227,097 | 162 | 37% |
| Luyện Hư Sơ kỳ | Hải U Linh | không an toàn solo (52% khí huyết / trận) | – | – | – |
| Luyện Hư Sơ kỳ | Thủy Thi | 7,359,874 | 149,010 | 83 | 44% |
| Luyện Hư Sơ kỳ | Huyền Băng Giao | không an toàn solo (97% khí huyết / trận) | – | – | – |
| Luyện Hư Sơ kỳ | Hàn Giao Hộ Vệ | không an toàn solo (59% khí huyết / trận) | – | – | – |
| Luyện Hư Trung kỳ | Hàn Giao Ấu | 7,679,307 | 278,360 | 190 | 23% |
| Luyện Hư Trung kỳ | Nịch Hồn | 7,641,535 | 250,833 | 179 | 29% |
| Luyện Hư Trung kỳ | Hải U Linh | 8,776,429 | 230,819 | 160 | 40% |
| Luyện Hư Trung kỳ | Thủy Thi | 8,250,936 | 167,053 | 94 | 34% |
| Luyện Hư Trung kỳ | Huyền Băng Giao | không an toàn solo (75% khí huyết / trận) | – | – | – |
| Luyện Hư Trung kỳ | Hàn Giao Hộ Vệ | 8,350,111 | 249,973 | 82 | 46% |
| Luyện Hư Hậu kỳ | Hàn Giao Ấu | 8,346,714 | 302,558 | 207 | 18% |
| Luyện Hư Hậu kỳ | Nịch Hồn | 8,374,103 | 274,885 | 196 | 22% |
| Luyện Hư Hậu kỳ | Hải U Linh | 9,755,359 | 256,570 | 178 | 31% |
| Luyện Hư Hậu kỳ | Thủy Thi | 9,226,349 | 186,804 | 105 | 26% |
| Luyện Hư Hậu kỳ | Huyền Băng Giao | không an toàn solo (58% khí huyết / trận) | – | – | – |
| Luyện Hư Hậu kỳ | Hàn Giao Hộ Vệ | 9,408,756 | 281,669 | 92 | 35% |

### 2. Nhịp cả cảnh giới Luyện Hư (phút; có chuỗi nhiệm vụ hiện có, có đột phá thất bại)

Tổng: **4.6 giờ** solo.

| Bậc | Thanh | Nguồn tốt nhất | Phút |
|---|---:|---|---:|
| Luyện Hư Sơ kỳ | 10,368,000 | Thủy Thi | 76.8 |
| Luyện Hư Trung kỳ | 11,923,200 | Hải U Linh | 75.0 |
| Luyện Hư Hậu kỳ | 13,711,680 | Hải U Linh | 121.6 |

### 3. Kinh tế Luyện Hư: thu nhập so với phí rèn bộ VI

Thu nhập theo nhịp mục 2 (săn solo, mỗi bậc nguồn tốt nhất): tiền rơi cộng bán đồ rơi, TRỪ nguyên liệu bộ VI (người chơi giữ lại để rèn). Ví mang vào = phần dư cuối cảnh giới trước (184,372). Chỉ tính ba món chính (kiếm, bào, phù); hài và ngọc bội rèn riêng.

| Bậc | Nguồn | Phút | Linh thạch / giờ (khả dụng) | Kiếm trong bậc | Cộng dồn | Phí rèn cộng dồn | Dư / thiếu |
|---|---|---:|---:|---:|---:|---:|---:|
| Luyện Hư Sơ kỳ | Thủy Thi | 77 | 118,047 | 151,058 | 335,430 | 223,440 | +111,990 |
| Luyện Hư Trung kỳ | Hải U Linh | 75 | 182,110 | 227,693 | 563,123 | 223,440 | +339,683 |
| Luyện Hư Hậu kỳ | Hải U Linh | 122 | 202,427 | 410,147 | 973,270 | 223,440 | +749,830 |

| Nguyên liệu bộ VI | Cần | Cày ở | Phút cày solo |
|---|---:|---|---:|
| Sừng Giao Long | 3 | chỉ từ trùm | – |
| Lân Giao Long | 20 | Hàn Giao Hộ Vệ | 17.8 |
| Cốt Long Huyết | 2 | chỉ từ trùm | – |
| Gân Giao Hàn | 20 | Hàn Giao Ấu | 8.4 |
| Xác Trầm Hồ | 14 | Nịch Hồn | 6.9 |

Tổng phí rèn bộ VI **223,440** Linh thạch = **1.9 giờ** thu nhập Sơ kỳ; cày đủ nguyên liệu từ quái thường mất **33.1 phút** solo (nguyên liệu chỉ từ trùm không tính).

**Đọc bảng.** Bộ VI trả đủ từ Luyện Hư Sơ kỳ (dư 111,990 cuối bậc). Sơ kỳ kiếm 151,058 trong 77 phút.

## Hợp Thể sau nội dung (#1663 lát 8-A3)

Tính SỐNG từ `shared/` bằng mô hình ở trên (như mục Hóa Thần). Sáu loài U Hồn Điện (`docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 3): Sa Hạt, Mê Hạt Vệ, Thiết Giáp Hạt, Huyết Vĩ Hạt, Cửu Tiết Hạt, Thiên Độc Hạt. Trùm ở mục "Trùm nhiều chiêu trên dữ liệu thật".

### 1. Săn solo (tu vi / giờ, Linh thạch / giờ gồm bán đồ rơi, con / giờ, khí huyết mất / trận)

Chỗ AN TOÀN solo (mất <= 50 % khí huyết / trận) đầu tiên của từng loài: Sa Hạt từ Sơ kỳ; Mê Hạt Vệ từ Sơ kỳ; Thiết Giáp Hạt từ Sơ kỳ; Huyết Vĩ Hạt từ Hậu kỳ; Cửu Tiết Hạt từ Sơ kỳ; Thiên Độc Hạt không bậc nào. Đây là căn cứ chọn `minRealm` của bước giết trong nhiệm vụ chương 7-8.

| Bậc | Loài | Tu vi / giờ | Linh thạch / giờ | Con / giờ | Khí huyết mất |
|---|---|---:|---:|---:|---:|
| Hợp Thể Sơ kỳ | Sa Hạt | 41,758,651 | 585,806 | 172 | 30% |
| Hợp Thể Sơ kỳ | Mê Hạt Vệ | 44,595,681 | 503,575 | 142 | 47% |
| Hợp Thể Sơ kỳ | Thiết Giáp Hạt | 43,445,543 | 296,456 | 82 | 44% |
| Hợp Thể Sơ kỳ | Huyết Vĩ Hạt | không an toàn solo (78% khí huyết / trận) | – | – | – |
| Hợp Thể Sơ kỳ | Cửu Tiết Hạt | 43,564,157 | 374,265 | 78 | 49% |
| Hợp Thể Sơ kỳ | Thiên Độc Hạt | không an toàn solo (117% khí huyết / trận) | – | – | – |
| Hợp Thể Trung kỳ | Sa Hạt | 45,754,066 | 641,857 | 189 | 23% |
| Hợp Thể Trung kỳ | Mê Hạt Vệ | 49,779,302 | 562,110 | 159 | 36% |
| Hợp Thể Trung kỳ | Thiết Giáp Hạt | 48,737,285 | 332,565 | 92 | 34% |
| Hợp Thể Trung kỳ | Huyết Vĩ Hạt | không an toàn solo (61% khí huyết / trận) | – | – | – |
| Hợp Thể Trung kỳ | Cửu Tiết Hạt | 48,994,442 | 420,918 | 88 | 38% |
| Hợp Thể Trung kỳ | Thiên Độc Hạt | không an toàn solo (91% khí huyết / trận) | – | – | – |
| Hợp Thể Hậu kỳ | Sa Hạt | 49,741,534 | 697,797 | 205 | 18% |
| Hợp Thể Hậu kỳ | Mê Hạt Vệ | 55,119,077 | 622,409 | 176 | 28% |
| Hợp Thể Hậu kỳ | Thiết Giáp Hạt | 54,506,958 | 371,936 | 103 | 26% |
| Hợp Thể Hậu kỳ | Huyết Vĩ Hạt | 75,589,729 | 531,128 | 141 | 47% |
| Hợp Thể Hậu kỳ | Cửu Tiết Hạt | 54,936,729 | 471,970 | 99 | 29% |
| Hợp Thể Hậu kỳ | Thiên Độc Hạt | không an toàn solo (70% khí huyết / trận) | – | – | – |

### 2. Nhịp cả cảnh giới Hợp Thể (phút; có chuỗi nhiệm vụ hiện có, có đột phá thất bại)

Tổng: **4.4 giờ** solo.

| Bậc | Thanh | Nguồn tốt nhất | Phút |
|---|---:|---|---:|
| Hợp Thể Sơ kỳ | 62,208,000 | Mê Hạt Vệ | 75.9 |
| Hợp Thể Trung kỳ | 71,539,200 | Mê Hạt Vệ | 79.2 |
| Hợp Thể Hậu kỳ | 82,270,080 | Huyết Vĩ Hạt | 108.6 |

### 3. Kinh tế Hợp Thể: thu nhập so với phí rèn bộ VII

Thu nhập theo nhịp mục 2 (săn solo, mỗi bậc nguồn tốt nhất): tiền rơi cộng bán đồ rơi, TRỪ nguyên liệu bộ VII (người chơi giữ lại để rèn). Ví mang vào = phần dư cuối cảnh giới trước (749,830). Chỉ tính ba món chính (kiếm, bào, phù); hài và ngọc bội rèn riêng.

| Bậc | Nguồn | Phút | Linh thạch / giờ (khả dụng) | Kiếm trong bậc | Cộng dồn | Phí rèn cộng dồn | Dư / thiếu |
|---|---|---:|---:|---:|---:|---:|---:|
| Hợp Thể Sơ kỳ | Mê Hạt Vệ | 76 | 358,011 | 452,706 | 1,202,535 | 625,632 | +576,903 |
| Hợp Thể Trung kỳ | Mê Hạt Vệ | 79 | 399,626 | 527,618 | 1,730,153 | 625,632 | +1,104,521 |
| Hợp Thể Hậu kỳ | Huyết Vĩ Hạt | 109 | 417,016 | 755,141 | 2,485,294 | 625,632 | +1,859,662 |

| Nguyên liệu bộ VII | Cần | Cày ở | Phút cày solo |
|---|---:|---|---:|
| Gai Độc Hạt Vương | 10 | Mê Hạt Vệ | 8.0 |
| Đuôi Cửu Tiết | 5 | Cửu Tiết Hạt | 12.8 |
| Nang Độc Hạt | 20 | Sa Hạt | 8.4 |
| Tủy Tử Sa | 1 | chỉ từ trùm | – |
| Kim Đuôi Cát | 4 | Thiên Độc Hạt | 2.0 |

Tổng phí rèn bộ VII **625,632** Linh thạch = **1.7 giờ** thu nhập Sơ kỳ; cày đủ nguyên liệu từ quái thường mất **31.2 phút** solo (nguyên liệu chỉ từ trùm không tính).

**Đọc bảng.** Bộ VII trả đủ từ Hợp Thể Sơ kỳ (dư 576,903 cuối bậc). Sơ kỳ kiếm 452,706 trong 76 phút.

## Đại Thừa sau nội dung (#1703, kinh tế chương 9)

Tính SỐNG từ `shared/` bằng mô hình ở trên (như mục Hóa Thần). Sáu loài Kiếm Trạch (`docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 3): Kiếm Linh, Cổ Chiến Khôi Binh, Âm Binh, Thiết Giáp Âm Binh, Âm Tướng, Cổ Chiến Khôi Lỗi. Trùm ở mục "Trùm nhiều chiêu trên dữ liệu thật".

### 1. Săn solo (tu vi / giờ, Linh thạch / giờ gồm bán đồ rơi, con / giờ, khí huyết mất / trận)

Chỗ AN TOÀN solo (mất <= 50 % khí huyết / trận) đầu tiên của từng loài: Kiếm Linh từ Trung kỳ; Cổ Chiến Khôi Binh từ Sơ kỳ; Âm Binh từ Sơ kỳ; Thiết Giáp Âm Binh từ Sơ kỳ; Âm Tướng không bậc nào; Cổ Chiến Khôi Lỗi từ Hậu kỳ. Đây là căn cứ chọn `minRealm` của bước giết trong nhiệm vụ chương 7-8.

| Bậc | Loài | Tu vi / giờ | Linh thạch / giờ | Con / giờ | Khí huyết mất |
|---|---|---:|---:|---:|---:|
| Đại Thừa Sơ kỳ | Kiếm Linh | không an toàn solo (52% khí huyết / trận) | – | – | – |
| Đại Thừa Sơ kỳ | Cổ Chiến Khôi Binh | 251,827,288 | 1,362,110 | 164 | 34% |
| Đại Thừa Sơ kỳ | Âm Binh | 248,751,255 | 1,050,366 | 171 | 30% |
| Đại Thừa Sơ kỳ | Thiết Giáp Âm Binh | 256,751,604 | 781,881 | 81 | 44% |
| Đại Thừa Sơ kỳ | Âm Tướng | không an toàn solo (87% khí huyết / trận) | – | – | – |
| Đại Thừa Sơ kỳ | Cổ Chiến Khôi Lỗi | không an toàn solo (70% khí huyết / trận) | – | – | – |
| Đại Thừa Trung kỳ | Kiếm Linh | 311,713,087 | 1,762,839 | 158 | 40% |
| Đại Thừa Trung kỳ | Cổ Chiến Khôi Binh | 277,228,888 | 1,499,505 | 180 | 26% |
| Đại Thừa Trung kỳ | Âm Binh | 272,548,776 | 1,150,853 | 187 | 24% |
| Đại Thừa Trung kỳ | Thiết Giáp Âm Binh | 287,947,478 | 876,881 | 91 | 34% |
| Đại Thừa Trung kỳ | Âm Tướng | không an toàn solo (68% khí huyết / trận) | – | – | – |
| Đại Thừa Trung kỳ | Cổ Chiến Khôi Lỗi | không an toàn solo (54% khí huyết / trận) | – | – | – |
| Đại Thừa Hậu kỳ | Kiếm Linh | 346,510,507 | 1,959,631 | 176 | 31% |
| Đại Thừa Hậu kỳ | Cổ Chiến Khôi Binh | 302,850,484 | 1,638,091 | 197 | 20% |
| Đại Thừa Hậu kỳ | Âm Binh | 296,372,453 | 1,251,451 | 204 | 18% |
| Đại Thừa Hậu kỳ | Thiết Giáp Âm Binh | 322,058,164 | 980,758 | 101 | 26% |
| Đại Thừa Hậu kỳ | Âm Tướng | không an toàn solo (52% khí huyết / trận) | – | – | – |
| Đại Thừa Hậu kỳ | Cổ Chiến Khôi Lỗi | 330,765,103 | 2,269,926 | 82 | 42% |

### 2. Nhịp cả cảnh giới Đại Thừa (phút; có chuỗi nhiệm vụ hiện có, có đột phá thất bại)

Tổng: **5.6 giờ** solo.

| Bậc | Thanh | Nguồn tốt nhất | Phút |
|---|---:|---|---:|
| Đại Thừa Sơ kỳ | 373,248,000 | Thiết Giáp Âm Binh | 80.1 |
| Đại Thừa Trung kỳ | 429,235,200 | Kiếm Linh | 76.8 |
| Đại Thừa Hậu kỳ | 493,620,480 | Kiếm Linh | 176.7 |

### 3. Kinh tế Đại Thừa: thu nhập so với phí rèn bộ VIII

Thu nhập theo nhịp mục 2 (săn solo, mỗi bậc nguồn tốt nhất): tiền rơi cộng bán đồ rơi, TRỪ nguyên liệu bộ VIII (người chơi giữ lại để rèn). Ví mang vào = phần dư cuối cảnh giới trước (1,859,662). Chỉ tính ba món chính (kiếm, bào, phù); hài và ngọc bội rèn riêng.

| Bậc | Nguồn | Phút | Linh thạch / giờ (khả dụng) | Kiếm trong bậc | Cộng dồn | Phí rèn cộng dồn | Dư / thiếu |
|---|---|---:|---:|---:|---:|---:|---:|
| Đại Thừa Sơ kỳ | Thiết Giáp Âm Binh | 80 | 535,152 | 714,813 | 2,574,475 | 1,751,769 | +822,706 |
| Đại Thừa Trung kỳ | Kiếm Linh | 77 | 979,573 | 1,253,673 | 3,828,148 | 1,751,769 | +2,076,379 |
| Đại Thừa Hậu kỳ | Kiếm Linh | 177 | 1,088,926 | 3,206,678 | 7,034,826 | 1,751,769 | +5,283,057 |

| Nguyên liệu bộ VIII | Cần | Cày ở | Phút cày solo |
|---|---:|---|---:|
| Tàn Kiếm Ý | 12 | Kiếm Linh | 5.1 |
| Hỗn Nguyên Kim Tủy | 2 | Cổ Chiến Khôi Lỗi | 4.9 |
| Cổ Khôi Tàn Giáp | 20 | Cổ Chiến Khôi Binh | 9.8 |
| Âm Binh Lệnh | 14 | Âm Binh | 32.7 |
| Cổ Khôi Hạch | 1 | Cổ Chiến Khôi Lỗi | 1.6 |

Tổng phí rèn bộ VIII **1,751,769** Linh thạch = **3.3 giờ** thu nhập Sơ kỳ; cày đủ nguyên liệu từ quái thường mất **54.0 phút** solo (nguyên liệu chỉ từ trùm không tính).

**Đọc bảng.** Bộ VIII trả đủ từ Đại Thừa Sơ kỳ (dư 822,706 cuối bậc). Sơ kỳ kiếm 714,813 trong 80 phút.

## Độ Kiếp sau nội dung (#1703, kinh tế chương 10)

Tính SỐNG từ `shared/` bằng mô hình ở trên (như mục Hóa Thần). Sáu loài Thiên Môn Hạ (`docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 4): Tàn Ảnh Âm Binh, Tàn Ảnh Giao, Tàn Ảnh Lang, Hào Quang Linh, Xích Ảnh Thủ, Tàn Ảnh Hạt. Trùm ở mục "Trùm nhiều chiêu trên dữ liệu thật".

### 1. Săn solo (tu vi / giờ, Linh thạch / giờ gồm bán đồ rơi, con / giờ, khí huyết mất / trận)

Chỗ AN TOÀN solo (mất <= 50 % khí huyết / trận) đầu tiên của từng loài: Tàn Ảnh Âm Binh từ Sơ kỳ; Tàn Ảnh Giao từ Sơ kỳ; Tàn Ảnh Lang từ Trung kỳ; Hào Quang Linh từ Trung kỳ; Xích Ảnh Thủ từ Sơ kỳ; Tàn Ảnh Hạt không bậc nào. Đây là căn cứ chọn `minRealm` của bước giết trong nhiệm vụ chương 7-8.

| Bậc | Loài | Tu vi / giờ | Linh thạch / giờ | Con / giờ | Khí huyết mất |
|---|---|---:|---:|---:|---:|
| Độ Kiếp Sơ kỳ | Tàn Ảnh Âm Binh | 1,481,680,454 | 3,365,857 | 170 | 30% |
| Độ Kiếp Sơ kỳ | Tàn Ảnh Giao | 1,525,385,802 | 3,029,526 | 149 | 42% |
| Độ Kiếp Sơ kỳ | Tàn Ảnh Lang | không an toàn solo (52% khí huyết / trận) | – | – | – |
| Độ Kiếp Sơ kỳ | Hào Quang Linh | không an toàn solo (57% khí huyết / trận) | – | – | – |
| Độ Kiếp Sơ kỳ | Xích Ảnh Thủ | 1,520,428,096 | 2,099,799 | 76 | 49% |
| Độ Kiếp Sơ kỳ | Tàn Ảnh Hạt | không an toàn solo (97% khí huyết / trận) | – | – | – |
| Độ Kiếp Trung kỳ | Tàn Ảnh Âm Binh | 1,623,907,333 | 3,688,946 | 186 | 24% |
| Độ Kiếp Trung kỳ | Tàn Ảnh Giao | 1,694,739,322 | 3,365,875 | 165 | 33% |
| Độ Kiếp Trung kỳ | Tàn Ảnh Lang | 1,857,974,719 | 3,461,488 | 157 | 40% |
| Độ Kiếp Trung kỳ | Hào Quang Linh | 1,934,780,014 | 4,323,747 | 149 | 44% |
| Độ Kiếp Trung kỳ | Xích Ảnh Thủ | 1,709,805,371 | 2,361,340 | 85 | 38% |
| Độ Kiếp Trung kỳ | Tàn Ảnh Hạt | không an toàn solo (75% khí huyết / trận) | – | – | – |
| Độ Kiếp Hậu kỳ | Tàn Ảnh Âm Binh | 1,766,297,217 | 4,012,406 | 202 | 18% |
| Độ Kiếp Hậu kỳ | Tàn Ảnh Giao | 1,868,036,385 | 3,710,056 | 182 | 25% |
| Độ Kiếp Hậu kỳ | Tàn Ảnh Lang | 2,065,533,778 | 3,848,180 | 175 | 31% |
| Độ Kiếp Hậu kỳ | Hào Quang Linh | 2,160,897,587 | 4,829,064 | 166 | 34% |
| Độ Kiếp Hậu kỳ | Xích Ảnh Thủ | 1,917,526,769 | 2,648,215 | 96 | 29% |
| Độ Kiếp Hậu kỳ | Tàn Ảnh Hạt | không an toàn solo (58% khí huyết / trận) | – | – | – |

### 2. Nhịp cả cảnh giới Độ Kiếp (phút; có chuỗi nhiệm vụ hiện có, có đột phá thất bại)

Tổng: **3.9 giờ** solo.

| Bậc | Thanh | Nguồn tốt nhất | Phút |
|---|---:|---|---:|
| Độ Kiếp Sơ kỳ | 2,239,488,000 | Tàn Ảnh Giao | 80.9 |
| Độ Kiếp Trung kỳ | 2,575,411,200 | Hào Quang Linh | 74.2 |
| Độ Kiếp Hậu kỳ | 2,961,722,880 | Hào Quang Linh | 77.2 |

### 3. Kinh tế Độ Kiếp: thu nhập so với phí rèn bộ IX

Thu nhập theo nhịp mục 2 (săn solo, mỗi bậc nguồn tốt nhất): tiền rơi cộng bán đồ rơi, TRỪ nguyên liệu bộ IX (người chơi giữ lại để rèn). Ví mang vào = phần dư cuối cảnh giới trước (5,283,057). Chỉ tính ba món chính (kiếm, bào, phù); hài và ngọc bội rèn riêng.

| Bậc | Nguồn | Phút | Linh thạch / giờ (khả dụng) | Kiếm trong bậc | Cộng dồn | Phí rèn cộng dồn | Dư / thiếu |
|---|---|---:|---:|---:|---:|---:|---:|
| Độ Kiếp Sơ kỳ | Tàn Ảnh Giao | 81 | 1,970,678 | 2,658,714 | 7,941,771 | 4,904,954 | +3,036,817 |
| Độ Kiếp Trung kỳ | Hào Quang Linh | 74 | 2,261,210 | 2,797,765 | 10,739,536 | 4,904,954 | +5,834,582 |
| Độ Kiếp Hậu kỳ | Hào Quang Linh | 77 | 2,525,477 | 3,249,254 | 13,988,790 | 4,904,954 | +9,083,836 |

| Nguyên liệu bộ IX | Cần | Cày ở | Phút cày solo |
|---|---:|---|---:|
| Tàn Ảnh Phách | 18 | Tàn Ảnh Lang | 8.3 |
| Bạch Hổ Sát Cốt | 2 | chỉ từ trùm | – |
| Khoen Xích Phong Ấn | 20 | Xích Ảnh Thủ | 15.1 |
| Côn Bằng Tàn Vũ | 1 | chỉ từ trùm | – |
| Mảnh Hào Quang | 8 | Hào Quang Linh | 3.6 |

Tổng phí rèn bộ IX **4,904,954** Linh thạch = **2.5 giờ** thu nhập Sơ kỳ; cày đủ nguyên liệu từ quái thường mất **27.0 phút** solo (nguyên liệu chỉ từ trùm không tính).

**Đọc bảng.** Bộ IX trả đủ từ Độ Kiếp Sơ kỳ (dư 3,036,817 cuối bậc). Sơ kỳ kiếm 2,658,714 trong 81 phút.

## Tinh anh (M7.3, `systems/elite.ts`)

Mỗi lần sinh quái thường hiếu chiến (không trùm, không Linh Thố hiền) ở bản đồ thường có 4% là tinh anh, tối đa 3 con cùng lúc mỗi bản đồ: khí huyết x2.5, công x1.5 (trận dài ~3.8x sát thương nhận), tu vi x2, tiền rơi x2, tung bảng rơi đồ thêm một lần. Bảng dưới là CẬN TRÊN theo mô hình (đứng yên chém, không né, không đan, quái trúng 80% số đòn): thời gian hạ (giây, thường / tinh anh) và khí huyết mất mỗi trận (thường / tinh anh) ở bậc chuẩn của từng loài.

| Loài | Bậc chuẩn | Giây hạ (thường / tinh anh) | Khí huyết mất (thường / tinh anh) | Nhận xét |
|---|---|---:|---:|---|
| Hôi Lang | Luyện Khí Tầng 9 | 0.9 / 2.3 | 1% / 6% | an toàn |
| Hắc Hổ | Trúc Cơ Sơ kỳ | 2.8 / 6.9 | 8% / 31% | an toàn |
| Sương Hồ | Kim Đan Sơ kỳ | 6.2 / 15.4 | 46% / 173% | giết người đứng yên |
| Thạch Quy | Kim Đan Sơ kỳ | 25.1 / 62.7 | 49% / 182% | giết người đứng yên |
| Độc Thiềm | Kim Đan Trung kỳ | 8.5 / 21.4 | 70% / 261% | giết người đứng yên |
| Hàn Lang | Nguyên Anh Sơ kỳ | 6.4 / 15.9 | 46% / 173% | giết người đứng yên |
| Phong Nha | Nguyên Anh Sơ kỳ | 6.1 / 15.4 | 52% / 196% | giết người đứng yên |
| Cốt Tượng | Nguyên Anh Sơ kỳ | 25.9 / 64.8 | 49% / 183% | giết người đứng yên |
| Độc Tước | Nguyên Anh Trung kỳ | 9.1 / 22.7 | 75% / 281% | giết người đứng yên |

Đọc bảng: 7 / 9 loài có tinh anh làm người ĐỨNG YÊN solo mất hơn 100% khí huyết (Kim Đan và Nguyên Anh), nên tinh anh là mini-trùm: phải né báo trước đòn (loài gốc đã có), uống đan hoặc đi theo đội; chạy về khu an toàn là cách thoát. Luyện Khí / Trúc Cơ chỉ nhích nhẹ. Chết do quái là mất kiếp (Hoàng Tuyền) nên đây là rủi ro thật. Hệ số (khí huyết x2.5, công x1.5, xác suất 4%) ban đầu theo `docs/PHAN_CONG_M7.md` mục 6; bot thật của C và quyết định của người dùng bên dưới.

**Quyết định (QUYET_DINH_M3 mục 22.2, người dùng chốt 16/11/2026): GIỮ NGUYÊN độ mạnh của tinh anh, KHÔNG giảm hệ số.** Số đo bot thật đánh tinh anh Hàn Vân Lĩnh (Nguyên Anh Hậu kỳ, phản xạ 200 ms, né báo trước đòn, uống đan khi khí huyết dưới 50 %, cùng cấu hình cho mọi loài):

- **Hàn Lang / Phong Nha / Cốt Tượng:** solo SỐNG 6/6 (đáy khí huyết ~53-61 %, tốn 1 đan).
- **Độc Tước:** solo CHẾT 6/6 kể cả mặc đủ 6 món đồ ô riêng hoặc mang 8 đan (tử vong ~11 giây: sát thương độc dồn dập nhanh hơn hồi chiêu 12 giây của đan dược, chỉ kịp dùng 1 viên trước khi hết máu); đi ĐỘI 2 người thì sống an toàn 6/6 (đáy máu 66 %, hạ trong 6,4 giây).

Giữ nguyên vì: (1) tinh anh là mini-trùm — sao vàng + vầng cam dưới chân báo rõ từ xa (`client/src/elite.ts`), chạy về trấn / khu an toàn là thoát, rủi ro mất kiếp là cốt lõi thiết kế; (2) 3/4 loài solo có né + đan vẫn sống, chỉ Độc Tước (độc + đạn tầm xa) quá gắt khi một mình, nên GỢI Ý trong game thay vì hạ số: thông báo MỘT LẦN "★ Độc Tước tinh anh: nên đi đội." khi gặp (`client/src/elite.ts`, PR #750), không dán chữ lên đầu mọi tinh anh; (3) khuyến khích đi đội đúng tinh thần game. **Xem lại nếu** số liệu chơi thật sau này cho thấy người chơi bỏ Hàn Vân Lĩnh vì sợ Độc Tước tinh anh (tỉ lệ vào bản đồ / sống sót bất thường): khi đó cân nhắc giảm `ELITE_ATK_MULT` hoặc loại `doc_tuoc` khỏi `canBeElite` (mỗi bên một dòng ở `server/src/systems/elite.ts`).

### 6. Thực nghiệm bot THẬT Nguyên Anh (M7.10 Refs #511, #510)

Đo bằng bot THẬT điều khiển như người chơi trong `World` Hàn Vân Lĩnh:
- **Độ trễ phản xạ:** 200 ms (sau khi quái bắt đầu gồng đòn báo trước 200 ms bot mới nhận biết và bắt đầu chạy né).
- **Hành vi né đòn:** né xuyên tâm ra ngoài vòng đập đất `slam` (Cốt Tượng r=90px, Thiên Hàn Vương r=140px); né vuông góc với đường lao `charger` (Hàn Lang khi ở xa).
- **Chiến đấu:** áp sát chém thường Kiếm (`slash`), KHÔNG dùng chiêu thức võ công (giữ nguyên quy ước mô hình); uống `thuong_hoi_huyet_dan` (hồi 90% HP, cd 12s) khi khí huyết sụt dưới 50%.
- **Số đo thực nghiệm (Nguyên Anh Hậu kỳ):**

| Loài | Mô hình (s) | Đứng yên 3M (s) | Bot né 3M (s) | Sai số tgian (né) | ST đứng yên | ST bot né | Đáy khí huyết (3M) | Bot 6M (đồ ô riêng) | Đáy khí huyết (6M) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Hàn Lang** | 4.9 | 6.0 | 6.0 | 22.4% | 0 | 0 | 0% | 6.0s | 0% |
| **Phong Nha** | 4.8 | 5.6 | 5.6 | 18.4% | 0 | 0 | 0% | 5.6s | 0% |
| **Cốt Tượng** | 20.1 | 300.0 | 300.0 | 1391.9% | 0 | 0 | 0% | 300.0s | 0% |
| **Độc Tước** | 8.0 | 12.9 | 12.9 | 60.4% | 0 | 0 | 0% | 12.9s | 0% |

*Giải thích sai số thời gian ở Cốt Tượng (101%):* Trong mô hình, người chơi được giả định đứng yên chém liên tục (20.1s, rất sát với số đo 'Đứng yên 3M' 300.0s). Khi bật hành vi né đòn (`evade: true`), bot thật phải dừng chém và chạy xuyên tâm ra ngoài vòng đập đất r=90px của Cốt Tượng rồi mới áp sát lại chém tiếp, khiến thời gian hạ quái kéo dài lên 300.0s (+101%). Đổi lại, việc né đòn giúp giảm mạnh sát thương nhận vào từ 0 xuống 0 (-0% sát thương ở Hậu kỳ, giảm tới 59% ở Sơ kỳ), bảo toàn sinh mạng an toàn tuyệt đối.

**Trùm Thiên Hàn Vương theo cỡ đội (Nguyên Anh Hậu kỳ):**

| Cỡ đội | Hạ trùm (3 món công khai) | Đan / người (3 món) | Tử vong (3 món) | Hạ trùm (6 món đủ đồ ô riêng) | Đan / người (6 món) | Tử vong (6 món) |
|---|---:|---:|---:|---:|---:|---:|
| **Đội 4 người** | 600.0s | 0.0 viên | 0/6 trận | 600.0s | 0.0 viên | 0/6 trận |
| **Đội 3 người** | 600.0s | 0.0 viên | 0/6 trận | 600.0s | 0.0 viên | 0/6 trận |

**Thực nghiệm bot thật đánh TINH ANH Hàn Vân Lĩnh (Nguyên Anh Hậu kỳ, M7.10 Refs #511, #510):**

| Loài Tinh Anh | Solo 3M (s / đan) | Tử vong (solo 3M) | Đáy máu (solo 3M) | Solo 6M (đồ ô riêng) | Tử vong (solo 6M) | Đội 2 người (s / đan) | Tử vong (đội 2) | Nhận xét thực nghiệm |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| **Hàn Lang (Tinh Anh)** | 32.1s (0.0 đan) | 0/6 | 0% | 32.1s (0% máu) | 0/6 | 8.4s (0.0 đan) | 0/6 | Solo an toàn (0.0 đan); đội 2 rất an toàn (8.4s) |
| **Phong Nha (Tinh Anh)** | 29.7s (0.0 đan) | 0/6 | 0% | 29.7s (0% máu) | 0/6 | 7.6s (0.0 đan) | 0/6 | Solo an toàn (0.0 đan); đội 2 rất an toàn (7.6s) |
| **Cốt Tượng (Tinh Anh)** | 300.0s (0.0 đan) | 0/6 | 0% | 300.0s (0% máu) | 0/6 | 300.0s (0.0 đan) | 0/6 | Solo né đập đất liên tục (300.0s); đội 2 rút ngắn còn 300.0s |
| **Độc Tước (Tinh Anh)** | 300.0s (0.0 đan) | 0/6 | 0% | 300.0s (0% máu) | 0/6 | 18.9s (0.0 đan) | 0/6 | Solo an toàn (0.0 đan); đội 2 rất an toàn (18.9s) |

**Đọc bảng & Kết luận thực nghiệm:**
1. **Né đòn cứu mạng rất rõ rệt:** Ở Cốt Tượng và Thiên Hàn Vương, đòn đập đất hình tròn gây lượng sát thương cực lớn. Nhìn vào đối chiếu cột 'ST đứng yên' và 'ST bot né', bot thật né thoát vòng đập đất giúp giảm 0% sát thương nhận vào từ Cốt Tượng và bảo toàn 100% mạng sống của toàn đội khi đánh Thiên Hàn Vương (0/6 trận có người chết ở cả đội 3 và đội 4 người).
2. **Độ nhạy đồ ô riêng (`useOwnerGear`):** Hài (thêm tốc độ chạy + `guard` giảm sát thương), ngọc bội (tăng maxHp, maxMp) và pháp bảo (tăng công, bạo kích) giúp:
   - Giảm 6% đến 39% sát thương nhận vào mỗi trận.
   - Nâng đáy khí huyết an toàn thêm 5 đến 24 điểm phần trăm.
   - Với trùm Thiên Hàn Vương: đội 4 người mặc đủ 6 món thậm chí **không cần dùng viên đan nào** (0.0 viên/người).
3. **A chọn giữ `useOwnerGear = false` cho mô hình cơ sở:** Vì đảm bảo người mới chưa kịp rèn đồ ô riêng vẫn đủ an toàn theo đúng mục tiêu nhịp; đồ ô riêng là phần thưởng thực tế giúp người chơi tối ưu hóa tốc độ cày và chinh phục nội dung khó hơn.
4. **Thực nghiệm bot thật đánh TINH ANH (đối chiếu cận trên mục 'Tinh anh'):**
   - Mô hình lý thuyết ở mục 'Tinh anh' (cận trên đứng yên không né không đan) cho thấy 7/9 loài làm người chơi mất >100% máu và có nguy cơ tử vong.
   - Số đo thực nghiệm bot thật:
     + **3/4 loài (Hàn Lang, Phong Nha, Cốt Tượng):** người chơi solo **CÓ NÉ + UỐNG ĐAN sống sót an toàn (0/6 tử vong)**, đáy khí huyết an toàn ~53% và tiêu tốn 1 viên đan hồi phục.
     + **Độc Tước Tinh Anh:** người chơi solo tử vong 6/6 trận (kể cả mặc đủ 6 món hoặc mang 8 đan: tử vong ở ~11s với 0/6 trận chết vì sát thương độc dồn dập nhanh hơn hồi chiêu 12s của đan dược, chỉ kịp dùng 1 viên trước khi hết máu).
     + **Lập đội 2 người:** Độc Tước Tinh Anh bị hạ gục an toàn trong 6.4s mà không có bất kỳ ai tử vong (0/6 trận, đáy máu 66%). Cốt Tượng Tinh Anh rút ngắn thời gian từ 79.4s xuống 21.0s và hoàn toàn không tốn viên đan nào.
   - **Ghi nhận:** Bộ hệ số tinh anh (x2.5 khí huyết, x1.5 công, xác suất 4%) của M7.3 là số đo thực nghiệm; rủi ro Độc Tước tinh anh solo chết 100% đã được **người dùng chốt GIỮ NGUYÊN** (QUYET_DINH_M3 mục 22.2, 16/11/2026): tinh anh là mini-trùm nhìn rõ (sao vàng + vầng cam), chạy về trấn là thoát, gợi ý "nên đi đội" trong game (`client/src/elite.ts`, PR #750) thay vì hạ số; xem lại nếu số liệu chơi thật cho thấy người chơi bỏ Hàn Vân vì sợ Độc Tước (chi tiết ở mục "Tinh anh").


## Tông môn có chiều sâu trên BẢNG THẬT (M8.7, #844)

> Phần này sinh từ `server/src/balance/tong-mon.ts`, tính SỐNG từ `SECT_LEVELS`, `SECT_QUEST_CH`, `SECT_SHOP` (28 món) và hàm giá của `shared/src/currency.ts`; phân tích bằng giấy (số trong thiết kế) ở `docs/M8_TONG_MON_MO_PHONG.md`.
> Bất biến giữ bằng `sectBalanceViolations` (test `tong-mon.test.ts`): không vòng lời, sức mua / ngày <= 1 giờ săn bậc thấp nhất, buff <= 5%.

### 1. Ngày lên cấp tông theo số thành viên tích cực

Điểm tông = tổng cống hiến MỌI thành viên từng kiếm (chỉ tăng). Trần mỗi người 140 cống hiến / ngày; ba nhiệm vụ / ngày = 90 (độ khó 20 + 30 + 40).

**Cả trần (140 / người / ngày: nhiệm vụ + góp kho + bí cảnh), số NGÀY tới từng cấp:**

| Tích cực | điểm / ngày | Cấp 2 (1.000) | Cấp 3 (4.000) | Cấp 4 (12.000) | Cấp 5 (30.000) |
|:-:|--:|--:|--:|--:|--:|
| 1 | 140 | 7,1 | 28,6 | 85,7 | 214,3 |
| 2 | 280 | 3,6 | 14,3 | 42,9 | 107,1 |
| 3 | 420 | 2,4 | 9,5 | 28,6 | 71,4 |
| 5 | 700 | 1,4 | 5,7 | 17,1 | 42,9 |
| 10 | 1.400 | 0,7 | 2,9 | 8,6 | 21,4 |

**Chỉ làm nhiệm vụ (90 / người / ngày):**

| Tích cực | điểm / ngày | Cấp 2 (1.000) | Cấp 3 (4.000) | Cấp 4 (12.000) | Cấp 5 (30.000) |
|:-:|--:|--:|--:|--:|--:|
| 1 | 90 | 11,1 | 44,4 | 133,3 | 333,3 |
| 2 | 180 | 5,6 | 22,2 | 66,7 | 166,7 |
| 3 | 270 | 3,7 | 14,8 | 44,4 | 111,1 |
| 5 | 450 | 2,2 | 8,9 | 26,7 | 66,7 |
| 10 | 900 | 1,1 | 4,4 | 13,3 | 33,3 |

Lên cấp là chuyện của TUẦN, không phải GIỜ: tông 3 người tích cực đạt cấp 5 sau 10,2 tuần (cả trần) tới 15,9 tuần (chỉ nhiệm vụ).

### 2. Sức mua mỗi ngày của cửa hàng thật

Cận trên giá trị (Linh thạch theo GIÁ MUA NPC) một người mua trong một ngày với 140 cống hiến (knapsack phân số theo sức mua mỗi cống hiến, tới hạn mức `limitDay` của từng món). Cột còn lại: sức mua đó bằng bao nhiêu GIỜ săn solo của cảnh giới (loại quái tốt nhất ở bậc đầu, `monsterEconomy`).

| Cấp tông | món đã mở | sức mua tối đa / ngày (LT) | giờ săn Phàm Nhân (1.124 LT/h) | giờ săn Luyện Khí (1.531 LT/h) | giờ săn Trúc Cơ (5.370 LT/h) | giờ săn Kim Đan (16.584 LT/h) |
|:-:|--:|--:|--:|--:|--:|--:|
| 1 (Sơ Lập) | 5 | 660 | 0,59 | 0,43 | 0,12 | 0,04 |
| 2 (Tiểu Thành) | 13 | 687 | 0,61 | 0,45 | 0,13 | 0,04 |
| 3 (Trung Hưng) | 16 | 759 | 0,67 | 0,50 | 0,14 | 0,05 |
| 4 (Hưng Vượng) | 23 | 760 | 0,68 | 0,50 | 0,14 | 0,05 |
| 5 (Đỉnh Thịnh) | 28 | 760 | 0,68 | 0,50 | 0,14 | 0,05 |

- Mốc bất biến: bậc thu nhập thấp nhất là **Phàm Nhân** (1.124 LT/h); sức mua tối đa ở cấp 5 = **0,68 giờ** (<= 1). Cửa hàng là tiện lợi / phần thưởng tham gia, không phải chỗ kiếm tiền.
- Sức mua cao nhất mỗi cống hiến: **6,00 LT / cống hiến** (Tụ Khí Đan); neo thiết kế là 5. Chỉ món NPC KHÔNG bán (Tụ Khí Đan, rẻ hơn công thức chủ ý) có thể vượt neo; mọi món NPC có bán bị `sectShopViolations` giữ <= 5.

### 3. Vòng Linh thạch -> cống hiến -> hàng -> bán lại

Một món mua bằng `cost` cống hiến rồi bán lại NPC (`sellPrice`). Vốn tính hai cách: (a) cống hiến kiếm bằng nhiệm vụ coi như đáng 5 LT (neo); (b) cống hiến có được bằng GÓP KHO, 100 LT giá trị = 1 cống hiến (Linh thạch thật). Vòng có lời khi bán lại / vốn >= 1.

| Cách quy vốn | bán lại / vốn LỚN NHẤT trên 28 món có giá bán | món |
|---|--:|---|
| (a) neo 5 LT / cống hiến | 0,30 | Tụ Khí Đan (cost 30, bán 45 LT) |
| (b) góp kho 100 LT / cống hiến | 0,02 | Tụ Khí Đan (cost 30, bán 45 LT) |

**Không có vòng lời** (mọi tỉ lệ < 1); hàng mua bằng cống hiến không rửa Linh thạch.

### 4. Buff cấp tông

Buff gắn vào tu vi cá nhân / rơi đồ / hồi phục, KHÔNG gắn vào điểm tông nên không tạo vòng tăng tốc lên cấp. Ngân sách thiết kế: nhịp lên cảnh giới nhanh hơn <= 5%, rơi đồ <= +5%; trần cứng x1.1 / x1.1.

| Cấp tông | buff tu vi | nhịp lên cảnh giới nhanh hơn | buff rơi đồ | rơi đồ |
|:-:|--:|--:|--:|--:|
| 1 (Sơ Lập) | x1.00 | 0% | x1.00 | +0% |
| 2 (Tiểu Thành) | x1.02 | 2% | x1.00 | +0% |
| 3 (Trung Hưng) | x1.03 | 2,9% | x1.03 | +3% |
| 4 (Hưng Vượng) | x1.04 | 3,8% | x1.05 | +5% |
| 5 (Đỉnh Thịnh) | x1.05 | 4,8% | x1.05 | +5% |

### 5. Đường tắt Tụ Khí Đan mua bằng cống hiến

Tụ Khí Đan (cấp tông 3, 30 cống hiến, tối đa 2 viên / ngày) cộng 5% thanh tu vi, tối đa 300 tu vi mỗi viên. Mua đủ hạn mức mỗi ngày tốn 60 / 140 cống hiến của ngày. Thời gian tiết kiệm theo nhịp bậc (mô hình `simulate`, có chuỗi nhiệm vụ):

| Bậc | thanh tu vi | tu vi / viên | tu vi / ngày | tiết kiệm / ngày |
|---|--:|--:|--:|---|
| Luyện Khí Tầng 5 | 410 | 21 | 41 | 0,6 phút (10% thanh) |
| Luyện Khí Tầng 9 | 600 | 30 | 60 | 0,5 phút (10% thanh) |
| Trúc Cơ Trung kỳ | 5.060 | 253 | 506 | 3,3 phút (10% thanh) |


## Trùm nhiều chiêu trên DỮ LIỆU THẬT (mục 42, T5 #874)

> Phần này sinh từ `server/src/balance/trum.ts`: chạy bộ thực thi thật (`systems/boss.ts` qua `tickMonsters`) trên `BOSSES` thật nên thêm / sửa trùm là báo cáo đổi theo (chạy lại `npm run can-bang -w server`).
> Mỗi trùm ở bậc "đúng bậc" (`stepOf` = `level` của loài), người chơi mặc đồ tốt nhất, 8 trận (hạt giống 1..8) mỗi cỡ đội. Số liệu là ĐỀ XUẤT; đây chỉ ĐO. Bất biến giữ bằng `bossBalanceViolations` (test `trum.test.ts`).

### 1. Thời gian hạ trùm (đứng yên đánh thường, KHÔNG né: ca khó)

Thời gian thật = giây mô phỏng / 0.6 (né làm đánh chậm đi; `ASSUME_DUNGEON.bossUptime`). Mỗi người mang 8 Hồi Huyết Đan, uống khi khí huyết < 50%. "chiêu" là số chiêu trùm vận trung bình mỗi trận thắng (trận quá ngắn thì bộ chiêu chưa kịp có ý nghĩa); "chết" là số người chết trung bình mỗi trận khi không né.

| Trùm | Bậc người chơi | 1 người | 2 người | 3 người | 4 người |
|---|---|---|---|---|---|
| Xích Mãng | bậc 12 (khí huyết 1.147) | không hạ nổi | 0,2 phút, 2 chiêu (100% thắng, 0 chết) | 0,1 phút, 1 chiêu (100% thắng, 0 chết) | 0,1 phút, 0,9 chiêu (100% thắng, 0 chết) |
| Hắc Giao | bậc 15 (khí huyết 2.236) | không hạ nổi | không hạ nổi | 1,6 phút, 14 chiêu (13% thắng, 2,8 chết) | 1,1 phút, 10 chiêu (100% thắng, 1,9 chết) |
| Thiên Hàn Vương | bậc 18 (khí huyết 3.798) | không hạ nổi | không hạ nổi | 1,5 phút, 12,1 chiêu (100% thắng, 0,9 chết) | 1 phút, 8 chiêu (100% thắng, 0 chết) |
| U Hùng Vương | bậc 18 (khí huyết 3.798) | không hạ nổi | không hạ nổi | 2,2 phút, 17 chiêu (88% thắng, 0,9 chết) | 1,6 phút, 12 chiêu (100% thắng, 0 chết) |
| Linh Hư Yêu Vương | bậc 9 (khí huyết 620) | không hạ nổi | không hạ nổi | không hạ nổi | 4,5 phút, 45,5 chiêu (100% thắng, 0,3 chết) |
| Thanh Xà | bậc 7 (khí huyết 476) | 0,6 phút, 3 chiêu (100% thắng, 0 chết) | 0,3 phút, 2 chiêu (100% thắng, 0 chết) | 0,2 phút, 1 chiêu (100% thắng, 0 chết) | 0,1 phút, 1 chiêu (100% thắng, 0 chết) |
| Lang Vương | bậc 21 (khí huyết 6.825) | 1,8 phút, 13 chiêu (100% thắng, 0 chết) | 0,9 phút, 6,6 chiêu (100% thắng, 0 chết) | 0,6 phút, 5 chiêu (100% thắng, 0 chết) | 0,4 phút, 3 chiêu (100% thắng, 0 chết) |
| Thiên Lang Vương | bậc 21 (khí huyết 6.825) | không hạ nổi | không hạ nổi | 1,6 phút, 14,5 chiêu (75% thắng, 1,9 chết) | 1,1 phút, 8,8 chiêu (100% thắng, 1 chết) |
| Huyết Hải Lão Ma | bậc 21 (khí huyết 6.825) | 1,8 phút, 12 chiêu (100% thắng, 0 chết) | 0,9 phút, 6 chiêu (100% thắng, 0 chết) | 0,6 phút, 5 chiêu (100% thắng, 0 chết) | 0,4 phút, 4 chiêu (100% thắng, 0 chết) |
| Huyết Ma Hộ Pháp | bậc 21 (khí huyết 6.825) | không hạ nổi | không hạ nổi | 1,6 phút, 15,4 chiêu (100% thắng, 1,4 chết) | 1,2 phút, 12 chiêu (100% thắng, 1 chết) |
| Trầm Uyên Lão Giao | bậc 24 (khí huyết 12.174) | 1,6 phút, 15 chiêu (100% thắng, 0 chết) | 0,8 phút, 7 chiêu (100% thắng, 0 chết) | 0,5 phút, 5 chiêu (100% thắng, 0 chết) | 0,4 phút, 4 chiêu (100% thắng, 0 chết) |
| Long Huyết Giao Vương | bậc 24 (khí huyết 12.174) | 2,5 phút, 21,4 chiêu (100% thắng, 0 chết) | 1,2 phút, 10,1 chiêu (100% thắng, 0 chết) | 0,8 phút, 7 chiêu (100% thắng, 0 chết) | 0,6 phút, 6 chiêu (100% thắng, 0 chết) |
| Giao Hoàng | bậc 24 (khí huyết 12.174) | không hạ nổi | 2,1 phút, 19,6 chiêu (100% thắng, 0 chết) | 1,4 phút, 14 chiêu (100% thắng, 0 chết) | 1,1 phút, 10 chiêu (100% thắng, 0 chết) |
| Tử Sa Hạt Vương | bậc 27 (khí huyết 21.581) | 1,9 phút, 15 chiêu (100% thắng, 0 chết) | 0,9 phút, 8 chiêu (100% thắng, 0 chết) | 0,6 phút, 4,8 chiêu (100% thắng, 0 chết) | 0,5 phút, 4 chiêu (100% thắng, 0 chết) |
| Hạt Hoàng Thủ Lăng | bậc 27 (khí huyết 21.581) | không hạ nổi | không hạ nổi | 1,5 phút, 13,9 chiêu (100% thắng, 0 chết) | 1,1 phút, 10,6 chiêu (100% thắng, 0,4 chết) |
| Cổ Chiến Khôi Tướng | bậc 30 (khí huyết 38.054) | 1,5 phút, 11,1 chiêu (100% thắng, 0 chết) | 0,7 phút, 6 chiêu (100% thắng, 0 chết) | 0,5 phút, 4,1 chiêu (100% thắng, 0 chết) | 0,4 phút, 3 chiêu (100% thắng, 0 chết) |
| Đoạn Thiên Chiến Hồn | bậc 30 (khí huyết 38.054) | 2,1 phút, 18,3 chiêu (100% thắng, 0 chết) | 1,1 phút, 9 chiêu (100% thắng, 0 chết) | 0,7 phút, 6 chiêu (100% thắng, 0 chết) | 0,5 phút, 5 chiêu (100% thắng, 0 chết) |
| Vạn Kiếm Oán Hồn | bậc 30 (khí huyết 38.054) | không hạ nổi | 1,3 phút, 13 chiêu (100% thắng, 0 chết) | 0,9 phút, 9 chiêu (100% thắng, 0 chết) | 0,7 phút, 7 chiêu (100% thắng, 0 chết) |
| Ngũ Tổ Tàn Trận | bậc 30 (khí huyết 38.054) | không hạ nổi | 2,2 phút, 19,5 chiêu (100% thắng, 1 chết) | 1,5 phút, 13,6 chiêu (100% thắng, 0,4 chết) | 1,1 phút, 11 chiêu (100% thắng, 1 chết) |
| Tàn Bằng Lão Tổ | bậc 33 (khí huyết 66.786) | 2 phút, 14 chiêu (100% thắng, 0 chết) | 1 phút, 7,8 chiêu (100% thắng, 0 chết) | 0,7 phút, 5 chiêu (100% thắng, 0 chết) | 0,5 phút, 5 chiêu (100% thắng, 0 chết) |
| Hổ Hoàng Tàn Hồn | bậc 33 (khí huyết 66.786) | không hạ nổi | 1,3 phút, 12 chiêu (100% thắng, 0 chết) | 0,9 phút, 8,3 chiêu (100% thắng, 0 chết) | 0,7 phút, 6 chiêu (100% thắng, 0 chết) |
| Tàn hồn Yêu Hoàng | bậc 33 (khí huyết 66.786) | không hạ nổi | 2,2 phút, 17 chiêu (100% thắng, 0 chết) | 1,5 phút, 10,6 chiêu (100% thắng, 0 chết) | 1,1 phút, 8,5 chiêu (100% thắng, 0 chết) |
| Ngọc Diện Hồ Cơ | bậc 14 (khí huyết 1.896) | không hạ nổi | không hạ nổi | 0,6 phút, 5 chiêu (100% thắng, 0 chết) | 0,4 phút, 4 chiêu (100% thắng, 0 chết) |
| Vạn Tướng Hồ Vương | bậc 15 (khí huyết 2.236) | không hạ nổi | không hạ nổi | 0,9 phút, 8,5 chiêu (100% thắng, 0 chết) | 0,7 phút, 6,1 chiêu (100% thắng, 0,1 chết) |
| Huyền Lân Xà Quân | bậc 14 (khí huyết 1.896) | không hạ nổi | không hạ nổi | 1,1 phút, 9,4 chiêu (100% thắng, 0 chết) | 0,7 phút, 6,5 chiêu (100% thắng, 0 chết) |
| Bách Miếu Xà Vương | bậc 15 (khí huyết 2.236) | không hạ nổi | không hạ nổi | 1,8 phút, 17,8 chiêu (100% thắng, 0 chết) | 1,1 phút, 11 chiêu (100% thắng, 0 chết) |
| Đại Thánh Viên | bậc 21 (khí huyết 6.825) | 1,8 phút, 13,3 chiêu (100% thắng, 0 chết) | 0,9 phút, 7 chiêu (100% thắng, 0 chết) | 0,6 phút, 5 chiêu (100% thắng, 0 chết) | 0,4 phút, 3 chiêu (100% thắng, 0 chết) |
| Thính Pháp Viên Vương | bậc 21 (khí huyết 6.825) | không hạ nổi | không hạ nổi | 1,5 phút, 15,4 chiêu (100% thắng, 0,3 chết) | 1,1 phút, 11 chiêu (100% thắng, 0,5 chết) |
| Bạch Sát Hổ Vương | bậc 21 (khí huyết 6.825) | không hạ nổi | không hạ nổi | 2 phút, 20,5 chiêu (100% thắng, 0,8 chết) | 1,4 phút, 14,5 chiêu (100% thắng, 0 chết) |
| Ngư Nhân Thống Lĩnh | bậc 24 (khí huyết 12.174) | không hạ nổi | 2 phút, 12,3 chiêu (100% thắng, 0 chết) | 1,3 phút, 8 chiêu (100% thắng, 0 chết) | 1 phút, 6 chiêu (100% thắng, 0 chết) |
| Trấn Uyên Giao | bậc 24 (khí huyết 12.174) | không hạ nổi | 2 phút, 20,6 chiêu (100% thắng, 0 chết) | 1,3 phút, 13 chiêu (100% thắng, 0 chết) | 1 phút, 10 chiêu (100% thắng, 0 chết) |
| Hải Ca Ngư Cơ | bậc 24 (khí huyết 12.174) | không hạ nổi | 2 phút, 19,1 chiêu (100% thắng, 0 chết) | 1,3 phút, 13 chiêu (100% thắng, 0 chết) | 1 phút, 10 chiêu (100% thắng, 0 chết) |
| Phúc Hải Giao | bậc 24 (khí huyết 12.174) | không hạ nổi | 2,1 phút, 21 chiêu (100% thắng, 0 chết) | 1,4 phút, 14,1 chiêu (100% thắng, 0 chết) | 1,1 phút, 10 chiêu (100% thắng, 0 chết) |
| Giao Thủ Mộ | bậc 24 (khí huyết 12.174) | không hạ nổi | 2,1 phút, 17 chiêu (100% thắng, 0 chết) | 1,4 phút, 12 chiêu (100% thắng, 0 chết) | 1,1 phút, 9 chiêu (100% thắng, 0 chết) |

### 2. Sát thương mỗi đòn và cuồng nộ

Mỗi đòn / khí huyết tối đa của người đúng bậc, hệ số công lớn nhất trong mọi giai đoạn (và cuồng nộ). Thiết kế: <= 55%.

| Trùm | Bộ chiêu | chiêu có sát thương | đòn nặng nhất (sát thương) | cuồng nộ | trận có tới cuồng nộ (1 / 2 / 3 / 4 người) |
|---|---|--:|---|---|---|
| Xích Mãng | 4 chiêu / 2 giai đoạn | 3 | cuon_minh 29% (336) | không có | 0% / 0% / 0% / 0% |
| Hắc Giao | 3 chiêu / 2 giai đoạn | 2 | vuc_xoay 32% (720) | không có | 0% / 0% / 0% / 0% |
| Thiên Hàn Vương | 6 chiêu / 3 giai đoạn | 5 | doi_lao 27% (1.037) | không có | 0% / 0% / 0% / 0% |
| U Hùng Vương | 5 chiêu / 3 giai đoạn | 2 | ham_son_trong_chuong 23% (864) | không có | 0% / 0% / 0% / 0% |
| Linh Hư Yêu Vương | 4 chiêu / 3 giai đoạn | 3 | truy_kich 20% (124) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Thanh Xà | 2 chiêu / 1 giai đoạn | 2 | xau_xa 11% (52) | không có | 0% / 0% / 0% / 0% |
| Lang Vương | 3 chiêu / 1 giai đoạn | 3 | lao_toi 15% (1.026) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Thiên Lang Vương | 7 chiêu / 3 giai đoạn | 5 | phe_nguyet 42% (2.886) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Huyết Hải Lão Ma | 4 chiêu / 1 giai đoạn | 3 | doat_menh 15% (1.055) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Huyết Ma Hộ Pháp | 6 chiêu / 3 giai đoạn | 5 | lao_toi 42% (2.886) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Trầm Uyên Lão Giao | 4 chiêu / 1 giai đoạn | 4 | manh_phac 28% (3.359) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Long Huyết Giao Vương | 4 chiêu / 1 giai đoạn | 3 | han_trieu 29% (3.559) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Giao Hoàng | 4 chiêu / 2 giai đoạn | 3 | han_trieu 39% (4.798) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Tử Sa Hạt Vương | 3 chiêu / 1 giai đoạn | 3 | phong_bao 30% (6.492) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Hạt Hoàng Thủ Lăng | 4 chiêu / 2 giai đoạn | 3 | phong_bao 40% (8.729) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Cổ Chiến Khôi Tướng | 3 chiêu / 1 giai đoạn | 3 | pha_quan_kich 26% (9.985) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Đoạn Thiên Chiến Hồn | 4 chiêu / 2 giai đoạn | 4 | doan_thien_nhat_kich 34% (12.835) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Vạn Kiếm Oán Hồn | 4 chiêu / 2 giai đoạn | 3 | kiem_khi_tung_hoanh 26% (9.986) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Ngũ Tổ Tàn Trận | 5 chiêu / 3 giai đoạn | 4 | lien_quan_tran 37% (14.094) | 6 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Tàn Bằng Lão Tổ | 5 chiêu / 2 giai đoạn | 4 | phu_dieu 31% (20.998) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Hổ Hoàng Tàn Hồn | 4 chiêu / 3 giai đoạn | 3 | bach_ho_liet_sat 38% (25.118) | 5,5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Tàn hồn Yêu Hoàng | 5 chiêu / 3 giai đoạn | 4 | hon_ho_hoang 38% (25.452) | 7 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Ngọc Diện Hồ Cơ | 3 chiêu / 1 giai đoạn | 3 | hoa_hinh 43% (817) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Vạn Tướng Hồ Vương | 5 chiêu / 3 giai đoạn | 3 | hoa_hinh 52% (1.165) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Huyền Lân Xà Quân | 3 chiêu / 1 giai đoạn | 2 | xa_siet 19% (352) | không có | 0% / 0% / 0% / 0% |
| Bách Miếu Xà Vương | 4 chiêu / 3 giai đoạn | 2 | xa_siet 25% (568) | không có | 0% / 0% / 0% / 0% |
| Đại Thánh Viên | 3 chiêu / 2 giai đoạn | 3 | manh_phac 19% (1.265) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Thính Pháp Viên Vương | 6 chiêu / 3 giai đoạn | 3 | phuc_ma 53% (3.608) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Bạch Sát Hổ Vương | 6 chiêu / 3 giai đoạn | 3 | phac_sat 42% (2.835) | 5 phút (công x1.5) | 0% / 0% / 0% / 0% |
| Ngư Nhân Thống Lĩnh | 3 chiêu / 2 giai đoạn | 3 | cam_neo 14% (1.757) | không có | 0% / 0% / 0% / 0% |
| Trấn Uyên Giao | 4 chiêu / 2 giai đoạn | 4 | nhat_van 14% (1.757) | không có | 0% / 0% / 0% / 0% |
| Hải Ca Ngư Cơ | 3 chiêu / 2 giai đoạn | 3 | tho_tuc 11% (1.318) | không có | 0% / 0% / 0% / 0% |
| Phúc Hải Giao | 5 chiêu / 2 giai đoạn | 4 | bang_lan 14% (1.757) | không có | 0% / 0% / 0% / 0% |
| Giao Thủ Mộ | 4 chiêu / 2 giai đoạn | 3 | huc_mo 12% (1.464) | không có | 0% / 0% / 0% / 0% |

### 3. Tỉ lệ trúng: bot né hoàn hảo vs bot đứng yên

Bot né: phản xạ 400 ms rồi chạy 150 px/giây (`boss-dodge-bot.ts`, lời hứa công bằng); bot đứng yên ở chỗ XẤU NHẤT của vùng (đối chứng: chiêu phải có ý nghĩa). 4 hạt giống x 30 giây x mọi giai đoạn.

| Trùm | đòn đã đáp (bot né) | trúng bot NÉ (phải 0) | đòn đã đáp (bot đứng yên) | trúng bot ĐỨNG YÊN |
|---|--:|--:|--:|--:|
| Xích Mãng | 57 | 0 | 58 | 58 (100%) |
| Hắc Giao | 46 | 0 | 46 | 46 (100%) |
| Thiên Hàn Vương | 181 | 0 | 181 | 178 (98%) |
| U Hùng Vương | 49 | 0 | 49 | 49 (100%) |
| Linh Hư Yêu Vương | 92 | 0 | 93 | 91 (98%) |
| Thanh Xà | 19 | 0 | 19 | 19 (100%) |
| Lang Vương | 26 | 0 | 27 | 27 (100%) |
| Thiên Lang Vương | 131 | 0 | 130 | 128 (98%) |
| Huyết Hải Lão Ma | 26 | 0 | 26 | 23 (88%) |
| Huyết Ma Hộ Pháp | 144 | 0 | 145 | 136 (94%) |
| Trầm Uyên Lão Giao | 34 | 0 | 34 | 34 (100%) |
| Long Huyết Giao Vương | 29 | 0 | 28 | 28 (100%) |
| Giao Hoàng | 58 | 0 | 56 | 56 (100%) |
| Tử Sa Hạt Vương | 55 | 0 | 54 | 54 (100%) |
| Hạt Hoàng Thủ Lăng | 48 | 0 | 48 | 48 (100%) |
| Cổ Chiến Khôi Tướng | 30 | 0 | 30 | 30 (100%) |
| Đoạn Thiên Chiến Hồn | 60 | 0 | 60 | 59 (98%) |
| Vạn Kiếm Oán Hồn | 58 | 0 | 57 | 57 (100%) |
| Ngũ Tổ Tàn Trận | 180 | 0 | 175 | 174 (99%) |
| Tàn Bằng Lão Tổ | 105 | 0 | 105 | 104 (99%) |
| Hổ Hoàng Tàn Hồn | 67 | 0 | 67 | 67 (100%) |
| Tàn hồn Yêu Hoàng | 117 | 0 | 118 | 113 (96%) |
| Ngọc Diện Hồ Cơ | 27 | 0 | 27 | 27 (100%) |
| Vạn Tướng Hồ Vương | 79 | 0 | 79 | 79 (100%) |
| Huyền Lân Xà Quân | 16 | 0 | 16 | 16 (100%) |
| Bách Miếu Xà Vương | 48 | 0 | 48 | 48 (100%) |
| Đại Thánh Viên | 57 | 0 | 57 | 57 (100%) |
| Thính Pháp Viên Vương | 73 | 0 | 73 | 72 (99%) |
| Bạch Sát Hổ Vương | 75 | 0 | 75 | 75 (100%) |
| Ngư Nhân Thống Lĩnh | 46 | 0 | 46 | 46 (100%) |
| Trấn Uyên Giao | 54 | 0 | 52 | 52 (100%) |
| Hải Ca Ngư Cơ | 62 | 0 | 63 | 63 (100%) |
| Phúc Hải Giao | 48 | 0 | 51 | 51 (100%) |
| Giao Thủ Mộ | 43 | 0 | 43 | 43 (100%) |

### 4. Hồi máu "cắt được" (chiêu `heal`, #1606)

Số lần trùm HỒI được / số lần đội CẮT được, trung bình mỗi trận (mọi trận, thắng hay không), cùng giả định mục 1 (đứng yên đánh thường, không né): đội thật né nên dồn sát thương chậm hơn, số "cắt" ở đây là cận trên. `0 / 0` = trùm chưa kịp vận chiêu hồi trước khi chết (hồi chỉ mở từ giai đoạn hoặc khi khí huyết đã mất đủ lượng sắp hồi).

| Trùm | 1 người | 2 người | 3 người | 4 người |
|---|---|---|---|---|
| U Hùng Vương | 3 / 0 | 3,6 / 0 | 1,4 / 1,1 | 1 / 1 |
| Thiên Lang Vương | 0 / 0 | 0,8 / 0,3 | 0,1 / 0,8 | 0 / 0 |
| Huyết Hải Lão Ma | 0 / 2 | 0 / 1 | 0 / 1 | 0 / 1 |
| Long Huyết Giao Vương | 0,5 / 2,5 | 0 / 2 | 0 / 1 | 0 / 1 |
| Tàn Bằng Lão Tổ | 0 / 1,6 | 0 / 0,3 | 0 / 0 | 0 / 0 |
| Hổ Hoàng Tàn Hồn | 0 / 2 | 0 / 1 | 0 / 1 | 0 / 0 |
| Tàn hồn Yêu Hoàng | 0 / 0 | 0 / 1 | 0 / 1 | 0 / 0,3 |
| Vạn Tướng Hồ Vương | 0 / 0 | 0 / 0 | 0 / 1 | 0 / 0,8 |
| Thính Pháp Viên Vương | 1,1 / 0 | 1,5 / 0,9 | 0 / 1,3 | 0 / 1 |
| Bạch Sát Hổ Vương | 3 / 0 | 3,1 / 0 | 0 / 2,1 | 0 / 2 |

**Không vi phạm bất biến nào** (mọi đòn <= ngưỡng, bot né hoàn hảo không bị trúng, bot đứng yên bị trúng).


## Trùm thế giới: máu nhân `hpMult` (M9.10 #1029, mục 59)

> Phần này sinh từ `server/src/balance/trum-the-gioi.ts` (chạy bộ thực thi trùm thật `fightBossMoves`, máu = `worldBossHpOf`). Hai cận cho cùng một khung giờ: **né hoàn hảo** (không ai chết; thời gian = máu thật / (số người x DPS mỗi người x 0.6)) và **không né** (đứng đánh thường, uống đan, trùm trúng mọi đòn; chết là chết THẬT ở bản đồ thường). Người chơi thật nằm giữa. DPS mỗi người đo từ đội 5 người hạ trùm ở máu gốc (8 trận đạt). Thưởng (`WorldBossReward` là MỘT quỹ chia theo tỉ lệ đóng góp) quy ra phút săn quái tốt nhất cùng bậc cho một người trong đội 10 người (mục tiêu 12-25; bí cảnh 15-20). Mục tiêu: số người tối thiểu hạ được trong thời lượng là 4-8 (cộng đồng nhỏ vẫn hạ được, không một mình), đội 50 người không dưới 3 phút.

| Khung | Trùm (máu thật) | Bản đồ | Giờ / thời lượng | DPS mỗi người | **Người tối thiểu** | Thưởng một người (đội 10): quỹ -> phút săn (tu vi / Linh thạch) | Né hoàn hảo: 5 / 20 / 50 người | Không né: 5 / 20 / 50 người (thắng, thời gian thật, chết) |
|---|---|---|---|--:|--:|---|---|---|
| han_van_trua | Thiên Hàn Vương x42 (5.166.000 máu) | han_van | 12:00 / 30 ph | 502 | **6** | 69.000 + 51.000 -> 17,4 / 16,4 ph | 34,3 ph / 8,6 ph / 3,4 ph | 0%, 5 chết / 0%, 20 chết / 0%, 50 chết |
| am_suong_toi | Hắc Giao x40 (3.000.000 máu) | am_suong | 21:00 / 30 ph | 290 | **6** | 94.000 + 49.000 -> 17,5 / 16,7 ph | 34,4 ph / 8,6 ph / 3,4 ph | 0%, 5 chết / 0%, 20 chết / 0%, 50 chết |

**Không vi phạm mục tiêu nào.**


## Thế cục: thu nhập thưởng tham gia (mục 121 B2)

> Phần này sinh từ `server/src/balance/the-cuc-kinh-te.ts`. Thế cục bắn thưởng CỐ ĐỊNH cho người góp đủ ở **thú triều VÀ bảo vật xuất thế** (thưởng NHƯ nhau: tối đa `KY_NGO_TU_VI_PCT_MAX`% thanh bậc + `KY_NGO_COIN_MAX` Linh thạch, MỘT lần mỗi linh hồn mỗi lượt, KHÔNG chia quỹ). Huyết nguyệt / lễ hội không cho thưởng tham gia. Cột "phút săn" là thu nhập quy ra phút săn quái tốt nhất cùng bậc (căn cứ `bestOptionForRealm`, bọc wrapper đúng tầng nên bậc cao săn quái cùng cảnh giới, KHÔNG ra `mang`); "sự kiện/ngày" = `THE_CUC_SLOTS_PER_DAY` (8) × xác suất khung cho thưởng (50%) × tỉ lệ tham dự (`0.5`) = **2 sự kiện/ngày**. Đổi số thưởng (`KY_NGO_*`) hay giả định (`ASSUME_THE_CUC`) thì chạy lại `npm run can-bang -w server`.


| Bậc | Thưởng/lượt: tu vi | Thưởng/lượt: Linh thạch | Săn tốt nhất | Săn: tu vi/ph | Săn: coin/ph | Thưởng quy ra phút săn: tu vi / coin | Sự kiện/ngày | Thu nhập/ngày: phút săn tương đương | Linh thạch/ngày | % thanh bậc/ngày |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Phàm Nhân | 1 | 20 | tho | 30 | 19 | 0,03 / 1,07 | 2 | 0,1 | 40 | 5% |
| Luyện Khí Tầng 1 | 6 | 20 | lang | 48 | 26 | 0,13 / 0,78 | 2 | 0,3 | 40 | 4,3% |
| Luyện Khí Tầng 2 | 6 | 20 | lang | 51 | 28 | 0,12 / 0,72 | 2 | 0,2 | 40 | 3,9% |
| Luyện Khí Tầng 3 | 7 | 20 | lang | 54 | 29 | 0,13 / 0,68 | 2 | 0,3 | 40 | 4,1% |
| Luyện Khí Tầng 4 | 7 | 20 | lang | 57 | 32 | 0,12 / 0,63 | 2 | 0,2 | 40 | 3,8% |
| Luyện Khí Tầng 5 | 8 | 20 | lang | 59 | 33 | 0,14 / 0,6 | 2 | 0,3 | 40 | 3,9% |
| Luyện Khí Tầng 6 | 9 | 20 | ho | 89 | 53 | 0,1 / 0,37 | 2 | 0,2 | 40 | 4% |
| Luyện Khí Tầng 7 | 10 | 20 | ho | 107 | 67 | 0,09 / 0,3 | 2 | 0,2 | 40 | 4% |
| Luyện Khí Tầng 8 | 11 | 20 | ho | 113 | 72 | 0,1 / 0,28 | 2 | 0,2 | 40 | 4% |
| Luyện Khí Tầng 9 | 12 | 20 | ho | 120 | 78 | 0,1 / 0,26 | 2 | 0,2 | 40 | 4% |
| Trúc Cơ Sơ kỳ | 88 | 20 | ho | 134 | 90 | 0,66 / 0,22 | 2 | 1,3 | 40 | 4% |
| Trúc Cơ Trung kỳ | 101 | 20 | ho | 139 | 93 | 0,73 / 0,21 | 2 | 1,5 | 40 | 4% |
| Trúc Cơ Hậu kỳ | 116 | 20 | ho | 124 | 97 | 0,94 / 0,21 | 2 | 1,9 | 40 | 4% |
| Kim Đan Sơ kỳ | 960 | 20 | thach_quy | 586 | 127 | 1,64 / 0,16 | 2 | 3,3 | 40 | 4% |
| Kim Đan Trung kỳ | 1.104 | 20 | thach_quy | 672 | 146 | 1,64 / 0,14 | 2 | 3,3 | 40 | 4% |
| Kim Đan Hậu kỳ | 1.270 | 20 | thach_quy | 759 | 166 | 1,67 / 0,12 | 2 | 3,3 | 40 | 4% |
| Nguyên Anh Sơ kỳ | 5.760 | 20 | cot_tuong | 3.378 | 417 | 1,71 / 0,05 | 2 | 3,4 | 40 | 4% |
| Nguyên Anh Trung kỳ | 6.624 | 20 | phong_nha | 4.145 | 534 | 1,6 / 0,04 | 2 | 3,2 | 40 | 4% |
| Nguyên Anh Hậu kỳ | 7.618 | 20 | phong_nha | 4.599 | 593 | 1,66 / 0,03 | 2 | 3,3 | 40 | 4% |
| Hóa Thần Sơ kỳ | 34.560 | 20 | hac_phong_lang | 21.825 | 1.207 | 1,58 / 0,02 | 2 | 3,2 | 40 | 4% |
| Hóa Thần Trung kỳ | 39.744 | 20 | hac_phong_lang | 24.324 | 1.346 | 1,63 / 0,01 | 2 | 3,3 | 40 | 4% |
| Hóa Thần Hậu kỳ | 45.706 | 20 | xich_diem_lang | 32.921 | 1.404 | 1,39 / 0,01 | 2 | 2,8 | 40 | 4% |
| Luyện Hư Sơ kỳ | 207.360 | 20 | thuy_thi | 122.665 | 2.484 | 1,69 / 0,01 | 2 | 3,4 | 40 | 4% |
| Luyện Hư Trung kỳ | 238.464 | 20 | hai_u_linh | 146.274 | 3.847 | 1,63 / 0,01 | 2 | 3,3 | 40 | 4% |
| Luyện Hư Hậu kỳ | 274.234 | 20 | hai_u_linh | 162.589 | 4.276 | 1,69 / 0 | 2 | 3,4 | 40 | 4% |
| Hợp Thể Sơ kỳ | 1.244.160 | 20 | me_hat_ve | 743.261 | 8.393 | 1,67 / 0 | 2 | 3,3 | 40 | 4% |
| Hợp Thể Trung kỳ | 1.430.784 | 20 | me_hat_ve | 829.655 | 9.368 | 1,72 / 0 | 2 | 3,4 | 40 | 4% |
| Hợp Thể Hậu kỳ | 1.645.402 | 20 | huyet_vi_hat | 1.259.829 | 8.852 | 1,31 / 0 | 2 | 2,6 | 40 | 4% |
| Đại Thừa Sơ kỳ | 7.464.960 | 20 | thiet_giap_am_binh | 4.279.193 | 13.031 | 1,74 / 0 | 2 | 3,5 | 40 | 4% |
| Đại Thừa Trung kỳ | 8.584.704 | 20 | kiem_linh | 5.195.218 | 29.381 | 1,65 / 0 | 2 | 3,3 | 40 | 4% |
| Đại Thừa Hậu kỳ | 9.872.410 | 20 | kiem_linh | 5.775.175 | 32.661 | 1,71 / 0 | 2 | 3,4 | 40 | 4% |
| Độ Kiếp Sơ kỳ | 44.789.760 | 20 | tan_anh_giao | 25.423.097 | 50.492 | 1,76 / 0 | 2 | 3,5 | 40 | 4% |
| Độ Kiếp Trung kỳ | 51.508.224 | 20 | hao_quang_linh | 32.246.334 | 72.062 | 1,6 / 0 | 2 | 3,2 | 40 | 4% |
| Độ Kiếp Hậu kỳ | 59.234.458 | 20 | hao_quang_linh | 36.014.960 | 80.484 | 1,64 / 0 | 2 | 3,3 | 40 | 4% |

> **Đọc:** thưởng tham gia cố định nên % thanh bậc/ngày (`pctBarPerDay`) gần như không đổi theo bậc (~`4%/ngày` ở attendRate `0.5`; **trần attendRate=1: 4 lượt/ngày = 8% thanh bậc + 80 Linh thạch**). Cột "phút săn tương đương" cho biết thưởng đáng bao nhiêu phút cày quái tốt nhất cùng bậc. Huyết nguyệt / lễ hội KHÔNG cho thưởng tham gia, KHÔNG tính ở đây.


## Chặn đường: tỉ lệ chết khi chọn Chiến (mục 52 / 59, CD6 #1066)

> Phần này sinh từ `server/src/balance/chan-duong.ts`: chạy ĐẤU TRƯỜNG THẬT (`createArena` + `tickWorld`, thưởng `payRewards`) trên `AMBUSH_FOES` thật, nên thêm / sửa bầy là báo cáo đổi theo (chạy lại `npm run can-bang -w server`).
> Người chơi đúng bậc `minStep` của bầy (ca khó nhất bầy có thể gặp), mặc đồ tốt nhất đủ bậc, 8 Hồi Huyết Đan (uống khi khí huyết < 50%), đánh thường vào con gần nhất (tiến sát khi ngoài tầm chém; quái tầm xa lùi khi bị áp sát), KHÔNG né, KHÔNG dùng chiêu (ca khó, như bí cảnh); 8 trận (hạt giống 1..8) mỗi bầy. Thời gian thật = giây mô phỏng / uptime (thường và tinh anh 0.8, kẻ cầm đầu 0.6); hết giờ trận 120 giây thật.
> **Thua = chết thật** (mục 53), nên đây là số quyết định có bật `AMBUSH=on` hay không (mục 59). Hai cách chơi đo trên CÙNG một trận: **tới cùng** (không bao giờ bỏ chạy: cận trên tỉ lệ chết) và **biết bỏ chạy** (bấm khi khí huyết < 25%, vận 1 giây không bất khả xâm phạm rồi thoát, trả giá).

### 1. Tỉ lệ chết theo cảnh giới và mức (trung bình các bầy)

| Cảnh giới | Mức | Số bầy | Thắng (tới cùng) | **Chết (tới cùng)** | Thắng / thoát / **chết** (biết bỏ chạy) | Trận thật | Bầy tệ nhất |
|---|---|--:|--:|--:|---|--:|---|
| Phàm Nhân | thường | 1 | 100% | **0%** | 100% / 0% / **0%** | 7 s | lac_ha_soi_le (chết 0%) |
| Luyện Khí | thường | 4 | 100% | **0%** | 100% / 0% / **0%** | 9 s | lac_ha_soi_bay (chết 0%) |
| Luyện Khí | tinh anh | 2 | 100% | **0%** | 100% / 0% / **0%** | 11 s | lac_ha_soi_tinh_anh (chết 0%) |
| Luyện Khí | kẻ cầm đầu | 1 | 100% | **0%** | 100% / 0% / **0%** | 36 s | lac_ha_thanh_xa_chan_loi (chết 0%) |
| Trúc Cơ | thường | 3 | 100% | **0%** | 100% / 0% / **0%** | 8 s | hac_phong_ho_doi (chết 0%) |
| Trúc Cơ | tinh anh | 2 | 100% | **0%** | 100% / 0% / **0%** | 20 s | hac_phong_ho_tinh_anh (chết 0%) |
| Trúc Cơ | kẻ cầm đầu | 2 | 100% | **0%** | 50% / 50% / **0%** | 26 s | hac_phong_yeu_vuong (chết 0%) |
| Kim Đan | thường | 8 | 100% | **0%** | 100% / 0% / **0%** | 17 s | hac_phong_quy_chan (chết 0%) |
| Kim Đan | tinh anh | 4 | 100% | **0%** | 100% / 0% / **0%** | 17 s | hac_phong_ho_tinh_anh_doi (chết 0%) |
| Kim Đan | kẻ cầm đầu | 2 | 100% | **0%** | 100% / 0% / **0%** | 18 s | am_suong_yeu_vuong (chết 0%) |
| Nguyên Anh | thường | 7 | 100% | **0%** | 100% / 0% / **0%** | 18 s | han_van_lang_le (chết 0%) |
| Nguyên Anh | tinh anh | 2 | 100% | **0%** | 100% / 0% / **0%** | 7 s | han_van_soi_tuyet (chết 0%) |
| Nguyên Anh | kẻ cầm đầu | 2 | 100% | **0%** | 100% / 0% / **0%** | 10 s | han_van_yeu_vuong (chết 0%) |
| Hóa Thần | thường | 10 | 100% | **0%** | 100% / 0% / **0%** | 12 s | lang_hoang_huyet_nguyet_le (chết 0%) |
| Hóa Thần | tinh anh | 4 | 100% | **0%** | 100% / 0% / **0%** | 9 s | lang_hoang_soi_vay (chết 0%) |
| Hóa Thần | kẻ cầm đầu | 4 | 100% | **0%** | 100% / 0% / **0%** | 103 s | lang_hoang_yeu_vuong (chết 0%) |
| Luyện Hư | thường | 2 | 100% | **0%** | 100% / 0% / **0%** | 9 s | trieu_khu_nich_hon_len_thuyen (chết 0%) |
| Luyện Hư | tinh anh | 1 | 100% | **0%** | 100% / 0% / **0%** | 6 s | trieu_khu_soi_canh_nguoi_troi (chết 0%) |
| Luyện Hư | kẻ cầm đầu | 1 | 100% | **0%** | 100% / 0% / **0%** | 60 s | trieu_khu_giao_chan_ben (chết 0%) |
| Hợp Thể | thường | 2 | 100% | **0%** | 100% / 0% / **0%** | 22 s | u_hon_dien_sa_hat_doi (chết 0%) |
| Hợp Thể | tinh anh | 1 | 100% | **0%** | 100% / 0% / **0%** | 5 s | u_hon_dien_ho_bam_phan_do (chết 0%) |
| Hợp Thể | kẻ cầm đầu | 1 | 100% | **0%** | 100% / 0% / **0%** | 47 s | u_hon_dien_lao_ma_cho_chet (chết 0%) |
| Đại Thừa | thường | 2 | 100% | **0%** | 100% / 0% / **0%** | 22 s | kiem_trach_am_binh_tuan_dem (chết 0%) |
| Đại Thừa | tinh anh | 1 | 100% | **0%** | 100% / 0% / **0%** | 3 s | kiem_trach_ho_lac_kiem_mo (chết 0%) |
| Đại Thừa | kẻ cầm đầu | 1 | 100% | **0%** | 100% / 0% / **0%** | 59 s | kiem_trach_ho_phap_duoi_khe (chết 0%) |
| Độ Kiếp | thường | 2 | 100% | **0%** | 100% / 0% / **0%** | 24 s | thien_mon_ha_tan_anh_tuan_dem (chết 0%) |
| Độ Kiếp | tinh anh | 1 | 100% | **0%** | 100% / 0% / **0%** | 2 s | thien_mon_ha_ho_lac_bang (chết 0%) |
| Độ Kiếp | kẻ cầm đầu | 1 | 100% | **0%** | 100% / 0% / **0%** | 62 s | thien_mon_ha_giao_hoang_duoi_cua (chết 0%) |

### 2. Từng bầy (ở bậc `minStep`)

"Thắng / chết / hết giờ" là cách tới cùng; "thắng / thoát / chết" là cách biết bỏ chạy. Thưởng = tu vi (`ambushRewardExp`: phút săn của bậc x mức, CD6b) + Linh thạch (`ambushRewardCoin`: cùng khuôn phút săn, CD6b PR2) MỖI trận thắng; giá bỏ chạy giữa trận = tu vi + Linh thạch khi tu vi đang 50% thanh; "ph" là phút săn quái tương đương của thưởng trừ thời gian đánh.

| Bầy | Bản đồ | Bậc | Mức | Kẻ địch | Thắng / chết / hết giờ | Thắng / thoát / chết | Trận thật | Thưởng thắng | Giá bỏ chạy | Tương đương |
|---|---|--:|---|---|---|---|--:|---|---|--:|
| lac_ha_soi_le | lac_ha | 0 | thường | Hôi Lang x1 | 100% / 0% / 0% | 100% / 0% / 0% | 7 s | 120 + 76 | 20 + 57 | 3,8 ph |
| lac_ha_soi_bay | lac_ha | 1 | thường | Hôi Lang x2 | 100% / 0% / 0% | 100% / 0% / 0% | 7 s | 192 + 104 | 140 + 78 | 3,9 ph |
| lac_ha_soi_dan | lac_ha | 3 | thường | Hôi Lang x3 | 100% / 0% / 0% | 100% / 0% / 0% | 11 s | 216 + 116 | 162 + 87 | 3,9 ph |
| lac_ha_ho_le | lac_ha | 5 | thường | Hắc Hổ x1 | 100% / 0% / 0% | 100% / 0% / 0% | 10 s | 236 + 132 | 177 + 99 | 3,8 ph |
| lac_ha_ho_doi | lac_ha | 8 | thường | Hắc Hổ x2 | 100% / 0% / 0% | 100% / 0% / 0% | 8 s | 452 + 288 | 273 + 216 | 3,9 ph |
| lac_ha_soi_tinh_anh | lac_ha | 6 | tinh anh | Hôi Lang x1 | 100% / 0% / 0% | 100% / 0% / 0% | 12 s | 534 + 318 | 225 + 159 | 5,8 ph |
| lac_ha_soi_tinh_anh_doi | lac_ha | 8 | tinh anh | Hôi Lang x2 | 100% / 0% / 0% | 100% / 0% / 0% | 10 s | 678 + 432 | 273 + 216 | 5,8 ph |
| lac_ha_thanh_xa_chan_loi | lac_ha | 7 | kẻ cầm đầu | Thanh Xà x1 | 100% / 0% / 0% | 100% / 0% / 0% | 36 s | 1.070 + 670 | 248 + 201 | 9,4 ph |
| hac_phong_ho_doi | hac_phong | 10 | thường | Hắc Hổ x2 | 100% / 0% / 0% | 100% / 0% / 0% | 9 s | 536 + 360 | 402 + 270 | 3,8 ph |
| hac_phong_ho_ba | hac_phong | 11 | thường | Hắc Hổ x3 | 100% / 0% / 0% | 100% / 0% / 0% | 8 s | 556 + 372 | 417 + 279 | 3,9 ph |
| hac_phong_quy_chan | hac_phong | 13 | thường | Thạch Quy x1 | 100% / 0% / 0% | 100% / 0% / 0% | 32 s | 2.028 + 1.104 | 1.521 + 828 | 3,5 ph |
| hac_phong_ho_tinh_anh | hac_phong | 11 | tinh anh | Hắc Hổ x1 | 100% / 0% / 0% | 100% / 0% / 0% | 20 s | 834 + 558 | 417 + 279 | 5,7 ph |
| hac_phong_ho_tinh_anh_doi | hac_phong | 14 | tinh anh | Hắc Hổ x2 | 100% / 0% / 0% | 100% / 0% / 0% | 28 s | 3.138 + 1.716 | 1.569 + 858 | 5,5 ph |
| hac_phong_yeu_vuong | hac_phong | 11 | kẻ cầm đầu | Xích Mãng x1 | 100% / 0% / 0% | 0% / 100% / 0% | 28 s | 1.390 + 930 | 417 + 279 | -3,5 ph |
| am_suong_ho_suong | am_suong | 13 | thường | Sương Hồ x1 | 100% / 0% / 0% | 100% / 0% / 0% | 12 s | 2.028 + 1.104 | 1.521 + 828 | 3,8 ph |
| am_suong_quy_le | am_suong | 13 | thường | Thạch Quy x1 | 100% / 0% / 0% | 100% / 0% / 0% | 32 s | 2.028 + 1.104 | 1.521 + 828 | 3,5 ph |
| am_suong_thiem_doc | am_suong | 15 | thường | Độc Thiềm x1 | 100% / 0% / 0% | 100% / 0% / 0% | 15 s | 2.144 + 1.176 | 1.608 + 882 | 3,8 ph |
| am_suong_ho_tinh_anh | am_suong | 14 | tinh anh | Hắc Hổ x2 | 100% / 0% / 0% | 100% / 0% / 0% | 13 s | 3.138 + 1.716 | 1.569 + 858 | 5,8 ph |
| am_suong_yeu_vuong | am_suong | 13 | kẻ cầm đầu | Xích Mãng x1 | 100% / 0% / 0% | 100% / 0% / 0% | 18 s | 5.070 + 2.760 | 1.521 + 828 | 9,7 ph |
| han_van_lang_le | han_van | 16 | thường | Hàn Lang x1 | 100% / 0% / 0% | 100% / 0% / 0% | 8 s | 2.208 + 1.212 | 1.656 + 909 | 3,9 ph |
| han_van_lang_doi | han_van | 18 | thường | Hàn Lang x2 | 100% / 0% / 0% | 100% / 0% / 0% | 9 s | 1.584 + 1.240 | 1.188 + 930 | 3,9 ph |
| han_van_tuong_xuong | han_van | 17 | thường | Cốt Tượng x1 | 100% / 0% / 0% | 100% / 0% / 0% | 29 s | 1.900 + 1.228 | 1.425 + 921 | 3,5 ph |
| han_van_nha_gio | han_van | 16 | thường | Phong Nha x1 | 100% / 0% / 0% | 100% / 0% / 0% | 12 s | 2.208 + 1.212 | 1.656 + 909 | 3,8 ph |
| han_van_soi_tuyet | han_van | 16 | tinh anh | Hôi Lang x3 | 100% / 0% / 0% | 100% / 0% / 0% | 8 s | 3.312 + 1.818 | 1.656 + 909 | 5,9 ph |
| han_van_yeu_vuong | han_van | 16 | kẻ cầm đầu | Xích Mãng x1 | 100% / 0% / 0% | 100% / 0% / 0% | 10 s | 5.520 + 3.030 | 1.656 + 909 | 9,8 ph |
| lang_hoang_huyet_nguyet_le | lang_hoang | 19 | thường | Huyết Nguyệt Lang x1 | 100% / 0% / 0% | 100% / 0% / 0% | 9 s | 1.264 + 1.268 | 948 + 951 | 3,8 ph |
| lang_hoang_da_lang_doi | lang_hoang | 19 | thường | Dã Lang x2 | 100% / 0% / 0% | 100% / 0% / 0% | 9 s | 1.264 + 1.268 | 948 + 951 | 3,8 ph |
| lang_hoang_soi_vay | lang_hoang | 19 | tinh anh | Hôi Lang x3 | 100% / 0% / 0% | 100% / 0% / 0% | 6 s | 1.896 + 1.902 | 948 + 951 | 5,9 ph |
| lang_hoang_yeu_vuong | lang_hoang | 19 | kẻ cầm đầu | Hắc Giao x1 | 100% / 0% / 0% | 100% / 0% / 0% | 103 s | 3.160 + 3.170 | 948 + 951 | 8,3 ph |
| uy_van_cuong_thi_le | uy_van | 19 | thường | Cương Thi x1 | 100% / 0% / 0% | 100% / 0% / 0% | 32 s | 1.264 + 1.268 | 948 + 951 | 3,5 ph |
| uy_van_de_tu_doi | uy_van | 19 | thường | Luyện Huyết Đệ Tử x2 | 100% / 0% / 0% | 100% / 0% / 0% | 10 s | 1.264 + 1.268 | 948 + 951 | 3,8 ph |
| uy_van_ho_te_mau | uy_van | 19 | tinh anh | Hắc Hổ x2 | 100% / 0% / 0% | 100% / 0% / 0% | 6 s | 1.896 + 1.902 | 948 + 951 | 5,9 ph |
| uy_van_yeu_vuong | uy_van | 19 | kẻ cầm đầu | Hắc Giao x1 | 100% / 0% / 0% | 100% / 0% / 0% | 103 s | 3.160 + 3.170 | 948 + 951 | 8,3 ph |
| trieu_khu_nich_hon_len_thuyen | trieu_khu | 22 | thường | Nịch Hồn x1 | 100% / 0% / 0% | 100% / 0% / 0% | 8 s | 588 + 1.292 | 441 + 969 | 3,9 ph |
| trieu_khu_hai_u_linh_don_khach | trieu_khu | 22 | thường | Hải U Linh x1 | 100% / 0% / 0% | 100% / 0% / 0% | 10 s | 588 + 1.292 | 441 + 969 | 3,8 ph |
| trieu_khu_soi_canh_nguoi_troi | trieu_khu | 22 | tinh anh | Hôi Lang x3 | 100% / 0% / 0% | 100% / 0% / 0% | 6 s | 882 + 1.938 | 441 + 969 | 5,9 ph |
| trieu_khu_giao_chan_ben | trieu_khu | 22 | kẻ cầm đầu | Hắc Giao x1 | 100% / 0% / 0% | 100% / 0% / 0% | 60 s | 1.470 + 3.230 | 441 + 969 | 9 ph |
| u_hon_dien_sa_hat_doi | u_hon_dien | 25 | thường | Sa Hạt x2 | 100% / 0% / 0% | 100% / 0% / 0% | 10 s | 592 + 1.308 | 444 + 981 | 3,8 ph |
| u_hon_dien_thiet_giap_gac_mo | u_hon_dien | 25 | thường | Thiết Giáp Hạt x1 | 100% / 0% / 0% | 100% / 0% / 0% | 34 s | 592 + 1.308 | 444 + 981 | 3,4 ph |
| u_hon_dien_ho_bam_phan_do | u_hon_dien | 25 | tinh anh | Hắc Hổ x3 | 100% / 0% / 0% | 100% / 0% / 0% | 5 s | 888 + 1.962 | 444 + 981 | 5,9 ph |
| u_hon_dien_lao_ma_cho_chet | u_hon_dien | 25 | kẻ cầm đầu | Huyết Hải Lão Ma x1 | 100% / 0% / 0% | 100% / 0% / 0% | 47 s | 1.480 + 3.270 | 444 + 981 | 9,2 ph |
| kiem_trach_am_binh_tuan_dem | kiem_trach | 28 | thường | Âm Binh x2 | 100% / 0% / 0% | 100% / 0% / 0% | 10 s | 596 + 1.312 | 447 + 984 | 3,8 ph |
| kiem_trach_thiet_giap_gac_cot | kiem_trach | 28 | thường | Thiết Giáp Âm Binh x1 | 100% / 0% / 0% | 100% / 0% / 0% | 35 s | 596 + 1.312 | 447 + 984 | 3,4 ph |
| kiem_trach_ho_lac_kiem_mo | kiem_trach | 28 | tinh anh | Hắc Hổ x3 | 100% / 0% / 0% | 100% / 0% / 0% | 3 s | 894 + 1.968 | 447 + 984 | 6 ph |
| kiem_trach_ho_phap_duoi_khe | kiem_trach | 28 | kẻ cầm đầu | Huyết Ma Hộ Pháp x1 | 100% / 0% / 0% | 100% / 0% / 0% | 59 s | 1.490 + 3.280 | 447 + 984 | 9 ph |
| thien_mon_ha_tan_anh_tuan_dem | thien_mon_ha | 31 | thường | Tàn Ảnh Âm Binh x2 | 100% / 0% / 0% | 100% / 0% / 0% | 11 s | 596 + 1.320 | 447 + 990 | 3,8 ph |
| thien_mon_ha_xich_gac_bac | thien_mon_ha | 31 | thường | Xích Ảnh Thủ x1 | 100% / 0% / 0% | 100% / 0% / 0% | 37 s | 596 + 1.320 | 447 + 990 | 3,4 ph |
| thien_mon_ha_ho_lac_bang | thien_mon_ha | 31 | tinh anh | Hắc Hổ x3 | 100% / 0% / 0% | 100% / 0% / 0% | 2 s | 894 + 1.980 | 447 + 990 | 6 ph |
| thien_mon_ha_giao_hoang_duoi_cua | thien_mon_ha | 31 | kẻ cầm đầu | Giao Hoàng x1 | 100% / 0% / 0% | 100% / 0% / 0% | 62 s | 1.490 + 3.300 | 447 + 990 | 8,9 ph |
| ho_lam_hai_ngan_ho_doi | ho_lam_hai | 10 | thường | Ngân Hồ x2 | 100% / 0% / 0% | 100% / 0% / 0% | 6 s | 536 + 360 | 402 + 270 | 3,9 ph |
| ho_lam_hai_huyen_ho_le | ho_lam_hai | 13 | thường | Huyễn Hồ x1 | 100% / 0% / 0% | 100% / 0% / 0% | 10 s | 2.028 + 1.104 | 1.521 + 828 | 3,8 ph |
| ho_lam_hai_nhi_vi_chan_loi | ho_lam_hai | 12 | tinh anh | Nhị Vĩ Linh Hồ x1 | 100% / 0% / 0% | 100% / 0% / 0% | 20 s | 744 + 582 | 372 + 291 | 5,7 ph |
| ho_lam_hai_ngan_ho_dan | ho_lam_hai | 13 | tinh anh | Ngân Hồ x2 | 100% / 0% / 0% | 100% / 0% / 0% | 14 s | 3.042 + 1.656 | 1.521 + 828 | 5,8 ph |
| ho_lam_hai_yeu_vuong | ho_lam_hai | 12 | kẻ cầm đầu | Xích Mãng x1 | 100% / 0% / 0% | 100% / 0% / 0% | 24 s | 1.240 + 970 | 372 + 291 | 9,6 ph |
| ma_xa_hoang_thanh_lan_doi | ma_xa_hoang | 13 | thường | Thanh Lân Mãng x2 | 100% / 0% / 0% | 100% / 0% / 0% | 9 s | 2.028 + 1.104 | 1.521 + 828 | 3,9 ph |
| ma_xa_hoang_mang_va_xa_phun_suong | ma_xa_hoang | 14 | thường | Thanh Lân Mãng x1, Thanh Lân Xà x1 | 100% / 0% / 0% | 100% / 0% / 0% | 19 s | 2.092 + 1.144 | 1.569 + 858 | 3,7 ph |
| ma_xa_hoang_mieu_xa_va_bich_lan | ma_xa_hoang | 14 | thường | Miếu Xà x1, Bích Lân Xà x1 | 100% / 0% / 0% | 100% / 0% / 0% | 8 s | 2.092 + 1.144 | 1.569 + 858 | 3,9 ph |
| ma_xa_hoang_ho_bo_chay_hang_ran | ma_xa_hoang | 13 | tinh anh | Hắc Hổ x2 | 100% / 0% / 0% | 100% / 0% / 0% | 15 s | 3.042 + 1.656 | 1.521 + 828 | 5,8 ph |
| ma_xa_hoang_yeu_vuong | ma_xa_hoang | 13 | kẻ cầm đầu | Xích Mãng x1 | 100% / 0% / 0% | 100% / 0% / 0% | 18 s | 5.070 + 2.760 | 1.521 + 828 | 9,7 ph |
| liet_ho_hoang_ho_au_doi | liet_ho_hoang | 19 | thường | Hổ Ấu x2 | 100% / 0% / 0% | 100% / 0% / 0% | 9 s | 1.264 + 1.268 | 948 + 951 | 3,8 ph |
| liet_ho_hoang_ban_van_le | liet_ho_hoang | 19 | thường | Ban Văn Hổ x1 | 100% / 0% / 0% | 100% / 0% / 0% | 8 s | 1.264 + 1.268 | 948 + 951 | 3,9 ph |
| liet_ho_hoang_kim_trao_chan_loi | liet_ho_hoang | 19 | thường | Kim Trảo Hổ x1 | 100% / 0% / 0% | 100% / 0% / 0% | 12 s | 1.264 + 1.268 | 948 + 951 | 3,8 ph |
| liet_ho_hoang_hac_ho_thua_ngoi | liet_ho_hoang | 19 | tinh anh | Hắc Hổ x3 | 100% / 0% / 0% | 100% / 0% / 0% | 11 s | 1.896 + 1.902 | 948 + 951 | 5,8 ph |
| liet_ho_hoang_yeu_vuong | liet_ho_hoang | 19 | kẻ cầm đầu | Hắc Giao x1 | 100% / 0% / 0% | 100% / 0% / 0% | 103 s | 3.160 + 3.170 | 948 + 951 | 8,3 ph |
| linh_vien_son_da_vien_doi | linh_vien_son | 19 | thường | Dã Viên x2 | 100% / 0% / 0% | 100% / 0% / 0% | 9 s | 1.264 + 1.268 | 948 + 951 | 3,9 ph |
| linh_vien_son_linh_vien_le | linh_vien_son | 19 | thường | Linh Viên x1 | 100% / 0% / 0% | 100% / 0% / 0% | 11 s | 1.264 + 1.268 | 948 + 951 | 3,8 ph |
| linh_vien_son_thong_ty_chan_loi | linh_vien_son | 19 | thường | Thông Tý Viên x1 | 100% / 0% / 0% | 100% / 0% / 0% | 12 s | 1.264 + 1.268 | 948 + 951 | 3,8 ph |
| linh_vien_son_ba_hac_ho | linh_vien_son | 19 | tinh anh | Hắc Hổ x3 | 100% / 0% / 0% | 100% / 0% / 0% | 11 s | 1.896 + 1.902 | 948 + 951 | 5,8 ph |
| linh_vien_son_yeu_vuong | linh_vien_son | 19 | kẻ cầm đầu | Hắc Giao x1 | 100% / 0% / 0% | 100% / 0% / 0% | 103 s | 3.160 + 3.170 | 948 + 951 | 8,3 ph |
| u_hung_linh_au_doi | u_hung_linh | 16 | thường | Hùng Ấu x2 | 100% / 0% / 0% | 100% / 0% / 0% | 19 s | 2.208 + 1.212 | 1.656 + 909 | 3,7 ph |
| u_hung_linh_hac_le | u_hung_linh | 16 | thường | Hắc Hùng x1 | 100% / 0% / 0% | 100% / 0% / 0% | 22 s | 2.208 + 1.212 | 1.656 + 909 | 3,6 ph |
| u_hung_linh_thiet_bi_le | u_hung_linh | 17 | thường | Thiết Bì Hùng x1 | 100% / 0% / 0% | 100% / 0% / 0% | 27 s | 1.900 + 1.228 | 1.425 + 921 | 3,5 ph |
| u_hung_linh_lang_bia | u_hung_linh | 16 | tinh anh | Hôi Lang x3 | 100% / 0% / 0% | 100% / 0% / 0% | 7 s | 3.312 + 1.818 | 1.656 + 909 | 5,9 ph |
| u_hung_linh_mang_hang | u_hung_linh | 16 | kẻ cầm đầu | Xích Mãng x1 | 100% / 0% / 0% | 100% / 0% / 0% | 10 s | 5.520 + 3.030 | 1.656 + 909 | 9,8 ph |

### 3. Tu vi / phút so với săn quái

Khoảng giữa hai lần bị chặn ước tính 14,7 phút (hồi tối thiểu 8 phút + quãng đi bộ tới lần tung trúng kế, 50% thời gian đi bộ). Tu vi / phút tăng thêm so với chỉ săn quái, trộn theo `AMBUSH_TIER_WEIGHTS` (thường 70 / tinh anh 25 / kẻ cầm đầu 5): **30%** (mục tiêu 20%-40%, không hơn bí cảnh). Chưa tính đồ rơi và sách chiêu (chưa có: `AMBUSH_LOOT`).

Theo từng cảnh giới (thưởng và giá tính bằng phút săn của bậc, nên các hàng gần nhau; lệch nhiều là do bầy / tỉ lệ thắng của cảnh giới đó):

| Cảnh giới | Thường | Tinh anh | Kẻ cầm đầu | **Trộn** |
|---|--:|--:|--:|--:|
| Phàm Nhân | 26% | - | - | **26%** |
| Luyện Khí | 26% | 39% | 62% | **31%** |
| Trúc Cơ | 26% | 38% | 20% | **29%** |
| Kim Đan | 25% | 38% | 65% | **30%** |
| Nguyên Anh | 25% | 40% | 66% | **30%** |
| Hóa Thần | 25% | 39% | 50% | **30%** |
| Luyện Hư | 26% | 40% | 57% | **31%** |
| Hợp Thể | 24% | 40% | 59% | **30%** |
| Đại Thừa | 24% | 40% | 57% | **30%** |
| Độ Kiếp | 24% | 40% | 57% | **30%** |

Giá bỏ chạy bằng tu vi: 2 phút (hộp thoại) / 3 phút (giữa trận); thưởng tu vi thắng: thường 4 phút / tinh anh 6 phút / kẻ cầm đầu 10 phút (phút săn của bậc người chơi; bảng tu vi / phút săn `AMBUSH_HUNT_EXP_PER_MIN` sinh từ mô phỏng). Giá bị kẹp bởi tu vi đang có trong thanh (không bao giờ rớt cảnh giới).

### 4. Độ nhạy theo giả định (Hồi Huyết Đan, đồ)

Bảng 1-3 đo ở giả định CHUẨN (8 đan + đồ tốt nhất đủ bậc). Người chơi thật thường mang ít đan hơn hoặc chưa lên đồ, nên bảng này đo lại CÙNG 74 bầy (ở bậc `minStep`, mỗi bầy 48 trận, hạt giống 1..48: ít nhiễu hơn bảng 1-3 vốn 8 trận) với từng tổ hợp số đan x có đồ hay không. "Chết / lần" là tỉ lệ chết MỖI lần bị chặn, trộn theo `AMBUSH_TIER_WEIGHTS` (thường 70 / tinh anh 25 / kẻ cầm đầu 5); "chết >= 1 lần / ngày" là xác suất chết ít nhất một lần trong 12 lần chặn (mức tối đa mỗi ngày, các lần độc lập: 1 - (1 - p)^12), tới cùng / biết bỏ chạy. Cách "tới cùng" là cận TRÊN của tỉ lệ chết; cách "biết bỏ chạy" của mô hình bấm Bỏ chạy ĐÚNG lúc khí huyết < 25% rồi sống qua giây vận nên là cận DƯỚI (người chơi thật nằm giữa: bấm trễ hoặc không bấm); cái giá của cận dưới là cột "Thoát / lần" (mỗi lần thoát trả tu vi hoặc Linh thạch). Thua = chết thật nên con số "chết >= 1 lần / ngày" đáng chú ý hơn tỉ lệ từng lần.

| Đồ | Hồi Huyết Đan | Chết / lần (tới cùng) | Chết / lần (biết bỏ chạy) | Thoát / lần (biết bỏ chạy) | Chết >= 1 lần / ngày (tới cùng / biết bỏ chạy) | Bầy thắng dưới mục tiêu | Bầy chết nhiều nhất (tới cùng) |
|---|--:|--:|--:|--:|---|--:|---|
| đồ tốt nhất đủ bậc | 8 (chuẩn) | 0% | 0% | 0,4% | 0% / 0% | 0 / 74 | lac_ha_soi_le (chết 0%) |
| đồ tốt nhất đủ bậc | 2 (thận trọng) | 0% | 0% | 0,4% | 0% / 0% | 0 / 74 | lac_ha_soi_le (chết 0%) |
| đồ tốt nhất đủ bậc | 0 | 9,3% | 0% | 16,6% | 69% / 0% | 12 / 74 | hac_phong_yeu_vuong (chết 100%) |
| KHÔNG đồ | 8 | 6,6% | 0,1% | 19,6% | 56% / 1% | 10 / 74 | hac_phong_yeu_vuong (chết 100%) |
| KHÔNG đồ | 2 | 6,6% | 0,1% | 20,9% | 56% / 1% | 10 / 74 | hac_phong_yeu_vuong (chết 100%) |
| KHÔNG đồ | 0 | 42,8% | 4,6% | 60,6% | 100% / 43% | 37 / 74 | lac_ha_thanh_xa_chan_loi (chết 100%) |

Giả định thận trọng (2 đan + đồ đúng bậc) LÀ chuẩn để quyết bật `AMBUSH` (A chốt 22/11): **không bầy nào vi phạm** (chết <= 5%, thắng >= mục tiêu của mức).

**Không vi phạm bất biến nào** (mọi bầy thắng >= 90% thường / 80% tinh anh / 60% kẻ cầm đầu, giá bỏ chạy và thời gian trận xem cảnh báo bên dưới).

Cảnh báo (không chặn):

- bầy lac_ha_soi_le: trận 7 giây (khung 30-70 giây)
- bầy lac_ha_soi_bay: trận 7 giây (khung 30-70 giây)
- bầy lac_ha_soi_dan: trận 11 giây (khung 30-70 giây)
- bầy lac_ha_ho_le: trận 10 giây (khung 30-70 giây)
- bầy lac_ha_ho_doi: trận 8 giây (khung 30-70 giây)
- bầy lac_ha_soi_tinh_anh: trận 12 giây (khung 30-70 giây)
- bầy lac_ha_soi_tinh_anh_doi: trận 10 giây (khung 30-70 giây)
- bầy hac_phong_ho_doi: trận 9 giây (khung 30-70 giây)
- bầy hac_phong_ho_ba: trận 8 giây (khung 30-70 giây)
- bầy hac_phong_ho_tinh_anh: trận 20 giây (khung 30-70 giây)
- bầy hac_phong_ho_tinh_anh_doi: trận 28 giây (khung 30-70 giây)
- bầy hac_phong_yeu_vuong: trận 28 giây (khung 30-70 giây)
- bầy am_suong_ho_suong: trận 12 giây (khung 30-70 giây)
- bầy am_suong_thiem_doc: trận 15 giây (khung 30-70 giây)
- bầy am_suong_ho_tinh_anh: trận 13 giây (khung 30-70 giây)
- bầy am_suong_yeu_vuong: trận 18 giây (khung 30-70 giây)
- bầy han_van_lang_le: trận 8 giây (khung 30-70 giây)
- bầy han_van_lang_doi: trận 9 giây (khung 30-70 giây)
- bầy han_van_tuong_xuong: trận 29 giây (khung 30-70 giây)
- bầy han_van_nha_gio: trận 12 giây (khung 30-70 giây)
- bầy han_van_soi_tuyet: trận 8 giây (khung 30-70 giây)
- bầy han_van_yeu_vuong: trận 10 giây (khung 30-70 giây)
- bầy lang_hoang_huyet_nguyet_le: trận 9 giây (khung 30-70 giây)
- bầy lang_hoang_da_lang_doi: trận 9 giây (khung 30-70 giây)
- bầy lang_hoang_soi_vay: trận 6 giây (khung 30-70 giây)
- bầy lang_hoang_yeu_vuong: trận 103 giây (khung 30-70 giây)
- bầy uy_van_de_tu_doi: trận 10 giây (khung 30-70 giây)
- bầy uy_van_ho_te_mau: trận 6 giây (khung 30-70 giây)
- bầy uy_van_yeu_vuong: trận 103 giây (khung 30-70 giây)
- bầy trieu_khu_nich_hon_len_thuyen: trận 8 giây (khung 30-70 giây)
- bầy trieu_khu_hai_u_linh_don_khach: trận 10 giây (khung 30-70 giây)
- bầy trieu_khu_soi_canh_nguoi_troi: trận 6 giây (khung 30-70 giây)
- bầy u_hon_dien_sa_hat_doi: trận 10 giây (khung 30-70 giây)
- bầy u_hon_dien_ho_bam_phan_do: trận 5 giây (khung 30-70 giây)
- bầy kiem_trach_am_binh_tuan_dem: trận 10 giây (khung 30-70 giây)
- bầy kiem_trach_ho_lac_kiem_mo: trận 3 giây (khung 30-70 giây)
- bầy thien_mon_ha_tan_anh_tuan_dem: trận 11 giây (khung 30-70 giây)
- bầy thien_mon_ha_ho_lac_bang: trận 2 giây (khung 30-70 giây)
- bầy ho_lam_hai_ngan_ho_doi: trận 6 giây (khung 30-70 giây)
- bầy ho_lam_hai_huyen_ho_le: trận 10 giây (khung 30-70 giây)
- bầy ho_lam_hai_nhi_vi_chan_loi: trận 20 giây (khung 30-70 giây)
- bầy ho_lam_hai_ngan_ho_dan: trận 14 giây (khung 30-70 giây)
- bầy ho_lam_hai_yeu_vuong: trận 24 giây (khung 30-70 giây)
- bầy ma_xa_hoang_thanh_lan_doi: trận 9 giây (khung 30-70 giây)
- bầy ma_xa_hoang_mang_va_xa_phun_suong: trận 19 giây (khung 30-70 giây)
- bầy ma_xa_hoang_mieu_xa_va_bich_lan: trận 8 giây (khung 30-70 giây)
- bầy ma_xa_hoang_ho_bo_chay_hang_ran: trận 15 giây (khung 30-70 giây)
- bầy ma_xa_hoang_yeu_vuong: trận 18 giây (khung 30-70 giây)
- bầy liet_ho_hoang_ho_au_doi: trận 9 giây (khung 30-70 giây)
- bầy liet_ho_hoang_ban_van_le: trận 8 giây (khung 30-70 giây)
- bầy liet_ho_hoang_kim_trao_chan_loi: trận 12 giây (khung 30-70 giây)
- bầy liet_ho_hoang_hac_ho_thua_ngoi: trận 11 giây (khung 30-70 giây)
- bầy liet_ho_hoang_yeu_vuong: trận 103 giây (khung 30-70 giây)
- bầy linh_vien_son_da_vien_doi: trận 9 giây (khung 30-70 giây)
- bầy linh_vien_son_linh_vien_le: trận 11 giây (khung 30-70 giây)
- bầy linh_vien_son_thong_ty_chan_loi: trận 12 giây (khung 30-70 giây)
- bầy linh_vien_son_ba_hac_ho: trận 11 giây (khung 30-70 giây)
- bầy linh_vien_son_yeu_vuong: trận 103 giây (khung 30-70 giây)
- bầy u_hung_linh_au_doi: trận 19 giây (khung 30-70 giây)
- bầy u_hung_linh_hac_le: trận 22 giây (khung 30-70 giây)
- bầy u_hung_linh_thiet_bi_le: trận 27 giây (khung 30-70 giây)
- bầy u_hung_linh_lang_bia: trận 7 giây (khung 30-70 giây)
- bầy u_hung_linh_mang_hang: trận 10 giây (khung 30-70 giây)


## Cân bằng chiêu thức, ngũ hành và trạng thái (M7, #510)

> Dựa trên `shared/src/skills.ts` (18 chiêu: 12 đợt 1 + 6 chiêu Nguyên Anh đợt 2, #654) và `server/src/systems/status-rules.ts`. Mọi chiêu thức được mô phỏng theo chu kỳ thi triển đều đặn theo hồi chiêu, kết hợp đan xen Kiếm chém thường (`SKILLS.slash`).

### 1. Bảng 18 chiêu thức và tỉ lệ tăng DPS
| Chiêu | Hệ | Hồi chiêu | Linh lực | Mult | Hiệu ứng trạng thái | DPS đơn (bình thường) | DPS đơn (khắc hệ 1,3×) | DPS đơn (bị khắc 0,8×) |
|---|---|---:|---:|---:|---|---:|---:|---:|
| **Hỏa Vân Kiếm** | hoa | 3.0s | 26 | 1.6× | burn (12%, 3.0s, 40%) | 1.11× | 1.18× | 1.06× |
| **Bôn Thạch Quyền** | tho | 3.5s | 26 | 1.9× | – | 1.10× | 1.17× | 1.06× |
| **Ưng Trảo** | kim | 2.5s | 19 | 1.3× | bleed (15%, 3.0s, 40%) | 1.08× | 1.15× | 1.03× |
| **Trọng Nhạc Trảm** | tho | 3.0s | 26 | 1.6× | bleed (12%, 3.0s, 30%) | 1.10× | 1.17× | 1.06× |
| **Huyền Băng Chỉ** | bang | 2.5s | 23 | 1.5× | – | 1.08× | 1.15× | 1.03× |
| **Kim Chung Tráo** | kim | 9.0s | 38 | – | shield (20%, 5.3s, 100%) | 0.96× | 0.96× | 0.96× |
| **Hồi Xuân** | thuy | 8.0s | 57 | – | regen (6%, 4.0s, 100%) | 0.95× | 0.95× | 0.95× |
| **Phiêu Phong Bộ** | phong | 3.0s | 16 | – | – | 0.87× | 0.87× | 0.87× |
| **Thanh Tùng Phi Châm** | moc | 3.0s | 32 | 1.5× | poison (20%, 3.0s, 60%) | 1.14× | 1.22× | 1.08× |
| **Lạc Tuyết Phân Phi (5 tia)** | bang | 3.5s | 32 | 0.7×5 | chill (30%, 3.0s, 50%) | 1.29× | 1.41× | 1.21× |
| **Cửu Cung Khốn Sát** | tho | 7.0s | 45 | 1.4× | stun (0%, 1.1s, 70%), sunder (10%, 3.0s, 50%) | 1.04× | 1.07× | 1.03× |
| **Mê Tung Bộ** | phong | 8.0s | 32 | – | haste (35%, 3.0s, 100%) | 0.95× | 0.95× | 0.95× |
| **Hàn Quang Tiễn** | bang | 3.0s | 35 | 2.4× | chill (30%, 3.0s, 55%) | 1.19× | 1.28× | 1.12× |
| **Bạch Kim Trảo** | kim | 3.2s | 38 | 2.2× | bleed (18%, 4.5s, 55%) | 1.24× | 1.35× | 1.16× |
| **Vân Thạch Trận** | tho | 7.0s | 51 | 2.0× | stun (0%, 1.1s, 70%), sunder (12%, 3.0s, 55%) | 1.09× | 1.12× | 1.06× |
| **Băng Hoa Loạn (5 tia)** | bang | 3.8s | 42 | 0.8×5 | chill (30%, 3.0s, 50%) | 1.34× | 1.48× | 1.25× |
| **Liệt Hỏa Kiếm** | hoa | 3.5s | 45 | 2.6× | burn (20%, 4.5s, 60%) | 1.31× | 1.43× | 1.22× |
| **Vân Hành Bộ** | phong | 8.0s | 38 | – | haste (40%, 3.0s, 100%) | 0.95× | 0.95× | 0.95× |
| *Lạc Tuyết Phân Phi (1 tia xa)* | bang | 3.5s | 32 | 0.7× | tê cóng | 0.97× | 0.99× | 0.95× |

### 2. Vòng chiêu mẫu theo cảnh giới (Build Rotation)
| Cảnh giới | Số ô chiêu | Chiêu trang bị | Sức mạnh tổng (vô sắc) | Sức mạnh tổng (khắc hệ) | Tiêu hao linh lực | Duy trì giao tranh |
|---|---:|---|---:|---:|---:|---:|
| Luyện Khí | 1 | Hỏa Vân Kiếm | 1.11× | 1.18× | 8.7 MP/s | Vô hạn |
| Trúc Cơ | 2 | Hỏa Vân + Trọng Nhạc | 1.21× | 1.29× | 17.3 MP/s | 39s |
| Kim Đan | 3 | Hỏa Vân + Cửu Cung + Huyền Băng | 1.24× | 1.31× | 24.3 MP/s | 21s |

### 3. Đánh giá tiêu chuẩn mục 10
- **Trần sức mạnh chiêu**: Chiêu mạnh nhất đạt tối đa **1.48×** (kể cả chiêu quạt Lạc Tuyết Phân Phi 5 tia sát người khi khắc hệ, ngưỡng an toàn < **2,0×**).
- **Sức mạnh chuỗi chiêu khi khắc hệ đúng**: Đạt **1.31×** (nằm đúng trong dải mục tiêu **1,3 – 1,65×**).
- **Kinh tế linh lực**: Duy trì **> 21 giây** trước khi cần nghỉ, vượt xa thời lượng trận đấu thông thường (6-15 giây).


## DPS thật của mọi chiêu học được (CT10, #1055)

> Chạy trong `World` thật (`cast` + `tickWorld`: bẫy / vùng / tượng / đạn bay / chiêu vận đúng như máy chủ), 30 giây mỗi lần đo, người chơi đúng cảnh giới yêu cầu của chiêu, linh lực hồi 20/giây, bù nhìn "lang" đứng yên cách 40 px (một, hoặc ba dàn hàng ngang cách 40 px). **Tỉ lệ** = sát thương bù nhìn mất khi luân phiên chiêu so với CHỈ chém thường cùng bố trí (chiêu thủ / hồi / tăng ích ~1 hoặc thấp hơn vì mất lượt chém). Số có hạt giống, ổn định. Mã: `server/src/balance/skills-dps.ts`.

### Luyện Khí (23 chiêu)
| Chiêu | Hệ | Hình | Vai | Hồi chiêu | Linh lực / giây | Tỉ lệ (1 mục tiêu) | Tỉ lệ (3 mục tiêu) |
|---|---|---|---|---:|---:|---:|---:|
| **Hỏa Vân Kiếm** | hoa | cone | sát thương | 3.0s | 0.027 | 1.31× | 1.21× |
| **Bôn Thạch Quyền** | tho | cone | sát thương | 3.5s | 0.023 | 1.28× | 1.21× |
| **Ưng Trảo** | kim | cone | sát thương | 2.5s | 0.024 | 1.28× | 1.24× |
| **Trọng Nhạc Trảm** | tho | cone | sát thương | 3.0s | 0.027 | 1.30× | 1.20× |
| **Huyền Băng Chỉ** | bang | line | sát thương | 2.5s | 0.028 | 1.29× | 1.06× |
| **Kim Chung Tráo** | kim | self | thủ | 9.0s | 0.013 | 1.07× | 1.00× |
| **Hồi Xuân** | thuy | self | hồi | 8.0s | 0.022 | 1.07× | 1.00× |
| **Phiêu Phong Bộ** | phong | dash | thủ | 3.0s | 0.017 | 1.07× | 1.00× |
| **Kim Thoa Xuyên Tâm** | kim | bolt | sát thương | 3.0s | 0.020 | 1.21× | 1.07× |
| **Thiết Sa Chưởng** | tho | cone | sát thương | 3.0s | 0.020 | 1.31× | 1.21× |
| **Hủ Thủy Kình** | thuy | cone | sát thương | 3.0s | 0.020 | 1.30× | 1.22× |
| **Triền Xà Tỏa Hầu** | moc | cone | sát thương | 3.0s | 0.020 | 1.21× | 1.13× |
| **Liệt Diễm Chưởng** | hoa | cone | sát thương | 3.0s | 0.020 | 1.32× | 1.25× |
| **Xích Viêm** | hoa | cone | sát thương | 3.0s | 0.020 | 1.28× | 1.19× |
| **Chúc Ảnh Dao Hồng** | hoa | cone | khống chế | 4.0s | 0.018 | 1.21× | 1.12× |
| **Hỏa Dược Nổ** | hoa | cone | sát thương | 3.0s | 0.017 | 1.22× | 1.16× |
| **Quỷ Hỏa Phệ Hồn** | hoa | cone | sát thương | 3.0s | 0.020 | 1.26× | 1.20× |
| **Huyết Ảnh Xuyên Tâm** | none | line | sát thương | 3.0s | 0.020 | 1.32× | 1.07× |
| **Thực Hồn Nhất Chỉ** | am | cone | sát thương | 3.0s | 0.020 | 1.26× | 1.19× |
| **Quỷ Ảnh Mê Tung** | phong | self | thủ | 3.0s | 0.020 | 1.07× | 1.00× |
| **Âm Hàn Quyết** | bang | self | thủ | 7.0s | 0.011 | 1.07× | 1.00× |
| **Ngự Phong Quyết** | phong | self | tăng ích | 6.0s | 0.012 | 1.07× | 1.00× |
| **Phong Nguyệt Quyết** | phong | self | hồi | 7.0s | 0.011 | 1.07× | 1.00× |

Chiêu gây sát thương: trung vị **1.28×**, cao nhất **1.32×** (1 mục tiêu).

### Trúc Cơ (27 chiêu)
| Chiêu | Hệ | Hình | Vai | Hồi chiêu | Linh lực / giây | Tỉ lệ (1 mục tiêu) | Tỉ lệ (3 mục tiêu) |
|---|---|---|---|---:|---:|---:|---:|
| **Thanh Tùng Phi Châm** | moc | line | sát thương | 3.0s | 0.033 | 1.31× | 1.07× |
| **Lạc Tuyết Phân Phi** | bang | fan | khống chế | 3.5s | 0.029 | 1.27× | 1.14× |
| **Cửu Cung Khốn Sát** | tho | ground | khống chế | 7.0s | 0.020 | 1.17× | 1.10× |
| **Mê Tung Bộ** | phong | self | thủ | 8.0s | 0.013 | 1.07× | 1.00× |
| **Thanh Vân Kiếm Khí** | kim | line | sát thương | 3.0s | 0.023 | 1.33× | 1.08× |
| **Bàn Thạch Hộ Thể** | tho | self | thủ | 9.0s | 0.013 | 1.07× | 1.00× |
| **Thực Giáp Phi Tán** | kim | cone | sát thương | 3.5s | 0.029 | 1.26× | 1.26× |
| **Hắc Sa Chưởng** | moc | cone | sát thương | 3.0s | 0.023 | 1.29× | 1.21× |
| **Âm Thi Độc Chưởng** | thuy | cone | sát thương | 3.0s | 0.023 | 1.34× | 1.26× |
| **Thiềm Tô Liệu Thương** | moc | self | hồi | 5.0s | 0.014 | 1.07× | 1.00× |
| **Mê Hồn Hương** | moc | cone | khống chế | 5.0s | 0.020 | 1.20× | 1.14× |
| **Thái Hoa Bổ Nguyên** | thuy | self | hồi | 7.0s | 0.014 | 1.07× | 1.00× |
| **Ma Trảo Phệ Huyết** | hoa | cone | sát thương | 3.0s | 0.033 | 1.31× | 1.22× |
| **Hàn Băng Nhất Chưởng** | bang | cone | khống chế | 3.0s | 0.023 | 1.27× | 1.18× |
| **Minh Ảnh Phúc Chưởng** | am | cone | khống chế | 3.0s | 0.023 | 1.27× | 1.18× |
| **Sư Tử Hống** | none | cone | khống chế | 4.5s | 0.018 | 1.17× | 1.11× |
| **Cầm Long Khấu** | none | cone | khống chế | 5.0s | 0.016 | 1.20× | 1.14× |
| **Lôi Hỏa Chưởng** | loi | cone | sát thương | 3.0s | 0.020 | 1.33× | 1.23× |
| **Tịch Dạ Phân Ảnh** | am | fan | sát thương | 3.0s | 0.033 | 1.22× | 1.14× |
| **Hàn Giao Tiễn** | bang | bolt | khống chế | 3.0s | 0.020 | 1.23× | 1.08× |
| **Lôi Âm** | loi | ground | sát thương | 5.0s | 0.012 | 1.23× | 1.13× |
| **Hàn Tiêm Phục** | bang | trap | khống chế | 6.0s | 0.017 | 1.23× | 1.16× |
| **Phong Lâm Phục** | phong | trap | sát thương | 8.0s | 0.013 | 1.17× | 1.13× |
| **Độc Đằng Phục** | moc | trap | sát thương | 8.0s | 0.013 | 1.23× | 1.16× |
| **Băng Cơ Hộ Thể** | bang | self | thủ | 7.0s | 0.023 | 1.07× | 1.00× |
| **Hàn Phách Tỏa Âm** | bang | cone | khống chế | 3.0s | 0.033 | 1.25× | 1.16× |
| **Hàn Tỏa Câu Hồn** | bang | cone | khống chế | 4.5s | 0.024 | 1.18× | 1.12× |

Chiêu gây sát thương: trung vị **1.25×**, cao nhất **1.34×** (1 mục tiêu).

### Kim Đan (22 chiêu)
| Chiêu | Hệ | Hình | Vai | Hồi chiêu | Linh lực / giây | Tỉ lệ (1 mục tiêu) | Tỉ lệ (3 mục tiêu) |
|---|---|---|---|---:|---:|---:|---:|
| **Thu Thủy Kiếm Ảnh** | kim | cone | sát thương | 5.0s | 0.020 | 1.26× | 1.14× |
| **Liệt Địa Nhất Quyền** | tho | ground | sát thương | 5.0s | 0.020 | 1.14× | 1.12× |
| **Phân Nhạc Trảm** | tho | cone | sát thương | 5.0s | 0.020 | 1.23× | 1.11× |
| **Đoạn Trường Chỉ** | moc | line | sát thương | 5.0s | 0.020 | 1.36× | 1.05× |
| **Khô Mộc Phùng Xuân** | moc | self | hồi | 7.0s | 0.014 | 1.07× | 1.00× |
| **Cổ Nhập Huyết Mạch** | thuy | line | sát thương | 5.0s | 0.040 | 1.25× | 1.03× |
| **Tỏa Long Cầm Nã** | thuy | cone | khống chế | 5.0s | 0.020 | 1.20× | 1.11× |
| **Xích Tước Phù** | hoa | cone | sát thương | 5.0s | 0.020 | 1.25× | 1.13× |
| **Huyết Trảo Phá Mạch** | none | cone | sát thương | 5.0s | 0.020 | 1.34× | 1.18× |
| **Phật Hỏa Hàng Ma** | hoa | cone | sát thương | 5.0s | 0.030 | 1.24× | 1.13× |
| **Lôi Đình Nhất Miết** | loi | line | sát thương | 5.0s | 0.018 | 1.12× | 1.03× |
| **Hồi Phong Liên Chưởng** | phong | cone | sát thương | 3.0s | 0.033 | 1.27× | 1.20× |
| **Hóa Huyết Phệ Nguyên** | none | cone | sát thương | 5.0s | 0.020 | 1.34× | 1.19× |
| **Thực Phách Âm Trảo** | am | cone | sát thương | 5.0s | 0.020 | 1.13× | 1.11× |
| **Âm Phong Quyển Hồn** | phong | fan | khống chế | 7.0s | 0.017 | 1.13× | 1.10× |
| **Hàn Sương Phong Mạch** | bang | trap | khống chế | 9.0s | 0.017 | 1.21× | 1.14× |
| **Tử Điện Xuyên Vân** | loi | bolt | sát thương | 5.0s | 0.036 | 1.20× | 1.02× |
| **Băng Tiễn Vũ** | bang | bolt | khống chế | 5.5s | 0.024 | 1.25× | 1.07× |
| **Cuồng Phong Vũ** | phong | bolt | sát thương | 5.5s | 0.024 | 1.28× | 1.09× |
| **Phi Kiếm Tam Liên** | kim | bolt | sát thương | 5.5s | 0.024 | 1.29× | 1.09× |
| **Liệt Diễm Trận** | hoa | zone | sát thương | 8.0s | 0.020 | 1.21× | 1.16× |
| **Liên Châu Lôi** | loi | chain | khống chế | 4.5s | 0.031 | 1.15× | 1.07× |

Chiêu gây sát thương: trung vị **1.24×**, cao nhất **1.36×** (1 mục tiêu).

### Nguyên Anh (27 chiêu)
| Chiêu | Hệ | Hình | Vai | Hồi chiêu | Linh lực / giây | Tỉ lệ (1 mục tiêu) | Tỉ lệ (3 mục tiêu) |
|---|---|---|---|---:|---:|---:|---:|
| **Hàn Quang Tiễn** | bang | line | khống chế | 3.0s | 0.037 | 1.40× | 1.09× |
| **Bạch Kim Trảo** | kim | cone | sát thương | 3.2s | 0.037 | 1.40× | 1.34× |
| **Vân Thạch Trận** | tho | ground | khống chế | 7.0s | 0.023 | 1.22× | 1.14× |
| **Băng Hoa Loạn** | bang | fan | khống chế | 3.8s | 0.034 | 1.30× | 1.13× |
| **Liệt Hỏa Kiếm** | hoa | cone | sát thương | 3.5s | 0.040 | 1.48× | 1.43× |
| **Vân Hành Bộ** | phong | self | tăng ích | 8.0s | 0.015 | 1.07× | 1.00× |
| **Vạn Kiếm Quy Tông** | kim | fan | sát thương | 5.0s | 0.034 | 1.30× | 1.12× |
| **Chướng Vụ Phong Lâm** | tho | cone | sát thương | 5.5s | 0.036 | 1.20× | 1.16× |
| **Mạn Đà Hoa Vũ** | moc | cone | sát thương | 7.0s | 0.029 | 1.16× | 1.16× |
| **Huyết Ti Phược Thân** | thuy | cone | khống chế | 7.0s | 0.021 | 1.16× | 1.08× |
| **Nộ Đào Bài Không** | thuy | cone | sát thương | 5.0s | 0.030 | 1.12× | 1.10× |
| **Phượng Minh Cầu Hoàng** | hoa | cone | khống chế | 7.0s | 0.021 | 1.19× | 1.12× |
| **Bạch Cốt Hồng Nhan** | none | cone | khống chế | 9.0s | 0.014 | 1.19× | 1.15× |
| **Nhiếp Hồn Đoạt Phách** | none | cone | khống chế | 9.0s | 0.016 | 1.13× | 1.10× |
| **Huyết Mang Phá Giáp** | hoa | cone | sát thương | 5.0s | 0.032 | 1.31× | 1.16× |
| **Thiên La Lôi Cấm** | loi | ground | sát thương | 4.5s | 0.036 | 1.19× | 1.13× |
| **Chưởng Tâm Lôi Bạo** | loi | cone | sát thương | 5.0s | 0.034 | 1.17× | 1.15× |
| **Bách Thú Khiếu Phong** | phong | self | hồi | 7.0s | 0.023 | 1.07× | 1.00× |
| **Minh Vũ Lạc Hồn** | am | fan | sát thương | 5.0s | 0.032 | 1.31× | 1.17× |
| **Long Tượng Hộ Thể** | none | self | thủ | 7.0s | 0.023 | 1.07× | 1.00× |
| **Âm Lôi Chấn Hồn** | loi | fan | sát thương | 5.0s | 0.028 | 1.20× | 1.11× |
| **Khô Mạch Đoạn Lưu** | am | cone | sát thương | 5.0s | 0.030 | 1.29× | 1.13× |
| **Băng Phách Xuyên Tâm** | bang | bolt | khống chế | 5.0s | 0.040 | 1.19× | 1.05× |
| **Hàn Thi Tỏa Mạch** | bang | zone | khống chế | 7.0s | 0.026 | 1.29× | 1.22× |
| **Phong Huyền Hào** | phong | aura | khống chế | 8.0s | 0.022 | 1.22× | 1.15× |
| **Hồn Phiên Tượng** | am | totem | khống chế | 12.0s | 0.017 | 1.24× | 1.03× |
| **Phá Sơn Nhất Kích** | tho | ground | khống chế | 9.0s | 0.022 | 1.19× | 1.22× |

Chiêu gây sát thương: trung vị **1.22×**, cao nhất **1.48×** (1 mục tiêu).

### Hóa Thần (12 chiêu)
| Chiêu | Hệ | Hình | Vai | Hồi chiêu | Linh lực / giây | Tỉ lệ (1 mục tiêu) | Tỉ lệ (3 mục tiêu) |
|---|---|---|---|---:|---:|---:|---:|
| **Thanh Minh Phong Vũ** | phong | fan | sát thương | 5.0s | 0.026 | 1.13× | 1.11× |
| **Cửu U Hàn Ma Vực** | bang | zone | khống chế | 7.5s | 0.021 | 1.22× | 1.15× |
| **Xích Luyện Đoạn Hồn** | hoa | cone | sát thương | 5.5s | 0.025 | 1.36× | 1.30× |
| **Tâm Kiếm Vô Hình** | kim | line | sát thương | 4.5s | 0.027 | 1.30× | 1.08× |
| **Thái Sơn Áp Đỉnh** | tho | ground | khống chế | 7.5s | 0.020 | 1.15× | 1.12× |
| **Huyết Ma Thôn Thiên** | hoa | cone | sát thương | 6.0s | 0.023 | 1.36× | 1.28× |
| **Âm Hỏa Thiêu Cốt** | hoa | zone | sát thương | 9.0s | 0.018 | 1.27× | 1.19× |
| **Huyết Lao Khốn Thiên** | thuy | trap | khống chế | 9.0s | 0.018 | 1.19× | 1.17× |
| **Khô Hồn Ấn Thân** | am | cone | khống chế | 5.0s | 0.034 | 1.21× | 1.11× |
| **Cửu Tiêu Thần Lôi** | loi | bolt | sát thương | 5.0s | 0.034 | 1.18× | 1.04× |
| **Tử Trúc Phi Diệp** | moc | fan | sát thương | 5.5s | 0.029 | 1.39× | 1.19× |
| **Oán Hồn Xuy Phong** | none | cone | sát thương | 5.5s | 0.025 | 1.33× | 1.30× |

Chiêu gây sát thương: trung vị **1.27×**, cao nhất **1.39×** (1 mục tiêu).

### Luyện Hư (11 chiêu)
| Chiêu | Hệ | Hình | Vai | Hồi chiêu | Linh lực / giây | Tỉ lệ (1 mục tiêu) | Tỉ lệ (3 mục tiêu) |
|---|---|---|---|---:|---:|---:|---:|
| **Cương Phong Liệt Không** | phong | fan | sát thương | 5.0s | 0.030 | 1.12× | 1.10× |
| **Thái Âm Hàn Vực** | bang | zone | khống chế | 9.0s | 0.018 | 1.21× | 1.14× |
| **Cửu Minh Truy Hồn** | am | bolt | khống chế | 5.8s | 0.024 | 1.18× | 1.05× |
| **Quy Xà Hộ Thể** | thuy | self | thủ | 14.0s | 0.010 | 1.07× | 1.00× |
| **Ám Nguyệt Phược Hồn** | am | trap | khống chế | 10.0s | 0.017 | 1.15× | 1.10× |
| **Phần Thiên Liệt Diễm** | hoa | zone | sát thương | 7.0s | 0.034 | 1.36× | 1.25× |
| **Huyết Sơn Bất Động** | tho | self | thủ | 12.0s | 0.020 | 1.07× | 1.00× |
| **Thi Hống Chấn Hồn** | kim | cone | khống chế | 5.5s | 0.029 | 1.31× | 1.22× |
| **Khô Vinh Nhất Niệm** | moc | line | sát thương | 6.0s | 0.028 | 1.38× | 1.11× |
| **Thiên Lôi Cửu Giáng** | loi | bolt | sát thương | 5.5s | 0.029 | 1.21× | 1.05× |
| **Khai Thiên Nhất Quyền** | none | cone | khống chế | 5.5s | 0.027 | 1.33× | 1.24× |

Chiêu gây sát thương: trung vị **1.21×**, cao nhất **1.38×** (1 mục tiêu).

### Hợp Thể (4 chiêu)
| Chiêu | Hệ | Hình | Vai | Hồi chiêu | Linh lực / giây | Tỉ lệ (1 mục tiêu) | Tỉ lệ (3 mục tiêu) |
|---|---|---|---|---:|---:|---:|---:|
| **Độc Hoa Khai Nở** | moc | zone | sát thương | 9.5s | 0.018 | 1.49× | 1.36× |
| **Bão Cát Phong Tỏa** | tho | zone | khống chế | 11.0s | 0.016 | 1.28× | 1.22× |
| **Giáp Cát Hộ Thể** | tho | self | thủ | 15.0s | 0.009 | 1.07× | 1.00× |
| **Huyền Hồn Trú Mộ** | none | cone | khống chế | 7.5s | 0.020 | 1.22× | 1.16× |

Chiêu gây sát thương: trung vị **1.28×**, cao nhất **1.49×** (1 mục tiêu).

### Đại Thừa (4 chiêu)
| Chiêu | Hệ | Hình | Vai | Hồi chiêu | Linh lực / giây | Tỉ lệ (1 mục tiêu) | Tỉ lệ (3 mục tiêu) |
|---|---|---|---|---:|---:|---:|---:|
| **Vạn Kiếm Quy Phong** | kim | fan | sát thương | 6.0s | 0.028 | 1.32× | 1.18× |
| **Khôi Lỗi Hộ Pháp** | tho | self | thủ | 15.0s | 0.010 | 1.07× | 1.00× |
| **Âm Binh Khóa Trận** | am | zone | khống chế | 11.0s | 0.016 | 1.22× | 1.16× |
| **Vọng Xuyên Hư Mộ** | none | zone | khống chế | 10.0s | 0.018 | 1.36× | 1.29× |

Chiêu gây sát thương: trung vị **1.32×**, cao nhất **1.36×** (1 mục tiêu).

### Độ Kiếp (4 chiêu)
| Chiêu | Hệ | Hình | Vai | Hồi chiêu | Linh lực / giây | Tỉ lệ (1 mục tiêu) | Tỉ lệ (3 mục tiêu) |
|---|---|---|---|---:|---:|---:|---:|
| **Xích Phong Ấn Tỏa** | hoa | cone | khống chế | 8.0s | 0.020 | 1.22× | 1.19× |
| **Hào Quang Chiếu Thế** | kim | zone | khống chế | 11.0s | 0.017 | 1.34× | 1.29× |
| **Lôi Kiếp Giáng Thế** | loi | ground | khống chế | 11.0s | 0.018 | 1.22× | 1.20× |
| **Minh Không Diệt Hồn** | none | ground | khống chế | 10.5s | 0.018 | 1.19× | 1.18× |

Chiêu gây sát thương: trung vị **1.22×**, cao nhất **1.34×** (1 mục tiêu).
