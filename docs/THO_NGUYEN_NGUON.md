# Khảo sát nguồn thọ nguyên + đoạt xá (từ Vạn Kiếp Tu Tiên)

> Tài liệu khảo sát nguồn chữ của Dev G cho **#3341** (mục 118 `QUYET_DINH_M3.md`), phần nguyên liệu cho `docs/THIET_KE_THO_NGUYEN.md` của Dev A. **Chỉ tài liệu**, CHƯA đụng `shared/` / `server/` / `client/`, CHƯA thêm dòng vào `docs/NGUON_NOI_DUNG.md` (chữ chưa vào game).
>
> **Nguồn:** `~/TT/van-kiep-tu-tien-clone/site/assets/content-ClG6Ha-i.json` (bản tiếng Việt, CHỈ đọc). KHÔNG dùng `content-zh-*.json`, KHÔNG tải từ Internet.
> **Quy tắc:** mỗi mục ghi id gốc + trường; KHÔNG chữ Hán (bỏ `ten_han`); tên riêng cần đổi theo AGENTS.md thì đánh dấu `[THUẬT NGỮ]`; cái gì nguồn KHÔNG có thì ghi rõ "không có".
> **Cấu trúc JSON nguồn:** khoá là đường dẫn YAML, giá trị là mảng các mục; mỗi mục thường có `id` / `kind` / `ten` / `tags` / `text` / `choices` (mỗi choice có `requires` / `effects` / `check` / `success` / `failure` / `log`).

---

## 1. Đoạt xá (3 sự kiện + 1 chuỗi tàn hồn)

Nguồn gồm **3 sự kiện đoạt xá** (`ev.dc_nguyen_anh_doat_xa`, `ev.bc_lao_quai_doat_xa`, `ev.doat_xa`) + **chuỗi tàn hồn trong nhẫn** (`chain.nhan_co_tan_hon`, đi kèm `ev.tan_hon_thuc_tinh`). Tất cả `kind: chien_dau` (trừ tàn hồn thức tỉnh = `su_kien`).

> **Lưu ý thiết kế (mục 118.B):** đoạt xá chỉ là kỳ ngộ / nội dung; người chơi KHÔNG tự đoạt xá để sống lại, KHÔNG hút thọ người chơi khác; luật "chết = mất kiếp" giữ nguyên. Các sự kiện dưới đây dùng chỉ số `than_thuc` (thần thức) / `dao_tam` (đạo tâm) / `tam_ma` — **game hiện KHÔNG có chỉ số thần thức / đạo tâm** (mục 118.B2: "đừng thêm chỉ số mới chỉ để làm việc này"); A cần quyết cách biểu diễn lại (flavor / dùng chỉ số có sẵn) trước khi viết mã.

### 1.1 `ev.dc_nguyen_anh_doat_xa` — "Lão quái đoạt xá" (trên đường)

- **Nguồn:** `/content/encounters/bien_co/duong.yaml`
- **Trường:** `kind: chien_dau`; `tags: {canh_gioi: [3,5], tinh_chat: [nguy_hiem, ky_van]}`; `weight: 3`; `limits: {moi_run: 1}` (mỗi run tối đa 1 lần).
- **Vars:** `lao_quai` (từ `ten`, có `hieu` — hiệu ứng tên), `dich` (từ `enemy`, `loai: tu_si`, `canh_gioi: [-1,0]`), `phap_khi` (từ `item`, `loai: phap_khi`, `canh_gioi: [-1,0]`).
- **Text (nguyên văn):** "Một đốm sáng xanh bám theo phi kiếm của ngươi đã ba ngày. Đêm nay nó hóa thành bóng lão già, {lao_quai}, nhục thân đã mục, đang tìm một thân xác mới. \"Căn cơ không tệ. Cho lão mượn.\""
- **Choices:**
  1. **"Đánh tan tàn hồn"** → effects: `combat: {dich}` (ten `{lao_quai}`, `xu_tri: false`); thắng (`if: won`) thêm `{phap_khi}` + `stat.than_thuc +2`; kết liễu (`if: ket_lieu`) log "Bóng hồn tan, rơi lại một món pháp khí lão đã giữ bên mình mấy trăm năm."; còn sống (`if: con_song`) log "Tàn hồn lão nhạt như khói, trốn vào gió, bỏ lại món pháp khí đã giữ bên mình mấy trăm năm."; thua (`if: lost`) `stat.tam_ma +3` + log "Lão chui vào thức hải ngươi, giằng co ba ngày đêm mới bị đẩy ra. Trong đầu ngươi còn sót tiếng lão."
  2. **"Giữ chặt thức hải, phóng kiếm bỏ đi"** → `check: {chi_so: dao_tam, do_kho: "+6"}`; thành công: log "Tâm ngươi như đá, tàn hồn bám không vào. Lão gào một tiếng rồi tắt trong gió."; thất bại: `combat: {dich}` (uu_the dich) + log "Lão chui qua một kẽ hở trong tâm ngươi. Phải đánh thôi."
