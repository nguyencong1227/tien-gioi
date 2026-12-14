# Quái, trùm, đồ và chiêu đề xuất cho chương 7-8 (Triều Khư, U Hồn Điện)

> Giai đoạn 1 của issue **#1663** [75-D2/E3] (mục 75, đợt 2): **chỉ tài liệu**, chưa có dòng dữ liệu nào. Dev A viết thay Dev D / E (Ornith đang tắt), theo khuôn của `docs/QUAI_HOA_THAN_DE_XUAT.md` (chương 5-6, #1466). Giai đoạn 2 (dữ liệu) làm theo lát ở mục 7, mỗi lát một PR.
> Nguồn: chỉ bản sao `~/TT/van-kiep-tu-tien-clone` (`site/assets/content-ClG6Ha-i.json`, bản tiếng Việt, KHÔNG dùng `content-zh-*`, không `ten_han`): `/content/enemies/yeu_thu/tay_tho.yaml`, `canh_gioi_cao.yaml`, `dong_tho.yaml`, `/content/enemies/ta_vat/chung.yaml`, `/content/enemies/thu_bao/chung.yaml`, `/content/items/yeu_tai/*`, `/content/items/cong_phap/*`. Khi nhập mỗi mẩu một dòng ở `docs/NGUON_NOI_DUNG.md` mục 3 (`du_lieu`, chiêu thì `chieu`).
> **Trạng thái: bản 1.** Mọi SỐ là điểm khởi đầu theo KHUNG (hiệu chỉnh bằng `huntRate` / `huntFight` ở lát A / lát D); id là DỰ KIẾN.

## 1. Quy ước bậc (giống chương 5-6, có hai chỗ khác)

- Trường `canh_gioi` của nguồn trùng chỉ số `REALMS` của Tiên Giới cho quái, nhưng nguồn dừng ở **5 (Hóa Thần)**: Giao Hoàng, Trầm Uyên Lão Giao, Long Huyết Giao Vương, Hạt Hoàng Thủ Lăng, Thiên Độc Hạt đều `canh_gioi` 5, còn Hàn Giao Ấu / Sa Hạt chỉ 1-2 (cùng một vùng nguồn gom từ nhỏ tới lớn). Tiên Giới đặt **cả bản đồ ở một bậc**: Triều Khư = **Luyện Hư (`MONSTER_REALM` 6)**, U Hồn Điện = **Hợp Thể (`MONSTER_REALM` 7)**.
- Quy ước giữ như chương 5-6: **giữ TÊN, hệ, chiêu và nét kể của từng loài; số liệu theo VAI ở bậc của bản đồ** (`docs/KHUNG_HOA_THAN.md` mục 4.1); thứ tự "nhỏ ở rìa, già làng ở sâu" thể hiện bằng `minDanger` và hệ số trong vai.
- Quái nguồn đánh dấu `muc: tinh_anh` (Hàn Giao Hộ Vệ, Mê Hạt Vệ, Thiên Độc Hạt) KHÔNG nhân đôi với `systems/elite.ts`: chỉ chọn hệ số vai cao hơn.
- Chiêu của người chơi: công pháp nguồn `canh_gioi` n thành chiêu `reqRealm` n + 1 (ánh xạ chung ở `NGUON_NOI_DUNG.md`). Nguồn **không có công pháp `canh_gioi` 6**, nên chiêu Hợp Thể (chương 8) không lấy trực tiếp được: xem mục 5.2 và câu hỏi mở 1.

## 2. Số liệu theo vai (trích KHUNG mục 4.1)

