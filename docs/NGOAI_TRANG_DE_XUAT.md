# Ngoại trang — dữ liệu đề xuất (chờ hình lớp)

> Lưu trữ dữ liệu ngoại trang **chưa đưa vào `shared/src/cosmetics.ts` / `shared/src/npcs.ts`** vì ràng buộc **mục 82 (QUYET_DINH_M3, 14/12/2026)**: chưa có hình vẽ theo lớp (layer art) cho các ô này, nên **KHÔNG bán mục shop nào và KHÔNG thêm NPC vào `COSMETIC_NPCS`** (người chơi mua / đổi món mà hình không đổi là lỗi trải nghiệm).
>
> Khi lớp vẽ tương ứng được Dev I làm xong và cập `main`, **đẩy dữ liệu dưới đây vào mã** (mỗi mục một PR `shared/` theo quy tắc đổi `shared/`):
> - Mục **shop** + **2 NPC** → vào `COSMETICS` (source `shop`) và `COSMETIC_NPCS`, thêm NPC vào `NPCS` + sprite ở `client/scripts/gen-assets.mjs` + lời thoại ở `shared/src/npc-dialogue.test.ts` (`ORIG_INTROS`).
> - Mục **thành tựu** của ô **mũ / phụ kiện** (thuộc phần D) → vào `COSMETICS` khi D mở phần của D.
>
> Bộ kiểm `shared/src/cosmetic-violations.ts` (`cosmeticViolations`, nối `npm run check:content`) canh khung id / ô / giá / nguồn; `npm run assets -w client` sinh sprite + atlas.

## Đã vào mã (#2003, mục 98.2)