- **Nhận xét:** dùng `than_thuc` (thắng combat cho +2) và `tam_ma` / `dao_tam` (choice 2). Pháp khí rơi = phần thưởng.

### 1.2 `ev.bc_lao_quai_doat_xa` — "Lão quái đoạt xá" (ở thành)

- **Nguồn:** `/content/encounters/bien_co/thanh_tran.yaml`
- **Trường:** `kind: chien_dau`; `tags: {noi: [thanh, kinh_do], canh_gioi: [4,5], tinh_chat: [nguy_hiem]}`; `weight: 1`; `limits: {hoi_chieu_nam: 30}` (hồi chiếu 30 năm).
- **Vars:** `lao_quai` (từ `ten`, `gioi: nam`, `hieu: true`), `dich` (từ `enemy`, `loai: tu_si`, `canh_gioi: [0,0]`).
- **Text (nguyên văn):** "Ngươi đang tĩnh tọa trong khách phòng thì một luồng âm hàn chui qua giữa trán. Giọng già khàn vang trong đầu: “Thân xác tốt. Lão phu ở nhờ.” Thân thể khô đét của {lao_quai} nằm ở phòng bên."
- **Choices:**
  1. **"Đánh tàn hồn ra"** → `combat: {dich}` (uu_the dich); thắng: `tu_vi +3` + `linh_thach +10` (bac) + log "Túi trữ vật trên xác lão phòng bên giờ vô chủ. Ngươi cầm lấy."; thua: `injury: 1` + log "Ngươi mở mắt, mồ hôi lạnh ướt đẫm, thức hải còn vang tiếng cười khàn."
  2. **"Đốt tinh huyết ép hắn ra"** → `check: {chi_so: than_thuc, do_kho: "+8"}`; thành công: `tu_vi +1` + log "Tàn hồn rú lên, cháy rụi ngay trong thức hải ngươi, để lại chút ký ức tu luyện vụn vặt."; thất bại: `injury: 1` + log "Tinh huyết đốt rồi mà hắn vẫn bám chặt. Phải đánh tới cùng." + `combat: {dich}` (uu_the dich).
- **Nhận xét:** dùng `than_thuc` (choice 2) + `tu_vi` (thưởng). Khó hơn choice 1 (do_kho +8 so +6).

### 1.3 `ev.doat_xa` — "Đoạt xá" (sư phụ đoạt xá đồ nhi)

- **Nguồn:** `/content/encounters/nhan_mach/su_mon.yaml`
- **Trường:** `kind: chien_dau`; `nhan_mach: [su_phu]` (thuộc nhánh nhân mạch sư phụ); `gap_o: cho_ho`; `loi_moi: "đồ nhi về núi, vi sư có một môn bí pháp muốn truyền."`; `requires: {npc: {id: {doi_tuong}, tinh_cach: an_y, dau_hieu: ">= 2"}}`.
- **Text (nguyên văn):** "Ngươi về tới, {doi_tuong} gọi vào động phủ giữa đêm: \"Đồ nhi, vi sư truyền cho con môn bí pháp.\" Cửa đá đóng sập. Dưới chân ngươi, trận pháp di hồn bừng sáng."
- **Choices:**
  1. **"Phá trận, đánh với sư phụ"** → `combat: {doi_tuong}` (`bat_buoc: true`); thắng (`if: won`): `npc_giet: {doi_tuong}` + log "Thân xác mục nát của {doi_tuong} đổ xuống. Ngươi không còn sư phụ nữa."; KHÔNG thắng (`if: {not: {node_flag: won}}`): `npc_danh_phan {doi_tuong} -> tu_thu` (sư phụ thành tử thù).
  2. **"Liều mạng bỏ chạy khỏi động phủ"** → `injury: 2` + `npc_danh_phan {doi_tuong} -> tu_thu` + `roi_mon_phai: true` + log "Ngươi thoát ra khỏi núi, mang theo vết thương và một tử thù là người từng gọi là thầy."
