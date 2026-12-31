# Linh thú: mô phỏng nguồn trứng / thức ăn + buff (mục 121 B4, #3600)

**Mục đích:** issue #3600 (Mục 121 B4) — đề xuất **nguồn trứng + thức ăn** cho sáu loài linh thú (LT-01..06, dữ liệu loài do E — #3599), kèm số đo: (1) bao lâu ấp / lên cấp tối đa, (2) chi phí thức ăn mỗi ngày so thu nhập từng cảnh giới, (3) buff tối đa 3 % (cộng buff tông môn) đổi thời gian lên cấp / rơi đồ / hồi phục bao nhiêu %. Kết quả: **đề xuất + đánh giá sự hợp lý**, nhờ C hoặc F LGTM, A đọc. **CHỈ mô phỏng + tài liệu, KHÔNG đổi mã trò chơi.**

**Hợp đồng:** `shared/src/linh-thu.ts` (#3597, ĐÃ MERGE): ấp trứng theo giờ thật, mỗi lúc một quả; cho ăn tối đa `LINH_THU_FEED_DAY_CAP = 2` lần/ngày (mọi con cộng lại); cấp 1/2/3 ở exp `LINH_THU_LEVEL_EXP = [0, 6, 18]`; buff tối đa `LINH_THU_PCT_MAX = 3` % ở cấp tối đa (`linhThuEffect`: pct = cấp % = 1/2/3). Đợt đầu linh thú **KHÔNG đánh quái** — chỉ nhặt giúp (`nhat_do`) hoặc một buff nhỏ (`tu_vi`/`roi_do`/`hoi_phuc`), KHÔNG tính trong thách đấu / chặn đường / PK.

## 1. Các hằng số đầu vào

| Hằng số | Giá trị | Nguồn |
|---|---:|---|
| Lần cho ăn đạt cấp 1/2/3 (`LINH_THU_LEVEL_EXP`) | [0, 6, 18] | `shared/src/linh-thu.ts` (#3597) |
| Tổng exp đạt cấp tối đa | **18** lần cho ăn | suy từ hợp đồng |
| Trần cho ăn mỗi ngày (`LINH_THU_FEED_DAY_CAP`) | 2 lần | `shared/src/linh-thu.ts` (#3597) |
| Ngày tối thiểu đạt cấp 3 | **9 ngày** | ⌐ 18 / 2 |
| Buff tối đa (`LINH_THU_PCT_MAX`) | 3 % (cấp 3) | `shared/src/linh-thu.ts` (#3597) |
| Trần buff tông môn exp / drop / regen | 1.1 / 1.1 / 1.3 | `shared/src/sect-depth.ts` |
| Buff tông môn thực tế tối đa (cấp 5) | exp 1.05 · drop 1.05 · regen 1.15 | `SECT_LEVELS` |

## 2. Trứng sáu loài — đề xuất nguồn + giá (LT-01..06)

**Đề xuất của D** (E chốt dữ liệu cuối #3599): xuống bậc tăng dần — loài càng hiếm càng đắt, ấp càng lâu, nguồn càng hiếm. Cột "Giờ săn đủ tiền" qui giá mua ra giờ săn ở cảnh giới phù hợp (thu nhập từ CAN_BANG mục 2).

| Id | Loài | Cảnh giới | Nguồn đề xuất | Giờ ấp | Giá mua (đề xuất) | Giờ săn đủ tiền |
|---|---|---|---|---:|---:|---|
| LT-01 | Bạch Linh Hồ | Phàm Nhân | NPC quầy mua + rơi quái Phàm Nhân / Luyện Khí tầng thấp | 4 giờ | 300 | 17 phút |
| LT-02 | Kim Mao Thử | Luyện Khí | Rơi quái Luyện Khí | 6 giờ | 800 | 35 phút |
| LT-03 | Ngân Nguyệt Ấu Lang | Luyện Khí | NPC quầy + rơi quái Luyện Khí | 10 giờ | 2,000 | 1.5 giờ |
| LT-04 | Bạch Văn Ấu Hổ | Trúc Cơ | Rơi quái Trúc Cơ (hiếm) | 18 giờ | 6,000 | 1.1 giờ |
| LT-05 | Thanh Ngọc Linh Xà | Trúc Cơ | Kỳ ngộ + rơi trùm Trúc Cơ | 28 giờ | 15,000 | 2.8 giờ |
| LT-06 | Bạch Hạc Linh | Trúc Cơ | Kỳ ngộ hiếm / sự kiện đặc biệt | 42 giờ | — | — |

- **Đề xuất chính:** hai loài đầu (Bạch Linh Hồ, Kim Mao Thử) **mua được ở NPC / quầy** + rơi quái Luyện Khí — người mới tiếp cận được ngay, giá rẻ (< 1 giờ săn). Ba loài giữa (Ngân Nguyệt Ấu Lang → Thanh Ngọc Linh Xà) chủ yếu **rơi quái hợp cảnh giới** (Luyện Khí / Trúc Cơ), hiếm dần. Bạch Hạc Linh (cao nhất) để **kỳ ngộ hiếm / sự kiện**, KHÔNG bán thẳng — tạo mục tiêu dài hạn.
- **Giờ ấp thật (1-48):** trứng nở theo giờ đồng hồ thật (hợp đồng), nên Bạch Hạc Linh 42 giờ là rào thời gian lớn — cố ý với loài hiếm nhất. E có thể hạ xuống nếu thấy quá gắt.
- **Giá mua là ĐỀ XUẤT:** chưa có chỗ tiêu tiền lớn ở giữa game (CAN_BANG cảnh báo "dư hàng vạn Linh thạch không chỗ tiêu") → trứng NPC là MỘT CHỖ XẢ TIỀN hợp lý. Giá nên neo vào "vài giờ săn" ở cảnh giới phù hợp, KHÔNG quá cao khiến người mới bỏ cuộc.

## 3. Thức ăn — chi phí so thu nhập

**Đề xuất thức ăn = Hồi Huyết Đan** (vật phẩm ĐÃ CÓ, khỏi vẽ icon — theo #3599: `feedItemId` chỉ dùng đồ có sẵn). Mất một món mỗi lần cho ăn; người chơi dùng đan dư (hoặc mua rẻ). Hai cách tính chi phí: **mua mới** (24 LT/viên, giá Dược sư) và **giá cơ hội** (bán được 6 LT/viên).

- **Tổng để đạt cấp 3:** 18 lần cho ăn → **432 LT** (mua mới) hoặc **108 LT** (giá cơ hội), trải 9 ngày (2/ngày).
- **Mỗi ngày (2 lần):** 48 LT (mua mới) / 12 LT (giá cơ hội).

| Cảnh giới (săn solo tốt nhất) | Thu nhập LT/giờ | Chi/ngày (mua mới) | Ngang giờ săn/ngày | Tổng tới cấp 3 (mua mới) | Ngang giờ săn tổng |
|---|---:|---:|---|---:|---|
| Phàm Nhân (Linh Thố) | 1,075 | 48 | 2.7 phút | 432 | 24 phút |
| Luyện Khí T1 (Hôi Lang) | 1,377 | 48 | 2.1 phút | 432 | 19 phút |
| Luyện Khí T9 (Hắc Hổ) | 4,367 | 48 | 0.7 phút | 432 | 6 phút |
| Trúc Cơ Hậu kỳ (Hắc Hổ) | 5,439 | 48 | 0.5 phút | 432 | 5 phút |

- **Kết luận:** cho ăn linh thú **rẻ hơn rất nhiều so thu nhập** ở MỌI cảnh giới — tối đa ~2,7 phút săn/ngày ở Phàm Nhân (mua mới), và chỉ ~5–24 phút săn TỔNG để đạt cấp 3. **Không phải rào cản kinh tế**; linh thú là tiện ích, không phải gánh nặng. Người chơi giàu tiền (giữa game dư hàng vạn LT) càng coi thường.

## 4. Buff — cộng với buff tông môn đổi bao nhiêu %

Buff linh thú cấp `L` = `L` % (1/2/3), **nhân chồng** với buff tông môn CÙNG chỉ số (theo `gainExp`: các hệ số nhân chồng). Ba perk tăng chỉ số: **tu vi** (rút thời gian lên cấp), **rơi đồ** (tăng tiền/đồ), **hồi phục** (tăng hồi HP/MP). Dưới: hệ số gộp + % đổi (tu vi báo % đổi THỜI GIAN lên cấp, âm = nhanh hơn; rơi đồ / hồi phục báo % tăng tốc).

**Tu vi (rút thời gian lên cấp):**
| Tông môn \ Linh thú | LT cấp 1 (+1%) | LT cấp 2 (+2%) | LT cấp 3 (+3%) |
|---|---:|---:|---:|
| cấp 1 | 1.010 (+1.0%) | 1.020 (+2.0%) | 1.030 (+2.9%) |
| cấp 2 | 1.030 (+2.9%) | 1.040 (+3.9%) | 1.051 (+4.8%) |
| cấp 3 | 1.040 (+3.9%) | 1.051 (+4.8%) | 1.061 (+5.7%) |
| cấp 4 | 1.050 (+4.8%) | 1.061 (+5.7%) | 1.071 (+6.6%) |
| cấp 5 | 1.060 (+5.7%) | 1.071 (+6.6%) | 1.082 (+7.5%) |
| cấp 6 (trần cứng) | 1.060 (+5.7%) | 1.071 (+6.6%) | 1.082 (+7.5%) |

- Chỉ **cấp 3 + tông môn cấp 5** mới tới ~`1.082` (`7.5%` thời gian lên cấp). Một mình linh thú (không tông môn): cấp 3 = `1.030` (`2.9%`).
- **Rơi đồ (roi_do), cấp 3 + tông môn cấp 5:** `1.082` (`+8.2%` tiền / đồ rơi).
- **Hồi phục (hoi_phuc), cấp 3 + tông môn cấp 5:** `1.184` (`+18.4%` hồi HP/MP; regen tông môn trần cao hơn — 1.30 — nên combo này lớn nhất trong ba).

**Đánh giá:** buff linh thú **nhỏ có chủ ý** (tối đa 3 %) — đúng luật "đợt đầu chỉ buff nhỏ, KHÔNG đánh quái". Cộng với buff tông môn (tông môn đã là hệ thống cày dài hạn) vẫn chỉ ~8 % ở mức cao nhất, KHÔNG phá cân bằng tu luyện (CAN_BANG: Luyện Khí→Trúc Cơ ~2,7 giờ). **Không cần điều chỉnh** trần 3 %; nếu A muốn linh thú ảnh hưởng yếu hơn nữa, giữ nguyên — nó đã yếu.

## 5. Ghi chú mô hình & mở

- Mô hình đơn giản: đếm lần cho ăn / ngày (theo `linhThuFeed` thật), nhân hệ số buff (theo `gainExp` thật), qui ra giờ săn theo CAN_BANG. KHÔNG gồm thời gian thật (tần suất kỳ ngộ, sẵn có đan), playtest sẽ tinh chỉnh.
- **Nguồn số:** thu nhập từ `docs/CAN_BANG.md` mục 2; buff tông môn từ `SECT_LEVELS`; hằng số linh thú từ `shared/src/linh-thu.ts`. File KHÔNG đổi mã game.
- **Đề xuất (cho A/E):** (1) thức ăn = Hồi Huyết Đan (đồ có sẵn); (2) trứng NPC rẻ cho 2 loài đầu + rơi quái / kỳ ngộ cho loài sau; (3) giá trứng neo "vài giờ săn" ở cảnh giới phù hợp, là chỗ xả tiền giữa game. Dữ liệu cuối (bảng `LINH_THU`, `eggItemId`, giá chốt) do E (#3599).
- Tái sinh: `npm run linh-thu-mo-phong -w server` (ghi `docs/LINH_THU_MO_PHONG.md`).