| Vai (mẫu Nguyên Anh) | Luyện Hư: máu / công / tu vi / cấp | Hợp Thể: máu / công / tu vi / cấp |
| --- | --- | --- |
| Gồng lao (Hàn Lang) | 13.943 / 805 / 47.520 / 22 | 24.717 / 1.391 / 285.120 / 25 |
| Bắn đạn (Phong Nha) | 13.462 / 943 / 54.720 / 23 | 23.864 / 1.628 / 328.320 / 26 |
| Dày, đập đất (Cốt Tượng) | 56.732 / 375 / 92.880 / 23 | 100.571 / 648 / 557.280 / 26 |
| Đòn nặng + độc (Độc Tước) | 22.597 / 1.562 / 99.360 / 24 | 40.058 / 2.698 / 596.160 / 27 |
| Trùm (Thiên Hàn Vương) | 394.242 / 732 / 1.382.400 / 27 | 698.886 / 1.265 / 8.294.400 / 30 |

Giữ `attackCd`, `speed` (<= ~200), `radius`, `aggro` theo mẫu cùng vai (`han_lang`, `phong_nha`, `cot_tuong`, `doc_tuoc`, `thien_han_vuong`).

## 3. Triều Khư (bản đồ `trieu_khu`, chương 7; 62 quái thường + 3 trùm sinh sẵn = 65 ở `monsterCap`)

`minDanger` tăng CÙNG `exp` của vai (luật `trieu-khu-quai.test.ts`, như Hàn Vân / Lang Hoang / Uy Vân Kinh), nên Thủy Thi (Dày) nằm sâu hơn Hải U Linh (Bắn đạn). Hệ ghi theo `he` của nguồn; `MonsterKind.element` đặt thì chiêu của người chơi lên quái nhân khắc x1,3 / bị khắc x0,8 (`game.ts`). Giao tộc: băng + thủy; Thủy quỷ / thi: âm.

| id dự kiến | Tên (nguồn) | Hệ | Vai | Cấp | `minDanger` | Số | Nét chiến đấu (từ chiêu nguồn) | Khoá nguồn |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |
| `han_giao_au` | Hàn Giao Ấu | băng + thủy | Gồng lao x0,85 | 22 | 0,15 | 16 | cắn xé (`can_xe` = Yêu Nha Phệ), **Hàn Giao Thổ Tức** (nón băng, làm chậm 50 %); "nước hồ quanh nó đóng váng" | `enemy.han_giao_au` |
| `nich_hon` | Nịch Hồn | âm | Gồng lao x0,9 (đàn đông) | 22 | 0,30 | 12 | **U Thủy Trảo**, **Khiên Túc Trầm Uyên** (kéo chậm), hút máu nhẹ ("mỗi người nó kéo xuống, nó hồng hào thêm") | `enemy.nich_hon` |
| `thuy_thi` | Thủy Thi | âm | Dày x0,95 | 23 | 0,60 | 10 | U Thủy Trảo, **Trầm Thủy Phược** (khống chế ngắn), chậm, trương phềnh | `enemy.thuy_thi` |
| `hai_u_linh` | Hải U Linh | âm | Bắn đạn x1,0 | 23 | 0,45 | 8 | **Âm Phong** (đạn toả), **Hải Vụ Mê Chu** (sương mê cả bãi, báo trước dài); đèn dụ thuyền | `enemy.hai_u_linh` |
| `huyen_bang_giao` | Huyền Băng Giao | băng + thủy | Đòn nặng x1,0 | 24 | 0,72 | 10 | **Mãnh Phác** (đòn nặng: gồng 900 ms rồi lao thẳng), Thổ Tức; cỏ bạc trắng nơi nó bò qua | `enemy.huyen_bang_giao` |
| `han_giao_ho_ve` | Hàn Giao Hộ Vệ | băng + thủy | Dày x1,1 | 24 | 0,82 | 6 | Thổ Tức + Mãnh Phác + **Yêu Hống** (khống chế); "không đuổi theo ai, chỉ không cho ai đi qua" (ở yên canh lối, `aggro` thấp) | `enemy.han_giao_ho_ve` |

**Trùm sinh sẵn (3, <= 6 mỗi bản đồ, mục 56):**