`hat_phat_quan`, `acc_ngoc_boi` (nguồn `start`, để màn tạo nhân vật có cái chọn; hai mục sau trước đây đề xuất bán 1200) và `hat_thien_phong`, `acc_quan_uy`, `acc_giao_hoan`, `acc_chi_hong` (thành tựu). Các bảng dưới giữ làm tham chiếu. Hai NPC (thẻ `NT-01`, `NT-02`, tick 25/12) đã vào `NPCS` + `COSMETIC_NPCS`, cùng bốn mục shop `hat_toa_la`, `hat_ngoc_nghi`, `acc_dai_lua`, `acc_mat_nac` (lời thoại đã sửa cho khớp hàng bán; Cầm Tú đứng ở `TOWN_PX` +45, +175 để không sát Dạ Giang). Y phục, áo choàng, ngoại hình vũ khí và `boots_*` đã vào `COSMETICS` sau đó (#2868 và các lô sau; rà 28/12: mọi ô đạt mục tiêu đợt 1 của #2003). Hài mã 1 có hình nhưng trùng hài mặc định nên không đưa làm mục khởi đầu.

## Quy ước dữ liệu

- `id`: khoá bền (theo tên hiển thị, đã đổi theo góp ý review #2082 — xem lịch sử dưới). `COSMETIC_ID_RE = /^[a-z][a-z0-9_]{1,47}$/`.
- `code`: số nguyên >= 1, duy nhất **trong một ô**, **chỉ thêm không dùng lại** (mục gỡ = `retired: true`). Khi đưa vào mã, chọn `code` kế tiếp của ô (giữ khoảng trống nếu ô đã có mục trên main).
- `for`: mọi mục dưới đây là `"chung"`.
- Màu da / màu tóc / màu mắt / nhuộm KHÔNG ở đây (bảng màu của client, không qua `COSMETICS`).
- Vũ khí (weaponSkin) **chỉ đổi nét vẽ**, không đụng chỉ số.

---

## Phần của E — các ô y phục / hài / áo choàng / ngoại hình vũ khí

> Ô của E. Các mục **thành tựu** của bốn ô này (`outfit_hac_phong/am_suong/han_van`, `boots_xich_mang`, `cloak_han_dia/yeu_huyet`, `ws_giao_hon`) **ĐÃ có trong `COSMETICS`** (nguồn thành tựu không cần hình shop/NPC, được mục 82 cho phép). Dưới đây là các mục **shop** của bốn ô này, **chờ hình lớp** mới đưa vào.

### Y phục (outfit) — shop

| id | Tên hiển thị | Giá (Linh thạch) | Mô tả |
|----|--------------|------------------|-------|
| `outfit_thuong` | Y phục thường | 1500 | Áo vải gọn gàng của đệ tử mới nhập môn, đơn giản mà đứng dáng. |
| `outfit_giac_dao` | Y phục giác đạo | 2200 | Áo màu trầm, dành cho người ưa lặng lẽ tu hành một mình. |
| `outfit_tuyet_dao` | Y phục Tuyết Đảo | 4000 | Áo trắng tinh viền băng, phong cách thanh thoát phương bắc. |

### Hài (boots) — shop

| id | Tên hiển thị | Giá (Linh thạch) | Mô tả |
|----|--------------|------------------|-------|
| `boots_da_nhe` | Hài da nhẹ | 1000 | Giày da mềm, đi đứng khẽ khàng, thích hợp cho việc lén lút. |
| `boots_phi_van` | Hài phi vân | 2500 | Giày thêu vân mây, bước đi nhẹ như lướt trên mây. |
| `boots_tuyet_li` | Hài tuyết lí | 3000 | Giày lông tuyết li, ấm áp, dành cho người ở chốn băng hàn. |

### Áo choàng (cloak) — shop

| id | Tên hiển thị | Giá (Linh thạch) | Mô tả |
|----|--------------|------------------|-------|
| `cloak_bach_tuyet` | Áo choàng bạch tuyết | 3000 | Choàng trắng như tuyết, nhẹ tênh, dành cho người ở miền băng giá. |

### Ngoại hình vũ khí (weaponSkin) — shop

| id | Tên hiển thị | Giá (Linh thạch) | Mô tả |
|----|--------------|------------------|-------|
| `ws_thanh_van` | Thanh vân kiếm ý | 3500 | Lưỡi kiếm nổi vân mây nhạt, thanh thoát như kiếm khách giang hồ. |
| `ws_le_hoa` | Lệ hoa hỏa vũ | 3500 | Vũ khí loé hoa lửa mỗi khi vung, rực rỡ mà nóng bỏng. |
| `ws_bang_tinh` | Băng tinh kiếm quang | 4500 | Vũ khí phủ lớp tinh băng lạnh giá, ánh sáng xanh mờ. |

---

## Phần của D — các ô mũ / phụ kiện

> Ô của D. **Tất cả** mục của hai ô này (shop lẫn thành tựu) đều **chờ hình lớp** của D, chưa có gì trong `COSMETICS`. D đưa vào khi làm phần của D.

### Mũ (hat)

| id | Tên hiển thị | Nguồn | Giá / Thành tựu | Mô tả |
|----|--------------|-------|-----------------|-------|
| `hat_phat_quan` | Phát quan | shop | 1200 | Mũ quan văn giản dị, cài trên búi tóc, dáng vẻ nho nhã. |
| `hat_toa_la` | Mũ toả la | shop | 1800 | Mũ rộng vành che nắng, tiện cho người đi đường dài. |
| `hat_ngoc_nghi` | Mũ ngọc nghi | shop | 3500 | Mũ đính ngọc nhỏ, dành cho những dịp lễ trọng của tông môn. |
| `hat_thien_phong` | Mũ thiên phong | thành tựu | `sk_top_1` (vào nhóm đóng góp nhiều nhất của một trận trùm thế giới) | Mũ cánh chim bay, tặng kèm khi vào nhóm đóng góp nhiều nhất của một trận trùm thế giới. |

### Phụ kiện (accessory)

| id | Tên hiển thị | Nguồn | Giá / Thành tựu | Mô tả |
|----|--------------|-------|-----------------|-------|
| `acc_ngoc_boi` | Ngọc bội thanh tâm | shop | 1200 | Ngọc đeo trước ngực, màu dịu, điểm nhấn nhẹ cho mọi bộ y phục. |
| `acc_dai_lua` | Dải lụa mờ ảo | shop | 1800 | Dải lụa bay bay theo gió, thêm phần tiêu tiên nhàn hạ. |
| `acc_mat_nac` | Mặt nạ bán nguyệt | shop | 2600 | Mặt nạ che nửa mặt, bí ẩn, dành cho kẻ ưa ẩn danh. |
| `acc_quan_uy` | Huy hiệu quan uy | thành tựu | `pk_thang_10` (thắng mười trận PK) | Huy hiệu vinh danh người thắng mười trận PK, sáng giữa đám đông. |
| `acc_giao_hoan` | Ngọc giao hoàn | thành tựu | `trum_giao_1` (hạ Hắc Giao lần đầu) | Ngọc chạm hình giao long, phần thưởng khi hạ Hắc Giao lần đầu. |
| `acc_chi_hong` | Chỉ hồng thập kiếp | thành tựu | `kiep_10` (mười kiếp luân hồi) | Sợi chỉ đỏ gắn với mười kiếp luân hồi, dấu tích người bất tử. |

---

## Hai NPC ngoại trang (Lạc Hà Trấn)

> Chờ hình lớp của các mục shop + sprite NPC (mục 82). Khi đưa vào: thêm vào `shared/src/npcs.ts` (`NPCS`), khai vai trong `COSMETIC_NPCS`, vẽ sprite ở `client/scripts/gen-assets.mjs` (`drawNpcSprite` cfg + danh sách atlas), giữ dòng giới thiệu đầu trong `shared/src/npc-dialogue.test.ts` (`ORIG_INTROS`), kiểm độ dài / không chữ Hán / không xưng "bạn" như các NPC khác. Vị trí `x/y` tương đối theo `TOWN_PX` (điều chỉnh khi dựng sprite).

> Hình ĐÃ DUYỆT 25/12/2026 (thẻ `NT-01` Tống Cẩm Nhi, `NT-02` Cầm Tú) và đã có khung `npc-tong_cam_nhi`, `npc-cam_tu_guong` trong atlas (`NPC_NGOAI_TRANG` ở `client/scripts/gen-assets.mjs`). Khi đưa NPC vào `shared/` không cần đụng hình.

### Tống Cẩm Nhi — Người bán phục sức (`shop`)

- **id:** `tong_cam_nhi`
- **title:** "Người bán phục sức"
- **vai:** `shop` (mua mục `COSMETICS` source `shop` qua tin `lookBuy`)
- **vị trí:** `x: TOWN_PX.x - 140`, `y: TOWN_PX.y + 160`
- **màu:** `0xb07a4a`
- **lời thoại** (dòng đầu = giới thiệu, giữ nguyên khi mở rộng):
  1. "Phục sức ở đây đều do tay ta may, đạo hữu thích mẫu nào cứ nói."
  2. "Linh thạch đổi y phục đẹp, nhưng áo đẹp chỉ xứng với người dám vào sâu."
  3. "Áo viền đen kia là thưởng cho kẻ đặt chân lên đỉnh Hắc Phong, hiếm mà quý."
  4. "Mũ cánh chim chỉ dành cho người đứng đầu bảng trùm, đạo hữu có dám thi?"
  5. "Gương đồng bên kia phố đổi kiểu tóc, đổi mặt, nhớ mang theo Linh thạch nhé."

### Cầm Tú — Thợ tóc (`salon`)

- **id:** `cam_tu_guong`
- **title:** "Thợ tóc"
- **vai:** `salon` (đổi ô GỐC: da / mặt / mắt / tóc / màu tóc qua tin `lookSalon`; lần đầu mỗi nhân vật miễn phí, sau thu `LOOK_SALON_FEE`)
- **vị trí:** `x: TOWN_PX.x + 140`, `y: TOWN_PX.y + 160`
- **màu:** `0x6b8e9c`
- **lời thoại** (dòng đầu = giới thiệu, giữ nguyên khi mở rộng):
  1. "Gương đồng này soi đủ mọi kiểu tóc, khuôn mặt. Đạo hữu muốn đổi dáng vẻ nào?"
  2. "Lần đầu đổi hình là miễn phí, sau đó thu một chút Linh thạch."
  3. "Màu da cũng đổi được ở đây, chỉ giới tính là định sẵn từ khi nhập thế."
  4. "Muốn kiểu tóc lạ hơn thì ra tiệm của Tống Cẩm Nhi mua, rồi vào đây đội thử."
  5. "Trộm vía tay ta cắt tóc trăm người vẫn vững, đạo hữu yên tâm mà đổi."

> Hai NPC này **KHÔNG** vào `NPCS` / `COSMETIC_NPCS` ở PR #2082 (mục 82). Lời thoại chưa vào `ORIG_INTROS` nên bộ kiểm `npc-dialogue.test.ts` không kiểm; khi đưa NPC vào `NPCS` thì thêm dòng giới thiệu vào `ORIG_INTROS` và đảm bảo không trùng dòng với các NPC khác.

---

## Lịch sử đổi id (góp ý review #2082, commit `8ab48a00`)

Các id đã đổi để khớp tên hiển thị / dễ đọc; dữ liệu trong tệp này dùng id **sau khi đổi**:

| id cũ | id mới |
|-------|--------|
| `song_cam_nhi` (NPC) | `tong_cam_nhi` |
| `outfit_bai_dao` | `outfit_thuong` |
| `boots_xac_man` | `boots_xich_mang` (đã ở `COSMETICS`) |
| `acc_mien_dao` | `acc_dai_lua` |
| `acc_kep_choi` | `acc_chi_hong` |
| `ws_li_hoa` | `ws_le_hoa` |
