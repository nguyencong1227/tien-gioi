# Quái nhiều khung: hợp đồng client (mục 97, #2659)

> **Dùng cho ai:** Dev I / J (vẽ, đóng gói khung), Dev B (client chọn động tác), Dev A (duyệt hợp đồng, trạng thái server).
> **Trạng thái:** 110 loài (81 quái thường + 29 trùm) đã vào game từ 25/12/2026 (#2824: 73 quái đợt đầu, rồi 8 quái + 29 trùm sau lần tick 08:30), 28 gói. Hình mới chỉ vào gói khi người dùng tick (QUYET_DINH_M3 mục 97, 102.2); loài chưa vẽ hoặc chưa tick vẫn dùng đường cũ `mon-anim.ts` (hai khung đi + bốn hoạt ảnh một lần).

## 1. Nguyên tắc

- **Client tự suy động tác**, KHÔNG thêm trường state / tin nhắn: đứng / đi / chạy từ tốc độ đo được của vị trí (bản dựng client không có `speed` của quái, `client/build/strip-server-fields.ts`), đánh từ tin `fx` loại `mslash`, trúng đòn từ tin `dmg` có `target` là quái, chết từ việc quái biến khỏi state. Thiếu trạng thái nào thì ghi ở #2659 cho A quyết.
- **Thiếu thì rơi về cũ:** loài không có manifest (hoặc manifest hỏng, `parseMonMotion` trả `null`) dùng nguyên `mon-anim.ts`. Loài có manifest nhưng thiếu một động tác tuỳ chọn thì động tác đó bị bỏ qua (`tracker.has(...)` cho người gọi quyết định dùng hoạt ảnh cũ).
- **Chân không trượt:** đi / chạy chạy theo QUÃNG ĐƯỜNG: số chu kì = quãng đã đi / (`stride` x phóng hình). Bàn chân bám đất ở mọi tốc độ, kể cả khi quái chậm lại vì choáng / làm chậm. Trần 27 khung/giây (`MAX_GAIT_FPS`, #3970): loài bước ngắn đuổi nhanh hơn trần thì chân trượt một phần, đổi lại không nhấp nháy.
- **Không đổi luật game:** giữ cỡ khung, neo chân, vùng va chạm; không đổi cân bằng. Tải theo bản đồ (lát sau).

## 2. Tên khung

`mon-<id>-<động tác>-<số>` (số từ 0), ví dụ `mon-lang-walk-3`. `<id>` là id loài trong `MONSTERS`. Bảy động tác:

| Động tác | Khi nào | Bắt buộc | Chơi |
|---|---|---|---|
| `idle` | đứng yên | có | lặp theo giờ (`ms` mỗi khung) |
| `walk` | đi (tốc độ đo >= ~6 px/s) | có | lặp theo QUÃNG ĐƯỜNG (`stride`) |
| `run` | chạy / đuổi (từ ngưỡng chạy) | tuỳ chọn (thiếu thì chạy bằng khung `walk`) | lặp theo quãng đường |
| `attack` | tin `mslash` của quái | tuỳ chọn | một lần; `hit` = khung đòn chạm đích |
| `hurt` | tin `dmg` trúng quái | tuỳ chọn | một lần; cắt ngang đánh (đòn đánh dở chạy tiếp theo giờ thật sau đó) |
| `die` | quái biến khỏi state | tuỳ chọn | một lần rồi giữ khung cuối |
| `special` | tru / vồ / lượn / trườn / đào đất...: chơi lúc ĐỨNG YÊN, cách quãng `everyMs` x (0,6..1,4), lệch theo id quái | tuỳ chọn | một lần; không bao giờ cắt ngang đi / đánh, bị trúng đòn / đánh cắt |

Thứ tự ưu tiên khi nhiều động tác cùng đúng: chết > trúng đòn > đánh > riêng > chạy / đi > đứng.

## 3. Manifest từng loài (JSON, `v: 1`)

```json
{
  "v": 1, "w": 40, "h": 40,
  "idle":    { "n": 4, "ms": 220 },
  "walk":    { "n": 8, "stride": 11.3, "ms": 90 },
  "run":     { "n": 6, "stride": 32.4, "ms": 70 },
  "attack":  { "n": 6, "ms": 75, "hit": 3 },
  "hurt":    { "n": 3, "ms": 90 },
  "die":     { "n": 6, "ms": 110 },
  "special": { "n": 6, "ms": 130, "name": "tru", "everyMs": 9000 },
  "runFrom": 60
}
```

- `w`, `h`: cỡ khung (pixel, nguyên 8..256). `n`: số khung (nguyên 1..32). `ms`: thời lượng MỖI khung (20..2000).
- `walk` / `run`: `stride` = quãng đường (pixel KHUNG, 0,5..500) bàn chân đi hết MỘT chu kì `n` khung (số I ghi trong PR, vd Hôi Lang đi 11,3 / chạy 32,4). Client nhân với hệ số phóng hình ra pixel thế giới. `ms` (tuỳ chọn) chỉ để suy tốc độ "tự nhiên" của dáng đi.
- `runFrom` (tuỳ chọn, px/s thế giới): từ đây trở lên là CHẠY. Thiếu thì lấy trung bình tốc độ tự nhiên của đi và chạy (`stride x scale / (n x ms)`), không đủ `ms` thì 60. Quái đi tuần ~ 0,35 x tốc độ, đuổi ~ 1 x tốc độ nên hai ngưỡng này thường cách nhau xa; hoạ sĩ chỉ cần chỉnh `runFrom` khi loài lạ.
- `attack.hit`: khung (0-based, `< n`) mà đòn chạm đích. Máy chủ phát `mslash` và trừ máu CÙNG LÚC, nên chưa dùng `hit` để lùi sát thương; số này để A quyết nếu muốn căn hiệu ứng trúng (`tracker.attackHit()`).
- Quy tắc đọc: KHÔNG tin tệp. Sai kiểu / ngoài khoảng / thiếu `v: 1`, cỡ khung, `idle`, `walk` -> bỏ cả manifest (rơi về cũ). Động tác tuỳ chọn hỏng chỉ bỏ riêng nó. Khoá lạ bị bỏ.

## 4. Liên hệ với trang duyệt của I

Bản U trên trang duyệt (`docs/art/tu-lam/manifest.json`, `dong_tac`) là MỘT dải ngang 39 khung theo thứ tự thở 4, đi 8, chạy 6, đánh 6, trúng 3, chết 6, riêng 6. Khi người dùng tick, bước đóng gói của I cần ghi thêm MANIFEST GAME theo mục 3 và cắt dải thành khung tên theo mục 2. Điều client cần từ I mỗi loài (ngoài hình): `stride` của đi và chạy, `hit` của đánh, `everyMs` và `name` của động tác riêng, và `runFrom` nếu loài chạy bất thường. Mọi số này hiện nằm trong `soDo` của từng loài ở `client/scripts/quai-khung/` (chỉ trong mã vẽ): đề nghị đưa vào manifest để client không phải đọc mã vẽ.

## 5. Nạp gói + nối `WorldScene` (lát 2, #2659; A chốt A1-A3 ở comment #2659)

- **Gói:** dùng cơ chế gói `atlas:<tên>` (`client/public/packs/atlas-<tên>/`, tải theo bản đồ), KHÔNG nâng trần 256 KB / 1024 px cao: tách gói theo HỌ quái (hoặc theo loài nếu họ quá lớn) để mỗi bản đồ chỉ tải loài nó có. Mỗi gói: `atlas.png` + `atlas.json` (khung tên mục 2) + `mon-motion.json` = `{ "<loài>": <manifest v1 mục 3> }`. Khai báo ở `client/src/gfx/anim/mon-motion-pack.ts` (`MOTION_PACKS`, đọc từ `mon-motion-packs.json` do công cụ ở mục 6 sinh), khoá texture `atlas-mot-<tên>` (RIÊNG, không đụng `MONSTER_ATLAS_PACKS` thay khung bí danh của `atlas-overlay.ts`; một loài có thể ở cả hai loại gói). Bước đóng gói là việc của Dev I SAU khi người dùng tick hình, sinh từ `manifestGame(v)`.
- **Nạp (`loadMotionPack`):** atlas + `mon-motion.json`; mỗi loài qua `parseMonMotion` VÀ phải có ĐỦ mọi khung manifest khai (`motionFramesComplete`); loài thiếu / hỏng rơi về đường cũ, không loài nào dùng được thì gỡ texture. Không chặn gì.
- **Bậc đồ hoạ:** THẤP giữ đường cũ HOÀN TOÀN: không xin gói, `attachMotion` không gắn cho quái nào (kể cả quái sinh SAU khi hạ bậc lúc gói đã cài), và đổi bậc lúc chạy (ô Chất lượng ở Cài đặt) thì `syncMotionTier` gỡ / gắn lại cho quái đang sống (`detachMotion` trả khung + hoạt ảnh atlas cũ). Vừa trở lên dùng nhiều khung. Texture gói còn mà loài chưa cài (cảnh khởi động lại giữa lúc nạp) thì `wantMotionPack` cài lại từ texture + bộ nhớ đệm, không xin gói; nạp xong mà cảnh đã tắt thì bỏ (`installMotionDefs`). Còn việc cho bước đóng gói: tổng bộ nhớ ảnh của các gói một bản đồ phải nằm trong `textureMemoryMb` của bậc (ước `motionTextureBytes(def)` = số khung x w x h x 4); kiểm tĩnh ở `check:budget` khi có gói thật.
- **Nối cảnh:** mỗi quái có `e.motion` (`MonMotionTracker`) khi loài đã cài; mỗi khung vẽ chọn khung theo mục 1-2 và `sprite.setTexture(<khoá gói>, <tên khung>)`; hoạt ảnh Phaser cũ và nhún / co dãn thủ tục của `stepTween` tắt cho quái này (tư thế vận chiêu của trùm vẫn giữ); tin `mslash` / `dmg` gọi `markAttack` / `markHurt`; gục chơi chuỗi `die` theo giờ rồi mờ dần.
- **Giảm chuyển động (A3):** đứng ở khung `idle-0` (không thở, không đi, không động tác riêng, không đòn đánh / trúng đòn), gục mờ dần ngay như đường cũ. Cảnh báo đòn (windup / telegraph) là hệ riêng, KHÔNG phụ thuộc chế độ này.
- **Kiểm:** `npm run quai-khung:check -w server` (`client/scripts/check-quai-khung.mjs`, Chrome thật, atlas tổng hợp + `installMotion`): chân không trượt theo quãng đường, đánh / trúng / gục, giảm chuyển động, loài không cài không đổi, bậc Thấp đường cũ hoàn toàn, đổi bậc lúc chạy (xuống / lên), cài lại từ texture còn. Ca theo tốc độ tự bỏ (có thông báo) khi khung hình < 4/s. CHƯA nối nightly (`e2e:all`): cần ma trận khung chậm + 5 lượt CI `no_retry` theo `docs/VAN_HANH.md` mục 10.3.
- **Nightly (B, #2744 phần 2):** cùng tệp chạy hằng đêm dưới tên `e2e:quai-khung` (`server/package.json`, dòng chi phí ở `shard-costs.ts`). Cửa sổ đo đi / chạy rơi đúng lúc trang đứng hình (máy tải) chỉ có vài mẫu và quái không nhích: kịch bản đo lại tối đa 4 lần (log in `cửa sổ đo ... không kết luận được`), quái đứng yên thật hoặc chân trượt thật vẫn đỏ; lượt CI đầu tiên đỏ oan vì chuyện này (0 khung qua 0 px), tái hiện bằng cú đứng hình 2,6 s đầu cửa sổ rồi sửa. Cần ma trận một lõi + `--slow-frame` trước khi nối kịch bản Chrome mới (`docs/VAN_HANH.md` mục 10.3).
- **Gỡ gói khi đổi bản đồ (A chốt #2744, B làm):** Phaser giữ texture cả phiên nên client phải TỰ gỡ. `WorldScene.changeMap` gọi `releaseMotionPacks()` SAU `attachRoom` (đã `clearEntities`: không còn sprite dùng texture): gói KHÔNG khai bản đồ mới (`pack.maps`) và không có quái sống thuộc gói (trùm thế giới từ bản đồ khác tới) bị gỡ texture + manifest JSON (`releaseMotionTextures`), xoá `motionOf` của loài trong gói, `packs().release(packId)` (về `idle`: vào lại thì tải lại từ bộ nhớ đệm). Gói về MUỘN sau khi đã sang bản đồ khác thì `installMotionDefs` không cài mà gỡ ngay. Hệ quả: ca xấu nhất tính THEO BẢN ĐỒ, nhưng **cả GÓI cùng nạp** (texture nạp theo gói, không theo loài): người đóng gói (Dev I) nên chia gói theo bản đồ / họ để không kéo loài thừa; `motion-budget.ts` ước theo loài trên cùng bản đồ (lạc quan hơn khi một gói chứa loài của nhiều bản đồ). Kiểm: `quai-khung:check` phần 9 (Chrome thật), `motionPacksToRelease` / `releaseMotionTextures` (đơn vị), nối dây ở `mon-motion-wiring.test.ts`.
- **Bộ nhớ theo bậc (#2744):** dự báo trước khi có gói thật ở `docs/BAO_CAO_BO_NHO_QUAI_NHIEU_KHUNG.md` (`npm run quai-khung:bo-nho -w server`, test `client/scripts/motion-budget.test.ts`): bậc Cao / Rất cao đủ chỗ; bậc Vừa vượt 80 MB nếu cộng dồn mọi loài (client không gỡ texture), đạt nếu gỡ gói bản đồ cũ khi sang bản đồ khác (A chốt).
- **Gói thật trong kịch bản Chrome (#2824):** `check-quai-khung.mjs` chặn gói thật ở phần 1-9 (gói giả của kịch bản dùng loài `tho`) và kiểm gói thật ở phần 10; `check-tween.mjs` chặn gói thật vì đo co giãn của đường cũ. Câu trả lời chặn phải có `Cache-Control: no-store`: `packs.ts` tải bằng `force-cache` nên 404 bị nhớ lại.
- **Đo điện thoại giả lập với gói thật (B, #2659; 25/12/2026):** `node client/scripts/perf-quai-khung.mjs [bản đồ] [số bản mỗi loài] [hệ số chậm CPU]` (Chrome thật, 390x844 DPR 2 cảm ứng, CPU chậm N lần; mọi loài của gói bản đồ x `copies` quái đứng trong khung nhìn và đi qua đi lại; ba bậc Thấp / Vừa / Cao; 6 giây khung rAF). Kiếm Trạch (bản đồ nặng nhất, 3 gói, 10 loài, tổng texture 8,06 MB RGBA, KHỚP số dự báo ở `check:budget`):

  | Quái x CPU chậm | Bậc | FPS | khung p95 / lớn nhất (ms) | quái dùng gói | texture gói | heap JS |
  | --- | --- | --- | --- | --- | --- | --- |
  | 30 x 4 | Thấp (đường cũ) | 60 | 16,7 / 16,8 | 0 / 30 | 0 | 59 MB |
  | 30 x 4 | Vừa | 60 | 16,7 / 16,8 | 30 / 30 | 8,06 MB | 62 MB |
  | 30 x 4 | Cao | 60 | 16,7 / 16,8 | 30 / 30 | 8,06 MB | 90 MB |
  | 60 x 6 | Thấp | 60 | 16,7 / 16,8 | 0 / 60 | 0 | 56 MB |
  | 60 x 6 | Vừa | 60 | 16,7 / 16,8 | 60 / 60 | 8,06 MB | 53 MB |
  | 60 x 6 | Cao | 58 | 16,8 / 33,4 | 60 / 60 | 8,06 MB | 107 MB |

  Kết luận: gói thật không làm chậm phần JS / đặt khung (bậc Vừa giữ 60 FPS, khung p95 16,7 ms ở cả hai ca); heap bậc Vừa chênh bậc Thấp trong khoảng -3 .. +3 MB (nhiễu của GC giữa hai lượt, không phải chi phí của gói); heap bậc Cao cao hơn hẳn (90-107 MB) do hiệu ứng cảnh của bậc đó chứ không do gói (cùng 8,06 MB texture như bậc Vừa); một khung lỡ 33 ms ở ca căng nhất (bậc Cao, 60 quái, CPU chậm 6x). **Giới hạn:** CHỈ CPU được giả lập chậm, GPU là của máy đo (RTX), nên số này không nói gì về GPU điện thoại yếu hay VRAM thật; VRAM vẫn theo `check:budget` (bậc Vừa 51,4 / 80 MB). Máy phải rảnh khi đo.

## 6. Đóng gói sau khi người dùng tick (#2762)

Công cụ: `client/scripts/quai-khung/dong-goi.ts`. Chỉ lấy loài mà mã có `phuong_an: "U"` trong `~/TT/orchestra/DUYET_DO_HOA.json` (chỉ đọc); chưa có tick thì ra 0 gói và game không đổi.

1. `npm run quai-khung:dong-goi -w server`: dựng lại TOÀN BỘ `client/public/packs/atlas-mot_*`, `packs/manifest.json` và `client/src/gfx/anim/mon-motion-packs.json` (nguồn của `MOTION_PACKS`).
2. `npm run check:budget`, `npm test` (`dong-goi.test.ts` canh bảng khớp thư mục gói trên đĩa).
3. Ghi gói mới vào `CREDITS.md` và `docs/RA_SOAT_TAI_SAN.md` (đồ hoạ tự làm bằng mã), xem trong Chrome, rồi mở PR.

- **Hình duyệt trước khi có dữ liệu** (nay còn hai giao con Q-87, 88 ở mục 132): loài đã ở `QUAI_KHUNG` nhưng chưa có trong `MONSTERS` / bản đồ nào thì công cụ báo `KHÔNG đóng`, game không đổi. PR thêm dữ liệu dùng đúng các id đó, gỡ chúng khỏi `choDuLieu` ở `motion-budget.test.ts`, `atlas-overlay.test.ts` và khỏi `mo_coi` ở `ma-co-dinh.json`; khi bản đồ đã đăng ký và mã đã có `U` trong sổ duyệt thì chạy ba bước trên. Bản đồ CHƯA mở cổng (`CLOSED_MAPS`) cũng được đóng gói (#3434: mười loài Hàn Giao Lĩnh, ba gói), nên lúc mở cổng không phải làm lại.
- **Chia gói:** loài có mặt ở cùng tập bản đồ đi chung gói; quá 256 KB hoặc 1024 px thì tách `_2`, `_3`. Đấu trường khai theo kẻ chặn đường của vùng gốc (`AMBUSH_FOES`), nên đánh chặn đường không phải nạp lại gói; `thanh_xa` chỉ gặp ở đấu trường Lạc Hà nên có gói riêng.
- **Ngân sách:** `check:budget` cộng gói chuyển động của BẢN ĐỒ NẶNG NHẤT (client gỡ gói bản đồ cũ), không cộng dồn; bậc Thấp 0 byte. Atlas quái vẽ riêng (`MONSTER_ATLAS_PACKS`, nạp ở mọi bậc) cũng gỡ theo bản đồ (`WorldScene.releaseMonsterPacks`) và tính theo bản đồ bằng bảng `MONSTER_ATLAS_MAPS`; gói chưa gắn bản đồ (`maps` rỗng) tính vào mọi bản đồ.
- **Đo cỡ khi chưa tick:** `npm run quai-khung:dong-goi -w server -- --do --ra /tmp/goi` lấy mọi loài đã vẽ, không ghi được vào `client/`. Ngày 25/12/2026: 103 loài ra 24 gói, nặng nhất 253,2 KB, hệ số đóng gói 0,698 (trước khi cắt lề và xếp chặt: 29 gói, 1,110). Kho gói có trần 64; hiện 29 gói khác, nên đủ mọi loài là 53/64.
- **Khung được cắt lề trong suốt** (`trimmed`, `spriteSourceSize`, `sourceSize`): Phaser giữ cỡ sprite và điểm neo theo khung gốc, mã game không phải biết. Đã so trong Chrome thật cả 4017 khung, có lật ngang, tỉ lệ 1, lọc gần nhất: khớp hình chuẩn từng điểm ảnh khi shader ở `highp`. Phép so chỉ đúng với `highp`: ở `mediump` mặc định của Phaser, trình vẽ phần mềm làm lệch tới ~1 px ở tờ 1024 px, gói cắt lề và gói nguyên khung lệch như nhau.