| id dự kiến | Tên | Vai / số | Bộ chiêu (mô tả; soạn `bosses.ts`, mục 42) | Nguồn |
| --- | --- | --- | --- | --- |
| `giao_hoang` | **Giao Hoàng** (trùm chương 7) | Trùm: 394.242 / 732 / 1.382.400 / cấp 27, hệ thủy + băng | giai đoạn 1: **Hàn Triều Phúc Hải** (vòng lớn, báo trước dài), **Long Tức Phúc Hải** (cả bãi + chậm), **Giao Long Ngâm** (khống chế ngắn); giai đoạn 2 (dưới 50 % máu, "cuồng bạo"): thêm **Cổ Lân Hộ Thể** (khiên 2 nhịp, bộ chiêu có `shield`). Vảy cổ màu xám đá giữa ngực: móc truyện "vảy của tổ tiên rồng" | `enemy.giao_hoang` |
| `long_huyet_giao_vuong` | **Long Huyết Giao Vương** (trùm nhỏ, ~60 % trùm chương) | máu x0,6, công x0,9, tu vi x0,6; hệ thủy + băng | Hàn Triều Phúc Hải, Long Tức Phúc Hải, Giao Long Ngâm, **Yêu Huyết Tái Sinh** (HỒI MÁU: khung hồi máu trùm đã vào `main` ở #1629) | `enemy.long_huyet_giao_vuong` |
| `tram_uyen_lao_giao` | **Trầm Uyên Lão Giao** (trùm nhỏ, ~40 % trùm chương) | máu x0,4, công x0,85, tu vi x0,4; hệ thủy + băng | Mãnh Phác, Thổ Tức (nón), Hàn Triều Phúc Hải, Giao Long Ngâm; một giai đoạn; "mỗi trăm năm trồi lên xem trời, canh cửa đá khắc chữ cổ" (móc truyện cửa treo) | `enemy.tram_uyen_lao_giao` |

## 4. U Hồn Điện (bản đồ `u_hon_dien`, chương 8; 62 quái thường + 2 trùm sinh sẵn = 64)

Hạt tộc: thổ + mộc (độc).

| id dự kiến | Tên (nguồn) | Hệ | Vai | Cấp | `minDanger` | Số | Nét chiến đấu | Khoá nguồn |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |
| `sa_hat` | Sa Hạt | thổ + mộc | Gồng lao x0,85 | 25 | 0,15 | 16 | Yêu Nha Phệ + **Độc Vĩ Châm** (độc nhẹ); chôn mình dưới đá, chỉ lộ đuôi | `enemy.hat_cat` |
| `thiet_giap_hat` | Thiết Giáp Hạt | thổ + mộc | Dày x0,95 | 26 | 0,35 | 12 | **Sa Giáp Hộ Thân** (giảm sát thương nhận ngắn), Độc Vĩ Châm; "kìm khép là xương gãy" | `enemy.hat_giap` |
| `me_hat_ve` | Mê Hạt Vệ | thổ + mộc | Gồng lao x1,1 | 26 | 0,40 | 10 | Độc Vĩ Châm, Sa Giáp, **Mãnh Phác**; đứng giữa bia đá gãy như người gác mộ già | `enemy.hat_vuong_vi` |
| `huyet_vi_hat` | Huyết Vĩ Hạt | thổ + mộc | Đòn nặng + độc x0,9 | 26 | 0,50 | 10 | Yêu Nha Phệ, **Độc Vĩ Châm** (độc mạnh hơn), Sa Giáp; đuôi đỏ sậm, vệt khói xanh | `enemy.huyet_vi_hat` |
| `cuu_tiet_hat` | Cửu Tiết Hạt | thổ + mộc | Dày, đập đất x1,0 | 26 | 0,65 | 8 | **Hoàng Sa Phong Bạo** (khống chế cả vùng), Độc Vĩ Châm; "vẫy đuôi một lần, cồn cát trước mặt bay đi nửa" (đòn đập đất, báo trước) | `enemy.cuu_tiet_hat` |
| `thien_doc_hat` | Thiên Độc Hạt | thổ + mộc | Đòn nặng + độc x1,1 | 27 | 0,85 | 6 | Độc Vĩ Châm, Sa Giáp, Hoàng Sa Phong Bạo, Mãnh Phác; "chỗ nó thở ra, cát chuyển màu tím" | `enemy.thien_doc_hat` |

| id dự kiến | Tên | Vai / số | Bộ chiêu (mô tả) | Nguồn |
| --- | --- | --- | --- | --- |
| `hat_hoang_thu_lang` | **Hạt Hoàng Thủ Lăng** (trùm chương 8) | Trùm: 698.886 / 1.265 / 8.294.400 / cấp 30, hệ thổ + mộc | giai đoạn 1: **Độc Vĩ Châm** (đòn nặng + độc), **Phong Lăng Độc Vực** (cả bãi, độc 25 %/nhịp), **Hoàng Sa Phong Bạo**; giai đoạn 2 ("cuồng bạo"): thêm **Sa Giáp Hộ Thân** (khiên). "Ba nghìn năm chưa rời chỗ một bước": đứng yên cạnh quan tài đá (`speed` rất thấp, mọi đòn là vùng báo trước) | `enemy.hat_hoang_thu_lang` |
| `tu_sa_hat_vuong` | **Tử Sa Hạt Vương** (trùm nhỏ, ~45 % trùm chương) | máu x0,45, công x0,9, tu vi x0,45; hệ thổ + mộc | Độc Vĩ Châm, **Vạn Độc Phệ Tâm** (đạn toả, độc 25 %), Hoàng Sa Phong Bạo; một giai đoạn; "nằm ngay dưới cổng U Hồn Điện, tám chân bám tám cột đá" | `enemy.tu_sa_hat_vuong` |

## 5. Vật phẩm rơi và chiêu

### 5.1. Nguyên liệu (đề xuất 5 + 1 món cốt truyện mỗi chương, `type: "material"`, mỗi món có ít nhất một công thức / nhiệm vụ dùng tới)

Tên Tiên Giới viết lại từ nguồn (không nhân đôi nguyên liệu da / nanh cấp thấp đã có); khoá nguồn ở `/content/items/yeu_tai/*`.

| id dự kiến | Tên | Nguồn gốc ý | Rơi từ (đề xuất) | Dùng ở |
| --- | --- | --- | --- | --- |
| `gan_giao_han` | Gân Giao Hàn | `item.giao_han_can` | Hàn Giao Ấu, Huyền Băng Giao, Hàn Giao Hộ Vệ | bào VI, hài VI |
| `lan_giao_long` | Lân Giao Long | `item.giao_long_lan` | Huyền Băng Giao, Hàn Giao Hộ Vệ, ba trùm Giao | bào VI, kiếm VI |
| `giac_giao_long` | Sừng Giao Long | `item.giao_long_giac` | Trầm Uyên Lão Giao, Giao Hoàng | kiếm VI, phù VI |
| `cot_long_huyet` | Cốt Long Huyết | `item.long_huyet_giao_cot` | Long Huyết Giao Vương, Giao Hoàng (100 %) | kiếm VI, phù VI |
| `xac_tram_ho` | Xác Trầm Hồ | `item.tram_ho_thi` | Thủy Thi, Nịch Hồn, Hải U Linh | phù VI, nhiệm vụ 7 |
| `manh_bia_vuc_sau` | Mảnh bia vực sâu | (cốt truyện chương 7) | Hải U Linh, Trầm Uyên Lão Giao | nhiệm vụ chính 7 |
| `nang_doc_hat` | Nang Độc Hạt | `item.hat_doc_nang` | Sa Hạt, Thiết Giáp Hạt, Huyết Vĩ Hạt | bào VII, hài VII |
| `gai_doc_hat_vuong` | Gai Độc Hạt Vương | `item.hat_vuong_doc_thich` | Mê Hạt Vệ, Cửu Tiết Hạt, Tử Sa Hạt Vương | kiếm VII |
| `duoi_cuu_tiet` | Đuôi Cửu Tiết | `item.cuu_tiet_hat_vi` | Cửu Tiết Hạt, Thiên Độc Hạt, hai trùm Hạt | kiếm VII, bào VII |
| `tuy_tu_sa` | Tủy Tử Sa | `item.tu_sa_doc_tuy` | Tử Sa Hạt Vương, Hạt Hoàng Thủ Lăng (100 %) | phù VII |
| `kim_vi_cat` | Kim đuôi cát | (tự đặt, cốt truyện) | Thiên Độc Hạt | phù VII, nhiệm vụ 8 |
| `manh_bia_chan_cua` | Mảnh bia chắn cửa | (cốt truyện chương 8: bia "Hoàng không cướp cửa. Hoàng chặn cửa.") | Hạt Hoàng Thủ Lăng 100 % | nhiệm vụ chính 8 |

Hai món cốt truyện (`manh_bia_vuc_sau`, `manh_bia_chan_cua`): `sellPrice 0`, bị nhiệm vụ lấy đi lúc trả (không "nguyên liệu chết", `check:content`).

### 5.2. Sách chiêu (độ hiếm >= 3 đề xuất, rơi từ quái cùng bậc)

**Chương 7 (Luyện Hư, `reqRealm` 6; công pháp nguồn `canh_gioi` 5):** ba hoặc bốn sách đầu (làm giống lát C của chương 5-6 để giảm khối lượng `skill-kit.test` / `skills-dps.test`).

| Chiêu dự kiến (nguồn) | Hệ | Hình đề xuất | Rơi từ | Tỉ lệ (0,6-1,2 % quái thường; trùm 100 % một sách) |
| --- | --- | --- | --- | --- |
| Thái Âm Hàn Kinh (`item.thai_am_han_kinh`) | băng | vùng (zone) làm chậm | Huyền Băng Giao; Giao Hoàng | 0,8 %; 25 % |
| Cửu Minh Chân Kinh (`item.cuu_minh_chan_kinh`) | âm | chiêu vận hoặc bắn xuyên | Hải U Linh, Nịch Hồn | 1,0 % |
| Huyền Vũ Chân Kinh (`item.huyen_vu_chan_kinh`; ĐỔI TÊN trung tính vì "Huyền Vũ" là tên môn phái trong nguồn, test `skills-kim-tho.test.ts`) | thủy | khiên (`shield`) | Long Huyết Giao Vương; Trầm Uyên Lão Giao | 20 %; 20 % |
| Ám Nguyệt Quyết (`item.am_nguyet_quyet`) | âm | lồng chụp (trap) | Thủy Thi; Giao Hoàng | 0,8 %; 20 % |

**Chương 8 (Hợp Thể, `reqRealm` 7):** nguồn thiếu `canh_gioi` 6 (mục 1). Mặc định (câu hỏi mở 1): **ba chiêu GỐC Tiên Giới** lấy hệ và hình từ Hạt tộc, KHÔNG dùng tên nguồn (thêm id vào `ORIGINAL_SKILL_IDS` ở `client/src/credits.test.ts`): độc nở (zone độc), bão cát (khống chế vùng), giáp cát (khiên); rơi từ Cửu Tiết Hạt, Thiên Độc Hạt, Tử Sa Hạt Vương, Hạt Hoàng Thủ Lăng.

Luật cần nhớ (AGENTS.md "Chiêu thức"): `book-drop-realm.test.ts` đòi mỗi sách `rarity >= 2` có nơi rơi cùng bậc hoặc hơn một bậc (quái Triều Khư là bậc 6, U Hồn Điện bậc 7: đạt); thêm quái có rơi sách phải thêm dòng `MONSTER_REALM`; mỗi chiêu mới cần icon (`gen-assets.mjs` bảng `BOOKS`) và vào `FX_CAST_SKILLS`; chiêu hình MỚI chạy thêm `npm run e2e:chieu-moi -w server` (hoặc `e2e:chieu-dau` / `e2e:chieu-vo-sac` theo hình); tỉ lệ bán sách làm tăng thu nhập Linh thạch (`can-bang` đo).

### 5.3. Bộ VI (Luyện Hư) và bộ VII (Hợp Thể): CÙNG LÚC với quái

KHUNG mục 4.2: không có đồ cùng bậc thì mô hình báo "không loài nào săn được". Số theo bảng: **bộ VI** kiếm công 171, bào máu 2.083, phù mp 399 + tốc độ 28, `reqRealm` 6; **bộ VII** kiếm 295, bào 3.693, phù 605 + 28, `reqRealm` 7. Mỗi bộ thêm hài + ngọc bội theo khuôn bộ V (`tho_ren_*` của chương 5-6). Thợ rèn: một NPC ở trạm Bến Vong Xuyên (bộ VI) và một ở trạm Vọng Quan (bộ VII), tên do lát 7-C / 8-C chốt theo Từ điển; công thức qua `RECIPES` hiện có; cần icon + atlas (`npm run assets -w client`).

| Món | Rèn tại | Nguyên liệu (ví dụ, tỉ lệ chốt ở lát B) |
| --- | --- | --- |
| Kiếm VI | thợ rèn Bến Vong Xuyên | `giac_giao_long` x2, `lan_giao_long` x12, `cot_long_huyet` x1 + Linh thạch |
| Bào VI | thợ rèn Bến Vong Xuyên | `gan_giao_han` x20, `lan_giao_long` x8, `xac_tram_ho` x6 + Linh thạch |
| Phù VI | thợ rèn Bến Vong Xuyên | `giac_giao_long` x1, `cot_long_huyet` x1, `xac_tram_ho` x8 + Linh thạch |
| Kiếm VII | thợ rèn Vọng Quan | `gai_doc_hat_vuong` x10, `duoi_cuu_tiet` x2 + Linh thạch |
| Bào VII | thợ rèn Vọng Quan | `nang_doc_hat` x20, `duoi_cuu_tiet` x2 + Linh thạch |
| Phù VII | thợ rèn Vọng Quan | `tuy_tu_sa` x1, `kim_vi_cat` x4, `duoi_cuu_tiet` x1 + Linh thạch |

## 6. Vị trí trong bản đồ và ngân sách hiệu năng

- `monsterCap` đề xuất: Triều Khư `{ han_giao_au: 16, nich_hon: 12, thuy_thi: 10, hai_u_linh: 8, huyen_bang_giao: 10, han_giao_ho_ve: 6, tram_uyen_lao_giao: 1, long_huyet_giao_vuong: 1, giao_hoang: 1 }` (tổng 65, trùm 3); U Hồn Điện `{ sa_hat: 16, thiet_giap_hat: 12, me_hat_ve: 10, huyet_vi_hat: 10, cuu_tiet_hat: 8, thien_doc_hat: 6, tu_sa_hat_vuong: 1, hat_hoang_thu_lang: 1 }` (tổng 64, trùm 2). Sửa HAI chỗ cho khớp: thuộc tính `monsterCap` trong `shared/maps/<id>.json` rồi `npm run map:build -w server -- <id>`, và `monsterCap` trong `PROCEDURAL_MAPS` ở `shared/src/map.ts` (`docs/BAN_DO_TILED_CONG_CU.md` mục 6.2).
- Bản đồ do B làm ở **#1662**; A đăng ký sau PR của B. Lát A..C có thể khai báo quái / đồ trước (CHƯA SINH: `monsterCap: {}`), như chương 5-6.
- Chạy `npm run bench -w server` (byte / tick, tick < 10 ms) và `-- --crowd`; ba trùm ở Triều Khư vẫn <= 6.
- Hình quái mới (12 loài thường + 5 trùm) đi gói atlas RIÊNG như Hóa Thần (atlas chính ~1872 / 2048 hàng: KHÔNG thêm khung), ảnh tạm là bí danh tới khung có sẵn cho tới khi B vẽ.

## 7. Checklist giai đoạn 2 (làm theo thứ tự; PR nhỏ, một PR một lát; bảng việc ở #1663)

1. **Lát 7-A (quái thường + trùm Giao, CHƯA SINH):** sáu loài Triều Khư (`game.ts`, `MONSTER_REALM` 6, `DROP_TABLES` nguyên liệu, `currency.ts`, test `trieu-khu-quai.test.ts`), ba trùm (`bosses.ts` qua `bossViolations` + bot né hoàn hảo), `can-bang` (`huntRate` / `huntFight` Luyện Hư; báo cáo kinh tế Luyện Hư như `hoa-than-kinh-te.ts`).
2. **Lát 7-B:** nguyên liệu 5.1, bộ VI + thợ rèn (cần NPC nên đi cùng 7-C nếu thợ rèn chưa có), 3-4 chiêu Luyện Hư (`skillViolations`, `skill-kit.test`, `skills-dps.test`, `book-drop-realm.test`, icon + atlas).
3. **Lát 7-C:** NPC trạm Bến Vong Xuyên + chuỗi chính `trieu_khu_*` nối từ `uy_van_*` + việc phụ + móc truyện (kịch bản trước: `docs/KICH_BAN_CHUONG_7_8.md`, **ĐÃ viết 30/11 (bản 1, chỉ tài liệu)**: sáu NPC + ba nhiệm vụ chính + ba việc phụ mỗi chương, số thưởng theo sàn 5 % / 2 %; thứ tự bắt buộc 7-A3 / 8-A3 TRƯỚC khi nhập nhiệm vụ vì test khả thi đòi quái sinh thật).
4. **Lát 7-D:** đăng ký bản đồ (sau PR của B ở #1662), cho sinh quái, chặn đường Luyện Hư, đo tải. **ĐỔI THỨ TỰ (30/11, A):** NPC / công thức phải gắn với bản đồ ĐÃ đăng ký (`npcs.ts` `mapId`, `RECIPES.npcId`), nên phần ĐĂNG KÝ làm TRƯỚC (hai bản đồ mở nhưng trống, như Lang Hoang / Uy Vân Kinh lúc mới đăng ký: XONG, PR của lát 7-D); phần 'cho sinh quái + trùm' (`monsterCap` 65, ghi ở mục 6) làm SAU lát 7-B (khi đã có nguyên liệu + bộ VI) và chặn đường Luyện Hư thành lát riêng.
5. **Lát 8-A..8-D:** như 7-A..7-D cho U Hồn Điện (bộ VII, chiêu gốc Hợp Thể, chuỗi `u_hon_dien_*`). **Tiến độ (30/11, A):** 7-A1 / 7-A2 (quái + ba trùm Giao), 7-D (đăng ký hai bản đồ), 7-B1 (nguyên liệu Giao + bộ VI + thợ rèn Bến Vong Xuyên) và **8-A (sáu quái Hạt + hai trùm Hạt, CHƯA sinh; `minDanger` xếp lại theo `exp`: Mê Hạt Vệ 0,30, Thiết Giáp Hạt 0,45, Huyết Vĩ Hạt 0,58, Cửu Tiết Hạt 0,70, Thiên Độc Hạt 0,85; Huyết Vĩ Hạt cấp 27 theo vai Đòn nặng; Mê Hạt Vệ là Gồng lao x1,1 bán kính 15)** đã xong; **7-B2 (bốn chiêu Luyện Hư: Thái Âm Hàn Vực, Cửu Minh Truy Hồn, Quy Xà Hộ Thể = 'Huyền Vũ Chân Kinh' đổi tên trung tính, Ám Nguyệt Phược Hồn)** cũng đã xong; **8-B1 (nguyên liệu Hạt + bộ VII + thợ rèn Sa Lão Thiết ở Vọng Quan, PR #1683)** và **8-B2 (ba chiêu GỐC Hợp Thể: Độc Hoa Khai Nở zone độc, Bão Cát Phong Tỏa zone tê cóng + vỡ giáp, Giáp Cát Hộ Thể khiên; trả lời câu hỏi mở 1 theo mặc định)** cũng đã xong; **7-A3 / 8-A3 (cho sinh quái thật: `monsterCap` 65 / 64; Hạt Hoàng đổi bán kính 36 -> 34 vì kẹt ở chỗ hẹp của bản đồ; 30/11)** cũng đã xong; **7-C (PR #1694) đã vào main, 8-C (PR #1695) chờ review**; **chặn đường Luyện Hư / Hợp Thể xong ở dữ liệu (30/11, A: bốn cảnh + tám bầy, độ phủ `[]`; chặn đường vẫn TẮT khi phát hành)**; bảng `AMBUSH_HUNT_*_PER_MIN` đã mở rộng tới bậc 33 (30/11, A, PR `shared/` riêng: Luyện Hư / Hợp Thể +31 % / +30 %, trong mục tiêu 20-40 %).
6. Ghi nguồn (`NGUON_NOI_DUNG.md` mục 3), CREDITS (icon mới), CHANGELOG, cập nhật bảng việc `COT_TRUYEN.md` mục 9.
7. Từ điển: thêm tên mới (Giao Hoàng, Trầm Uyên Lão Giao, Long Huyết Giao Vương, Hàn Giao Ấu, Huyền Băng Giao, Hàn Giao Hộ Vệ, Thủy Thi, Nịch Hồn, Hải U Linh, Bến Vong Xuyên, Sa Hạt, Thiết Giáp Hạt, Mê Hạt Vệ, Huyết Vĩ Hạt, Cửu Tiết Hạt, Thiên Độc Hạt, Tử Sa Hạt Vương, Hạt Hoàng Thủ Lăng) vào `shared/src/glossary.ts` + `docs/TU_DIEN_TIEN_GIOI.md` trong PR `shared/` riêng (đã có: Triều Khư, U Hồn Điện, Vọng Quan, Lão Đò).

## 8. Câu hỏi mở (không chặn giai đoạn 2; mặc định đã chọn)

1. **Chiêu Hợp Thể:** nguồn không có công pháp `canh_gioi` 6. Mặc định: ba chiêu GỐC Tiên Giới (mục 5.2). Cách khác: dùng công pháp nguồn `canh_gioi` 5 chưa dùng (Khôn Nguyên Thần Kinh, Hóa Cốt Thần Chưởng, Khô Vinh Vạn Mộc Kinh, Bất Diệt Kim Thân) nâng thành `reqRealm` 7; cần số liệu `skills-dps` riêng.
2. **Bậc của trùm theo nguồn:** Giao Hoàng và Hạt Hoàng Thủ Lăng nguồn `canh_gioi` 5 (Hóa Thần) nhưng là trùm chương cuối bản đồ của Tiên Giới ở Luyện Hư / Hợp Thể: số theo bậc bản đồ (mục 2), nét kể giữ nguyên. Không lỗi, chỉ lưu ý khi viết lời thoại ("Giao Hoàng đã sống qua ba kỷ nguyên").
3. **"Đêm triều rút" như sự kiện theo giờ** (`COT_TRUYEN.md` mục 6.3): KHÔNG làm ở các lát đầu; chỉ cân nhắc sau khi chương 7 chạy ổn.
4. **Bầy đi kèm trùm** (trường `bay` của nguồn cho Giao Hoàng, Long Huyết Giao Vương, Tử Sa Hạt Vương, Hạt Hoàng Thủ Lăng: 1-2 con nhỏ đi cùng): KHÔNG làm quái đi kèm riêng, giữ `monsterCap` thường.