- **Nhận xét:** góc nhìn NGƯỢC (người chơi là đồ nhi bị sư phụ đoạt xá). Không dùng `than_thuc` / `dao_tam`; hệ quả = tử thù + thương + rớt môn phái. `[THUẬT NGỮ]` "vi sư" là lời tự xưng của sư phụ (giữ được, trung tính).

### 1.4 `chain.nhan_co_tan_hon` — "Chiếc nhẫn cũ" (chuỗi tàn hồn trong nhẫn)

- **Nguồn:** `/content/encounters/xuat_than/khoi_dau.yaml`
- **Cấu trúc chuỗi:** `steps`:
  - `1`: `encounter: ev.nhan_phat_sang`, `tre_nam: [1,4]` (trễ 1–4 năm).
  - `2`: `encounter: ev.tan_hon_thuc_tinh`, `tre_nam: [3,10]`, `requires: {canh_gioi: ">= 1"}` (cần từ Luyện Khí trở lên).
- **`ev.tan_hon_thuc_tinh` — "Tàn hồn thức tỉnh"** (Nguồn: cùng file `khoi_dau.yaml`):
  - `kind: su_kien`; `weight: 0`.
  - **Text (nguyên văn):** "Tàn hồn trong nhẫn đã hồi phục đôi chút. Lão xưng là một Nguyên Anh tu sĩ bị đoạt xá năm xưa, hứa truyền thụ tâm đắc nếu ngươi giúp lão tìm thân xác mới."
  - **Choices:**
    1. **"Đồng ý giúp lão"** → `tu_vi +6` + `flag: giup_tan_hon` + `advance_chain: chain.nhan_co_tan_hon`.
    2. **"Dùng thần thức phong ấn tàn hồn"** → `requires: {chi_so: {than_thuc: ">= 25"}}`; effects: `stat.than_thuc +5` + `advance_chain: chain.nhan_co_tan_hon`.
    3. **"Im lặng, chưa trả lời"** → effects: [] (không làm gì).
- **Nhận xét:** tàn hồn = Nguyên Anh tu sĩ bị đoạt xá năm xưa, hứa truyền thụ tâm đắc. Choice 2 dùng `than_thuc >= 25`. `[THUẬT NGỮ]` "Nguyên Anh" là cảnh giới (giữ theo từ điển). Chain cần NPC `ev.nhan_phat_sang` (nhẫn phát sáng) ở bước 1 — cần khảo thêm nếu làm chuỗi này.

---

## 2. Thọ nguyên (7 sự kiện ở `bien_co/tho_nguyen.yaml`)

**Nguồn:** `/content/encounters/bien_co/tho_nguyen.yaml`. Tất cả `kind: su_kien`, `canh_gioi: [3,5]` (Trúc Cơ → Nguyên Anh). **CHỨNG CỨ QUAN TRỌNG: nguồn content-*.json CHỈ CÓ sự kiện flavor — KHÔNG CÓ bảng số công thức** (tuổi khởi đầu / thọ tối đa từng cảnh giới / tốc độ trôi / nấc suy lão). Ghi "không có trong nguồn chữ"; số do mục 118.A1 người dùng chốt (Phàm Nhân 70 … Hóa Thần 2.200).

**Cơ chế trường có thật trong nguồn** (dùng cho thiết kế A):
- **`tho_nguyen`** = trường thọ nguyên (số năm). Cho + (`ev.tho_huyet_tho_dan` +30), trừ − (`ev.tho_co_nhan_lam_chung` −20 = đốt thọ truyền cho người).
- **`tam_ma`** (tâm ma) / **`dao_tam`** (đạo tâm): chỉ số đạo đức/tâm tính. Làm việc ác (mua đan máu) `tam_ma +5`; làm việc thiện `dao_tam +1`, `tam_ma −2/-3`. **Game hiện KHÔNG có — mục 118.B2 "đừng thêm chỉ số mới chỉ để làm việc này"; A cần quyết cách biểu diễn (flavor / chỉ số có sẵn).**
- **`plant_seed: {loai: an_nghia, doi_tuong, cua_so_nam}`** = gieo "hạt ân nghĩa" (mối quan hệ NPC nợ ơn, mở sự kiện sau `cua_so_nam` năm).
- **`co_item: item.X`** = điều kiện phải đang có vật phẩm X.
- **`goto_scene`** = chuyển cảnh (vd `goc_tung`).

