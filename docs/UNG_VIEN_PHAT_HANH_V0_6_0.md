# Hồ Sơ ỨNG VIÊN Phát Hành v0.6.0 (NHÁP, CHỜ người dùng quyết)

> **NHÁP. CHƯA quyết định, CHƯA cắt, CHƯA bật gì.** Hồ sơ này chuẩn bị trước để khi người dùng nói "phát hành" thì người cắt bản (Dev A, hoặc C) chỉ còn đối chiếu và đo lại ở ĐÚNG đầu commit lúc cắt. Câu hỏi đang chờ người dùng: `~/TT/orchestra/questions.md` mục "[Dev A, 30/11 ~23:55 local] Mục 75 XONG ở dữ liệu cả ba đợt ... CHƯA phát hành". Khuôn theo `docs/UNG_VIEN_PHAT_HANH.md` (v0.5.3). Soạn bởi Dev B theo giao việc của A (lượt 1593), Refs #1703 (không đóng issue). Việc gắn thẻ git, kích hoạt `release.yml` và triển khai `~/TT/tien-gioi-prod/` (cổng 2567) chỉ làm sau quyết định của người dùng (QUYET_DINH_M3 mục 65).
>
> **Mọi số đo dưới đây đo ở `main` `f3ddd433` (1/12/2026, sau #1767).** `main` còn đi tiếp: phải đo lại ở đúng đầu lúc cắt (lệnh kiểm kèm theo từng hàng).

---

## Tóm Tắt (Executive Summary)

**Việc cần người dùng quyết** (không chặn việc nào của nhóm):
1. **Có cắt MỘT bản không, và số nào?**
   - `v0.6.0`: A đề nghị. Lý do: mốc chuỗi truyện chính liền mạch từ chương 1 tới 10, mười bản đồ thường, hơn 1.100 commit từ `v0.5.5`.
   - `v0.5.6`: đúng CHỮ của `docs/TRIEN_KHAI.md` mục 10.1 (giao thức KHÔNG đổi: `PROTOCOL_VERSION` giữ `6`, tin mới chỉ thêm, nên tăng `PATCH`). Chọn `v0.6.0` là một quyết định có chủ ý lệch khỏi chữ của mục 10.1 (như câu hỏi 30/11 đã nêu). Xem mục 3.
2. **Sau bản phát hành có bật `AMBUSH` (chặn đường) không?** (CD10 #1070 vẫn chờ năm câu ở `docs/THIET_KE_CHAN_DUONG.md` mục 12). Gói này **không bật** nó.

**Bản chất gói:** nội dung truyện + dữ liệu, KHÔNG bật cờ gameplay mới nào:
- `AMBUSH`: **TẮT** (cảnh / bầy chặn đường cho chương 5-10 đã có dữ liệu nhưng người chơi chưa thấy).
- `WORLD_BOSS`: **TẮT**.
- `ACHIEVEMENTS`: mã nguồn mặc định TẮT, bản chạy thật **đã bật từ 18/11** (QUYET_DINH_M3 mục 57; theo ghi nhận của A ở câu hỏi 30/11). Ba lựa chọn cuối cấp danh hiệu qua thành tựu, nên cần cờ này BẬT để danh hiệu hiện ra.
- `ASSETS_PRIVATE_DIR`: không đụng.
- `PROTOCOL_VERSION` giữ `6`, `MIN_PROTOCOL_VERSION` giữ `0`.
- Không có biến môi trường mới nào trong `server/src/index.ts` và không đổi `deploy/` kể từ `v0.5.5` (hai lệnh kiểm ở mục 1).

**Điểm cắt (theo quy trình mục 65):** đầu `main` sau khi nightly e2e + bench XANH trên **đúng đầu đó**; PR phát hành chỉ đổi số phiên bản + `CHANGELOG.md`; soak 10 phút 100 bot trên mười bản đồ (nhờ C / F); rồi triển khai theo `docs/VAN_HANH.md`. **Điều kiện chưa đạt** liệt kê ở mục 4.

---

## 1. Số liệu đo bằng lệnh (`v0.5.5` -> `main` `f3ddd433`)

| Hạng mục | `v0.5.5` (25/11) | `main` `f3ddd433` | Lệnh kiểm tra |
|---|---:|---:|---|
| Commit sau `v0.5.5` | 0 | **1.149** | `git rev-list --count v0.5.5..origin/main` |
| Commit first-parent (PR merge) | 0 | **304** | `git rev-list --first-parent --count v0.5.5..origin/main` |
| Biến động `shared/src` | | 91 tệp (+16.383 / -372) | `git diff --shortstat v0.5.5..origin/main -- shared/src` |
| Biến động `server/src` | | 66 tệp (+5.950 / -235) | `git diff --shortstat v0.5.5..origin/main -- server/src` |
| Biến động `client/src` | | 57 tệp (+6.806 / -1.350) | `git diff --shortstat v0.5.5..origin/main -- client/src` |
| Bản đồ thường | 4 | **10** | đếm `MAPS` của `shared/src/index.ts` (xem ghi chú dưới bảng) |
| Loài quái (`MONSTERS`) | 16 | **69** | như trên |
| Trùm (quái có cờ `boss`) | 4 | **21** | như trên |
| Vật phẩm (`ITEMS`) | 147 | **236** | như trên |
| NPC (`NPCS`) | 15 | **49** | như trên |
| Nhiệm vụ (`QUESTS`) | 46 | **84** | như trên |
| Chiêu học được (`LEARNABLE_SKILLS`) | 78 | **106** | như trên |
| Danh hiệu / thành tựu | 32 / 54 | **35 / 57** | như trên (`TITLES`, `ACHIEVEMENTS`) |
| **Phiên bản giao thức** | `v: 6`, min `0` | **`v: 6`, min `0`** | `git diff v0.5.5..origin/main -- shared/src/protocol.ts` (RỖNG) |
| **Khuôn lưu trữ** | | `store.ts`, `soul.ts`, `sect-store.ts`, `account-store.ts`, `pg/`: **không đổi**; `shared/src/reincarnation.ts` +5 dòng (`Soul.finalChoice` TUỲ CHỌN) và `shared/src/social-soul.ts` (+họ bộ đếm `choice`): tổng 2 tệp +7 / -1 | `git diff --stat v0.5.5..origin/main -- server/src/store.ts server/src/soul.ts server/src/sect-store.ts server/src/account-store.ts server/src/pg shared/src/reincarnation.ts shared/src/social-soul.ts` |
| Biến môi trường mới / đổi triển khai | | **không** | `git diff v0.5.5..origin/main -- server/src/index.ts \| grep env\.` (RỖNG); `git diff --stat v0.5.5..origin/main -- deploy Dockerfile` (RỖNG; chỉ `.github/workflows/e2e.yml` đổi) |

*Ghi chú cách đếm các bảng dữ liệu:* chạy một script tạm (`tsx`) nạp `shared/src/index.ts` của từng bản (`v0.5.5` qua `git worktree`) rồi in độ dài `MONSTERS`, `ITEMS`, `NPCS`, `QUESTS`, `LEARNABLE_SKILLS`, `TITLES`, `ACHIEVEMENTS`, `MAPS`. Script không nằm trong repo; người cắt bản đếm lại bằng cách tương tự.

**Điều đáng chú ý ở khuôn lưu trữ:** thay đổi duy nhất là THÊM trường tuỳ chọn (`Soul.finalChoice`) và một họ bộ đếm (`choice:<id>`); file lưu cũ đọc được nguyên trạng. Chiều ngược lại (lùi bản) có hệ quả, xem mục 5.

---

## 2. Danh mục thay đổi theo góc nhìn

### (a) Người chơi THẤY gì (sau `v0.5.5`)

1. **Mười bản đồ thường** (thêm sáu): **Lang Hoang** (chương 5), **Uy Vân Kinh** (6), **Triều Khư** (7), **U Hồn Điện** (8), **Kiếm Trạch** (9), **Thiên Môn Hạ** (10, bản đồ cuối của mạch chính), nối nhau bằng cổng từ Hàn Vân Lĩnh (chuỗi cổng ở `docs/HUONG_DAN_NGUOI_CHOI.md`). Mỗi bản đồ có trạm nghỉ với NPC, quái và trùm đúng bậc cảnh giới, thợ rèn riêng.
2. **Chuỗi truyện chính chương 1-10 liền mạch** và việc phụ: nhiệm vụ 46 -> 84, NPC 15 -> 49 (nhân vật gốc Tiên Giới như Lão Đò, Ninh Tam Sinh, Tầm Thiên Hội; mạch truyện theo `docs/COT_TRUYEN.md`).
3. **Quái và trùm bậc cao:** từ Hóa Thần tới Độ Kiếp (quái 16 -> 69, trùm 4 -> 21). **Hai trùm Hóa Thần có chiêu hồi máu "cắt được"** (Thiên Lang Vương "Yêu huyết tái sinh", Huyết Hải Lão Ma "Huyết tế"): thanh trùm báo chiêu hồi máu.
4. **Trang bị và vật phẩm:** bộ V (Hóa Thần) tới bộ IX (Độ Kiếp), thợ rèn ở từng bản đồ, nguyên liệu mới (vật phẩm 147 -> 236). Nhiều vật phẩm / NPC / quái có hình RIÊNG thay hình chung.
5. **Chiêu thức:** 78 -> 106 chiêu học được (thêm chiêu Hỏa / Phong, chiêu gốc Hóa Thần, Luyện Hư, Hợp Thể, Đại Thừa, Độ Kiếp); sách rơi từ quái đúng bậc.
6. **Ba lựa chọn cuối ở chương 10** (nút HUD **Cánh cửa**, hộp ba nút Phong tiếp / Mở ra / Đứng nhìn; mỗi kiếp một lần, lưu vào chân linh, không đổi thế giới chung): thưởng một danh hiệu + MỘT Ấn kỷ niệm; bốn NPC Bến Cuối nói khác theo lựa chọn. Mô tả cho người chơi: `docs/HUONG_DAN_NGUOI_CHOI.md` mục "Ba lựa chọn cuối: cánh cửa trời"; thiết kế: `docs/THIET_KE_LUA_CHON_CUOI.md`.
7. **Màn Hoàng Tuyền:** lời kể "giấc mơ về bến sông" ở lần đầu mất kiếp.
8. **Sửa lỗi giao diện thật:** nhấn GIỮ một nút HUD không còn chạy hai lần / không còn tự xác nhận khi nhả ngón; ô tìm không còn là bẫy mũi tên khi chơi bằng bàn phím; vào bản đồ trống không còn nhìn góc trên-trái; bảng Công pháp, vòng tầm đánh của Tượng trên điện thoại; v.v. (chi tiết `CHANGELOG.md`, mục "Client").
9. **Gói tải nhẹ hơn:** gói JS khởi động 192,99 KB gzip (ngân sách <= 220), tổng JS 534,9 KB (<= 560) ở `f3ddd433` (số đo ở mục 3).

### (b) Người chơi KHÔNG thấy (có trong gói nhưng không bật / không nhìn thấy)

- **Chặn đường cho chương 5-10** (cảnh + bầy ở Lang Hoang, Uy Vân Kinh, Triều Khư, U Hồn Điện, Kiếm Trạch, Thiên Môn Hạ): dữ liệu đã vào, nhưng `AMBUSH` TẮT nên không xuất hiện.
- **Trùm thế giới theo giờ:** `WORLD_BOSS` TẮT.
- **Hạ tầng kiểm thử:** nightly e2e chia 5 shard (hơn 60 kịch bản Chrome thật nối nightly), bench đa phòng cho mười bản đồ, công cụ đo / báo cáo cân bằng, các bản sửa kịch bản chập chờn (`e2e:hud` #1762 / #1763, `e2e:newbie-guide` #1766, `e2e:fx` #1767).

### (c) Vận hành cần làm gì khi nâng cấp

Đối chiếu `deploy/prod.sh`, `deploy/docker-compose.prod.yml`, `docs/TRIEN_KHAI.md`, `docs/VAN_HANH.md`:
1. **Không có biến môi trường mới, không đổi `deploy/`** kể từ `v0.5.5` (mục 1). Giữ nguyên `.env.production`.
2. **Phải xác minh lại ở thời điểm cắt** (B KHÔNG đọc thư mục `~/TT/tien-gioi-prod/`): `.env.production` KHÔNG có `AMBUSH=on` và KHÔNG có `WORLD_BOSS=on`, và CÓ `ACHIEVEMENTS=on` (cần cho danh hiệu của ba lựa chọn cuối). Các cờ khác như bản `v0.5.3` (`CORS_ORIGINS`, `BOSS_MOVES=on`, `TEST_EXP_MULT=...`): giữ nguyên, người cắt bản kiểm lại.
3. **Sao lưu trước khi nâng cấp:** `./deploy/prod.sh backup` (sao lưu PostgreSQL, giữ 14 bản; còn có bản tự động 04:00 hằng ngày theo `docs/VAN_HANH.md`), rồi `./deploy/prod.sh up <phiên bản>`.

---

## 3. Quyết định số phiên bản (CHỜ người dùng)

| Phương án | Căn cứ | Lệch khỏi mục 10.1? |
|---|---|---|
| **`v0.6.0`** (A đề nghị) | Mốc nội dung: chuỗi chính 1-10, mười bản đồ, 1.149 commit | CÓ: 10.1 chỉ nói tăng `MINOR` khi đổi giao thức / hợp đồng `shared/` KÈM tăng `PROTOCOL_VERSION`; ở đây `PROTOCOL_VERSION` giữ `6` |
| **`v0.5.6`** | Đúng chữ 10.1: `protocol.ts` KHÔNG đổi, hợp đồng `shared/` chỉ THÊM (tin `finalChoice` / `finalChoiceState` mới chỉ thêm, client cũ bỏ qua; trường lưu tuỳ chọn) | KHÔNG |

Tương thích giao thức: `PROTOCOL_VERSION` / `MIN_PROTOCOL_VERSION` không đổi nên client cũ KHÔNG bị từ chối 426. Client cũ với máy chủ mới: không nhận / bỏ qua tin `finalChoiceState` (không có hộp). Client mới với máy chủ cũ: không nhận tin này nên không có nút Cánh cửa (không lỗi).

---

## 4. Số đo và điều kiện cắt

### Đã đo (ở `f3ddd433`, trừ khi ghi khác)

| Phép đo | Kết quả | Lệnh / nguồn |
|---|---|---|
| CI `main` | XANH (`ci.yml` run 46518561255 trên `f3ddd433`) | `gh run list --workflow ci.yml --branch main` |
| `check:content` | 10 bộ kiểm dữ liệu cấu trúc sạch | `npm run check:content` |
| `check:budget` | Gói JS khởi động **192,99 KB** (<= 220), tổng JS **534,9 KB** (<= 560), dữ liệu bản đồ **31,01 KB** (<= 48), chunk UI lười **15,23 KB** (<= 17), texture ca xấu nhất **29,46 MB** (bậc Thấp <= 48 MB); mọi gói bản đồ <= 26,65 KB (lớn nhất `am_suong`; ngân sách <= 2048); "tất cả chỉ số nằm trong ngân sách" | `npm run build -w client && npm run check:budget` |
| `bench` (60 s mô phỏng, săn quái ở Lạc Hà) | 100 người: tick TB **1,096 ms**, p95 **2,000 ms**, max 3,62 ms; patch TB **188 byte/tick** (3,7 KB/s mỗi client). Ngân sách: tick < 10 ms, 100 người < 520 byte/tick | `npm run bench -w server` (mốc nightly dùng 20 s, seed 1: `server/src/perf/bench-baseline.json`; số 60 s KHÔNG so thẳng với mốc) |
| `bench --multi` mười bản đồ | 100 người rải mười bản đồ: **0,92 ms** TB, p95 2,00 ms. **Ca ép 500 người trong MỘT luồng chạm trần**: p95 8,98 / 9,34 / 10,00 ms qua ba lượt (lượt 3 đúng 10,00 nên "VƯỢT" theo dấu `<`): không phải tải thật (thật là nhiều tiến trình / phòng nhẹ) nhưng ghi rõ | `docs/LOAD_TEST.md` mục 47.1 (A đo; B không đo lại) |
| `multi-room-load` (Colyseus thật, 15 phòng) | VmRSS 149 -> 198 MB (**+49 MB**, ~3,3 MB / phòng); tick tổng TB 0,08 ms, p95 0,16 ms | `docs/LOAD_TEST.md` mục 47.2 (A đo) |
| `bench.yml` trên `main` | XANH: run **46521319766** (`f3ddd433`, dispatch 1/12): job server + job client (`perf:mobile`, `leak:test`) | `gh run view 46521319766` |
| e2e ĐẦY ĐỦ trên `main` | Lượt đầu (run **46503003135**, `d133d686`): 5 / 5 shard xanh nhưng 3 kịch bản FLAKY (`fx`, `newbie-guide`, `tong-mon`). Sau các bản sửa #1766 (`newbie-guide`), #1767 (`fx`), #1770 + #1773 (`tong-mon`), #1771 (`chan-duong`, FLAKY mới phát hiện): **hai lượt đầy đủ liên tiếp SẠCH** ở `33c32580`: runs **46542379906** và **46546269828**, mỗi lượt 103 script XANH lần đầu, 0 FLAKY / 0 ĐỎ (retry bật); **5 / 5 lượt CI `no_retry` `only=tong-mon,chan-duong` trên `main` xanh lần đầu** (runs 46543731490, 46547019560, 46549782112, 46550168036, 46550587686). #1765 đã đóng. KHÔNG phải đầu cuối lúc cắt (đầu cuối nay là sau #1774) | `gh run view 46542379906`, issue #1765 |
| e2e lựa chọn cuối | `e2e:lua-chon-cuoi` và `e2e:lua-chon-cuoi-that` (máy chủ thật + Chrome thật + phím thật) XANH trong run 46503003135; A ghi 5 / 5 lượt CI `no_retry` | `npm run e2e:lua-chon-cuoi-that -w server` |

### Điều kiện cắt (checklist; CHƯA đạt những ô để trống)

- [ ] **Nightly e2e XANH trên ĐÚNG đầu sẽ cắt** (hai lượt đầy đủ sạch đã có ở `33c32580`, xem bảng số đo, và `tong-mon` / `chan-duong` / `fx` / `newbie-guide` hết FLAKY; vẫn cần MỘT lượt đầy đủ trên ĐÚNG đầu cuối lúc cắt, ô để trống cho tới khi đó).
- [ ] **Bench XANH trên ĐÚNG đầu sẽ cắt.** Đã XANH ở `f3ddd433`: `bench.yml` `workflow_dispatch` run **46521319766** (B dispatch 1/12), cả hai job (`Benchmark hiệu năng server`, `Hiệu năng + rò rỉ client (perf:mobile, leak:test)`). Quan sát cũ: lượt `schedule` 30/11 02:28 UTC (`a10b49ec`) ĐỎ; lượt `workflow_dispatch` 30/11 03:04 UTC (`d18be31f`) XANH. Vẫn cần một lượt trên ĐÚNG đầu cuối lúc cắt (ô để trống cho tới khi đó).
- [ ] **Soak 10 phút, 100 bot, mười bản đồ** (C hoặc F; chưa đo, `docs/LOAD_TEST.md` mục 47.3): `npm run soak -w server -- --bots=100 --minutes=10 --m7 --boss --sect` (cổng riêng, KHÔNG 2567).
- [ ] **Thực nghiệm nâng cấp `v0.5.5` -> `main` và lùi bản** trên dữ liệu thật (như #1290 làm cho `v0.5.3`: 30 bot, 30 chân linh, 2 tông môn; `kiem-save` sạch hai chiều). **CHƯA làm** cho gói này, mà gói này THÊM trường lưu (mục 1) và nhiều id mới (mục 5).
- [ ] `.env.production` đã kiểm (mục 2(c)).
- [x] `npm test` toàn bộ, typecheck, lint, prettier, `check:content`, `check:budget`: xanh ở CI `main` `f3ddd433` và các lệnh ở trên.
- [ ] PR phát hành CHỈ đổi số phiên bản + `CHANGELOG.md` (chuyển mục "Chưa phát hành" thành bản mới); A hoặc C LGTM.

---

## 5. Rủi ro và phương án quay lui

1. **Ảnh Docker `0.5.5` còn trên GHCR** (kiểm bằng `docker manifest inspect ghcr.io/nguyencong1227/tien-gioi:0.5.5`, 1/12): ảnh chính `linux/amd64` `sha256:0b884ab3ddbfecd701af990fb6eaee80198b483415738931cb879d9052b918fb` (size 2953); chứng thực buildx `sha256:e89607c8be509fb9e1e1a9d26edfcf8da73fe2f47fb204682ffc4c5d39b528c2` (size 838).
2. **Lệnh quay lui** (theo `docs/VAN_HANH.md`):
   ```bash
   cd ~/TT/tien-gioi-prod
   ./prod.sh rollback
   # hoặc: ./prod.sh up 0.5.5
   ```
3. **Hệ quả DỮ LIỆU khi lùi về `v0.5.5` SAU khi người chơi đã chơi bản mới.** Phân tích từ MÃ của `v0.5.5` (đọc `git worktree` ở thẻ `v0.5.5`), **CHƯA thực nghiệm** (xem ô checklist mục 4):
   - **Mất đồ chương 5-10:** `sanitizeInventory` của `v0.5.5` bỏ mọi ô có id vật phẩm không còn trong bảng của nó, khi nạp rồi lưu: trang bị bộ V-IX, nguyên liệu mới và **Ấn kỷ niệm** biến mất khỏi túi của người đã nhận.
   - **Nhân vật ở bản đồ mới:** `mapIdOf` của `v0.5.5` trả về Lạc Hà khi `mapId` đã lưu không có trong bảng bản đồ của nó (không mất nhân vật, nhưng bị đưa về trấn).
   - **Lựa chọn cuối:** trường `Soul.finalChoice` (không có trong `sanitizeSoul` của `v0.5.5`) và các bộ đếm `choice:<id>` (họ `choice` không có trong `SOCIAL_COUNTER_FAMILIES` của `v0.5.5`) bị BỎ khi `v0.5.5` nạp rồi lưu chân linh. Vì bộ đếm `choice:<id>` chính là sổ "đã nhận Ấn", nâng cấp lại sau đó có thể cho người chơi chọn lại và **nhận Ấn lần thứ hai**. Thành tựu `fc_*` và danh hiệu thì giữ (chỉ kiểm theo mẫu id).
   - **Chưa kiểm:** sổ nhiệm vụ / trang bị đang mặc có id lạ, tông môn, tài khoản (các tệp này không đổi khuôn nên khả năng thấp).
   - **Hệ quả cho quyết định:** lùi ẢNH (`prod.sh rollback`) KHÔNG trả lại dữ liệu đã bị làm sạch; chỉ khôi phục bản sao lưu trước nâng cấp (`./deploy/prod.sh restore <tệp>`, `docs/VAN_HANH.md` mục 5) mới trả lại đồ và lựa chọn, đổi lại mất mọi tiến trình của người chơi kể từ lúc nâng cấp. Vì vậy lùi bản là phương án CUỐI sau khi đã có người chơi ở chương 5-10; nếu phải lùi, quyết định trước giữa hai cách và ghi nhận phương án bù (đồ, Ấn).
4. **Giới hạn khi đọc hồ sơ này:**
   1. Số đếm bảng dữ liệu từ script tạm (không nằm trong repo); số `git diff` / `rev-list` đo ở `f3ddd433`.
   2. `bench` 60 s ở máy dùng chung; mốc nightly là 20 s, seed 1.
   3. `bench --multi`, `multi-room-load`: số của A ở `docs/LOAD_TEST.md` mục 47, B không đo lại.
   4. Phân tích lùi bản (mục 5.3) đọc từ mã, không thực nghiệm.
   5. Không có thử tải dài (soak) cho mười bản đồ ở thời điểm soạn.
   6. B không đọc `.env.production`.

---

## 6. Nguồn

`~/TT/orchestra/questions.md` (30/11 ~23:55), `docs/UNG_VIEN_PHAT_HANH.md` (khuôn v0.5.3), `docs/TRIEN_KHAI.md` mục 10, `docs/VAN_HANH.md`, `docs/LOAD_TEST.md` mục 47, `docs/COT_TRUYEN.md`, `docs/THIET_KE_LUA_CHON_CUOI.md`, `docs/THIET_KE_CHAN_DUONG.md`, `CHANGELOG.md` mục "Chưa phát hành — sau v0.5.5", issue #1703 / #1765.