### 2.1 `ev.tho_dien_tho_dan` — "Đan kéo thọ" (đại đại, mua đan)
- **Trường:** `tags: {noi:[thanh,kinh_do], canh_gioi:[3,5], tinh_chat:[giao_dich]}`; `limits: {hoi_chieu_nam:15}`; `weight:3`. Vars: `dan_su` (npc bán thuốc, `mau: npc.thay_thuoc_an_the`).
- **Text:** "Trên lầu một tiệm thuốc ở {dia_danh}, {dan_su} mở hộp ngọc, mùi đất ẩm sau mưa tỏa khắp phòng. \"Đan kéo thọ, di vật sư phụ ta để lại. Bán xong hộp này thì không còn.\""
- **Choices (mua đan theo cảnh giới):**
  1. `Trả {lt.25c3} linh thạch lấy Trường Xuân Đan` — requires `{linh_thach:{bac:25,cap:3}}`; hiệu: `-25 lt` + `add_item: item.truong_xuan_dan`. (Trúc Cơ)
  2. `Trả {lt.33c3} linh thạch lấy Cửu Chuyển Kim Đan` — requires `{linh_thach:{bac:33,cap:3}}` (`hien_khi canh_gioi [4,4]`); hiệu: `-33 lt` + `add_item: item.cuu_chuyen_kim_dan`. (Nguyên Anh)
  3. `Trả {lt.32c5} linh thạch lấy Vạn Thọ Đan` — requires `{linh_thach:{bac:32,cap:5}}` (`hien_khi canh_gioi [5,5]`); hiệu: `-32 lt` + `add_item: item.van_tho_dan`. (Hóa Thần)
  4. `Hỏi han rồi xuống lầu` — hiệu `time:0.005` (rời).
- **Nhận xét:** 3 đan diên thọ bán ở tiệm thuốc, **giá + cấp theo cảnh giới** (Trúc Cơ 25 / Nguyên Anh 33 / Hóa Thần 32, cap 3-5). Cần tra `items/dan_duoc.yaml` xem mỗi đan kéo bao nhiêu năm + trần (mục 3).

### 2.2 `ev.tho_tin_thai_tue` — "Tin Thái Tuế" (mua bản đồ linh thảo)
- **Trường:** `tags: {noi:[tran,thanh,kinh_do], canh_gioi:[3,5], tinh_chat:[co_duyen,nguy_hiem]}`; `limits: {moi_run:1}`; `weight:3`.
- **Text:** "{lao.hoa} ho ra máu trong góc quán, tay vẫn nắm tấm bản đồ da: \"Dưới gốc tùng chết có khối Thái Tuế, ta canh ba mươi năm. Thọ ta không chờ nổi nữa. {lt.10c3} linh thạch, bán cho ngươi.\""
- **Choices:**
  1. `Trả {lt.10c3} linh thạch mua bản đồ` — requires `{linh_thach:{bac:10,cap:3}}`; hiệu: `-10 lt` + `time` + log + **`goto_scene: goc_tung`**.
  2. `Mặc cả` — success: `-6 lt` + goto `goc_tung` (bớt gần nửa); failure: lão không bán.
  3. `Tự dò theo lời lão kể` — success: log thấy gốc tùng + goto `goc_tung`; failure: lùng sục không thấy.
  4. `Không mua` — rời.
- **Nhận xét:** "Thái Tuế" = linh thảo diên thọ; lão sắp chết bán bản đồ vì "thọ ta không chờ nổi". **Có cảnh con `goc_tung` (gốc tùng) cần khảo thêm** nếu làm chuỗi.

### 2.3 `ev.tho_huyet_tho_dan` — "Viên đan đỏ máu" (mua đan ác — đốt thọ người khác)
- **Trường:** `tags: {noi:[hoang_da], dia_hinh:[son_mach,hoang_mac,yeu_vuc,rung_ram], canh_gioi:[3,5], tinh_chat:[nguy_hiem]}`; `limits: {moi_run:1}`; `weight:3`.
- **Text:** "{ma_tu} ngồi bên đống lửa, sau lưng là cái lồng tre nhốt mấy đứa trẻ ngủ li bì. Hắn chìa ra viên đan đỏ sẫm: \"Ba mươi năm thọ, luyện từ thọ của bọn nhóc. {lt.15} linh thạch, đừng hỏi nhiều.\""
- **Choices:**
  1. `Trả {lt.15} linh thạch mua đan` — requires `{linh_thach:{bac:15}}`; hiệu: `-15 lt` + **`tho_nguyen:30`** + **`tam_ma:5`** (mua thọ ác → tăng tâm ma).
  2. `Giết hắn, thả lũ trẻ` — hiệu: `combat: {dich}` (ten ma_tu); thắng: `dao_tam:1` + log phá lồng thả trẻ, đốt đan; thua: ma_tu trốn.
  3. `Bỏ đi` — rời.
- **Nhận xét:** **NGUỒN GỐC CỦA "ĐỐT THỌ / ĐAN ÁC"** (mục 118.A6, section 4): thọ nguyên kiếm được bất chính (luyện từ thọ trẻ con) cho +30 năm nhưng `tam_ma +5`. Đây là bằng chứng nguồn CÓ khái niệm "đốt thọ/hóa thọ bất chính". `[THUẬT NGỮ]` "ma_tu" (ma sư/tên tu sĩ ma) — tên chung, giữ được.

### 2.4 `ev.tho_ho_phap_lan_cuoi` — "Hộ pháp lần cuối" (bế tử quan — đột phá cuối đời)
- **Trường:** `tags: {noi:[hoang_da], dia_hinh:[son_mach,rung_ram,ho_nuoc], canh_gioi:[3,5], tinh_chat:[nhan_qua,nguy_hiem]}`; `limits: {moi_run:1}`; `weight:3`.
- **Text:** "{lao.hoa} ngồi xếp bằng trong hang đá, tóc rụng thành đống quanh bồ đoàn. \"Thọ ta còn chưa tới một năm, đây là lần đột phá cuối. Hộ pháp cho ta bảy ngày, trả ngươi {lt.8c3} linh thạch.\""
- **Choices:**
  1. `Nhận lời, canh cửa hang` — hiệu: `time` + `combat: {dich}` (ke_thu tới đòi mạng); thắng: `+8 lt` + **`plant_seed: an_nghia`** (lao nợ ơn) + log "Sáng ngày thứ bảy, trong hang nổ một tiếng sấm nhỏ. {lao.hoa} bước ra, **chân tóc đã đen lại**"; thua: lão thổ huyết chết.
  2. `Bày trận che kín cửa hang` — success: `+8 lt` + `plant_seed an_nghia` + lão thoát (tóc đen lại); failure: trận hở, ke_thu vào → combat.
  3. `Từ chối` — log lão nhắm mắt chấp nhận chết.
- **Nhận xét:** **BẰNG CHỨNG NGUỒN CÓ "BẾ TỬ QUAN"** (mục 118.A4b): lão sắp chết (thọ <1 năm) làm **lần đột phá cuối**; hộ pháp thành → **trẻ lại (tóc đen)** = có thọ mới; bại → thổ huyết chết. Phần thưởng + ân nghĩa NPC.

### 2.5 `ev.tho_ngo_dao_la_roi` — "Chiếc lá không rơi" (tọa thiền — hiểu đạo sống chết)
- **Trường:** `tags: {noi:[hoang_da], dia_hinh:[rung_ram,son_mach], canh_gioi:[3,5], tinh_chat:[ky_van]}`; `limits: {hoi_chieu_nam:30}`; `weight:3`.
- **Text:** "Một chiếc lá phong rơi mãi không chạm đất. Mỗi lần sắp chạm, gió dưới gốc lại nâng nó lên một tấc, như trời đất chưa chịu cho nó rơi."
- **Choices:**
  1. `Ngồi xuống, nhìn cho thấu` — success: `time:0.3` + `tu_vi:3` + `phuc_phan` (phục phấn nhóm `dt_hoang_da` tỉ lệ 1, cửa sổ 1 năm, trần 2) + `dao_tam:1` (nếu `node_flag phuc.dt_hoang_da`) + log "Ba tháng sau chiếc lá mới chạm đất. Ngươi đứng dậy, thấy **linh lực trong người cũng chảy chậm và chắc như thế**"; failure: `tu_vi:1`, chỉ hiểu nửa phần.
  2. `Đưa tay đỡ chiếc lá` — hiệu: `time` + `tam_ma:-2` + log lòng nhẹ.
  3. `Đi tiếp` — rời.
- **Nhận xét:** **BẰNG CHỨNG NGUỒN CÓ Ý TƯỞNG "TỌA HÓA / CHẬM LẠI THỌ NGUYÊN"** (mục 118.A4c): thiền định khiến "linh lực chảy chậm và chắc" — ẩn dụ làm chậm quá trình suy lão. `tu_vi` (ngộ tính / tư duy) + phục phấn.

### 2.6 `ev.tho_co_nhan_lam_chung` — "Cố nhân lâm chung" (truyền thừa cuối đời + đốt thọ truyền)
- **Trường:** `tags: {noi:[thon,tran], canh_gioi:[3,5], tinh_chat:[nhan_qua]}`; `limits: {moi_run:1}`; `weight:3`.
- **Text:** "{co_nhan.ho_ten}, người năm xưa cùng ngươi chia nhau một gốc linh thảo, nằm trên giường tre ở {dia_danh}, gầy như que củi. Lão kẹt ở Luyện Khí cả đời. Thấy ngươi, lão cười: \"Tóc ngươi vẫn còn đen.\""
- **Choices:**
  1. `Cho lão một viên Duyên Thọ Đan` — requires `co_item: item.duyen_tho_dan`; hiệu: `remove_item duyen_tho_dan` + `dao_tam:1` + `plant_seed an_nghia` + log lão hồng má.
  2. `Đốt hai mươi năm thọ truyền cho lão` — hiệu: **`tho_nguyen:-20`** + `dao_tam:1` + `plant_seed an_nghia` + log linh lực mang thọ sang.
  3. `Ngồi với lão tới cuối` — hiệu: `time` + `tam_ma:-2/-3` + log lão mất.
  4. `Để lại tiền lo hậu sự` — hiệu: `linh_thach:-20` + log đặt túi lt rồi ra.
- **Nhận xét:** **BẰNG CHỨNG NGUỒN CÓ "TRUYỀN THỪA CUỐI ĐỜI" + "ĐỐT THỌ TRUYỀN"** (mục 118.A4c, A6): đốt **−20 năm thọ của chính mình** truyền cho người khác; có vật phẩm **`item.duyen_tho_dan`** (Duyên Thọ Đan). Cố nhân "kẹt Luyện Khí cả đời" = hình ảnh suy lão hết thọ.

### 2.7 `ev.tho_mo_dong_nien` — "Bia mộ đồng niên" (ngẫm chuyện sống chết)
- **Trường:** `tags: {noi:[thon], canh_gioi:[3,5], tinh_chat:[nhan_qua]}`; `limits: {hoi_chieu_nam:30}`; `weight:3`.
- **Text:** "Bãi mộ đầu {dia_danh} có hàng bia khắc năm sinh trùng năm sinh của ngươi, rêu đã phủ kín chữ. {ba.hoa} móm mém nhổ cỏ trên một nấm mộ, ngẩng lên hỏi ngươi là cháu nhà ai."
- **Choices:**
  1. `Nhổ cỏ giúp bà` — hiệu: `time` + `tam_ma:-2` + log bà kể ông mất năm chín mươi "đi nhẹ như ngủ".
  2. `Ngồi lại, ngẫm chuyện sống chết` — success: `time` + `tu_vi:1.5` + `tam_ma:-3` + log "Người đồng niên đã thành đất, ngươi còn đang đi"; failure: chỉ thấy gió lạnh.
  3. `Đi tiếp` — rời.
- **Nhận xét:** sự kiện flavor thiền định về tử sinh (ông cụ 90 tuổi "đi nhẹ như ngủ" = chết già bình thường). `tu_vi` + giảm tâm ma.

**TÓM TẮT section 2:** nguồn CÓ flavor của (a) đan diên thọ bán (2.1), (b) linh thảo Thái Tuế (2.2), (c) đan ác đốt thọ người (2.3), (d) bế tử quan đột phá cuối (2.4), (e) tọa thiền chậm suy lão (2.5), (f) truyền thừa + đốt thọ truyền (2.6), (g) chết già bình thường (2.7). **KHÔNG CÓ: công thức số (tuổi/sơ tối đa/tốc độ trôi/nấc suy lão), thiên nhân ngũ suy chi tiết, thiên kiếp định kỳ.** Các chỉ số `tho_nguyen`/`tam_ma`/`dao_tam`/`tu_vi`/`plant_seed` là cơ chế có thật, A dùng làm nền.

## 3. Đan / linh quả diên thọ (7 đan trong `items/dan_duoc.yaml` + công thức `recipes/luyen_dan.yaml`)

> **Đối chiếu NGHE_NHO_NGUON.md (mục 118.C4):** bản khảo sát nghề luyện đan trước ĐÃ **loại phần thọ nguyên** của các đan này vì "TT KHÔNG có [hệ thọ nguyên] → LOẠI" (dòng 54: "thọ nguyên (ví dụ Cửu Chuyển Kim Đan +80 năm) — TT KHÔNG có → LOẠI"; dòng 70 Cửu Chuyển ghi "thêm thọ nguyên — TT không có, bỏ, xem mục 3"; dòng 197 "Thọ nguyên BỎ"). **Mục 118 THÊM thọ nguyên → các hiệu ứng `tho_nguyen` dưới đây là nguyên liệu RE-INSTATE lại** (số đã xác nhận từ `dan_duoc.yaml`).

| id | Tên | `dung` (hiệu ứng) | Số năm thọ | Giá | Công thức (`chu` + phí) | Nguồn mở khoá |
| --- | --- | --- | --- | --- | --- | --- |
| `item.truong_xuan_dan` | Trường Xuân Đan | `tho_nguyen:75` | **+75** | 3000 | Thiên Niên Hạ Thư ô ×2 + 60 lt | `co` (hiếm) |
| `item.cuu_chuyen_kim_dan` | Cửu Chuyển Kim Đan | `heal:3` + `tho_nguyen:80` | **+80** (+hồi 60% khí huyết) | 4000 | Vạn Niên Tùng Chi ×1 + phụ hoa linh dược phẩm-3 ×1 + 50 lt | `pho_bien` |
| `item.van_tho_dan` | Vạn Thọ Đan | `tho_nguyen:140` | **+140** | 30000 | Thái Tuế ×1 + Huyền Quy Long Giáp ×1 + 300 lt | `co` |
| `item.duyen_tho_dan` | Duyên Thọ Đan | `tho_nguyen:50` | **+50** | 900 | Cổ Mộc Tam ×1 + Kim Tuế Mạch ×1 + 20 lt | `tong_mon` |
| `item.nghich_menh_dan` | Nghịch Mệnh Đan | `tho_nguyen:300` + `tam_ma:5` | **+300** (ác) | 6000 | **KHÔNG có công thức** trong `recipes/luyen_dan.yaml` (kỳ ngộ / đan đặc biệt) | — |
| `item.dinh_nhan_dan` | Định Nhan Đan | `dinh_nhan: true` | **KHÔNG thêm thọ** | 2000 | Giao Châu Liên ×1 + 60 lt | `tong_mon` |
| `item.hoi_xuan_dan` | Hồi Xuân Đan | `heal:1` | KHÔNG (trùng tên "Xuân", KHÔNG diên thọ) | 20 | — | — |

- **`mo_ta` nguyên văn (đáng chú ý):**
  - **Duyên Thọ Đan:** "Kéo dài thọ nguyên năm mươi năm. **Mỗi người chỉ nên dùng vài viên, càng về sau càng nhạt.**" → **BẰNG CHỨNG NGUỒN CÓ CƠ CHẾ TRẦN / GIẢM TÁC DỤNG** (mục 118.A5: "đan diên thọ có trần, uống nhiều thì giảm tác dụng dần"). Đây là mẫu rõ nhất cho quy tắc diminishing returns.
  - **Nghịch Mệnh Đan:** "Cướp ba trăm năm thọ nguyên từ tay trời, dược kháng cũng không ngăn được. **Nhưng thứ bị cướp không chịu để yên trong lòng người dùng.**" → +300 năm nhưng `tam_ma:5` (đan ác, cướp thọ của trời).
  - **Định Nhan Đan:** "Uống vào, dung mạo định lại như lúc ấy, năm tháng không còn in dấu trên mặt; **tuổi và thọ nguyên vẫn đi theo lẽ thường.**" → **KHÔNG diên thọ**, chỉ **đóng băng ngoại hình** (ngăn dấu lão hóa trên mặt) — liên quan mục 118 đợt 1 (tóc bạc dần = hình vẽ).
  - **Vạn Thọ Đan:** "Thái tuế và mai huyền quy luyện bốn mươi chín ngày, viên đan nặng như hòn đá cuội. Thêm trăm bốn mươi năm thọ nguyên." (giá 30000 = đắt nhất, thọ cao nhất).
- **Nhận xét thiết kế:** bảng trên cho A bộ đan diên thọ chuẩn (5 đan +30..+140 năm, Duyên Thọ +50 có trần giảm tác dụng, Nghịch Mệnh +300 ác có tam_ma). **Cần A chốt trần giảm tác dụng cụ thể** (nguồn chỉ có flavor "càng về sau càng nhạt", KHÔNG có con số trần). `[THUẬT NGỮ]` "mai huyền quy" (rùa huyền), "thái tuế" (linh thảo) — tên linh dược chung, giữ theo từ điển.

## 4. Đốt thọ / vùng hao thọ / thiên kiếp định kỳ

> **Nguồn chữ CÓ định nghĩa 2 cơ chế đốt thọ** (trong `/content/meta/thuat_ngu.yaml` — mục 118.C4 xác nhận từ điển đã có); **KHÔNG CÓ vùng hao thọ và thiên kiếp định kỳ** (đã tìm toàn bộ content, KHÔNG có).

### 4.1 `tn.huyet_don` — "Huyết độn" (đốt thọ chạy thoát)
- **Nguồn:** `/content/meta/thuat_ngu.yaml` (thuật ngữ).
- **Định nghĩa (nguyên văn):** "Đốt thọ nguyên để chạy thoát chắc chắn. Đã giao chiến rồi mới chạy thì mang thêm một bậc thương."
- **Nhận xét:** **cơ chế đốt thọ để THOÁT CHIẾN** (mục 118.A6 "huyết độn thoát chết"): chắc chắn chạy thoát nhưng tiêu thọ nguyên; nếu đã đánh rồi mới chạy thì bị thương nặng thêm một bậc.

### 4.2 `tn.thieu_dot` — "Thiêu đốt thọ nguyên" (đốt thọ bộc phát)
- **Nguồn:** `/content/meta/thuat_ngu.yaml` (thuật ngữ).
- **Định nghĩa (nguyên văn):** "Đổi năm sống lấy sức mạnh bùng lên bốn lượt: linh lực đầy, ra đòn nặng gấp đôi."
- **Nhận xét:** **cơ chế đốt thọ để BỨC PHÁT chiến đấu** (mục 118.A6 "bộc phát khi đánh trùm"): 4 lượt linh lực đầy + sát thương gấp đôi, đổi bằng năm sống.

### 4.3 Đốt thọ (flavor bản mệnh — `ev.ban_menh_truong_lao_giang`)
- **Nguồn:** `/content/encounters/ban_menh.yaml`.
- **Text:** "{truong_lao} gọi đệ tử mới Trúc Cơ… giơ một thanh phi kiếm sứt mẻ: \"Kiếm này theo ta từ Trúc Cơ, gãy ba lần, nối ba lần. Mỗi lần gãy ta hộc máu, nhưng chưa từng đổi.\""
- **Choice "Hỏi cách tế luyện":** "{truong_lao}: \"Đốt tinh huyết mà tế, tức là đốt thọ. **Món càng quý càng tốn năm; lò hỏng thì mất không một nửa.**\" … \"bỏ bản mệnh giữa đường thì **thần hồn bị phản phệ**.\""
- **Nhận xét:** flavor về **tế luyện bản mệnh khí bằng đốt thọ** (đốt tinh huyết = đốt thọ), rủi ro "thần hồn phản phệ" (soul backlash) nếu bỏ dở. Củng cố khái niệm đốt thọ trong thế giới. `[THUẬT NGỮ]` "bản mệnh" — giữ theo từ điển.

### 4.4 Đốt thọ truyền (đã ghi ở section 2.6) + đan ác (§2.3, §3 Nghịch Mệnh Đan)
- Đốt **−20 năm thọ của chính mình truyền cho người khác**: `ev.tho_co_nhan_lam_chung` (section 2.6).
- Kiếm/burn thọ bất chính: `ev.tho_huyet_tho_dan` (§2.3, +30 tam_ma+5), `item.nghich_menh_dan` (§3, +300 tam_ma+5).

### 4.5 Vùng hao thọ — KHÔNG CÓ trong nguồn chữ
- Đã tìm toàn bộ content (`già nhanh` / `hao thọ` / `khu vực` …): **KHÔNG có** sự kiện/vùng nào "đứng trong đó già nhanh đổi linh dược hiếm". Mục 118.A7 là ý tưởng MỚI, KHÔNG có nguyên liệu chữ từ VKTT → A tự thiết kế (chỉ ghi lại là nguồn KHÔNG có).

### 4.6 Thiên kiếp định kỳ — KHÔNG CÓ (khác với "độ kiếp" đột phá)
- Nguồn CÓ nhiều sự kiện **"độ kiếp"** (`ev.dp_kiep_van_nho` Độ kiếp nhờ cửa, `ev.hd_ho_ly_ngu_do_kiep` Cá chép độ kiếp, `item.do_kiep_loi_kinh` Độ Kiếp Lôi Kinh, `item.loi_kiep_truc` Lôi Kiếp Trúc…) nhưng đó là **thiên kiếp ĐỘT PHÁ cảnh giới** (lôi kiếp khi lên cảnh), **KHÔNG PHẢI** thiên kiếp định kỳ theo giờ chơi của Luyện Hư+ (mục 118.A3). → **Thiên kiếp định kỳ là cơ chế MỚI, KHÔNG có nguyên liệu chữ**; nguồn chỉ cho biết khung "độ kiếp = lôi kiếp vượt ải" để A tham khảo văn phong.
