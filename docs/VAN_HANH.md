# Sổ tay Vận hành Bản chạy thật Tiên Giới (Ops Runbook)

Tài liệu hướng dẫn quản trị và vận hành bản chạy thật (Production) của game Tiên Giới tại `~/TT/tien-gioi-prod/` (M4 3.6, Issue #299). Mọi thao tác đều có thể dán lệnh chạy trực tiếp từ terminal.

---

## 1. Sơ đồ Kiến trúc & Luồng Dữ liệu

```
Người chơi trên Internet (Trình duyệt web / PWA / Android)
       │
       ▼  HTTPS / WSS (Cổng 443, SSL/TLS tự động)
┌────────────────────────────────────────────────────────┐
│ Cloudflare Edge (Tên miền: tiengioi.hethongtm.site)   │
│ - Tự động nén Brotli / Gzip                            │
│ - Bảo vệ chống DDoS Lớp 7                              │
│ - Nối IP thật của người chơi vào cuối X-Forwarded-For  │
└──────────────────────────┬─────────────────────────────┘
                           │ Đường hầm mã hoá an toàn (Cloudflare Tunnel)
                           ▼
┌────────────────────────────────────────────────────────┐
│ Máy chủ nội bộ (Ubuntu 24.04 LTS)                     │
│                                                        │
│ 1. Dịch vụ systemd người dùng:                          │
│    cloudflared-tiengioi.service (KHÔNG SỬA / KHÔNG TẮT)│
│    Chuyển tiếp lưu lượng tới HTTP 127.0.0.1:2567       │
│                                                        │
│ 2. Thư mục vận hành riêng: ~/TT/tien-gioi-prod/       │
│    - Dịch vụ game (Container tien-gioi):               │
│      * Cổng: 127.0.0.1:2567:2567 (Chỉ loopback)        │
│      * Biến: NODE_ENV=production, STORE=pg             │
│      * TRUST_PROXY=1, TIEN_GIOI_PROD=1                 │
│      * Dừng êm ái: stop_grace_period 30s               │
│    - Dịch vụ db (Container tien-gioi-db):              │
│      * PostgreSQL 16, dữ liệu tại ./data/pg     │
│      * KHÔNG mở cổng ra ngoài host / Internet          │
│                                                        │
│ 3. Bản sao lưu tự động (backups/):                     │
│    - tien-gioi-backup.timer (Chạy lúc 04:00 hàng ngày) │
│    - tien-gioi-restore-test.timer (CN 05:00, khôi phục │
│      thử bản mới nhất vào container tạm)               │
└────────────────────────────────────────────────────────┘
```

---

## 2. Thư mục Vận hành `~/TT/tien-gioi-prod/`

Bản chạy thật hoàn toàn tách biệt với thư mục phát triển của các dev (`tien-gioi-a`, `tien-gioi-b`, `tien-gioi-c`). Thư mục `~/TT/tien-gioi-prod/` chứa:

| Tệp / Thư mục | Quyền | Mục đích |
|---|---|---|
| `docker-compose.yml` | `644` | Khai báo dịch vụ `db` (PostgreSQL 16) và `game` (ghcr.io) |
| `prod.sh`, `restore-test.sh` | `755` | Bản chép của `deploy/prod.sh` và `deploy/restore-test.sh` do `init` đặt vào đây (bộ hẹn giờ systemd gọi các bản này) |
| `.env.production` | `600` | Bí mật vận hành: `POSTGRES_PASSWORD`, `DATABASE_URL`, `METRICS_TOKEN`, `TIEN_GIOI_TAG`, `CORS_ORIGINS=https://localhost` (cho app Android) |
| `.current-tag` | `644` | Thẻ phiên bản đang chạy (vd: `0.1.0`) |
| `.last-tag` | `644` | Thẻ phiên bản chạy trước đó (dùng khi cần `rollback`) |
| `data/pg/` | `700` | Dữ liệu gốc của PostgreSQL (bind-mount vào container db) |
| `backups/` | `700` | Chứa tối đa 14 bản sao lưu nén `tiengioi-YYYYmmdd-HHMMSS.sql.gz` |
| `backups/restore-test.log` | `644` | Nhật ký các lần khôi phục thử nghiệm định kỳ |
| `backups/LAST_RESTORE_OK` | `644` | Mốc thời gian ISO của lần khôi phục thử thành công gần nhất |
| `audit-xoa-tai-khoan.log` | `600` | Nhật ký kiểm toán lưu vết các lần xoá tài khoản (`account.deleted`) |

> [!CAUTION]
> Tuyệt đối **KHÔNG COMMIT** hoặc chia sẻ tệp `.env.production`. Mật khẩu và token phải được bảo vệ nghiêm ngặt.

---

## 3. Quản trị Bản chạy thật với `prod.sh`

Mọi thao tác hàng ngày được thực hiện thông qua script `deploy/prod.sh` (hoặc bản chép tại `~/TT/tien-gioi-prod/prod.sh`). Cập nhật script trong repo thì chạy lại `./deploy/prod.sh init` để chép bản mới (giữ nguyên bí mật cũ).

| Lệnh | Tác động người chơi | Mục đích |
|---|---|---|
| `./deploy/prod.sh init` | Không (chỉ đọc/tạo thiếu) | Khởi tạo thư mục chạy thật, chép `docker-compose.yml` / `prod.sh` / `restore-test.sh`, sinh bí mật nếu chưa có |
| `./deploy/prod.sh up <thẻ>` | Có (khởi động lại game) | Kéo ảnh GHCR, ghi nhận `.last-tag` / `.current-tag` và khởi chạy phiên bản mới |
| `./deploy/prod.sh check` | **Không (chỉ đọc)** | Kiểm tra sau triển khai: `docker ps` health (db + game), `/health` (giao thức), `/metrics` (401/200), log 3 phút (`TEST_EXP_MULT`, `BOSS_MOVES`, `[CẢNH BÁO]`, lỗi) |
| `./deploy/prod.sh status` | Không (chỉ đọc) | Xem trạng thái các container và phiên bản đang chạy |
| `./deploy/prod.sh logs [args]` | Không (chỉ đọc) | Xem nhật ký container (vd: `logs -f game`, `logs --since 3m game`) |
| `./deploy/prod.sh backup` | Không | Sao lưu PostgreSQL ra `backups/tiengioi-YYYYmmdd-HHMMSS.sql.gz` (giữ 14 bản mới nhất) |
| `./deploy/prod.sh restore <tệp>` | Có (dừng game lúc nạp) | Khôi phục cơ sở dữ liệu từ tệp sao lưu |
| `./deploy/prod.sh rollback` | Có (khởi động lại game) | Quay lại phiên bản ổn định trước đó trong `.last-tag` |
| `./deploy/prod.sh smoke` | **Có (dừng/bật lại game)** | Kiểm tra khói kèm bài thử tắt êm `docker stop < 25s` (chỉ chạy khi vắng người chơi) |
| `./deploy/prod.sh stop` | Có (dừng hẳn dịch vụ) | Dừng toàn bộ dịch vụ (`docker compose down`) |
| `./deploy/prod.sh xoa-tai-khoan` | Không (dry-run) / Có (`--yes`) | Kiểm tra hoặc xoá vĩnh viễn dữ liệu tài khoản theo yêu cầu người chơi |

### 3.1. Khởi tạo ban đầu (chỉ chạy 1 lần)
```bash
./deploy/prod.sh init
```
- Tạo cấu trúc thư mục tại `~/TT/tien-gioi-prod/`, chép `docker-compose.yml`, `prod.sh`, `restore-test.sh` vào đó.
- Tự động sinh `POSTGRES_PASSWORD` và `METRICS_TOKEN` ngẫu nhiên bảo mật cao bằng `openssl rand -hex 24`.
- Phân quyền `chmod 600` cho `.env.production`.

### 3.2. Cập nhật / Triển khai phiên bản mới
Script nhận cả dạng `vX.Y.Z` hoặc `X.Y.Z` và tự chuẩn hoá bỏ tiền tố `v`:
```bash
./deploy/prod.sh up v0.1.0
# hoặc:
./deploy/prod.sh up 0.1.0
```
Lệnh sẽ tự động:
1. Kéo ảnh từ GitHub Container Registry: `ghcr.io/nguyencong1227/tien-gioi:<tag>` (cần đã `docker login ghcr.io`). **Kéo hỏng thì dừng ở đây, không đổi gì**: bản đang chạy, `.env.production`, `.current-tag`, `.last-tag` giữ nguyên.
2. Ghi nhận phiên bản hiện tại vào `.last-tag`.
3. Cập nhật `TIEN_GIOI_TAG` trong `.env.production` và `.current-tag`.
4. Khởi động lại dịch vụ với `docker compose up -d --remove-orphans`.

Mọi lệnh `docker compose` của script đều truyền `--env-file .env.production` (compose không tự đọc tệp này để nội suy `${POSTGRES_PASSWORD}` / `${TIEN_GIOI_TAG}`). Chạy `docker compose` tay trong thư mục chạy thật thì phải thêm cờ này.

### 3.3. Kiểm tra trạng thái & Nhật ký (Logs)
```bash
# Xem trạng thái containers và phiên bản đang chạy
./deploy/prod.sh status

# Xem log thời gian thực của game
./deploy/prod.sh logs -f game

# Xem log của cơ sở dữ liệu
./deploy/prod.sh logs -f db
```

### 3.4. Kiểm tra sức khoẻ sau cập nhật (`check` và `smoke`)

#### A. Kiểm tra sau triển khai KHÔNG làm gián đoạn người chơi (`check` — khuyên dùng sau mọi lần `up`)
Ngay sau mỗi lần `./deploy/prod.sh up <thẻ>`, chạy lệnh kiểm tra **chỉ đọc** (không dừng hay khởi động lại container):
```bash
./deploy/prod.sh check
```
Lệnh thực hiện 5 bước kiểm tra an toàn:
1. **`docker ps` health (`db` + `game`):** Xác nhận cả hai container `tien-gioi-db` và `tien-gioi` đang `Up` và `healthy`.
2. **Endpoint `/health`:** Kiểm tra HTTP 200 kèm `"ok":true`, `"authMode":"account"`, và đối chiếu `protocol` / `minProtocol` với `shared/src/protocol.ts` (hoặc `MIN_PROTOCOL_VERSION` trong `.env.production`).
3. **Endpoint `/metrics`:** Xác nhận truy cập ẩn danh bị từ chối (HTTP 401) và truy cập kèm `METRICS_TOKEN` thành công (HTTP 200, tuyệt đối không in lộ token); đồng thời đọc và in tổng hai chỉ số hàng đợi di chuyển qua mọi phòng (`tiengioi_room_input_dropped_total` và `tiengioi_room_input_backlog_ticks_total`) kèm mốc thời gian UTC để theo dõi #782 (nếu cả hai giữ gần 0 sau vài ngày vận hành thực tế thì không cần bật giữ bước phía client; nếu tăng đều thì xem xét bật `move-pacing`).
4. **Phân tích nhật ký 3 phút gần nhất (`--since 3m`):** In ra các dòng cờ cấu hình quan trọng nếu có (`TEST_EXP_MULT`, `BOSS_MOVES`, cảnh báo `[CẢNH BÁO]`) và đếm số dòng lỗi (`error` / `lỗi` / `exception` / `unhandled`).
5. **Kết luận bằng mã thoát:**
   - `ĐẠT` (mã thoát `0`): Mọi mục xanh, 0 lỗi, 0 cảnh báo.
   - `CÓ CẢNH BÁO` (mã thoát `2`): Không có lỗi thất bại nhưng có cảnh báo (vd: dòng `[CẢNH BÁO]` trong log hoặc healthcheck đang `starting`).
   - `THẤT BẠI` (mã thoát `1`): Container ngừng chạy / `unhealthy`, `/health` hoặc `/metrics` lỗi, lệch `protocol`, hoặc có dòng lỗi trong nhật ký.

#### B. Kiểm tra khói kèm bài thử tắt êm (`smoke` — chỉ chạy khi vắng người chơi)
Khi cần kiểm chứng thêm cơ chế tắt êm (`SIGTERM` < 25s):
```bash
./deploy/prod.sh smoke
```
> [!WARNING]
> Bước 3 của `smoke` **dừng rồi bật lại container game** (`docker stop -t 30 tien-gioi`), làm người chơi đang kết nối bị rớt vài giây rồi tự nối lại. Không chạy `smoke` ngay sau khi vừa `up` nếu đang có người chơi; hãy dùng `./deploy/prod.sh check`.
Lệnh `smoke` kiểm tra 4 bước:
1. Endpoint `http://127.0.0.1:2567/health` trả về HTTP 200 kèm `{"ok":true,"authMode":"account"}`.
2. Endpoint `/metrics` từ chối truy cập ẩn danh (HTTP 401) và chấp nhận truy cập kèm `Authorization: Bearer <METRICS_TOKEN>` (HTTP 200).
3. **Tắt êm ái (Graceful Shutdown):** `docker stop -t 30 tien-gioi` phải kết thúc < 25 giây với mã thoát 0 (chứng minh tiến trình server nhận được `SIGTERM`, lưu trữ trạng thái người chơi an toàn vào cơ sở dữ liệu thay vì bị ép dừng).
4. Khởi động lại dịch vụ game và xác nhận `/health` phản hồi sẵn sàng trở lại.

---

## 4. Quay lại phiên bản cũ (Rollback)

Nếu phiên bản mới gặp lỗi nghiêm trọng sau khi triển khai:
```bash
./deploy/prod.sh rollback
```
Script sẽ đọc thẻ từ `.last-tag` và kích hoạt lại phiên bản ổn định trước đó.

---

## 5. Sao lưu và Khôi phục Cơ sở dữ liệu

### 5.1. Sao lưu thủ công ngay lập tức
```bash
./deploy/prod.sh backup
```
- Bản sao lưu là `pg_dump --clean --if-exists --no-owner` nén `gzip`, lưu tại `~/TT/tien-gioi-prod/backups/tiengioi-YYYYmmdd-HHMMSS.sql.gz`. Ghi ra tệp `.partial` rồi mới đổi tên sau khi `gzip -t` đạt: sao lưu lỗi giữa chừng không để lại tệp hỏng.
- Script tự động giữ lại **14 bản mới nhất** và dọn dẹp các bản cũ hơn.
- Tự động cảnh báo nếu dung lượng đĩa khả dụng của máy chủ còn dưới 3 GB.

### 5.2. Khôi phục từ tệp sao lưu
```bash
# Cú pháp: ./deploy/prod.sh restore <đường-dẫn-tệp> [--yes]
./deploy/prod.sh restore ~/TT/tien-gioi-prod/backups/tiengioi-20261111-040000.sql.gz
```
> [!WARNING]
> Thao tác khôi phục sẽ ghi đè toàn bộ dữ liệu hiện tại trong cơ sở dữ liệu! Script sẽ yêu cầu gõ `dong y` để xác nhận (trừ khi có cờ `--yes`).

Thứ tự: kiểm `gzip -t` -> **dừng game** -> nạp bằng `psql -v ON_ERROR_STOP=1 --single-transaction` -> bật lại game. Tệp hỏng / cụt thì giao dịch bị HOÀN TÁC, cơ sở dữ liệu giữ nguyên như trước (game vẫn được bật lại và script báo lỗi). Dữ liệu ghi SAU thời điểm sao lưu bị mất: đó là bản chất của khôi phục, hãy chọn đúng tệp.

### 5.3. Cài đặt lịch sao lưu tự động hàng ngày (Systemd Timer)
Để máy chủ tự động sao lưu lúc 04:00 sáng hàng ngày:
```bash
mkdir -p ~/.config/systemd/user
cp deploy/tien-gioi-backup.service ~/.config/systemd/user/
cp deploy/tien-gioi-backup.timer ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now tien-gioi-backup.timer
```
Kiểm tra lịch hẹn giờ:
```bash
systemctl --user list-timers | grep tien-gioi
```

Cài thêm bộ hẹn giờ kiểm tra khôi phục hằng tuần (Chủ nhật 05:00, sau bản sao lưu 04:00):
```bash
cp deploy/tien-gioi-restore-test.service deploy/tien-gioi-restore-test.timer ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now tien-gioi-restore-test.timer
```

### 5.4. Kiểm tra khôi phục định kỳ (restore-test.sh)
Chạy tay (hoặc để bộ hẹn giờ ở 5.3 chạy):
```bash
~/TT/tien-gioi-prod/restore-test.sh
```
Script sẽ:
1. Kiểm `gzip -t` bản sao lưu mới nhất, dựng container tạm `tien-gioi-restore-test-db` (postgres:16, không mở cổng).
2. Nạp bản sao lưu vào bằng `ON_ERROR_STOP=1 --single-transaction`.
3. Đếm số hàng của MỌI bảng game: `schema_migrations`, `accounts`, `sessions`, `characters`, `souls`, `sects`, `sect_members` (test tĩnh giữ danh sách này khớp `server/migrations/*.sql`). Bảng thiếu hoặc truy vấn lỗi = script thoát khác 0.
4. Chỉ khi mọi bước đạt: ghi kết quả vào `backups/restore-test.log` và cập nhật mốc `backups/LAST_RESTORE_OK`.
5. Dọn dẹp và xoá container tạm (kể cả khi lỗi).

Kiểm tra mốc: `cat ~/TT/tien-gioi-prod/backups/LAST_RESTORE_OK` (nếu cũ hơn ~8 ngày thì bộ hẹn giờ không chạy hoặc đang đỏ: xem `journalctl --user -u tien-gioi-restore-test`).

---

## 6. Đọc Số đo Giám sát (/metrics) An toàn

Endpoint `/metrics` yêu cầu xác thực bằng `METRICS_TOKEN` (M4 3.3, Issue #276).
Để đọc số đo mà **không in lộ bí mật ra terminal hay lịch sử bash**:

```bash
# Đọc số đo Prometheus an toàn:
(
  set -a
  source ~/TT/tien-gioi-prod/.env.production
  curl -sS -H "Authorization: Bearer $METRICS_TOKEN" http://127.0.0.1:2567/metrics
)

# Đọc số đo định dạng JSON (dễ parse bằng jq):
(
  set -a
  source ~/TT/tien-gioi-prod/.env.production
  curl -sS -H "Authorization: Bearer $METRICS_TOKEN" "http://127.0.0.1:2567/metrics?format=json" | jq .
)
```

### 6.1. Ý nghĩa các Số đo và Cảnh báo Giám sát (/metrics)

Hệ thống giám sát vận hành thu thập số đo từ mọi phòng thế giới Colyseus, hàng đợi ghi cơ sở dữ liệu và tài nguyên hệ thống (M4 3.3, M7.10, Issue #276):

| Số đo (Prometheus Metric) | Kiểu | Ý nghĩa & Ngưỡng cảnh báo |
|---|:---:|---|
| `tiengioi_uptime_seconds` | Gauge | Thời gian tiến trình máy chủ game đã hoạt động liên tục (giây) |
| `tiengioi_store_info{kind="..."}` | Gauge | Backend lưu trữ đang kích hoạt (`pg` cho cơ sở dữ liệu hoặc `file`) |
| `tiengioi_process_rss_bytes` | Gauge | Dung lượng RAM thực tế (Resident Set Size) tiến trình đang chiếm dụng |
| `tiengioi_process_heap_used_bytes` | Gauge | Dung lượng heap V8 đang dùng |
| `tiengioi_event_loop_lag_p99_ms` | Gauge | Độ trễ p99 của vòng lặp sự kiện Node.js trong 10 giây qua. Cảnh báo nghẽn khi `> 100 ms` |
| `tiengioi_players_online` | Gauge | Tổng số người chơi trực tuyến trên toàn bộ máy chủ (bao gồm cả nhân vật đang chờ nối lại) |
| `tiengioi_rooms` | Gauge | Tổng số phòng đang hoạt động (phòng bản đồ thế giới và phòng bí cảnh tạm) |
| `tiengioi_room_players{room, map}` | Gauge | Số người chơi đang có mặt trong từng phòng/bản đồ cụ thể (`lac_ha`, `hac_phong`, `am_suong`, `han_van`) |
| `tiengioi_room_ghosts{room, map}` | Gauge | Số nhân vật đang chờ nối lại (`ghosts`) trong phòng (chờ tối đa 20s khi rớt mạng bất thường) |
| `tiengioi_room_monsters{room, map}` | Gauge | Số lượng quái vật hiện hữu trong phòng |
| `tiengioi_tick_p95_worst_ms` | Gauge | p95 thời gian xử lý tick của phòng chậm nhất (cửa sổ ~60s). Cảnh báo khi vượt `TICK_WARN_MS` (mặc định `25 ms`, nhịp chuẩn 50 ms) |
| `tiengioi_room_tick_ms{room, map, quantile}` | Gauge | Phân vị thời gian xử lý tick (`quantile="0.5"`, `"0.95"`, `"1"`) của từng phòng |
| `tiengioi_room_tick_overrun_total{room, map}` | Counter | Số tick chạy quá thời gian nhịp chuẩn (> 50 ms) từ khi phòng khởi tạo |
| `tiengioi_room_input_dropped_total{room, map}` | Counter | Số input di chuyển bị BỎ vì hàng đợi của người chơi đầy (60 input = 3 giây): mỗi lần bỏ là nhân vật bị kéo giật lùi ở client. Phải đứng yên ở 0; tăng nghĩa là mạng giữ gói rồi dồn quá 3 giây hoặc client gửi quá nhanh (mục 25, `docs/THIET_KE_DI_CHUYEN.md`) |
| `tiengioi_room_input_backlog_ticks_total{room, map}` | Counter | Số lượt (người chơi x tick) mà hàng đợi input còn từ 6 input trở lên SAU khi xử lý (máy chủ tụt hậu từ 0,3 giây so với client). Bình thường gần như đứng yên; tăng đều là máy chủ xử lý chậm hơn client gửi (nhịp tick) hoặc mạng dồn gói |
| `tiengioi_room_net_silent_total{room, map}` | Counter | Số lần người chơi (client có khai nhịp) IM LẶNG quá 3 giây và thành "hồn lìa xác" dù socket còn mở (mạng đứng, tab nền, hoặc CỐ Ý ngắt gói để thoát trận). Tăng dồn dập ở MỘT người thì xem nhật ký kiểm toán `net.silent` (`docs/THIET_KE_MAT_KET_NOI.md` mục 7) |
| `tiengioi_room_net_spared_total{room, map}` | Counter | Số lần THA CHẾT do mạng (bị hạ khi client đã im lặng từ 2 giây: không Hoàng Tuyền, không mất kiếp). Nhật ký `net.spared` |
| `tiengioi_room_net_spare_denied_total{room, map}` | Counter | Số lần KHÔNG tha chết vì nhân vật đã được tha 3 lần trong 10 phút (chết thật như thường). Hiếm với mạng chập chờn thật; tăng ở MỘT người thì nghi client sửa nhịp tim (gói thưa ~2,5 giây để không bao giờ chết). Nhật ký `net.spare_denied` (`docs/THIET_KE_MAT_KET_NOI.md` mục 7) |
| `tiengioi_writes_inflight` | Gauge | Số yêu cầu ghi hồ sơ nhân vật đang xếp hàng/đang xử lý. Cảnh báo khi vượt `WRITE_WARN_PENDING` (mặc định `200`) |
| `tiengioi_writes_oldest_age_seconds` | Gauge | Thời gian chờ của yêu cầu ghi lâu nhất trong hàng đợi. Cảnh báo khi vượt `WRITE_WARN_AGE_S` (mặc định `30s`) |
| `tiengioi_writes_started_total` | Counter | Tổng số lượt ghi hồ sơ nhân vật bắt đầu thực hiện |
| `tiengioi_writes_failed_total` | Counter | Tổng số lượt ghi hồ sơ nhân vật thất bại |

**Cảnh báo tự động trong nhật ký (Logs):**
- Tiến trình tự động kiểm tra định kỳ mỗi 10 giây. Khi có chỉ số vi phạm ngưỡng (`tick`, `writes_pending`, `writes_age`, `loop_lag`), máy chủ sẽ in dòng cảnh báo với tiền tố `[CẢNH BÁO]` và nhắc lại mỗi phút cho đến khi trở lại bình thường (`[ĐÃ ỔN]`).
- Các biến môi trường tùy chỉnh ngưỡng: `TICK_WARN_MS` (mặc định 25), `WRITE_WARN_PENDING` (mặc định 200), `WRITE_WARN_AGE_S` (mặc định 30). Token giám sát `METRICS_TOKEN` bắt buộc phải có độ dài từ 16 ký tự trở lên để kích hoạt endpoint.

---

## 7. Xử lý Sự cố Vận hành (Troubleshooting / Runbook)

### 7.1. Khi người chơi không vào được trang web (`tiengioi.hethongtm.site`)
1. **Kiểm tra Cloudflare Tunnel**:
   ```bash
   systemctl --user status cloudflared-tiengioi.service
   ```
   Nếu bị tắt: nhờ người dùng bật lại (agent không tự khởi động lại cloudflared).
2. **Kiểm tra game server nội bộ**:
   ```bash
   curl -sI http://127.0.0.1:2567/health
   ```
   Nếu không phản hồi: kiểm tra container game `docker compose ps` và `prod.sh logs -f game`.

### 7.2. Khi container Game liên tục khởi động lại (CrashLoop)
1. Kiểm tra log lỗi:
   ```bash
   ./deploy/prod.sh logs --tail=100 game
   ```
2. Các nguyên nhân thường gặp:
   - Cơ sở dữ liệu chưa sẵn sàng hoặc sai mật khẩu: kiểm tra `DATABASE_URL` trong `.env.production`.
   - Cổng 2567 bị chiếm bởi tiến trình lạ: chạy `ss -tulpn | grep 2567` (cổng 2567 chỉ dành riêng cho bản chạy thật).
   - Thiếu biến môi trường `TIEN_GIOI_PROD=1`.

### 7.3. Khi ổ đĩa đầy (Disk Full)
Kiểm tra dung lượng ổ đĩa:
```bash
df -h /
```
Nếu dung lượng còn dưới 2 GB:
1. Dọn dẹp ảnh Docker cũ không dùng:
   ```bash
   docker image prune -f                  # chỉ ảnh TREO (không thẻ, không container)
   ~/TT/tien-gioi-prod/prod.sh prune-images          # liệt kê thẻ ảnh game cũ (mặc định KHÔNG xoá)
   ~/TT/tien-gioi-prod/prod.sh prune-images --yes    # xoá chúng
   ```
   `prune-images` giữ thẻ đang chạy (`.current-tag`), bản lùi của `rollback` (`.last-tag`) và mọi thẻ đang có container dùng; chỉ đụng thẻ ngữ nghĩa `X.Y.Z[-...]` của ảnh game (không đụng `postgres`, `latest`). Mỗi thẻ cũ chiếm ~620 MB riêng (lớp `npm ci` không dùng chung): 15 thẻ cũ từng ăn ~9 GB ổ gốc (05/12/2026). Cần bản `prod.sh` mới trong thư mục chạy thật (chạy lại `init` hoặc chép từ `deploy/prod.sh`). Kéo lại thẻ cũ khi cần: `prod.sh up <thẻ>` (từ GHCR).
2. Dọn bớt các bản sao lưu cũ trong `~/TT/tien-gioi-prod/backups/`.
3. Kiểm tra log Docker: `docker system df`.

---

## 8. Xoá Dữ liệu Người chơi theo Yêu cầu (Privacy / GDPR)

Trang chính sách quyền riêng tư (`client/public/privacy.html`, #314) cam kết hỗ trợ xoá tài khoản và toàn bộ dữ liệu nhân vật theo yêu cầu của người chơi (yêu cầu bắt buộc trước khi đưa ứng dụng lên Google Play Store).

> [!CAUTION]
> **THAO TÁC KHÔNG THỂ HOÀN TÁC.**
> Trợ lý AI **tuyệt đối KHÔNG tự ý chạy công cụ này trên bản chạy thật** khi không có yêu cầu cụ thể từ người dùng. Thao tác này chỉ do Dev A hoặc Người dùng trực tiếp thực hiện.

> [!NOTE]
> Công cụ xoá (`scripts/tai-khoan.ts xoa`) nằm trong ảnh Docker từ `0.1.1` (bản chạy thật đã ở `0.1.1` từ 13/11/2026). Nhưng lệnh `xoa-tai-khoan` của `prod.sh` chỉ có trong bản `deploy/prod.sh` của repo; bản `~/TT/tien-gioi-prod/prod.sh` do `init` chép lúc dựng bản chạy thật (11/11/2026) CHƯA có. Muốn dùng: chạy `./deploy/prod.sh init` từ repo (chép lại `prod.sh` / `restore-test.sh` / compose, giữ nguyên bí mật và dữ liệu), rồi mới gọi `~/TT/tien-gioi-prod/prod.sh xoa-tai-khoan`. Đây là thay đổi cấu hình bản chạy thật nên do người vận hành quyết.

### 8.1. Quy trình thực hiện qua `prod.sh`
Toàn bộ quy trình an toàn đã được tích hợp trong lệnh `~/TT/tien-gioi-prod/prod.sh xoa-tai-khoan`:

1. **Lưu ý về các bản sao lưu cũ:**
   Các bản sao lưu nén tự động lưu trữ tại `~/TT/tien-gioi-prod/backups/` được lưu giữ tối đa 14 bản (tối đa 14 ngày). Dữ liệu tài khoản đã xoá vẫn sẽ tồn tại trong các file sao lưu lịch sử này cho đến khi các bản sao lưu bị xoay vòng và dọn dẹp hoàn toàn sau 14 ngày.

2. **Chạy thử trước (Dry-Run):**
   Luôn chạy thử trước để kiểm tra danh sách bản ghi và các ràng buộc an toàn (Tông chủ, kho Linh thạch). Chạy thử chạy trong một container dùng một lần (`compose run --no-deps`), dịch vụ game vẫn hoạt động bình thường, không gián đoạn người chơi khác:
   ```bash
   ~/TT/tien-gioi-prod/prod.sh xoa-tai-khoan <tên-đăng-nhập>
   ```
   Kết quả in ra chi tiết tài khoản, ID chân linh, hồ sơ nhân vật, phiên đăng nhập, và tông môn (sẽ giải tán hoặc gỡ khỏi danh sách) mà **không thay đổi bất kỳ dữ liệu nào** trên máy chủ.

3. **Thực hiện xoá thật (`--yes`):**
   Khi đã xác nhận đầy đủ thông tin:
   ```bash
   ~/TT/tien-gioi-prod/prod.sh xoa-tai-khoan <tên-đăng-nhập> --yes
   ```
   Lệnh sẽ tự động thực hiện quy trình bảo vệ 4 bước khép kín:
   - **Tự động sao lưu cơ sở dữ liệu** (`cmd_backup`) vào `backups/tiengioi-YYYYMMDD-HHMMSS.sql.gz` phòng hờ sự cố.
   - **Tạm dừng dịch vụ game** (`compose stop game`) để đảm bảo người chơi không thể trực tuyến trong lúc xoá, triệt tiêu nguy cơ dữ liệu nhân vật trong RAM của WorldRoom sống lại ở lần lưu định kỳ.
   - **Chạy công cụ xoá** trong container dùng một lần với cờ `--yes`:
     - Thu hồi và xoá toàn bộ phiên (`sessions`).
     - Gỡ thành viên khỏi tông môn (hoặc giải tán tông môn nếu là Tông chủ một mình và kho 0 Linh thạch).
     - Xoá hồ sơ nhân vật (`characters`).
     - Xoá chân linh (`souls`).
     - Xoá tài khoản (`accounts`), giải phóng tên đăng nhập để người khác có thể đăng ký lại.
     - Tự động ghi MỘT sự kiện kiểm toán `account.deleted` vào tệp `$PROD_DIR/audit-xoa-tai-khoan.log` (phân quyền `chmod 600`, gồm `id`, `userDigest`, `character`, `sessions`) để lưu vết vĩnh viễn.
   - **LUÔN LUÔN khởi động lại dịch vụ game** (`compose up -d game`) sau đó, bất kể lệnh xoá thành công hay gặp lỗi.

### 8.2. Các trường hợp bị từ chối an toàn
Công cụ sẽ từ chối thao tác (mã thoát `1` hoặc `2`) trong các trường hợp:
- **Tên đăng nhập không hợp lệ:** Phải khớp định dạng `^[a-z0-9_]{3,20}$` (được kiểm tra trước mọi lệnh Docker để chống chèn lệnh).
- **Tên đăng nhập không tồn tại.**
- **Dịch vụ game chưa dừng khi xoá thật:** Lệnh `xoa --yes` bắt buộc game phải dừng (trừ khi có `--force`) để ngăn chặn dữ liệu trong bộ nhớ sống lại.
- **Tài khoản đang trực tuyến:** Không xoá khi người chơi đang ở trong phòng game.
- **Tông chủ còn thành viên khác:** Phải chuyển giao chức Tông chủ cho người khác hoặc giải tán tông môn trước khi xoá tài khoản.
- **Tông môn còn Linh thạch trong kho:** Nếu Tông chủ một mình nhưng kho còn > 0 Linh thạch, phải rút hết Linh thạch ra để tránh làm mồ côi ngân sách tông môn.

---

## 9. Theo dõi Tiến độ Người chơi & Cân bằng Kim Đan (#406, M6.12)

Theo quyết định chốt trước phát hành v0.2.0 (`CAN_BANG.md` mục 10, PR #473), đội ngũ phát triển giữ nguyên thông số Xích Mãng và theo dõi tiến độ của người chơi thật qua thời gian chơi tích luỹ của kiếp (`life.playMs`).

> [!NOTE]
> `life.playMs` là thời gian chơi tích luỹ của cả kiếp hiện tại (đã bao gồm Phàm Nhân, Luyện Khí ~53 phút, Trúc Cơ ~2 giờ 52 phút, và thời gian nán lại/đả tọa). Do đó, đây là **cận trên** của thời gian cần thiết để đạt tới bậc đó.

Công cụ `server/scripts/thong-ke-tien-do.ts` (`npm run thong-ke-tien-do -w server`) tự động tính toán mô hình tối ưu `simulate(3)` từ `server/src/balance/simulate.ts` (mốc tới Kim Đan Hậu kỳ ~6.0 giờ, mốc hoàn thành Kim Đan ~8.3 giờ) và đối chiếu trung vị giờ chơi tích luỹ thực tế.

### 9.1. An toàn & Bảo mật Dữ liệu
- **Chỉ đọc trực tiếp từ tệp sao lưu:** Công cụ giải nén luồng bộ nhớ (in-memory stream) từ tệp `tiengioi-*.sql.gz` của `prod.sh backup`, giải mã escape format của khối `COPY public.characters`, **tuyệt đối không kết nối cơ sở dữ liệu production**, không chạy qua cổng 2567, không ghi tệp tạm ra đĩa.
- **Bảo vệ quyền riêng tư tuyệt đối:** Báo cáo **không bao giờ in tên nhân vật, đạo hiệu hay mã bí mật**. Dữ liệu được nhóm ẩn danh theo `(cảnh giới, bậc)`.

### 9.2. Cách chạy trên bản sao lưu mới nhất
```bash
# Tìm bản sao lưu mới nhất trong thư mục backups
LATEST_BACKUP=$(ls -t ~/TT/tien-gioi-prod/backups/tiengioi-*.sql.gz | head -1)

# Chạy thống kê và in bảng Markdown
npm run thong-ke-tien-do -w server -- --backup="$LATEST_BACKUP"

# Tuỳ chọn: Xuất định dạng JSON cho hệ thống giám sát
npm run thong-ke-tien-do -w server -- --backup="$LATEST_BACKUP" --json
```

Khi chạy trên môi trường phát triển (dữ liệu file JSON cục bộ):
```bash
npm run thong-ke-tien-do -w server -- --dir=server/data/players
```

### 9.3. Tiêu chí Đánh giá Cân bằng
Báo cáo tự động đối chiếu trung vị giờ chơi tích luỹ (`medianHours`) của người chơi Kim Đan Hậu kỳ hoặc nhóm vượt qua Kim Đan (Nguyên Anh trở lên) với mô hình tối ưu `simulate(3)`:
- **Cảnh báo QUÁ NHANH:**
  - *Nhóm vượt qua Kim Đan:* Giờ chơi tích luỹ < `hết Trúc Cơ mô hình + 4.0 giờ` (~6.86 giờ với mô hình hiện tại), tương ứng thời gian ở riêng trong Kim Đan < 4.0 giờ theo tiêu chí #406 / CAN_BANG mục 10.
  - *Nhóm Kim Đan Hậu kỳ:* Giờ chơi tích luỹ < `hết Trúc Cơ mô hình + 70% thời gian mô hình tới Hậu kỳ` (~5.08 giờ với mô hình hiện tại, nhanh hơn thiết kế > 30%).
  - Kích hoạt quy trình xem xét và điều chỉnh mật độ hoặc thời gian hồi sinh của quái Xích Mãng ở bản vá kế tiếp khi có từ 5 mẫu trở lên.
- **Chưa thấy dấu hiệu quá nhanh (cận trên, với >= 5 mẫu):** Tiến độ chưa ghi nhận dấu hiệu đường tắt bất thường. Do giờ chơi tích luỹ là cận trên (người chơi nán lại hoặc đả tọa cũng làm tăng số đo), hệ thống không kết luận "đạt mục tiêu" tuyệt đối.
- **Tham khảo (chưa đủ mẫu, < 5 mẫu):** Dán cờ tham khảo, tiếp tục thu thập thêm dữ liệu từ các bản sao lưu kế tiếp.

### 9.4. Thống kê Chiêu thức & Công pháp (M7.10, Issue #511)
Công cụ `thong-ke-tien-do` theo dõi tỉ lệ người chơi tiếp cận hệ thống võ học tu tiên M7 (chiêu thức, công pháp, ô kỹ năng):
- **Cột `Chiêu / Ô TB`:** Thể hiện số chiêu thức đã học trung bình và số ô chiêu đã gắn trung bình của từng nhóm cảnh giới.
- **Tỉ lệ có chiêu (`percentWithSkills`):** Tỉ lệ phần trăm nhân vật đã học ít nhất 1 chiêu thức võ học.
- **Phân bố số lượng chiêu:** Phân nhóm nhân vật đã học 0, 1, 2, 3–4 hoặc 5+ chiêu thức.
- **Phân bố số ô chiêu đã gắn (ô 2–5):** Phân nhóm số lượng ô chiêu đã kích hoạt (ô 1 mặc định là đánh thường cố định).
- **Bảo vệ quyền riêng tư & bí mật chiến thuật:** Công cụ chỉ thống kê số lượng, tổng số tầng lĩnh ngộ và số ô trang bị; **tuyệt đối không in tên chiêu thức, ID chiêu hay build võ học cụ thể** của người chơi.

### 9.5. Ảnh hưởng của Khắc Chân Linh & Luân Hồi qua các Kiếp
- **Cơ chế thời gian chơi kiếp (`life.playMs`):** Thời gian chơi tích luỹ được tính riêng cho **kiếp hiện tại** (được làm mới về 0 khi luân hồi chuyển kiếp).
- **Phân biệt Dư âm tu hành và Khắc chân linh:**
  - **Dư âm tu hành (`du_am`):** Nâng cấp bằng Duyên tại Tam Sinh Thạch (10 nấc, mỗi nấc +10% tốc độ tu luyện từ quái và đả toạ, tối đa +100% ở nấc 10 theo `THIET_KE_LUAN_HOI.md` mục 6).
  - **Khắc chân linh (`khac`):** Mở nấc bằng Duyên tại Tam Sinh Thạch (3 nấc 40 / 100 / 220 Duyên) để giữ lại 1–3 chiêu thức qua kiếp.
  - **Trạng thái chiêu khắc ở kiếp mới:** Chiêu thức truyền kiếp được giữ ở **tầng 1** và ở trạng thái **chưa gắn ô** (báo "Cần đạt Luyện Khí" cho tới khi nhân vật đột phá lên Luyện Khí tầng 1 mới mở ô để gắn). Do đó, việc nhân vật ở Phàm Nhân kiếp >= 2 có chiêu đã học nhưng số ô gắn = 0 (`Chiêu / Ô TB` có dạng `1.0 / 0.0`) là **hoàn toàn bình thường**.
- **Đánh giá cân bằng đối với kiếp >= 2:**
  - Khi dồn Duyên vào Dư âm tu hành, thời gian từ đầu kiếp tới hết Kim Đan rút ngắn có lộ trình rõ ràng: từ 484 phút (~8.1 giờ ở kiếp 1) xuống 326 phút (~5.4 giờ ở kiếp 2), 288 phút (~4.8 giờ ở kiếp 3) và 273 phút (~4.55 giờ ở kiếp 4) theo bảng tính `CAN_BANG.md` mục 4.
  - **Đây là cơ chế thiết kế có chủ đích** của hệ thống Luân Hồi Chân Linh nhằm tạo cảm giác tiến bộ qua các kiếp, **không phải lỗi cày cuốc hay bất thường cân bằng quái**.
  - Khi xem xét cảnh báo cân bằng từ báo cáo `thong-ke-tien-do`, người vận hành cần lưu ý tách biệt các trường hợp kiếp >= 2 trước khi quyết định điều chỉnh thông số quái vật hay bãi luyện.

---

## 10. Bộ Chạy Toàn Diện E2E (`e2e:all`) & Giám sát Tự động (#694, M7.16)

Hệ thống kiểm thử E2E (End-to-End) của Tiên Giới sử dụng trình duyệt Google Chrome thật kết nối WebSocket đến máy chủ Colyseus thật, bao quát toàn bộ các luồng chơi, giao diện, mạng và cơ chế game.

### 10.1. Chạy Toàn Bộ Kiểm Thử E2E Một Lệnh
```bash
# Chạy toàn bộ các kịch bản E2E tuần tự (tự động thử lại 1 lần nếu gặp lỗi thoáng qua)
npm run e2e:all -w server

# Chạy phân bổ theo shard (hỗ trợ chạy song song trên nhiều runner CI, ví dụ shard 1 của 7 shard)
npm run e2e:all -w server -- --shard 1/7

# Chạy có tự động build client trước nếu có thay đổi
npm run e2e:all -w server -- --build

# Chỉ chạy một số kịch bản cụ thể (--only hoặc -o; ưu tiên khớp chính xác trước khi rơi về chuỗi con)
npm run e2e:all -w server -- --only noi-lai,chat-luong

# Bỏ qua một số kịch bản (--skip hoặc -s)
npm run e2e:all -w server -- --skip map,dpr

# Tắt cơ chế thử lại (thất bại là kết luận ĐỎ ngay)
npm run e2e:all -w server -- --no-retry

# Xem trước danh sách kịch bản sẽ chạy mà không thực thi và không tạo thư mục log
npm run e2e:all -w server -- --dry-run

# Tùy chỉnh timeout (giây) và thư mục lưu nhật ký (mặc định là $TMPDIR/tien-gioi-e2e-<thời-gian>/)
npm run e2e:all -w server -- --timeout 180 --logs /tmp/e2e-run
```

Toàn bộ nhật ký chi tiết từng kịch bản và bảng tổng kết Markdown được tự động ghi vào tệp `REPORT.md` bên trong thư mục nhật ký.

### 10.2. Cơ chế Thử lại & Phân loại Kết quả
- **XANH (PASS):** Script hoàn thành thành công 100% ngay ở lần chạy đầu tiên.
- **FLAKY:** Script thất bại ở lần chạy 1 nhưng vượt qua ở lần chạy thử lại thứ 2. Không làm gián đoạn mã thoát (exit code 0), nhưng được ghi nhận rõ ràng trong bảng báo cáo để theo dõi và gia cố độ ổn định.
- **ĐỎ (FAIL):** Script thất bại cả 2 lần (hoặc quá thời gian timeout). Tiến trình sẽ in 3–5 dòng cuối cùng của nhật ký lỗi và thoát với mã `1`.

### 10.3. Quy trình Chạy Hằng Đêm trên GitHub Actions (`.github/workflows/e2e.yml`)
- **Tần suất & Kích hoạt:** Tự động kích hoạt lúc 03:00 AM (giờ Việt Nam, tức `20:00 UTC`) hằng đêm hoặc kích hoạt thủ công qua `workflow_dispatch` (hỗ trợ các tham số `only`, `skip`, `timeout`, `no_retry`).
- **Đo lại 33 dòng chi phí 9 shard ngày 01/01/2027 (C; CHỈ `server/scripts/shard-costs.ts`, `docs/VAN_HANH.md`; KHÔNG đổi kịch bản, mã game, workflow):** ở nightly `53067884837` (01/01, XANH 9/9 shard, 154 kịch bản), Shard 6/9 chạm **`27m17s`** (đúng ngưỡng `>= 27 phút` phải đo lại) và Shard 8/9 `26m12s` trong khi Shard 4/9 chỉ `15m08s` (lệch `12m09s`). Chạy `npm run chi-phi-shard -w server -- 53067884837 52874395464 52652818479` (trung vị 3 lượt 9-shard liên tiếp) in **33 dòng** lệch `> 15 %` và `>= 10 s` (nổi bật: `canh-quan-goi-2` `221 -> 102 s`, `dao-bay` `140 -> 44 s`, `canh-quan-goi-1` `179 -> 91 s`, `hide-ghost-click-a` `160 -> 116 s`, `shop-qty` `152 -> 111 s`, trong khi `sheet-swipe` `328 -> 385 s`, `warn-bolt-fx` `137 -> 179 s`, `inv-select` `159 -> 192 s`, `tu-do` `159 -> 188 s`, `ai-playtest-khung` `183 -> 211 s`): ÁP HẾT vào `SCRIPT_COST_SEC`. Mô phỏng trên trung vị CI mới (154 kịch bản, tổng `9.927 -> 9.557 s`): cách chia cũ đánh giá bằng trung vị mới dồn Shard 6/9 lên `1.204 s` còn Shard 4/9 `874 s` (lệch `330 s`); bảng mới dàn đều 9 shard ở **`1.061–1.064 s`** (`+240 s` dựng = `1.304 s = 72,4 %` trần `1.800 s`, nặng nhất giảm `140 s`, chịu runner chậm `~1,46×`), nên **GIỮ 9 shard**.
- **CHÍN shard từ 29/12/2026 + đo lại 36 dòng chi phí (C; CHỈ `.github/workflows/e2e.yml`, `server/scripts/shard-costs.ts`, `server/scripts/e2e-all.test.ts`, tài liệu; KHÔNG đổi mã game):** tổng kịch bản E2E tăng từ 133 lên **151** (tổng trung vị CI `9.864 s`) và một số kịch bản phình so với bảng cũ (`canh-quan-goi-2` `132 -> 221 s`, `canh-quan-goi-1` `101 -> 179 s`, `hu-fx` `41 -> 105 s`, `khu-dan-cu` `30 -> 86 s`, `shop-qty` `96 -> 152 s`, `canh-quan` `163 -> 218 s`, `hide-ghost-click-a` `120 -> 160 s`, trong khi `sheet-swipe` `478 -> 328 s` và `chuyen-canh` `308 -> 191 s`), khiến cách chia cũ dồn Shard 4/8 lên `1.454 s` (`+240 s = 1.694 s`, vượt 90 % trần; `52301948574` chạy thật `26m16s`, lượt `52420397969` trên `#3344` bị huỷ quá 30 phút ở kịch bản 17/18 dù không kịch bản nào đỏ). Chạy `npm run chi-phi-shard -w server -- 52301948574 52287187946 52188808428` (trung vị 3 lượt đầy đủ xanh 8/8 gần nhất) in **36 dòng** lệch > 15 % và >= 10 s: ÁP HẾT vào `SCRIPT_COST_SEC`. Mô phỏng với bảng mới: **8 shard** dự đoán `1.232–1.234 s` (`+240 s = 1.474 s = 81,9 %` trần, cao hơn mốc `1.453 s` hồi nâng 7 -> 8); **9 shard** dự đoán **`1.094–1.098 s`** (`+240 s = 1.338 s = 74,3 %` trần `1.800 s`, `worst/mean = 1,002`, giảm `356 s` so với Shard 4/8 cũ, chịu runner chậm `~1,42x`). Nâng `e2e.yml` lên `[1..9]` (đủ 4 chỗ + `const N = 9` ở `e2e-all.test.ts`).
- **TÁM shard từ 21/12/2026 trên ảnh runner `ubuntu26 20261214.36.1` + `Google Chrome 159.0.8154.58` (C; CHỈ `.github/workflows/e2e.yml`, `server/scripts/shard-costs.ts`, `server/scripts/e2e-all.ts`, `e2e-all.test.ts`, tài liệu; KHÔNG đổi mã game):** từ đợt runner mới (`20261214.36.1` + `Chrome 159.0.8154.58`, thay `20261129.15.1` + `Chrome 158.0.8127.88` của lần đo 18/12), cả ba lượt `e2e.yml` đầy đủ liên tiếp — `50729153384` (trước `#2304`, đầu `2e62a1a8`), `50480140922` (nhánh `#2304`, Shard 2/7 `27m15s`), và `50772654192` (`main` `6e17d138`, Shard 2/7 **`27m32s`** với tổng kịch bản **`1549,3 s` > ngưỡng `1400 s`**, Shard 3/7 `24m55s` `1394,3 s`) — đều có nhóm kịch bản SwiftShader/CDP phình ~40–65 % (không phải do `#2304`, vì các trang `?debug=1` tắt lớp hình Tiled và `50729153384` trước `#2304` đã đo `chuyen-canh 314,2 s`, `ambush 200,4 s`). `npm run chi-phi-shard -w server -- 50772654192 50729153384 50480140922` in **25 dòng** lệch (trung vị 3 lượt trên `133` kịch bản, tổng `7.857 -> 8.474 s`, `+617 s`; nổi bật `e2e:sheet-swipe 307 -> 478 s`, `e2e:chuyen-canh 200 -> 308 s`, `e2e:ambush 129 -> 198 s`, `e2e:combat-fx 124 -> 184 s`, `e2e:ban-phim 98 -> 142 s`, `e2e:warn-bolt-fx 98 -> 137 s`, `e2e:world-fx 90 -> 132 s`): ÁP HẾT vào `SCRIPT_COST_SEC`. Mô phỏng với bảng mới: **7 shard** dự đoán `1.208–1.213 s` (`+240 s = 1.453 s`, chỉ chịu runner chậm `~1,28x`); **8 shard** dự đoán **`1.058–1.060 s`** (`+240 s = 1.300 s = 72,2 %` trần `1.800 s`, `worst/mean = 1,001`, chịu runner chậm `~1,47x`). Nâng `e2e.yml` lên `[1..8]` (đủ 4 chỗ + `const N = 8` ở `e2e-all.test.ts`) và bổ sung / nâng sàn `SCRIPT_TIMEOUT_SEC` (`<= 600 s` để còn thử lại được) cho 6 kịch bản phình mạnh (`chuyen-canh 480 -> 600`, `ambush 600`, `combat-fx 600`, `ban-phim 480`, `world-fx 480`, `warn-bolt-fx 420`). Đo lại bằng `npm run chi-phi-shard` sau 2–3 đêm nightly ở chế độ 8 shard.
- **Đo lại chi phí shard 18/12/2026 + bịt lỗ hổng guard `shard-costs.ts` (C; CHỈ `server/scripts/shard-costs.ts`, `shard-costs-suggest.ts`, test và tài liệu; KHÔNG đổi kịch bản, mã game, workflow):** `npm run chi-phi-shard -w server` trên 5 lượt nightly `schedule` gần nhất (`50182878933` 17/12, `49949631247` 17/12, `49760624594` 16/12, `49569100718` 15/12, `49248926764` 14/12; 119–130 kịch bản, 4 lượt XANH 7 / 7 và 1 lượt `doc-duoc` lỗi môi trường ở `49949631247`) cho 23 dòng lệch > 15 % và >= 10 s hoặc chưa có dòng (19 dòng lệch + 4 kịch bản `tsx scripts/e2e-*.ts` chưa có dòng: `e2e:canh-quan` 85 s lúc 10 gói scenery, `e2e:mo-che-nguoi` 16 s, `e2e:ke-phim-dau-ban` 12 s, `e2e:canvas2d` 7 s; mọi dòng áp đủ). Nguyên nhân 4 kịch bản lọt không có dòng: guard ở `e2e-all.test.ts` trước đây chỉ kiểm `e2e:*` dạng `check-*.mjs`, nay mở rộng kiểm TOÀN BỘ 130 kịch bản `getE2eScripts(realPkg)` (kể cả `tsx scripts/e2e-*.ts` và `e2e`); đồng thời sửa regex `LINE` của `shard-costs-suggest.ts` để đọc cả kịch bản gốc `e2e` (trước chỉ khớp `e2e:*`, bỏ sót `e2e` nên chỉ đếm 129 / 130). MÔ PHỎNG (`shardScripts` thật + thời gian THẬT từng kịch bản của 5 lượt trên, dựng ~90 s): tải dự đoán 7 shard giảm từ 1161–1168 s (+240 = 1408 s, 78,2 % trần 1800 s) xuống **1097–1103 s (+240 = 1343 s, 74,6 %)**; độ lệch giữa shard nặng nhất và nhẹ nhất giảm trên CẢ 5 lượt (`50182878933` 130 kịch bản: 15,8–19,1 phút lệch 196 s -> **16,9–18,2 phút lệch 73 s**, giảm 63 %; `49248926764`: nặng nhất 23,2 -> **20,2 phút**, lệch 434 -> 190 s; `49569100718`: nặng nhất 20,6 -> **18,8 phút**, lệch 406 -> 216 s). Lưu ý: `e2e:canh-quan` đo 85 s lúc có 10 gói `scenery.json`, nay `main` đã có 12 gói -> theo dõi và cập nhật lại sau lượt `schedule` kế.
- **BẢY shard từ 09/12/2026 (A, Refs #1577; thư B 13:19 08/12 + hai lượt `schedule`):** nightly `schedule` `48004303940` (08/12 06:41Z) và `48229810962` (09/12 04:36Z), cả hai trên `main` `4e52544d` (đã có bảng chi phí của #1982), XANH 6 / 6 nhưng job nặng nhất **27,5 phút (Shard 2)** và **27,7 phút (Shard 1; Shard 2 27,0, Shard 4 26,3)** trên giới hạn 30, đúng ngưỡng "nặng nhất >= 27 phút thì nâng 7 shard" đã ghi ở mục "Đo lại chi phí shard" bên dưới. Phân tích (log thật của hai lượt): tổng kịch bản mỗi shard lượt 09/12 là 1562 / 1508 / 1360 / 1471 / 1089 / 1161 s (nặng nhất / trung bình 1,15 trong khi bảng dự đoán đều ~1330 s): (a) runner `schedule` chạy các kịch bản `ban-phim` 141-143 s (bảng 97), `equip-six` 94-95 (70), `ct2-fx` 105-106 (85), `sect-confirm` 289-290 (270), `tro-nang` 24-32 (16) cao hơn bảng và Shard 2 / 4 gom chúng; (b) lượt 08/12 còn một lần FLAKY `xa-hoi` (hỏng 217 s rồi qua 92 s) làm Shard 1 thêm ~3,6 phút: gốc đã sửa ở #1984 (mốc báo trước tính từ đầu `main()`). Làm: (1) `npm run chi-phi-shard -w server -- 47985879239 47989724854 47993565161 48004303940 48229810962` (trung vị 5 lượt có đủ danh sách; lần thử lại hỏng tự bị loại) in 21 dòng lệch: ÁP HẾT (`ban-phim` 97 -> 142, `tro-nang` 16 -> 28, `ct2-fx` 85 -> 105, `chuyen-canh` 307 -> 200, `ambush` 200 -> 129, `combat-fx` 164 -> 118...); (2) nâng `e2e.yml` lên `[1, 2, 3, 4, 5, 6, 7]` (4 chỗ + tên bước) và `const N = 7` của `e2e-all.test.ts`. MÔ PHỎNG (A, `shardScripts` thật + thời gian THẬT từng kịch bản của 5 lượt đủ danh sách `47985879239`, `47989724854`, `47993565161`, `48004303940`, `48229810962`, dựng ~90 s; bảng lấy từ chính 5 lượt đó nên hơi lạc quan): job nặng nhất mỗi lượt (phút): bảng cũ 6 shard 24,8 / 24,4 / 23,1 / 27,3 / 27,5; bảng mới 6 shard 24,4 / 24,0 / 22,7 / 22,4 / 26,2; **bảng mới 7 shard 21,1 / 20,3 / 19,6 / 19,9 / 23,8** (lượt chậm nhất là `schedule` 09/12, tổng kịch bản 8151 s). Tải dự đoán mới 6 shard 1257-1260 s (+240 = 1500), **7 shard 1076-1081 s (+240 = 1321 s = 73 % của 1800 s)**. Lề: 7 shard chịu runner chậm ~1,58 lần bảng (6 shard ~1,36 lần); ngày runner chậm ~1,7 lần như 05/12 vẫn có thể HUỶ cả 7 shard (shard không cứu được: khi đó mới tính `timeout-minutes`, KHÔNG nâng bừa). Chi phí: thêm một job (~90 s dựng) mỗi đêm. Phần ĐO THẬT sau thay đổi: lượt dispatch trên nhánh PR, ghi ở comment của PR. Đo lại sau lượt `schedule` kế bằng `npm run chi-phi-shard -w server -- <runId>`.
- **Đo lại chi phí sau BA lượt 7 shard đầu tiên (A, 11/12; CHỈ `server/scripts/shard-costs.ts`, `docs/VAN_HANH.md`, `CHANGELOG.md`; KHÔNG đổi kịch bản, mã game, workflow):** nightly `schedule` `48507587182` (10/12 08:45Z) và `48759474284` (11/12 10:00Z, cả hai trên `main` `b692a248`) cùng dispatch đo `48360471931` (09/12 17:20Z, `2009263d`) đều XANH 7 / 7, không ĐỎ, và chỉ MỘT ca FLAKY: `tong-mon` ở lượt 10/12 (lần 1 đỏ 16,9 s, lần thử lại qua 28,6 s; gốc ở `e2e-tong-mon.ts`, đã sửa ở #1989 của B); job nặng nhất **25,9 / 23,1 / 22,9 phút** (trên giới hạn 30, dưới ngưỡng 27 phút để nâng 8 shard nên KHÔNG nâng), nhưng job nhẹ nhất chỉ 16,1-17,3 phút: bảng chi phí lệch: ĐẮT hơn bảng là `world-fx` (B đổi sang lấy nhiều mẫu ở #1987: trung vị 144,3 s, bảng 83), `cast-fx` (109,3 / 52), `skill-touch` (140,1 / 120), `status-badges`, `skill-book`, `skill-bar`; RẺ hơn bảng là `sheet-swipe` (306,7 / 363), `ban-phim` (92,8 / 142), `xa-hoi` (87,7 / 116), `skills-panel` (70,7 / 96), `windup-fx`, `cultivation-fx`, `lod`, `pbolt-fx`. `npm run chi-phi-shard -w server -- 48507587182 48759474284 48360471931` in 22 dòng lệch > 15 % và >= 10 s: ÁP HẾT (trung vị 3 lượt, mọi dòng có số đo; `phien-ban` 6 -> 18, `chat-luong` 11 -> 22, `tro-nang` 28 -> 18...). MÔ PHỎNG (A, `shardScripts` thật + trung vị thời gian THẬT từng kịch bản của chính 3 lượt đó nên hơi lạc quan, 120 kịch bản): tổng kịch bản mỗi shard bảng cũ 1004 / 1281 / 1213 / 1039 / 920 / 991 / 918 s (nặng nhất 1281, nhẹ nhất 918), **bảng mới 1113 / 1085 / 1121 / 1016 / 1043 / 984 / 1004 s (nặng nhất 1121, nhẹ nhất 984)**: shard nặng nhất giảm ~160 s (2,7 phút). Còn dao động giữa các lượt do tốc độ runner (trung vị của `cast-fx` đã ghi 81, 52 rồi 110 s qua ba lần đo với các tập lượt khác nhau), nên bảng chỉ cần đúng cỡ chục phần trăm; đo lại bằng `npm run chi-phi-shard -w server -- <runId>` khi shard nặng nhất >= 27 phút hoặc một kịch bản đổi > 30 s.
- **SÁU shard từ 05/12/2026 (A; LỊCH SỬ: nay là BẢY shard, xem mục ngay trên):** nightly `schedule` 47466872643 (đầu `07320b63`) bị HUỶ: Shard 1/5 chạy 19 / 20 kịch bản trong 28,6 phút rồi vượt `timeout-minutes: 30` (annotation "The operation was canceled"), bốn shard kia xanh. KHÔNG phải kịch bản đỏ hay treo: cùng danh sách ở nightly 47196276899 (xanh, shard 1 mất 20,6 phút) và 46921185301 (22,3 phút) mỗi kịch bản chạy nhanh gấp ~1,7 lần (`cast-fx` 110 s so với 40 s, `monster-status` 78 s so với 35 s, `map-style` 96 s so với 48 s, `chuyen-canh` 305 s so với 165 s; riêng `social-shell` 371 s so với 333 s vì chờ cố định) tức runner của lượt đó chậm. Với 5 shard tải dự đoán 1314-1318 s + 240 s dựng = 1556 s (86 % của 1800 s) nên chỉ chịu runner chậm ~1,19 lần; với 6 shard 1096-1098 s + 240 s = 1337 s (74 %) chịu ~1,42 lần. Theo đúng ghi chú ở `e2e.yml`: tăng số shard thay vì nâng `timeout-minutes` (nâng timeout làm test `e2e-all.test.ts` mất răng với shard nặng). Ma trận là `[1, 2, 3, 4, 5, 6]`, `--shard N/6`; đoạn "NĂM shard" dưới đây là lịch sử.
- **NĂM shard từ 29/11/2026 (A, Refs #1577; LỊCH SỬ: nay là BẢY shard, xem mục "BẢY shard" hai bullet trên):** với 61 `check-*` đã nối (lô 29-32 của B / C) shard nặng nhất ước 1627 s + 240 s dựng > 90 % của `timeout-minutes: 30` (test `e2e-all.test.ts` ĐỎ), nên ma trận là `[1, 2, 3, 4, 5]` và `--shard N/5` (đoạn dưới ghi 4 shard là lịch sử; còn lô b2 chưa nối thêm vài trăm giây nên có chỗ cho khoảng 5 shard). Số liệu chi phí PHẢI lấy từ `npm run chi-phi-shard -w server -- <runId...>` trên ĐỦ các lượt, không chọn từng dòng chỉ để qua test.
- **Ma trận 4 Shard Song Song (#1404, nâng từ 2 lên 4 ở #1458; LỊCH SỬ: nay là 7 shard, xem mục "BẢY shard" ba bullet trên):** Workflow dùng ma trận GitHub Actions (`strategy.matrix.shard: [1, 2, 3, 4]`) chạy song song 4 runner độc lập với cờ `--shard ${{ matrix.shard }}/4`. Danh sách kịch bản (32 `e2e*` ban đầu + 9 `check-*.mjs` nối thêm ở #1458 = 41) phân bổ ban đầu bằng round-robin thuần (`idx % N === M - 1`, theo thứ tự trong `server/package.json`; TỪ 29/11/2026 chia theo CHI PHÍ, xem bullet kế): mỗi kịch bản đúng một lần. SỐ ĐO THẬT của nightly đầy đủ trên runner CI (run 45554803517, đầu `d0e27777`, 42 script lúc đó gồm cả `e2e:sect-vault` nay đã rút): tổng thời gian kịch bản mỗi shard **398 / 926 / 631 / 598 s** theo thứ tự shard 1 / 2 / 3 / 4 (11 / 11 / 10 / 10 script), nặng nhất ~15,4 phút (shard 2, chứa `social-shell` ~6 phút), tổng ~42,5 phút, XANH 4/4 (một kịch bản cũ `chieu-vo-sac` chập chờn một lần rồi đạt khi thử lại); ước theo số đo từng script: 2 shard ~22 phút mỗi shard (sát hạn 30 phút), 3 shard ~17, 5 shard ~10; chọn 4 (repo công khai nên phút Actions miễn phí). Mục tiêu mỗi shard <= ~20 phút kịch bản (giữ `timeout-minutes: 30` làm biên); nếu lệch thì xếp lại thứ tự dòng `e2e:*` ở `server/package.json` hoặc chia theo trọng số đo từ `REPORT.md`.
- **Chia shard theo CHI PHÍ (A, 29/11/2026, Refs #1577; sau nightly 46209511732 bị HUỶ):** run `schedule` đầu tiên có `boss-bar` / `ambush` / `monster-status` / `status-badges` / `atlas-hoa-than` / `net-shield` (bắt đầu 01:05Z, đầu `b5edd478`, 80 kịch bản) cho tổng thời gian kịch bản của bốn shard **652 / 1119 / 1564 / 900 s**: Shard 3 gom `sect-confirm` 208 s, `sect-hall` 200 s, `inv-select` 191 s, `chuyen-canh` 158 s, `ban-phim` 144 s, `skill-touch` 120 s, `sell-confirm` 115 s... nên vượt `timeout-minutes: 30` ở kịch bản thứ 19 / 20 (annotation "The job has exceeded the maximum execution time of 30m0s"), job bị HUỶ và `ambush` + `skill-book` không chạy (78 kịch bản đã chạy đều XANH, không đỏ). Round-robin trên 81 kịch bản và bảng chi phí đo được dự đoán 674 / 1157 / 1816 / 965 s (Shard 3 quá hạn MỖI đêm), và chèn một kịch bản ở giữa danh sách còn đổi shard của mọi kịch bản phía sau. Nay `shardScripts` (`server/scripts/e2e-all.ts`) chia kiểu Longest Processing Time first (cùng khuôn `vitest.sequencer.ts`, #1380) theo bảng `SCRIPT_COST_SEC` ở `server/scripts/shard-costs.ts` (chi phí ước tính từng kịch bản trên runner CI; thiếu thì `DEFAULT_SCRIPT_COST_SEC` = 60 s): dự đoán **1152 / 1152 / 1156 / 1153 s** (19 / 20 / 21 / 21 kịch bản), mỗi shard giữ thứ tự package.json, mỗi kịch bản đúng một shard, tất định; mọi chi phí bằng nhau thì đúng là round-robin. `--shard M/N` in thêm tổng chi phí ước tính của shard (`ước ~X s`) để đọc từ log CI. `server/scripts/e2e-all.test.ts` canh hai điều: tải dự đoán lệch <= 10 % so với trung bình, và tải dự đoán + 240 s dựng của shard nặng nhất <= 90 % `timeout-minutes` (vượt thì test ĐỎ kèm lời nhắc tăng số shard ở `e2e.yml`, 4 chỗ). **Thêm kịch bản `e2e:*` mới thì thêm MỘT dòng vào `shard-costs.ts` theo số đo CI đầu tiên** (đừng ước: `e2e:sfx` 10 s và `e2e:lod` 14 s từng lệch số đo CI 40 / 53 s; chạy `npm run chi-phi-shard -w server -- <runId>...` trên các run `e2e.yml` hoặc nightly (hay `-- --tep <log>`) để in các dòng lệch > 15 % và >= 10 s hoặc chưa có dòng, dán được vào `shard-costs.ts`; `server/scripts/shard-costs-suggest.ts`) (chưa có thì chạy tạm với 60 s); đo lại khi một kịch bản đổi chi phí > 30 s. Bullet "Hệ quả nâng sàn lên Shard 3/4" bên dưới nói về thời điểm còn round-robin.
- **Đo lại chi phí shard sau lượt dispatch đầy đủ đầu tiên có 120 kịch bản (A, 08/12; run `47985879239`, `main` `2129db18`, B chạy thử toàn bộ `e2e.yml` mặc định có thử lại):** 6 / 6 shard XANH, không FLAKY, nhưng tổng thời gian kịch bản mỗi shard là **1603 / 1223 / 1148 / 1313 / 990 / 1203 s** (bảng cũ dự đoán 1248-1252 s mỗi shard) và job Shard 1 chạy **28,5 phút trên giới hạn 30** (lệch ước: `chuyen-canh` 305 s ước 158, `map` 127 / 82, `ct2-fx` 105 / 69, `monster-status` 79 / 46; shard 6 `tap-hold` 103,5 / 50, shard 4 `chuot-thap` 128,5 / 81): thêm ~5 % chậm của runner là Shard 1 bị cắt. `npm run chi-phi-shard -w server -- 47985879239 47731263414 47593575689` (trung vị 3 lượt: dispatch 08/12 + nightly 06/12 + 07/12) in 46 dòng lệch > 15 % và >= 10 s: ÁP HẾT (44 sửa + 2 thêm: `lua-chon-cuoi`, `lua-chon-cuoi-that`; `COST_EXEMPT` của `e2e-all.test.ts` nay RỖNG). Tải dự đoán mới **1335 / 1333 / 1337 / 1336 / 1337 / 1333 s** (tổng 8011 s, +6,9 % vì hai lượt nightly chậm hơn lượt 08/12), shard nặng nhất + 240 s dựng = 1577 s / 1620 s của ngưỡng 90 %. **Mẫu thứ tư (run `47989724854`, dispatch `main` `2129db18` 04:51Z, cùng đầu, XANH 6 / 6, Shard 1 chỉ 23,9 phút, shard 4 25,8, shard 5 25,5; tổng kịch bản mỗi shard 1253 / 1180 / 1055 / 1450 / 1439 / 1238 s theo CHIA CŨ):** cùng một `main` mà Shard 1 lệch 28,5 -> 23,9 phút giữa hai lượt (runner chung nên biến thiên lớn), nên tám dòng (`sect-vault` 166 -> 214, `map-card` 91 -> 105, `windup-fx` 65 -> 76, `cast-fx` 110 -> 81, `ct2-fx` 106 -> 85, `sell-confirm` 115 -> 98, `map-style` 85 -> 68, `elite-badge` 90 -> 74) đổi theo trung vị 4 lượt; `prefers-contrast` (gợi ý 11 s từ 2 lượt đầy đủ) GIỮ 21 s vì có 5 lượt `only=` riêng 14-26 s. Tải dự đoán sau 4 mẫu **1330 / 1331 / 1331 / 1330 / 1331 / 1331 s** (tổng 7984 s; tổng đo thật 7480 và 7615 s), shard nặng nhất + 240 s = 1571 s. Lề: job Shard 1 thật ~106 s dựng + tải; runner chậm hơn ~1,27 lần bảng mới thì shard nặng nhất vẫn bị cắt (7 shard chịu tới ~1,48 lần; nightly 29/11 từng chậm ~1,7 lần nên 7 shard cũng không cứu): GIỮ 6 shard, đo lại sau lượt `schedule` kế (`npm run chi-phi-shard -w server -- <runId>`), nâng 7 shard (`e2e.yml` 4 chỗ + test) chỉ khi shard nặng nhất vẫn >= 27 phút. Phần ĐO THẬT sau thay đổi: xem lượt dispatch trên nhánh PR ghi ở CHANGELOG / thân PR.
- **Sàn hạn chờ riêng cho kịch bản chậm (#1458, #1477, #1501):** `--timeout` chung mặc định 300 s; `SCRIPT_TIMEOUT_SEC` trong `server/scripts/e2e-all.ts` đặt SÀN riêng ~2,4-3 lần thời gian ĐO TRÊN CI (hạn thực = max(chung, sàn), hàm `timeoutSecFor`): `e2e:social-shell` 900 s (đo CI 380 s), `text-size` 480 s (131-159 s), `sect-hall` 500 s (167-205 s), `sect-confirm` 540 s (167-210 s), `sect-vault` 540 s (164-182 s), `chuyen-canh` 480 s (86,9-173,9 s trên 13 lượt), `inv-select` 480 s (133,6-173,9 s). KHÔNG nâng `--timeout` chung. Kịch bản có hạn thực > 600 s (`RETRY_MAX_TIMEOUT_SEC`, hiện chỉ `social-shell`) KHÔNG được thử lại (`retryAllowed`): một lần treo + thử lại ăn quá `timeout-minutes` của cả shard. Kịch bản chậm mới thì thêm vào bảng theo số đo CI (`REPORT.md`). Chạy tay một `check-*` ngoài nightly: dùng `timeout >= 600 s` (cắt ngang bằng `timeout` ngắn để lại Chrome mồ côi; `e2e:all` thì dọn cả cây tiến trình).
- **Bảng dự trữ thời gian của các kịch bản nightly e2e (46 kịch bản tại thời điểm khảo sát; Issue #1501, Refs #1458):** Khảo sát từ số đo thời gian thực tế của ít nhất 3 lượt E2E đầy đủ gần nhất trên `main` (run `45658493051`, `45691664338`, `45701781366`) và các lượt dispatch liên quan (`only=chuyen-canh`, `only=map-card`). Tiêu chí: Kịch bản có tỷ lệ `Max / Hạn cũ >= 50%` thuộc diện nguy cơ cao bị timeout khi gặp runner CI chậm hoặc dao động (thực tế runner SwiftShader dao động 1,5–2 lần), cần nâng sàn `SCRIPT_TIMEOUT_SEC` lên ~2,4–3 lần số đo max để dự trữ an toàn. Hai kịch bản vượt 50% gồm: (1) `e2e:chuyen-canh` (bản hiện tại từ #1499 đo 86,9–173,9 s trên 13 lượt CI; max 173,9 s / 300 s = 58,0% -> nâng sàn lên 480 s, hạn thực mới 480 s <= 600 s nên vẫn `retryAllowed = true`); (2) `e2e:inv-select` (đo 133,6–173,9 s; max 173,9 s / 300 s = 58,0% -> nâng sàn lên 480 s, `retryAllowed = true`). Kịch bản tiệm cận: `e2e:ban-phim` (89,7–141,6 s; max / 300 s = 47,2%) tiếp tục theo dõi mà chưa cần nâng sàn.
- **Hệ quả nâng sàn lên Shard 3/4 (LỊCH SỬ, lúc còn 4 shard; nay 7 shard):** Shard 3 hiện chạy ~15 phút (trong trần `timeout-minutes: 30` của `e2e.yml`). Cả hai kịch bản nâng sàn `e2e:chuyen-canh` và `e2e:inv-select` đều nằm ở Shard 3. Nếu một trong hai kịch bản bị treo cả 2 lần ở hạn 480 s thì thời gian shard sẽ tăng thêm 16 phút, chạm trần 30 phút và khiến shard bị hủy (mất toàn bộ kết quả của các kịch bản chạy sau). Đây là lý do hạn sàn chỉ nâng lên 480 s (không nâng lên 600 s) và `RETRY_MAX_TIMEOUT_SEC` chặn retry ở 600 s.

| Kịch bản | Hạn thực cũ | Đo Min (s) | Đo Max (s) | Max / Hạn cũ | Sàn mới đề xuất | Hạn thực mới | Thử lại (`retryAllowed`) | Đánh giá & Ghi chú |
|---|---|---|---|---|---|---|---|---|
| `e2e:chuyen-canh` | 300 s | 86.9 s | 173.9 s | 58.0% ⚠️ | 480 s | 480 s | Có (<=600s) | Nâng sàn: bản hiện tại (từ #1499) đo 86.9-173.9s trên 13 lượt (>50% hạn 300s), runner dao động 2.0x |
| `e2e:inv-select` | 300 s | 133.6 s | 173.9 s | 58.0% ⚠️ | 480 s | 480 s | Có (<=600s) | Nâng sàn: max đo 173.9s (>50% hạn 300s); kiểm lỗi túi đồ (mục 24) ở năm khung nhìn |
| `e2e:ban-phim` | 300 s | 89.7 s | 141.6 s | 47.2% | — (hạn chung 300s) | 300 s | Có (<=600s) | Tiệm cận 50% (141.6s / 300s = 47.2%), tiếp tục theo dõi |
| `e2e:move-keys` | 300 s | 129.9 s | 134.0 s | 44.7% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:map` | 300 s | 83.4 s | 126.7 s | 42.2% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:social-shell` | 900 s | 335.0 s | 364.9 s | 40.5% | Đã có sàn | 900 s | Không (>600s) | Kịch bản dài nhất (~6m); không retry để tránh vượt 30m shard |
| `e2e:sect-hall` | 500 s | 172.9 s | 202.7 s | 40.5% | Đã có sàn | 500 s | Có (<=600s) | Đã có sàn riêng từ #1458 / #1477 |
| `e2e:sect-confirm` | 540 s | 167.3 s | 210.2 s | 38.9% | Đã có sàn | 540 s | Có (<=600s) | Đã có sàn riêng từ #1458 / #1477 |
| `e2e:map-card` | 300 s | 91.8 s | 111.9 s | 37.3% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:xa-hoi` | 300 s | 67.1 s | 102.2 s | 34.1% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:sect-vault` | 540 s | 163.5 s | 182.2 s | 33.7% | Đã có sàn | 540 s | Có (<=600s) | Đã có sàn riêng từ #1458 / #1477 |
| `e2e:nhip-tim` | 300 s | 97.0 s | 98.1 s | 32.7% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:doc-duoc` | 300 s | 64.6 s | 87.2 s | 29.1% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:text-size` | 480 s | 130.4 s | 135.8 s | 28.3% | Đã có sàn | 480 s | Có (<=600s) | Đã có sàn riêng từ #1458 / #1477 |
| `e2e:chan-duong` | 300 s | 64.4 s | 78.5 s | 26.2% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:act-confirm` | 300 s | 59.9 s | 74.9 s | 25.0% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:skills-panel` | 300 s | 63.8 s | 74.3 s | 24.8% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:shop-qty` | 300 s | 64.9 s | 71.2 s | 23.7% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:giao-dien` | 300 s | 60.1 s | 62.4 s | 20.8% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:chieu` | 300 s | 47.4 s | 50.0 s | 16.7% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:goi-tai` | 300 s | 44.7 s | 45.7 s | 15.2% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:dpr` | 300 s | 29.7 s | 45.6 s | 15.2% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:forge-shop` | 300 s | 39.8 s | 42.4 s | 14.1% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:chieu-dau` | 300 s | 26.5 s | 39.1 s | 13.0% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:chieu-moi` | 300 s | 27.9 s | 37.1 s | 12.4% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:khac-nguon` | 300 s | 28.7 s | 32.5 s | 10.8% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:bi-canh` | 300 s | 14.1 s | 26.6 s | 8.9% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:tro-nang` | 300 s | 16.4 s | 25.2 s | 8.4% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:tong-mon` | 300 s | 19.4 s | 24.6 s | 8.2% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:fx` | 300 s | 21.5 s | 24.0 s | 8.0% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:map-zoom` | 300 s | 23.2 s | 23.8 s | 7.9% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:tai-khoan` | 300 s | 12.6 s | 22.8 s | 7.6% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:nguoi-moi` | 300 s | 16.0 s | 20.9 s | 7.0% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:quest-reward` | 300 s | 19.0 s | 20.2 s | 6.7% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:bi-canh-nga` | 300 s | 17.6 s | 18.4 s | 6.1% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:noi-lai` | 300 s | 16.7 s | 18.1 s | 6.0% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e` | 300 s | 9.7 s | 16.4 s | 5.5% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:kiep-moi` | 300 s | 12.7 s | 14.5 s | 4.8% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:chat-luong` | 300 s | 10.6 s | 14.1 s | 4.7% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:tra-nhiem-vu` | 300 s | 9.9 s | 13.1 s | 4.4% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:chieu-vo-sac` | 300 s | 10.9 s | 12.9 s | 4.3% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:quest-log` | 300 s | 8.9 s | 10.8 s | 3.6% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:dau-thai-moi` | 300 s | 8.8 s | 9.9 s | 3.3% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:quest-ready` | 300 s | 8.0 s | 8.8 s | 2.9% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:pk` | 300 s | 7.2 s | 7.5 s | 2.5% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
| `e2e:phien-ban` | 300 s | 5.8 s | 6.1 s | 2.0% | — (hạn chung 300s) | 300 s | Có (<=600s) | — |
- **`check-*` đã nối nightly (lô 1, #1458):** `skills-panel`, `social-shell`, `sect-hall`, `shop-qty`, `forge-shop`, `quest-log`, `quest-reward`, `quest-ready`, `text-size`, `act-confirm`, `sect-confirm`, `sect-vault` (nối lại ở #1477), `quick-labels` (nhãn ô nhanh đan dược ba cấp 'Huyết' / 'Huyết 2' / 'Huyết 3' không bị cắt, bốn khung; ~5 s thường / ~20-30 s khung chậm), `bag-names` (tên ô túi: ẩn ở điện thoại dọc, hiện ở máy tính / ngang, `aria-label` đủ tên; ~5 s / ~30 s), `rarity` (dấu phụ độ hiếm `data-mark` + màu chữ năm bậc; ~4 s / ~10-20 s), `chuot-thap` (bộ giao diện cửa sổ CHUỘT thấp: HUD không tràn, bảng trong khung, mốc `DESKTOP_MIN_HEIGHT`; ~55 s / ~100-180 s khung chậm; B nối lô 4, 26/11; cả bốn dùng `window.__isOldPage` + chờ phông Noto Serif và `data-input` theo điều kiện thay `sleep`), `hud` (HUD gọn: bảng Nhiệm vụ thu gọn / mở theo khổ màn, lựa chọn được nhớ qua nạp lại, cột HUD <= 72 % chiều cao; `e2e:hud`, ~130-190 s khung chậm; B nối 26/11; **bài học: sau tải / nạp lại / đổi khung nhìn, bố cục và mặc định mở / thu áp dụng MUỘN: chờ giá trị đọc được ĐỨNG YÊN (`calm`, 6 mẫu liên tiếp), không `sleep`; ca bấm trúng nút phải đo toạ độ SAU khi nút đứng yên**), `equip-six` (lưới sáu ô trang bị: thứ tự, ô pháp bảo khoá trước Kim Đan, không tràn; `e2e:equip-six`, ~75-105 s; B nối 26/11), `skill-book` (sổ chiêu 60 hàng: lọc, tìm, xếp ĐANG GẮN trước, phím tắt; `e2e:skill-book`, ~55-75 s; B nối 26/11; **bài học: máy chủ giả `main.ts` phát lại tin `skills` sau 400 ms nên bơm mô hình phải sau mốc đó** (`evalJs('new Promise(r => setTimeout(r, 450))')` đặt SAU hẹn giờ của mock)), `tap-hold` (NHẤN GIỮ nút HUD: chuột và cảm ứng thật giữ 100 / 450 / 1200 ms trên Nhiệm vụ + Túi / đóng túi chỉ đổi MỘT lần, `el.click()` một lần, hai lần bấm nhanh hai lần; `e2e:tap-hold`, ~50-60 s khung chậm; B nối 26/11; ĐỎ 6 ca trên `bindTap` cũ; **bài học: bố cục HUD còn xê dịch sau khi tải nên kịch bản bấm bằng CDP phải chờ vị trí nút VÀ trạng thái hiển thị (`data-form`, `aria-expanded`) đứng yên rồi mới đo / bấm**), `skill-touch` (cụm chiêu cảm ứng: 4 khung nhìn x 3 số chiêu, nút >= 56 px, không chồng, chạm thật -> một `cast`; `e2e:skill-touch`, ~95-140 s khung chậm; B nối 26/11; chờ bố cục ĐỨNG YÊN rồi mới đo tâm nút và chạm, chờ `cast` theo điều kiện), `craft-ui` (giao diện nghề nhỏ lát 1: Lò đan, chip trạng thái, nút Dùng mờ «Đang còn hiệu lực», toast thành công, năm khung nhìn; `e2e:craft-ui`, ~100-140 s khung chậm; cần `client/dist`; B nối 28/11; **bài học: cập nhật chip / nút Dùng theo nhịp ~60 ms nằm TRONG vòng cập nhật của Phaser (mỗi khung): chờ >= 8 khung hình, không `sleep` cố định**), `sell-confirm` (hộp xác nhận BÁN đồ quý / trang bị: nêu tên + số lượng + Linh thạch, nhắc mua lại tốn hơn, click ma NGAY khi hộp vừa mở bị bỏ qua, «Giữ lại» / Esc / X không bán, xác nhận đúng MỘT tin bán, năm khung nhìn; `e2e:sell-confirm`, ~140-190 s một lõi khung chậm; cần `client/dist`; B nối 28/11; **bài học: ca 'NGAY khi hộp vừa mở' phải mở hộp và bấm trong CÙNG MỘT lượt JS (như `act-confirm`): `center()` + `tap()` qua CDP chạy sau khi mở hộp thì ở khung chậm đã quá cửa sổ 450 ms; nút Bán của thẻ cửa hàng nối `click` (mở bằng `btn.click()`, `detail` 0), nút trong hộp nối `pointerdown`**), `skill-bar` (thanh chiêu thức L U I O ở `?skills=mock&debug=1`: phím / chạm -> đúng số tin `cast`; ô hồi chiêu / thiếu linh lực / choáng / khoá / trống KHÔNG gửi; lớp `k-*`, vòng quét + số giây đếm lùi, hướng đánh theo con trỏ; `e2e:skill-bar`, ~40-55 s một lõi khung chậm; cần `client/dist` (máy chủ tĩnh, không còn Vite); B nối 28/11; **bài học: (1) hồi chiêu giả 3 giây của ô 2 tính từ lúc TRANG khởi tạo nên ở runner chậm đã hết trước khi kiểm: phát lại sổ chiêu `window.__mockSkills.emit()` để bắt đầu lại, và dừng đồng hồ ảo `performance.now` cho ca hồi chiêu; (2) trạng thái `stun` bị `shared` kẹp tối đa 1200 ms (`STUN_MAX_MS`; script dùng 1000 ms, dưới trần nên không bị kẹp), choáng 'dài' không có: dừng đồng hồ + phát lại sổ chiêu để thanh vẽ lại ngay (thanh cập nhật định kỳ theo `performance.now`); (3) toast tự tắt nên quan sát `#toast` bằng MutationObserver, phím toast thử lại tối đa 3 lần**), `limbo-dream` (giấc mơ bến sông ở màn Hoàng Tuyền, #1464 lát 2: ẩn ngoài Hoàng Tuyền; kiếp 1 hiện đúng lời đọc từ `shared/src/limbo-dream.ts` (script KHÔNG chép chữ), nghiêng, nằm giữa dòng 'Kiếp thứ 1 khép lại' và bảng tóm tắt, không tràn ngang; mua thêm giữ nguyên; kiếp 2 ẩn + xoá chữ; năm khung nhìn; `e2e:limbo-dream`, ~7 s cục bộ / 20-52 s trên runner CI; cần `client/dist` (máy chủ tĩnh của script); B nối 28/11; chờ THEO ĐIỀU KIỆN (`waitUntilTrue` + `frames(n)`), không có `sleep` cố định nên không phụ thuộc giờ, nhưng vẫn nhận `--slow-frame`), `limbo-engrave` (bộ chọn Khắc chân linh ở Hoàng Tuyền: Tam Sinh Thạch có đúng MỘT mục Khắc, danh sách theo `LimboMsg.engravable`, tin `rebirth` chỉ kèm `engrave` khi ĐỔI tập chiêu, mua thêm nấc giữ lựa chọn, Enter trên ô tích, bấm đầu thai hai lần chỉ một tin, không tràn ngang 360x640, mục >= 44 px; `e2e:limbo-engrave`, ~11 s cục bộ nhiều lõi / 36-44 s một lõi / 33-54 s trên runner CI; cần `client/dist` (máy chủ tĩnh); B nối 28/11; **bài học: (1) hộp xác nhận có cửa sổ chống click ma 450 ms tính theo `performance.now` thật: bấm LẶP tới khi hộp đóng thay `sleep(520)`; (2) cửa sổ chờ máy chủ 3 giây (`REBIRTH_BUSY_MS`) là thời gian THẬT: đọc `aria-disabled` trong CÙNG lệnh với cú bấm, đừng đọc lại sau `frames(n)` (một lõi chờ khung dài hơn 3 s: lượt đầu đỏ đúng chỗ đó); (3) dấu `window.__navMark` trên tài liệu cũ trước `Page.navigate` để thăm dò sẵn sàng không thấy nhầm trang cũ ở lần mở thứ hai cùng tab**), `limbo-confirm` (hộp xác nhận mở khoá / đầu thai ở màn Hoàng Tuyền #779: câu hỏi nêu tên + giá + Duyên còn lại, chưa trừ khi chưa xác nhận, bấm NGAY khi hộp vừa mở bị bỏ qua (click ma), xác nhận trừ ĐÚNG MỘT lần, 'Giữ lại' / Esc / X không trừ, Duyên đổi giữa lúc hộp mở thì huỷ, hộp TÓM TẮT đầu thai, Enter chỉ mở hộp / Y mới gửi, máy chủ đóng Hoàng Tuyền lúc hộp mở, máy chủ TỪ CHỐI / IM LẶNG; 5 khung nhìn; `e2e:limbo-confirm`, ~100-125 s trên runner CI (125-180 s một lõi cục bộ lúc máy rảnh, tới 275 s lúc máy chung tải nặng): **KẾ HOẠCH THỜI GIAN: nặng nhất nhóm Hoàng Tuyền, hạn nightly 300 s; nếu runner chậm hơn thì tách theo khung nhìn bằng `--vp <khung>`**; cần `client/dist` (máy chủ tĩnh); B nối 28/11; **bài học: (1) kiểm 'click ma' (bấm NGAY khi hộp vừa mở / ngay sau khi đóng) phải rơi TRONG cửa sổ 450 ms tính theo `performance.now`: dùng giờ thật thì ở khung chậm cửa sổ đã hết trước khi bấm => đóng băng đồng hồ trang trong đoạn NGẮN (`frozen`) và tua tay (`advance`); (2) KHÔNG đóng băng cả kịch bản: phím X / Y đi qua vòng lặp Phaser nên cần đồng hồ chạy (đóng băng đoạn dài làm phím không được xử lý: 20 / 20 kiểm đỏ ở lần thử đầu); (3) các lần xác nhận ngoài cửa sổ: bấm LẶP tới khi hộp đóng (lần sớm bị bỏ qua đúng thiết kế); (4) [8] chờ giờ thật 3 s của toast / chờ máy chủ bằng điều kiện (toast hết, dòng 'chưa phản hồi' hiện) thay `sleep(3300)`**), `limbo-fx` (hiệu ứng luân hồi bằng CSS thuần: hồn lửa Hoàng Tuyền (10 hồn lửa chạy, trôi thật), Tam Sinh Thạch toả sáng, vignette, lớp hiệu ứng không bắt chuột / không che nút Đầu thai, cánh hoa đầu thai (12 cánh + vầng sáng) rồi dừng, giảm chuyển động tắt hoạt ảnh; đo `document.getAnimations()` thật; `e2e:limbo-fx`, ~4-11 s cục bộ / 13-21 s trên runner CI; cần `client/dist` (máy chủ tĩnh); B nối 28/11; **bài học: chờ THEO ĐIỀU KIỆN chính điều cần khẳng định, không chờ 'hoạt ảnh bắt đầu chạy': vầng sáng đầu thai chạy từ opacity 0 nên kiểm 'đã nở (opacity > 0)' sau khi chỉ chờ `reborn-bloom` chạy đỏ 9 / 12 lượt ma trận (một lõi + khung giả); chờ tới khi opacity > 0 thì 12 / 12**), `boss-card` (thẻ trùm trên thanh máu trùm, gói tải theo nhu cầu `art:trum` qua đường tải THẬT của client: ảnh hiện đúng URL có băm, tệp lỗi / không có gói thì ẩn ảnh và thanh vẫn dùng được, gói về MUỘN sau `ART_WAIT_MS` thì ẩn rồi hiện khi về, đổi sang trùm không thẻ thì ẩn, gói THẬT của bản dựng hiện đủ bốn thẻ 384x384; `e2e:boss-card`, ~20-25 s cục bộ; cần `client/dist` (máy chủ giả + tĩnh); B nối 29/11; **bài học: (1) máy chủ giả PHẢI trả 404 rõ ràng cho ca 'không có gói' (bản dựng đã có `dist/packs/manifest.json` thật nên để rơi xuống tệp tĩnh thì client nhận manifest thật, ca xanh nhờ kích thước tệp giả lệch); (2) ca phủ định phải có đột biến làm RIÊNG ca đó đỏ: ca 'đổi sang trùm không thẻ' cũ KHÔNG có răng vì `hac_giao` giờ có thẻ trong `BOSS_CARDS`; (3) máy chủ giả giữ phản hồi (`state.held`) chỉ giữ yêu cầu ĐẦU: `<img>` xin lại lần hai ghi đè phản hồi đang giữ, đỏ ~1/4 lượt chạy nhanh; (4) hồ sơ Chrome dính trạng thái giữa các ca: rời trang, `Network.clearBrowserCache` + `Storage.clearDataForOrigin` thay cho gỡ Service Worker từ trong trang**), `atlas-hoa-than` (atlas Hóa Thần: gói tải theo nhu cầu `atlas:hoa_than` nạp lười khi vào bản đồ Hóa Thần hoặc khi có quái thuộc gói; mọi loài trong gói (10) lấy khung riêng đúng cỡ đọc từ `atlas.json` thật; thiếu gói / tệp lỗi / về muộn thì giữ khung bí danh, không ô trống; `e2e:atlas-hoa-than`, ~15-25 s cục bộ; cần `client/dist` (máy chủ tĩnh); B nối 29/11; **bài học: (1) sprite vừa tạo (`monsters.has`) CHƯA qua lần cập nhật đầu (`visible` còn false, chưa có hoạt ảnh) nên chờ ỔN ĐỊNH (hiện + có hoạt ảnh) rồi mới đo: ma trận khung 25 ms đỏ giả 3 / 3 lượt; (2) chế độ giả lập KHÔNG chạy đối chiếu nên `predX` / `predY` có thể còn 0: đặt điểm đứng chính xác giữa quảng trường rồi canh camera, quái sinh quanh điểm đó nếu ngoài tầm camera bị ẩn (đỏ giả hiếm ở ma trận một lõi)**), `net-shield` (hộ thể 3 giây sau khi nối lại / được tha chết vì mạng: vầng sáng bám nhân vật MÌNH + chữ 'Hộ thể 2,4s' đếm ngược DƯỚI chân, tắt sau ~3 giây; tin hỏng (null, chuỗi, `ms` chữ / âm / vô cực / NaN, rỗng, mảng) bị bỏ; tin ngắn đến sau không rút ngắn hộ thể đang chạy; 5 khung nhìn; `e2e:net-shield`, ~30-40 s cục bộ; cần `client/dist` (máy chủ tĩnh); B nối 29/11; **bài học: kiểm 'tin hỏng' bằng `JSON.stringify` làm `Infinity` / `NaN` thành `null` nên ca 'vô cực' KHÔNG được thử thật (đột biến gỡ `Number.isFinite` vẫn xanh): gửi MÃ JS thô; ca 'tin ngắn không rút ngắn' đo bằng nhãn đếm ngược sai vì nhãn 0,3 s cũng thoả 'còn <= 2,4 s' (đột biến `if (true)` vẫn xanh): đo bằng giờ THẬT đã trôi qua hạn của tin ngắn rồi khẳng định hộ thể còn > 1,2 s; hai đột biến sống sót nay đỏ**), `boss-bar` (thanh máu trùm + vùng cảnh báo vành khuyên, mục 42 / T4 #873, 5 khung nhìn: không trùm / ngoài tầm thì ẩn; 8 Hắc Giao chỉ một thanh; vạch mốc giai đoạn 50 %, giai đoạn, `aria`, khí huyết cập nhật; `bossCast` tên chiêu bằng chữ + thanh tiến độ (chiêu lạ vẫn báo); `bossPhase` chớp + tiếng gầm; `bossEnrage` chỉ báo + còi; giáp `bossArmor` chữ + vầng + cờ số bay + tự hết; gọi quái con; bố cục nửa trên khung nhìn, không chặn chạm, không chữ Hán; vành khuyên: đứng ở TÂM không báo, trên DẢI báo đúng một lần; bù độ trễ mạng RTT; `e2e:boss-bar`, ~25 s / khung nhìn (~125 s năm khung, nightly hạn 300 s) cục bộ lúc máy rảnh; cần `client/dist` (máy chủ tĩnh); B nối 29/11; **PHẦN ĐO THỜI GIAN THẬT ở sau cờ `--timing` (KHÔNG chạy ở nightly):** hoạt ảnh gồng / đáp lấy mẫu từng khung (phân loại theo đồng hồ CẢNH `sc.time.now`, mẫu cuối phải ở >= hạn đáp; khung quá chậm thì ca 'đỉnh đáp' tự bỏ qua) và tiếng gồng / đòn rơi theo nhịp chiêu: nhạy tốc độ khung, kiểm tay trên máy dev. **bài học (ma trận khung chậm đỏ gần mọi lượt ở bản viết lại đầu): (1) lấy mẫu hoạt ảnh bằng giờ tường trong khi hoạt ảnh chạy theo đồng hồ cảnh làm cửa sổ 'gồng' lẫn sang pha đáp; (2) nhiều lệnh CDP rời nhau trước khi đo làm chiêu 1000 ms đã hết (`castTiming` null): gom vào MỘT evaluate, đọc mô hình ở THỜI ĐIỂM TỔNG HỢP (`snapshot(t)`, `modelOf(..., t)`); (3) tên chiêu hiện RẤT NGẮN: cài `MutationObserver` TRONG TRANG trước khi phát chiêu thay vì đọc DOM từng nhịp; (4) kiểm tiếng chờ ĐÚNG loại tiếng, không đòi danh sách chỉ có đúng một (tiếng 'strike' của chiêu trước lọt vào giữa); (5) chờ đúng chữ của LẦN NÀY, không chờ 'có chữ' (dòng của lần gọi trước còn hiện)**), `monster-status` (huy hiệu trạng thái có hại trên đầu quái, M7.7 bước 3b #508, `?skills=mock`: đo ĐIỂM ẢNH THẬT của canvas (`snapshotArea`) tại đúng chỗ trên đầu quái, mỗi chấm đúng màu: fx = 0 không chấm; từng bit bật đúng chấm đó (số chấm + tên + màu + vị trí cân giữa, cách đều); sáu bit cùng lúc sáu màu khác nhau; trùm có hàng chấm cao hơn quái thường; tắt về 0 hết sạch; chỉ vẽ lại khi mặt nạ ĐỔI; bật / tắt 30 lần không rò Graphics; `fx` rác (NaN, chuỗi, bit lạ, âm) không chấm, không lỗi JS; `e2e:monster-status`, ~11 s cục bộ lúc máy rảnh; cần `client/dist` (máy chủ tĩnh, hết Vite); B nối 29/11; **bài học: kiểm này dựa trên KHUNG HÌNH (chụp ở khung kế tiếp), không trên giờ: chờ `frames(n)` thay `sleep`; kiểm PHỦ ĐỊNH ('fx rác không chấm') chờ vài khung rồi mới khẳng định, kiểm DƯƠNG chờ tới khi điều kiện đúng**), `status-badges` (hàng huy hiệu trạng thái của CHÍNH MÌNH ở HUD, M7.7 bước 3a #508, `?skills=mock&status=...`: rỗng thì hàng ẩn và không chiếm chỗ; có trạng thái thì đúng ô, đúng thứ tự (có hại trước), đúng chữ / nhãn đọc; số giây đếm lùi, hết hạn thì ô mất, hết cả thì hàng ẩn lại; không dựng lại DOM mỗi khung; không tràn / chồng nhau / đè khối nhiệm vụ ở 1280x720 và 360x640; chữ >= 4,5:1; sắp hết thì nhấp nháy, giảm chuyển động thì không; `e2e:status-badges`, ~12 s cục bộ; cần `client/dist` (máy chủ tĩnh, hết Vite); B nối 29/11; **bài học: huy hiệu tính số giây bằng `performance.now()` nên ô 'sắp hết' (1,2 giây) hết hạn trước khi kịp đo ở máy tải / khung chậm (ma trận đỏ 8 / 12): CÀI ĐỒNG HỒ TRANG CHẬM 50 lần rồi `advance(ms)` nhảy tiến khi cần kiểm đếm lùi / hết hạn (tất định, không phụ thuộc tốc độ khung); danh sách ban đầu trên URL do trang tự bơm ~500 ms sau khi dựng nên phải chờ nó hiện đủ rồi mới bơm lại, nếu không bơm của trang ghi đè (đỏ giả ở máy rảnh)**), `elite-badge` (dấu hiệu tinh anh, M7.3 bước 6 #651, `?skills=mock`, bốn khung nhìn + giảm chuyển động: nhãn '★ <tên> tinh anh' vàng trên đầu, vầng sáng cam NẰM DƯỚI sprite và theo cỡ thân, thanh máu to luôn hiện, quái thường bên cạnh không đổi; điểm ảnh thật có thêm vàng cam quanh tinh anh; thoi cam + chú giải trên bản đồ lớn; nút Mục tiêu; bỏ cờ thì dọn sạch; gợi ý 'nên đi đội' đúng MỘT toast mỗi loài, không nhắc khi đang đi đội, nhắc lại khi rời đội; không tạo đối tượng mới mỗi khung; vầng sáng nhịp theo sóng chung, giảm chuyển động thì đứng yên; 0 lỗi JS; `e2e:elite-badge`, ~22 s cục bộ lúc máy rảnh (trước 52 s); cần `client/dist` (máy chủ tĩnh, hết Vite); B nối 29/11; **bài học: nhịp vầng sáng đo theo ĐỒNG HỒ CẢNH (`sc.time.now`), lấy mẫu MỖI KHUNG trong trang suốt một chu kỳ đủ 1,8 s của `auraWave` (không lấy 8 mẫu cách 180 ms theo giờ tường: ở khung chậm / máy tải chỉ phủ một phần nhịp); mọi 'chờ có nhãn / vầng sáng / toast' là chờ ĐIỀU KIỆN, mọi kiểm PHỦ ĐỊNH ('không nhắc lần hai', 'đang đi đội không nhắc', 'quái thường không đổi') chờ vài khung rồi mới khẳng định**), `aim-cursor` (HƯỚNG ĐÁNH theo mục 29, `aim-order.ts`, `?dungeon=mock&map=am_suong`, năm khung nhìn: phím THẬT J K L U I O qua `Input.dispatchKeyEvent` + chuột THẬT, đọc `angle` trong tin gửi đi: con trỏ trên canvas thì bay về CON TRỎ kể cả khi đang khoá quái; con trỏ trên bản đồ nhỏ / chat / thanh chiêu / thẻ nhân vật / Nhiệm vụ / khung phủ lên dưới chuột đứng yên / bản đồ lớn thì coi như KHÔNG có chuột, về quái đã khoá; dash: phím hướng đang giữ thắng; cài đặt 'Ưu tiên mục tiêu'; chưa khoá thì quái gần nhất rồi hướng nhìn; chế độ Tự động; cảm ứng luôn về mục tiêu; `e2e:aim-cursor`, ~13 s cục bộ lúc máy rảnh; cần `client/dist`; B nối 29/11; **bài học: phím phải GIỮ cho tới khi có tin đánh đầu tiên rồi mới nhả (cú chạm 60 ms cố định có thể không kịp qua khung nào ở khung chậm); mọi lần dời chuột / dời quái chờ đúng điều kiện (thực thể quái đã tới chỗ mới, `cursorAngle()` đã đổi, mục tiêu tự động đã khoá) cộng vài khung hình, không `sleep`**), `aim-mode` (CHẾ ĐỘ NHẮM theo mục 26, `auto-target.ts`, `?dungeon=mock&map=am_suong`, phím THẬT + Cài đặt thật ở khung chuột, chạm ở bốn khung cảm ứng: mặc định Tự động, tự nhắm quái gần nhất (vòng + tên / khí huyết nhỏ); chống nhảy (hơn 10 px thì giữ, hơn 90 px thì đổi; hai quái dao động ±10 px trong 3 giây không đổi lần nào); mục tiêu chết thì chọn lại ngay; Tab chọn tay TẠM THỜI (ghim) và Esc quay lại tự động; J không chuột đánh theo mục tiêu tự động; Thủ công; phím tắt ` đổi chế độ + thông báo + lưu theo thiết bị; đổi chế độ giữa chừng; PK thách đấu chỉ nhắm đối thủ; nút Mục tiêu cảm ứng; `e2e:aim-mode`, ~40-60 s cục bộ; cần `client/dist`; B nối 29/11; **bài học: mục tiêu tự động chọn lại mỗi ~100 ms ĐỒNG HỒ CẢNH nên mọi cửa sổ 'không đổi / đổi kịp' và ca dao động ±10 px chạy TRONG TRANG, lấy mẫu mỗi khung theo `sc.time.now` (không `sleep(25)` + CDP theo giờ tường); ca 'quái chết thì chọn lại ngay' khởi động đồng hồ đo CÙNG lượt với lệnh xoá quái (nếu chờ quái biến mất xong mới đo thì tự động đã kịp chọn con kia); `put` / `drop` chờ thực thể quái tới nơi / biến mất**), `sheet-swipe` (cử chỉ KÉO ĐỂ ĐÓNG TẤM, M5.1 #326, `sheet-swipe.ts`, `?duel=mock&crowd=6&social=1`, cảm ứng THẬT qua CDP `Input.dispatchTouchEvent` với thời gian ảo của sự kiện: trên điện thoại vuốt TIÊU ĐỀ tấm xuống / sang phải thì tấm theo ngón tay, thả đủ xa (30 %) hoặc vuốt nhanh thì đóng, thả sớm thì trả về và dọn kiểu inline; ngược chiều / sai trục / ở thân tấm thì đứng yên; máy tính bảng không có cử chỉ này; giảm chuyển động thì đóng ngay; chín tấm ở hai khung điện thoại, hai tấm ở 360x640 và 768x1024; `e2e:sheet-swipe`, ~140 s cục bộ lúc tải vừa (chậm nhất nhóm: hạn riêng ở `SCRIPT_TIMEOUT_SEC`); cần `client/dist`; B nối 29/11; **bài học: thời gian chờ có căn cứ ở mã sản phẩm: thả tay đặt hẹn giờ đóng / trả về sau `ANIM_MS + 30` = 210 ms, nên ca PHỦ ĐỊNH ('đứng yên') chờ `quiet()` = 450 ms giờ trang VÀ >= 5 khung (hành vi sai lộ ra trong cửa sổ đó), ca KHẲNG ĐỊNH chờ tới khi tấm ĐÃ ĐÓNG hoặc ĐÃ TRẢ VỀ (kiểu inline dọn xong); mở tấm thì chờ `getAnimations()` rỗng; ca 'giảm chuyển động đóng NGAY' chỉ chờ một khung (không chờ hẹn giờ 210 ms)**), `cast-fx` (hiệu ứng DÙNG CHIÊU, M7.7 #508, `?skills=mock`: phát tin `fx` kiểu `cast` qua đúng đường tin nhắn của cảnh cho cả 12 chiêu và đo HẠT / EMITTER SỐNG THẬT của Phaser: mỗi chiêu có hạt, số emitter không vượt ngân sách bậc chất lượng (Thấp 4 -> <= 1 điểm, Cao 24 -> <= 6), bậc Thấp ít hơn bậc Cao ở chiêu nhiều điểm, vị trí hạt đúng (hộ thể / vùng đặt đất / quạt), id lạ và id độc không ném lỗi, chiêu ngoài tầm nhìn không phát hạt, chiêu của mình đặt `lastAttack`; `e2e:cast-fx`, ~25 s cục bộ; cần `client/dist` (máy chủ tĩnh, hết Vite); B nối 29/11; **bài học: đỉnh hạt lấy mẫu NGAY sau khi phát (cùng lượt trong trang, trước mọi khung) rồi MỖI KHUNG theo đồng hồ cảnh (`sc.time.now`), không theo `setInterval` 25 ms giờ tường (số mẫu tuỳ tốc độ khung); chờ hạt cũ tàn bằng điều kiện `liveParticles === 0`**), `ct2-fx` (hiệu ứng đợt thêm chiêu CT11b: tin `fx` kiểu `chain` + tin `dmg` có `combo` qua đúng đường tin nhắn của cảnh, hạt / emitter SỐNG THẬT: tia sét có hạt, số điểm nhận không vượt ngân sách bậc (Thấp chỉ chớp ở mục tiêu), tia ngoài tầm nhìn / tin hỏng / chiêu lạ không phát gì, đòn ĂN COMBO thêm vụ nổ, chấm DẤU hệ trên đầu quái đúng tên hệ, mất khi dấu về 0, dấu rác không chấm; `e2e:ct2-fx`, ~30-60 s; cần `client/dist` (máy chủ tĩnh, hết Vite); B nối 29/11; **bài học (cùng `cast-fx`): cửa sổ đo hạt là một `time.delayedCall` CỦA CẢNH vì hẹn giờ Phaser tiến theo delta KẸP của khung nên ở khung chậm đi chậm hơn giờ tường, cùng đồng hồ với các điểm tia có độ trễ `CHAIN_SEG_MS`; kiểm PHỦ ĐỊNH ('chưa có dấu', 'dấu rác không chấm') chờ quái đã thành thực thể + vài khung rồi mới khẳng định**), `skill-fx` (hiệu ứng công pháp, M5.2 #329, `?duel=mock`: kiếm khí rải hạt dọc đường bay + mũi, tia lửa hai đầu cung chém, yêu thú chém KHÔNG thêm hạt, bậc Thấp chỉ 1 điểm qi + mũi và hiệu ứng ưu tiên 1 của người khác vẫn được nhận, giảm chuyển động ít hạt hơn; đo SỐ HẠT SỐNG THẬT của Phaser và ĐIỂM ẢNH THẬT của canvas so với ảnh nền không hiệu ứng; `e2e:skill-fx`, ~30 s cục bộ; cần `client/dist` (máy chủ tĩnh, hết Vite); B nối 29/11; **bài học (cùng `cast-fx`): cửa sổ `act` là một `time.delayedCall` CỦA CẢNH vì hẹn giờ + hạt Phaser tiến theo delta KẸP nên ở khung chậm đi chậm hơn giờ tường và cả `sc.time.now` (hạt trễ của kiếm khí hẹn bằng cùng bộ đó); dọn hạt cũ bằng `killAll` rồi chờ ngân sách giờ tường trả hết (chờ `alive() === 0` theo giờ tường ở khung chậm tốn hàng chục giây)**), `pbolt-fx` (ĐẠN BAY của người chơi, `fx` `pbolt` CT11b bước 2, `?skills=mock`: phát tin qua đúng đường nhận tin của cảnh, đo hình đạn / vị trí theo thời gian (`scene.pbolts`) và HẠT thật cuối đoạn: bay thẳng đều theo `speed` / `angle`, dừng ở cuối đoạn, mờ rồi gỡ, bụi cuối đoạn có hạt, nảy nối tiếp, ngoài tầm nhìn / tin hỏng / chiêu lạ không vẽ, số đạn không vượt trần theo bậc và theo chủ; `e2e:pbolt-fx`, ~30-100 s; cần `client/dist` (máy chủ tĩnh, hết Vite); B nối 29/11 (từng ĐỎ / chập chờn ở bảng (c)); **bài học: đạn là hàm THUẦN của (`now` - lúc bắt đầu) nên đo ở THỜI GIAN ẢO trong MỘT lượt chạy (`snapshot(t0 + dt)`, `update(t0 + dt)`, đoạn nảy phát lúc `time.now` ảo t0 + 300 ms) thay vì `sleep` giữa nhiều lệnh CDP (ở khung chậm hai lệnh cách nhau hàng trăm ms làm đạn cũ đã bị gỡ trước khi đoạn nảy tới); chỉ bụi cuối đoạn (hẹn bằng `time.delayedCall`, delta kẹp) phải chờ theo điều kiện, và `reset` gỡ hẹn giờ của đạn cũ để bụi không rơi vào ca sau**), `persist-fx` (VẬT THỂ BỀN `fx` `zone` / `trap` / `totem` / `aura` + `fxEnd`, CT11b bước 3b, `?skills=mock&crowd=3`: vật thể hiện ngay rồi tự tắt đúng `ms`, bẫy chưa kích hoạt trước `armMs` rồi sáng, `fxEnd` `pop` có vòng nổ + bụi hạt thật, `gone` mờ tắt không bụi, id lạ / gửi hai lần bị bỏ qua, hào quang bám người dùng và tắt khi họ chết / rời state quá ân hạn, tin hỏng / ngoài tầm nhìn không vẽ, trần theo bậc chất lượng và theo chủ, một ca VÒNG THẬT cho dòng nối `this.persists.update(now)`; cần `client/dist`; B nối 30/11 ở lô 34; **bài học: đỏ cũ là LỖI CỦA KIỂM (đọc bằng lệnh CDP rời nhau trong khi vòng nổ chỉ sống 280 ms giờ tường), đo ở giờ ảo trong MỘT `evaluate`**), `npc-portrait` (chân dung NPC ở hộp thoại, gói tải theo nhu cầu `art:npc` qua máy chủ tĩnh giả: hiện sau khi gói về, vuông, trọn trong đầu hộp thoại, không đè tên / nút Đóng, manifest tải MỘT lần, không chớp khi vẽ lại, ẩn khi đổi sang NPC không chân dung / đóng; ca không gói, tệp lỗi 404, gói về MUỘN, đóng trước khi gói về; sáu khung nhìn; `e2e:npc-portrait`, ~30-50 s một lõi khung chậm; cần `client/dist`; B nối 28/11; **bài học: ca 'KHÔNG hiện' (không gói, tệp 404, đóng trước khi gói về) chờ THEO SỰ KIỆN của máy chủ giả (đếm yêu cầu manifest / tệp đã trả) rồi thêm 8 khung hình, không `sleep` cố định; riêng hai ca gói về muộn giữ `sleep(3600)` vì đó là hợp đồng thời gian THẬT (client chờ 3 giây, máy chủ giả trả sau 4,5 giây)**), `pwa` (Web App Manifest, `PRECACHE_URLS` có thật trong `client/dist`, Chrome báo 0 lỗi cài đặt; `e2e:pwa`, ~1-3 s; cần `client/dist`; B nối 26/11; **bài học: chờ 'lỗi cài đặt = 0' một mình ĐÚNG NGAY khi trang chưa nạp: phải chờ tài liệu `complete` + Service Worker `active` trước**), `net-slow` (chip «Mạng chậm»: hiện / ẩn, không chặn chạm, trọn màn hình, nhường banner nối lại, năm khung nhìn; `e2e:net-slow`, ~20-25 s; cần `client/dist`; B nối 26/11), `newbie-guide` (hộp chỉ dẫn người mới: nút chân hộp >= 44 px không vỡ chữ, bốn khung chuột / cảm ứng, thẻ Chiêu Thức, nhãn phím theo phím đang gán; `e2e:newbie-guide`, ~11-24 s), `book-bag` (kinh quyển ở Túi đồ: nút Học, dòng Dạy theo cảnh giới, `useItem` khi bấm / nhấp đúp / Enter; `e2e:book-bag`, ~26-53 s), `status-speed` (đoán trước di chuyển theo trạng thái: tăng tốc / tê cóng / choáng, đối chiếu; `e2e:status-speed`, ~27-79 s; B nối 26/11; **bài học: trạng thái là đồng hồ THẬT và bị kẹp `maxMs` (choáng 1,2 s)**: ở khung chậm / máy tải mỗi lệnh CDP chờ một khung nên choáng hết hạn trước khi nhấn phím; kịch bản phải áp dụng trạng thái NGAY trước khi nhấn và làm mới trong lúc giữ, chờ theo SỐ input chứ không theo thời gian cố định; **cách bắt flake: chạy kèm vòng ngốn lõi 0** `taskset -c 0 bash -c 'while :; do :; done'` (tắt đúng PID sau), vì máy dev dùng chung và chạy đơn lẻ 9 / 9 xanh nhưng dưới tải 2 / 4 đỏ), `chat-title` (danh hiệu trong chat: «Danh hiệu» trước tên ở chat chung / đội / tông môn, id lạ không lộ, `?social=0` tắt, chữ vào DOM bằng textContent; `e2e:chat-title`, chạy MOCK qua Vite của cây, ~2 s thường; B nối 26/11; bài học: (a) `open()` gọi `Page.navigate` nhiều lần: đặt `window.__isOldPage = true` TRƯỚC khi điều hướng và chờ `!window.__isOldPage` (A, #1510); (b) lời chào đầu vào khung chat ~300 ms SAU khi cảnh sẵn sàng (đo: khung chat rỗng lúc `me()` có): chờ `#chat-log p` >= 1 rồi mới đổ tin, nếu không lời chào thành dòng cuối; `sleep` cố định che cả hai; client không mất tin), `minimap-zone` (nhãn TÊN VÙNG dưới bản đồ nhỏ: mọi tên trạm / vùng hoang của `MAPS` (gồm Tuyết Đao Quan, Lang Hoang, Uy Vân Kinh, Huyết Trận Uy Vân) không bị cắt, tối đa hai dòng, không đè menu HUD, ở bốn khung nhìn; `e2e:minimap-zone`, ~5 s thường / ~11-15 s khung chậm; B nối 26/11; chờ phông Noto Serif + `data-input` theo điều kiện thay `sleep(600)` ở lô 3), `map-visual` (lớp HÌNH Tiled của bản đồ: ba lớp hình / làm mờ chuyển / cờ `?visual` / gói thiếu hay hỏng vẽ cách cũ trên Lạc Hà, VÀ gói hình THẬT của năm bản đồ còn lại nạp được: ba lớp, texture 396, cỡ khớp; `e2e:map-visual`, chạy MOCK qua bản sao dist, ~33 s thường; B nối 26/11), `map-style` (kiểu thị giác theo bản đồ: hạt thời tiết THẬT sống theo tint + độ sáng / ngả màu của cảnh cho Hàn Vân, Lang Hoang, Uy Vân Kinh qua `?debug&style=`; `e2e:map-style`, chạy MOCK qua Vite của cây, ~22 s thường / ~49-88 s trên CI; trước là `check-han-van-style`, B nối 26/11), `map-card` (thẻ minh hoạ bản đồ ở màn chuyển cảnh + đầu bảng Sơn Hà Đồ, sáu khung nhìn; `e2e:map-card`, chạy MOCK qua dist + máy chủ tĩnh của script, ~80-125 s; B nối 26/11), `map-zoom` (bản đồ lớn phím M: sơ đồ nối sáu bản đồ, phóng / kéo bằng chuột + cảm ứng; `e2e:map-zoom`, chạy MOCK qua Vite của cây nên không cần máy chủ; B nối 26/11 sau khi thêm Lang Hoang + Uy Vân Kinh làm vỡ bố cục mà không ai thấy) (cùng `inv-select`, `move-keys` từ #1386), đều kiểm bố cục / chữ của bảng. Mỗi script khởi động Chrome bằng `client/scripts/chrome-launch.mjs` (`launchChrome`: chờ page target 60 s khi CI / 30 s ở máy dev, thử lại ĐÚNG MỘT lần, khi hỏng in mã thoát + đuôi stderr của Chrome, dọn cả nhóm tiến trình + thư mục hồ sơ; chờ cảnh bằng `chrome-wait.mjs` `waitUntilTrue`) thay vì mẫu `spawn("google-chrome")` + vòng chờ 15 s chép ở từng tệp (đỏ oan "Không tìm thấy Chrome page target" sau 15 s ở lượt CI thử đầu). Các `check-*` còn lại CHƯA nối (66 / 68 tệp tự `spawn("google-chrome")`, phần lớn còn vòng chờ 15 s): chuyển dần sang `launchChrome` rồi nối. **Kịch bản có THỜI GIAN / khung hình bị loại khỏi lô 1 theo kết quả đo trên runner CI (không GPU):** `move-stop`, `tween`, `anim`, `*-fx`... (kiểm thời gian / khung hình). Muốn nối phải qua đột biến + `--slow-frame` + >= 5 lượt `no_retry` xanh (mục này, quy tắc AGENTS.md), hoặc sửa kiểm thành không phụ thuộc đồng hồ: ĐẶT cú bấm "ngay khi hộp vừa mở" trong CÙNG MỘT lượt JS của trang với lệnh mở hộp (nút HUD nối `pointerdown`: dùng `PointerEvent` tổng hợp; phím: `KeyboardEvent` tổng hợp), độ trễ ~0 ms nên không phụ thuộc runner. Làm mẫu ở `check-act-confirm` (#1477): 5 lượt CI `no_retry` XANH (67-92 s) + 3 lượt một lõi (`CI=true taskset -c 0`) + đột biến `ACT_CONFIRM_GUARD_MS = 0` làm hai kiểm "NGAY" ĐỎ trước khi nối lại. `check-sect-confirm` (#1477) làm thêm: kiểm giữ nút tăng nhanh theo CHỈ SỐ BƯỚC (chờ theo điều kiện tới 40, tối đa 12 s; bước đầu 1, không giảm, lớn nhất >= 5) thay vì mốc `heldAt > 20` sau đúng 1,7 s (CI chỉ đạt 13); nhận `--slow-frame`. Ma trận cục bộ 25 / 35 / 50 ms x (nhiều lõi, `CI=true taskset -c 0`) x 3 lượt = 18 / 18 ĐẠT (nhiều lõi 194 / 213 / 238 s, một lõi 247 / 266 / 295 s mỗi lượt); đột biến `ACT_CONFIRM_GUARD_MS = 0` làm cả 3 kiểm click ma ĐỎ, `qtyHoldStep` luôn delta 1 và delta GIẢM theo k mỗi cái làm riêng kiểm hình dạng ĐỎ (nhịp giữ là chuỗi `setTimeout` cách >= 45 ms nên bộ lấy mẫu 10 ms không gộp được hai bước). `check-sect-vault` (#1477) cùng mẫu: click ma (pointerdown 'Giữ lại' + `click` `detail: 1` vào nút Rút) và xác nhận 'NGAY khi hộp vừa mở' mỗi cái trong MỘT lượt `evalJs`, cú bấm thật vào 'Giữ lại' kiểm riêng; mở tab Kho đồ theo điều kiện (chờ nút ĐỨNG YÊN rồi chạm, chờ tab mở, chạm lại tối đa 3 lần): ma trận `--slow-frame` làm lộ lỗi cũ (chạm vào nút còn chạy hiệu ứng mở bảng, tab không mở: 6 / 6 lượt ĐỎ ở một lõi + 50 ms, khung cảm ứng 844x390), sau sửa 6 / 6 đạt. Ma trận cục bộ 25 / 35 / 50 ms x (nhiều lõi, `CI=true taskset -c 0`) x 3 lượt = 18 / 18 ĐẠT (nhiều lõi 158 / 186 / 222 s, một lõi 220 / 245 / 286 s, không lượt nào phải chạm lại); đột biến: `ACT_CONFIRM_GUARD_MS = 0` làm CẢ HAI kiểm đỏ, bỏ chốt 'sau khi đóng' ở nút Rút chỉ làm kiểm click ma đỏ, bỏ chốt 'sau khi mở' ở `act-btn-yes` chỉ làm kiểm 'NGAY' đỏ.
- **`keycap` (23/12, B; nối nightly, chi phí ước 15 s ở `shard-costs.ts` cho tới khi có trung vị CI):** `e2e:keycap` = `client/scripts/check-keycap.mjs` (Refs #2381), kiểm NHÃN PHÍM trên nút kỹ năng của MÁY TÍNH không đè ký hiệu / chữ (`pointer: fine` ép bằng `--blink-settings` như `quay-giao-dien.mjs`, vì Chrome headless báo `pointer: none`), hai khung 1280x720 và 1920x1080, chế độ mock `?skills=mock&n=4&realm=4&debug=1`, bản dựng `client/dist`. Mỗi nút `.sk`: nhãn trong hộp nút, không giao ký hiệu (ô chiêu vuông dung sai 2 px vì hộp `svg` có lề) và không giao chữ, và (nút tròn) bốn góc vùng NÉT chữ nằm trong vòng tròn. Hàm thuần `judgeKeycap` có test (`client/src/keycap-judge.test.ts`). Đột biến chạy trên bản dựng: CSS gốc (đè 7,8 / 8,5 / 3,3 px) ĐỎ; `padding-bottom: 1px` (chữ chạm vành) ĐỎ; bỏ thu ký hiệu 14 % (đè 2,4 px) ĐỎ; nhãn Chém `top: 12px` (đè 2,9 px) ĐỎ. Lỗi cũ lọt vì `e2e:ban-phim` chỉ kiểm nhãn CÓ hiện và đúng chữ, không kiểm vị trí.
- **`forced-colors` (07/12, B; nối nightly):** `e2e:forced-colors` = `client/scripts/check-forced-colors.mjs`, kiểm chế độ TƯƠNG PHẢN CAO (`forced-colors: active` giả lập bằng CDP `Emulation.setEmulatedMedia`) trên Chrome thật: các bảng chính phải có nền ĐẶC (Chrome giữ kênh alpha nên bảng `rgba(..., 0,95)` bị ép thành `Canvas` 0,95 và bản đồ lộ mờ sau bảng), dải lề trong bảng chụp thật chỉ MỘT màu, nút chính có viền, và bản MẶC ĐỊNH không đổi (luật ép màu không rò ra ngoài `@media`). Kịch bản TĨNH (không đo thời gian / khung hình, không cần `--slow-frame`): 3 khung (1280x720, 568x320, 390x844) x 2 bản giao diện (mặc định và `?gd=tulam`, thêm ở #1969 của Dev I: bản tự làm phải KHÔNG khác bản mặc định ở cùng khung), mỗi khung mở THẬT 7 bảng (Phiên bản đã cũ, Cài đặt, Kết quả Bí cảnh, Phím tắt, Kho đồ, Nhiệm vụ, Kỹ năng) + quét tổng quát 22 bảng. Thời gian ~106 s một lõi (`CI=true taskset -c 0`; trước #1969 ~50 s); CI đo 85,4-121,9 s (trung vị 96,4 s) nên có sàn hạn chờ 420 s ở `SCRIPT_TIMEOUT_SEC` (3 x 121,9 = 366 s > 300 s; quy ước là 3 x giá trị LỚN NHẤT đã đo, không phải trung vị) và `"e2e:forced-colors": 96` ở `shard-costs.ts`. Bảng mới có nền `rgba` thì thêm vào `SOLID_SELECTOR` (kiểm tổng quát, kể cả bảng đang ẩn) và, nếu mở được bằng một lệnh `window.__ui`, vào `PANELS` (đo ảnh chụp thật).
- **`prefers-contrast` (07/12, B; nối nightly):** `e2e:prefers-contrast` = `client/scripts/check-prefers-contrast.mjs` (#1971), kiểm chế độ "TĂNG TƯƠNG PHẢN" (`prefers-contrast: more`, giả lập bằng CDP `Emulation.setEmulatedMedia`) trên Chrome thật, 2 khung (1280x720, 390x844 cảm ứng), 4 pha: (a) bản MẶC ĐỊNH không đổi (>= 6 bảng còn trong suốt, viền mờ 0,25), (b) bật: 23 bảng kể cả chat đặc, viền >= 0,7, Kho đồ mở thật có ảnh dải lề trái GIỐNG HỆT khi ẩn `#game` (so băm điểm ảnh, KHÔNG đếm màu vì nền đặc vẫn có bóng đổ), (c) bật CẢ `forced-colors: active`: mọi bảng ra đúng màu `Canvas` (luật ép màu không bị đè), (d) tắt lại về ĐÚNG số đo mặc định. Kịch bản TĨNH (không đo thời gian / khung hình, không cần `--slow-frame`): ~13 s một lõi (`CI=true taskset -c 0`). Bảng mới có nền `rgba` thì thêm vào `SOLID_SELECTOR` của CẢ HAI kịch bản (`check-forced-colors.mjs` và `check-prefers-contrast.mjs`) và vào khối `@media (prefers-contrast: more)` ở `style.css`.
- **`dialog-focus` (07/12, B; nối nightly):** `e2e:dialog-focus` = `client/scripts/check-dialog-focus.mjs` (viết ở 06/12 cùng sửa `.dlg-opt-btn:focus-visible { outline-offset: -4px }`, nhưng chưa nối nên hồi quy sẽ không ai thấy), kiểm VÒNG TIÊU ĐIỂM bàn phím của nút lựa chọn ở hộp thoại NPC trên Chrome thật: con trỏ mịn giả lập (`--blink-settings`, vì luật `:focus-visible` chỉ áp ở `(pointer: fine) and (min-width: 641px)`), Tab THẬT qua `Input.dispatchKeyEvent`, 3 khung (1280x720, 1024x500, 844x390) x lời thoại ngắn / dài (cuộn); Tab tới >= 3 nút lựa chọn, mỗi nút có vòng `outline` thật (focus-visible, nét liền, >= 2 px) và vòng (hộp viền nở thêm `outline-offset` + bề rộng) nằm TRỌN trong vùng cuộn `.dlg-scroll` (dung sai 0,5 px), không lỗi JS trên trang. Kịch bản TĨNH (không đo thời gian / khung hình, không đo độ trễ: Tab là lệnh CDP đồng bộ, chữ hiện hết bằng sự kiện `pointerdown`; KHÔNG nhận `--slow-frame` vì không có gì phụ thuộc FPS): ~23,5 s một lõi (`CI=true taskset -c 0`, 3 / 3 xanh), ~41-43 s khi lõi đó còn bị 3 vòng lặp bận tranh (3 / 3 xanh). Thêm nút lựa chọn mới vào hộp thoại NPC có khung / đệm khác thì kiểm lại vòng ở `check-dialog-focus.mjs`.
- **`reduced-motion` (07/12, B; nối nightly):** `e2e:reduced-motion` = `client/scripts/check-reduced-motion.mjs`, kiểm MA TRẬN "giảm chuyển động" trên Chrome thật: tín hiệu HỆ ĐIỀU HÀNH (`prefers-reduced-motion`, giả lập bằng CDP `Emulation.setEmulatedMedia`) x cài đặt TRONG GAME (`localStorage.tg_reduced_motion`: chưa chọn / "0" / "1") = 6 tổ hợp, mỗi tổ hợp tải lại cảnh mock và đo: `isReducedMotion()`, `body.reduced-motion`, `body.motion-ok`, ô `#set-reduced-motion`, `html[data-reduce-motion]`, luật CSS toàn cục (phần tử dò: hoạt ảnh 2 s vô hạn + chuyển tiếp 3 s phải bị ép ~0,01 ms, lặp 1 khi giảm), hộp thoại NPC (giảm: hiện hết chữ + nút ngay; không giảm: máy gõ chữ, chưa có nút; đếm trong CÙNG một lượt đồng bộ nên không đua với bộ hẹn giờ), và khối `@media` đứng RIÊNG (gỡ class `body` bằng tay, OS bật vẫn phải bị ép). Quy tắc đúng: giảm = (game "1") HOẶC (game chưa chọn VÀ OS bật), game "0" thắng OS. Pha 2 / 3: OS đổi LÚC ĐANG CHƠI (bật rồi tắt; và tải lúc bật rồi tắt giữa chừng: trước đây class `body.reduced-motion` đặt lúc khởi động kẹt lại, hoạt ảnh vẫn bị ép; `main.ts` nay gọi `ui.syncReducedMotion()` ở bộ nghe `change`: đồng bộ lại class `body` VÀ gán lại ô "Giảm chuyển động" ở Cài đặt, trước đây ô chỉ gán lúc `ui.init` nên OS đổi giữa phiên thì ô vẫn hiện trạng thái cũ; pha 2 / 3 đo cả ô, nhận xét không chặn của A ở #1975). Kịch bản TĨNH (không đo thời gian / khung hình, không nhận `--slow-frame`): mốc sẵn sàng là lưới túi đồ đã dựng (`ui.init` chạy đồng bộ trong `create()` của Phaser; `__scene.me()` đúng sớm hơn nên dùng nó thì đọc class quá sớm, đỏ 4 / 4 lượt khi lõi bị tranh), ~20 s một lõi (`CI=true taskset -c 0`, 3 / 3 xanh), 5 / 5 xanh khi lõi đó còn bị 3 vòng lặp bận tranh. Thêm chỗ MỚI đọc `isReducedMotion()` thì thêm ca vào đây (hộp thoại NPC là mẫu).
- **8 `check-*` UI nối nightly (07/12, B; `party-panel`, `player-menu`, `duel-hud-ngang`, `modal-ket-thuc-ngang`, `moi-nam-ngang`, `sect-confirm-touch`, `dhud-thu-gon`, `hide-ghost-click`):** viết ở các lượt quét tràn khung / tên bị cắt / click ma (06-07/12) nhưng không có dòng `e2e:*` nên hồi quy không ai thấy (ca 'ratchet' của `e2e-all.test.ts` nay canh: mọi `check-*.mjs` phải được nối, ngoại lệ đóng băng chỉ còn `check-npc-wuxia.mjs` vì cần gói riêng). Tĩnh cả tám (không `performance.now` / `requestAnimationFrame` / `--slow-frame`; chỉ đo hình học hoặc cú chạm CDP). Đo CI (5 lượt `only=<8 tên> no_retry` cùng đầu `8fd4f01d`, runs 47749449892 / 47749476374 / 47750066511 / 47750810801 / 47751500791): `party-panel` 14,5-21,1 s, `player-menu` 7,6-14,4 s, `duel-hud-ngang` 9,1-12,9 s, `modal-ket-thuc-ngang` 35,0-54,5 s, `moi-nam-ngang` 34,4-44,9 s, `dhud-thu-gon` 31,1-53,6 s, `sect-confirm-touch` 151,5-199,4 s (3 x = 598 s > 300: sàn 600 ở `SCRIPT_TIMEOUT_SEC`), `hide-ghost-click` 211,3-299,1 s và MỘT lượt HẾT HẠN 300 s (lỗi 'Hết thời gian' đang chạy dở, không treo): sàn 900 (> 600 nên không thử lại), rồi 5 lượt `only=hide-ghost-click` đầu `9a9c1726` XANH 226,1-305,8 s (hai lượt vượt 300 s: không có sàn thì đỏ). Hai kịch bản chạm thật (`sect-confirm-touch`, `hide-ghost-click`: giữ ngón 60 / 700 ms theo thời gian thật) còn chạy một lõi `CI=true taskset -c 0`: 3 / 3 XANH, 169,8-171,3 s và 261,6-263,6 s. **`hide-ghost-click` đã CHIA ĐÔI (A quyết ở #1977, B làm ở PR riêng 07/12):** bản nguyên ~300 s ở runner (sàn 900 s, không thử lại) thành `e2e:hide-ghost-click-a` (hộp đội + tông môn) và `e2e:hide-ghost-click-b` (hộp quyết đấu + bí cảnh), cùng chạy `check-hide-ghost-click.mjs --part a|b` (không cờ = cả hai nửa, dùng tay); đo CI 5 lượt `only=hide-ghost-click-a,hide-ghost-click-b no_retry` đầu `5d05d6ef` XANH: a 113,0-161,2 s, b 119,4-164,6 s (sàn 540 s mỗi nửa, vẫn thử lại được; chi phí 143 / 144 s); đột biến gỡ chống click ma ở `client/src/hide-ghost-click.ts` làm ĐỎ CẢ HAI nửa (34 ca mỗi nửa). Thêm hộp mới vào `CASES` thì gán nửa ở `PART_OF_BOX` (không gán thì kịch bản ném lỗi ngay lúc khởi động, không lặng lẽ rơi khỏi nightly).
- **`map-zoom` (26/11, B; bài học khung chậm):** kiểm có KHUNG HÌNH (đo hình học sau khi hộp mở). `getBoundingClientRect` đo CẢ phép biến hình của hoạt ảnh mở hộp: ở `--slow-frame 25` / `36` kiểm 'mọi nút >= 44 px và nằm trong màn hình' đỏ 2 / 3 và 3 / 3 lượt (cạnh phải 856 > 844) vì đo giữa hoạt ảnh. Sửa: `open()` chờ mọi hoạt ảnh HỮU HẠN trong `#map-modal` xong (`getAnimations({ subtree: true })`) rồi mới đo; mở / đóng chờ theo điều kiện, cảnh sẵn sàng chờ tới 60 s. Sau sửa: 6 lượt xanh ở 25 / 36 ms + 15 lượt ở 28 / 32 / 40 / 45 / 50 ms (`CI=true taskset -c 0`), 3 lượt thường, 3 lượt một lõi; đột biến gỡ CSS sơ đồ gọn làm 4 ca đỏ. Chứng minh trên runner CI: xem PR nối.
- **Sửa / mở rộng một kịch bản ĐÃ NỐI nightly (`e2e:*`) cũng phải có >= 5 lượt CI `only=<tên> no_retry` XANH TRƯỚC khi merge, không chỉ test đơn vị xanh (bài học #1492 / run 45691664338, 26/11):** #1492 thêm "Chặng bốn" vào `e2e:chuyen-canh` với hai đoạn đi bộ xuyên Lang Hoang (128 x 112 ô, ~3000 px từ cổng nam lên cổng bắc); ở máy dev 60 FPS xanh, trên runner ~4 FPS nhân vật chỉ đi ~14 px/s nên hết 90 s ("tới sát tâm cổng lang_hoang_bac"), đỏ 2 / 2 lần và làm đỏ shard 3/4 của lượt E2E đầy đủ trên `main`; không PR nào chạy `e2e:*` nên chỉ lượt dispatch / nightly mới thấy. **Luật cho mọi kịch bản có đi bộ qua cổng:** lưu sẵn nhân vật cạnh cổng cần đi (như chặng hai / ba / bốn: `savePlayer` tại `portal.spawn`), chỉ đi bộ vài ô tới tâm cổng, KHÔNG đi bộ xuyên bản đồ (hạn chờ 90 s tính cho ~1200 px ở 14 px/s). Bản đồ TRỐNG (không quái, không người khác) đứng yên không có patch state sau lần đồng bộ đầu nên `predX` / `predY` có thể kẹt (0, 0) tới khi cử động: chờ `me()` về chỗ xuất hiện rồi nhích joystick một nhịp trước khi dò đường.
- **Đã nối nghĩa là đỏ phải có người xử lý (#1458):** nightly đỏ do A xem kết quả trong lượt đầu ngày (như e2e / bench hiện nay); B là chủ các `check-*` và nhận việc sửa. Kịch bản CHẬP CHỜN (đo hai lượt cùng đầu `main`, một xanh một đỏ) thì tạm bỏ bằng `NIGHTLY_SKIP` ở `.github/workflows/e2e.yml` (dạng `tên1,tên2`, gộp với đầu vào `skip` khi chạy tay) kèm lý do trong chú thích cạnh biến, và mở issue `dev-b` nói rõ khi nào gỡ; không để đỏ kéo dài che lỗi thật. Chứng minh một `check-*` mới trên runner trước khi nối: `gh workflow run e2e.yml --ref <nhánh> -f only=<tên,...> -f no_retry=true -f timeout=900`, >= 3 lượt XANH, ghi thời gian thật từng script từ `REPORT.md`.
- **Không chặn PR:** Workflow chạy độc lập theo lịch định kỳ, không nằm trong luồng kiểm tra của pull request để tiết kiệm thời gian và tài nguyên CI.
- **Môi trường & GPU:** Chạy trên runner `ubuntu-latest`. Toàn bộ các kịch bản E2E đều dùng `getChromeGpuFlags()` (`server/scripts/e2e-kit.ts`), tự động lùi về `--disable-gpu` (phần mềm rasterization SwiftShader của Chrome) khi phát hiện biến môi trường `CI=true`. Không cần thiết bị GPU vật lý và không kịch bản nào bị bỏ qua theo mặc định.
- **Báo cáo & Nhật ký:** Bảng tổng kết kết quả Markdown tự động được xuất ra GitHub Step Summary cho từng shard độc lập; toàn bộ file log chi tiết của từng kịch bản được lưu trữ dưới dạng artifact riêng theo từng shard (`e2e-logs-shard-<shard>-<sha>`) trong vòng 30 ngày.
- **Dọn dẹp tài nguyên:** Runner tự động tiêu diệt triệt để cây tiến trình Chrome detached và cô lập môi trường tạm riêng cho mỗi lần chạy qua biến môi trường `TMPDIR` (tự động xoá sạch thư mục tạm riêng sau khi kịch bản kết thúc), đảm bảo không để lại tiến trình mồ côi hay rác đĩa, đồng thời không bao giờ xoá nhầm tài nguyên tạm của tiến trình/dev khác trên máy dùng chung.
- **Tái hiện "runner chậm" ở máy dev (đã dùng để tìm hai lỗi thật, #694):** runner 2 nhân chạy WebGL phần mềm (SwiftShader) nên Phaser chỉ ~5-6 FPS; ở máy dev dùng `CI=true taskset -c 0 npm run e2e:<tên> -w server` (một nhân, `--disable-gpu`) để có cùng điều kiện. (Giới hạn CPU của CDP KHÔNG tái hiện: B thử 20 lần.) Hai bài học: (1) **ca kiểm KHÔNG được phụ thuộc đồng hồ thật khi đo thứ ngắn hạn**: chữ bay sống 800 ms và mờ rất nhanh, nên `e2e:fx` sinh chữ và xin `snapshotArea` CÙNG một khung (sự kiện `update` của cảnh), và gộp các phép đo ngân sách vào MỘT lần đánh giá (đồng hồ khung đứng yên trong một tác vụ JS); (2) **đừng chèn thao tác chậm (ảnh chụp CDP) vào trước vòng đo**. Muốn biết vì sao một ca đỏ trên runner: chạy tay `gh workflow run e2e.yml --ref <nhánh> -f only=<tên> -f no_retry=true` (chạy được trên nhánh chưa merge), tải artifact `e2e-logs-shard-<1|2>-<sha>` (lưu ý: khi dispatch với `only=`, chỉ một shard chứa kịch bản đó mới chạy, shard còn lại rỗng và vẫn xanh bình thường); `e2e:nhip-tim` Ca 4 in thêm "sổ proxy" (kết nối mới + dòng yêu cầu) khi đỏ.
- **Ca kiểm Chrome thật phụ thuộc đồng hồ / FPS: công thức tái hiện và sửa (#1389, #1391, #1395; hai script `client/scripts/check-inv-select.mjs` và `check-move-keys.mjs` xanh ở máy dev nhưng đỏ 2 / 2 lượt chạy tay trên runner).** `taskset -c 0` chỉ tái hiện được tốc độ nhân vật; ca có cửa sổ thời gian ngắn (chống click ma 450 ms của hộp Vứt...) cần **`--slow-frame <ms>`** (hoặc `TG_SLOW_FRAME_MS`, `client/scripts/slow-frame.mjs`: luồng chính của trang bận `ms` mỗi khung hình): **phải thử cả dải giữa 25 / 36 / 50 / 80 / 150 ms** (runner đỏ ở khung 36 ms: độ trễ phím 161 ms > giới hạn 150 ms; `--slow-frame 36` đo 146-150 ms; độ trễ thật ≈ 4 khung hình, nên giới hạn là `max(150, 6 x khung)` chứ không `4 x khung`); 100-150 ms gần runner (150 tái hiện đúng các ✗ của `check-move-keys`, 100 của `check-inv-select`); từ 170 ms trở lên nặng hơn runner (click tổng hợp của cảm ứng đến muộn hơn cửa sổ chống click ma của game), không đại diện. Quy tắc viết ca mới: (1) **cửa sổ ngắn thì dừng đồng hồ trang** (`freezeClock()` / `thawClock()` đặt `performance.now = () => t`) thay vì chạy đua với độ trễ CDP; (2) **chờ khung hình thật** (`nextFrames(n)`: n lần `requestAnimationFrame`) sau mỗi thao tác thay cho `sleep` cố định; (3) **đo tốc độ nhân vật**: mỗi khung chỉ tiến MỘT bước ≈ 7,9 px nên px / giây tỉ lệ với FPS (đo thật 32-47 px ở giây đầu rồi 158 px): chuẩn lấy TRUNG VỊ sau giây khởi động (`speedBase`), nhận diện máy chậm (`isSlowMachine`: khung > 40 ms hoặc chuẩn < 110 px; đã chậm ở một khung nhìn thì chậm ở mọi khung nhìn sau), khung chậm thì ca "đi đủ nhanh" CHỈ đòi có đi (chờ theo ĐIỀU KIỆN, không theo đồng hồ), ca khựng chỉ đòi mỗi giây nhích một bước, ca không-giật-tăng-tốc dùng trần theo tốc độ danh nghĩa; máy nhanh giữ ngưỡng tỉ lệ chặt, và IN RÕ dòng `⚠ khung chậm` khi nới (A, nit 2 ở #1391: **xanh ở chế độ chậm KHÔNG phải bằng chứng không giật / không tăng tốc nhẹ**, vì ngưỡng đã nới; ngưỡng chặt chỉ được kiểm ở máy nhanh). (4) **Đột biến vẫn phải ĐỎ ở chế độ chậm** (thêm lại `pointerenter -> selectSlot`, bỏ cửa sổ chống click ma, thêm lại bỏ qua phím `isComposing`: đỏ ở cả máy nhanh và `--slow-frame`). (5) **Chờ Chrome mở cổng CDP và cảnh sẵn sàng >= 60 s** (15 s làm cả hai script đỏ cùng lúc ở run `45243928886`; các `e2e-*.ts` khác chờ 30 s). (6) Kịch bản mới vào `e2e:all`: chạy `CI=true taskset -c 0` nhiều lần trước khi đẩy, rồi `gh workflow run e2e.yml --ref <nhánh> -f only=<tên> -f no_retry=true` **>= 5 lượt liên tiếp XANH** (#1389: 3 lượt đầu xanh rồi 2 / 3 lượt kế đỏ, tức chập chờn ~25 %; 3 lượt không đủ), cộng 1 lượt của người duyệt, **xếp tuần tự** (nhóm `e2e-nightly` chỉ cho 1 lượt chạy + 1 lượt chờ: dispatch cùng lúc thì lượt chờ cũ bị huỷ), dán số run vào PR.
- **`check-than-nu.mjs` (thân + áo Xianxia, nối nightly ở #1802; 2/12, B + A đo): GIỚI HẠN khung chậm và bài học đột biến vào DÒNG NỐI.** Ca kiểm lấy mẫu hoạt ảnh trong cửa sổ `sc.time.now` 700-800 ms (khung chém, chớp bị đánh, gục ở các ca [4] / [4b] / [7] / [9]), nên phụ thuộc FPS. **Số đo:** (B, máy dev) `--slow-frame` 25 / 35 / 50 ms mỗi mức 3 / 3 xanh, một lõi (`CI=true taskset -c 12`) 3 / 3, một lõi + 35 ms 3 / 3 (15 / 15 lượt); (CI) 5 / 5 lượt `no_retry` xanh trên runner `ubuntu-latest` (23,2-45,5 s). (A, máy dev một lõi `CI=true taskset -c 4`) thường 3 / 3 xanh (28-29 s); `--slow-frame` 25 / 35 / 50 / 75 / 100 ms mỗi mức 2 / 2 xanh (35 / 40 / 47 / 56 / 65 s); **150 ms ĐỎ 2 khẳng định** (chớp bị đánh [4] / [7]); một lõi + 40 vòng bận cùng lõi (tải máy 45-51, trang ~1-4 khung / giây) **3 / 3 ĐỎ 6 khẳng định** ([4] / [7] / [9]). **Kết luận:** xanh tới khung 100 ms, đỏ từ 150 ms: đó là ngưỡng của cửa sổ lấy mẫu, KHÔNG phải lỗi game; nightly chạy `ubuntu-latest` (`e2e.yml`) nên không dính tải máy dùng chung. Chạy tay thấy đỏ ở tải máy cao thì đo lại ở máy rảnh trước khi kết luận lỗi: `CI=true taskset -c <lõi> node client/scripts/check-than-nu.mjs [--slow-frame <ms>]`. **Bài học đột biến vào DÒNG NỐI (#1641 / #1650 áp lại):** bốn đột biến ở vòng `update` thật của `WorldScene` (bỏ `updatePlayerAnim` của người MÌNH, bỏ `markPlayerHurt`, bỏ `slashUntil = ...` trong `slash()`, bỏ `updatePlayerAnim` của người KHÁC) lúc đầu chỉ HAI cái làm ca đỏ; hai cái sống sót vì `slashKeys` tự đặt `slashUntil` tay (không đi qua `slash()`) và ca người khác chỉ kiểm tiền tố `other-nu` chứ không kiểm hoạt ảnh đang phát. Vá bằng [3b] (kiểm `anims.currentAnim.key`) và [4b] (gọi `sc.slash()` thật), rồi đo lại: cả bốn ĐỎ. Khi viết ca kiểm hoạt ảnh: đừng tự đặt trạng thái mà vòng thật phải đặt, và kiểm thứ ĐANG PHÁT chứ không chỉ khoá / tiền tố.





---

### 10.4. Bảng phân loại `client/scripts/check-*.mjs` CHƯA nối nightly (#1458, 28/11/2026, đầu `main` `af567f44`)

Nightly `e2e:all` chỉ chạy các kịch bản có lệnh `e2e:<tên>` ở `server/package.json`. Có 70 tệp `check-*.mjs`: 38 đã nối (lô 1-12), **32 chưa nối**. Bảng này xếp 32 tệp thành: (a) đã chạy ở nơi khác, (b) nên nối ở lô sau (ưu tiên cao / thấp), (c) phải sửa trước khi nối. **Không tệp nào được chọn "không nối có chủ ý"**: cả 27 tệp chạy được đều còn giá trị (kiểm chữ / bố cục / hiệu ứng mà test đơn vị không thấy); nếu cần bớt thì ứng viên là nhóm (b2) có phần trùng với E2E máy chủ thật `e2e:chieu-moi` / `e2e:chieu-dau` / `e2e:chieu-vo-sac` (xem cuối mục).

**Cách đo cột "Chạy cục bộ 1 lần":** `CI=true node client/scripts/<tệp>` một lần trên máy dev nhiều lõi, `client/dist` dựng từ `main` (`af567f44`), tuần tự; tổng ~22 phút cho 29 tệp. KHÔNG phải ma trận `--slow-frame` / một lõi: đó là việc của từng lô khi nối (xem điều kiện nối bên dưới).

**(a) Đã chạy ở nơi khác (3 tệp, không cần nối nightly):**

| Tệp | Chạy ở đâu |
|---|---|
| `check-credits.mjs` | `npm run check:credits`; hàm của nó được `client/src/credits.test.ts` gọi nên chạy trong `npm test` ở CI MỌI PR |
| `check-perf-budget.mjs` | `npm run check:budget` ở `.github/workflows/ci.yml` (MỌI PR, sau `npm run build`) |
| `check-limbo-dream.mjs` | ĐÃ NỐI ở lô 13 (#1572) |

**(b1) Nối lô sau, ƯU TIÊN CAO (13 tệp lúc lập bảng; `check-limbo-engrave.mjs` ĐÃ NỐI ở lô 14, `check-limbo-confirm.mjs` ở lô 15 và `check-boss-card.mjs` ở lô 17 nên còn 10; `check-atlas-hoa-than.mjs` (mới 29/11) nối ở lô 18, `check-net-shield.mjs` ở lô 19, `check-boss-bar.mjs` và `check-ambush.mjs` ở lô 20, `check-monster-status.mjs` ở lô 21, `check-status-badges.mjs` ở lô 22, `check-move-stop.mjs` ở lô 22b và `check-elite-badge.mjs` ở lô 23 và `check-aim-cursor.mjs` ở lô 24 và `check-aim-mode.mjs` ở lô 25 và `check-sheet-swipe.mjs` ở lô 26, nên KHÔNG còn tệp nào chưa nối của nhóm này: b1 XONG): kiểm bố cục / hành vi người chơi chạm trực tiếp** (đúng mục đích #1458: chữ bị cắt, bố cục vỡ, bàn phím / chạm bị chặn lọt lặng lẽ). Đều ĐẠT cục bộ:

| Tệp | Kiểm gì | Dòng | Dựng trang | `sleep` cố định | Chạy cục bộ 1 lần |
|---|---|---:|---|---:|---|

**(b2) Nối lô sau, ưu tiên thấp (14 tệp lúc lập bảng; `check-limbo-fx.mjs` ĐÃ NỐI ở lô 16, `check-anim.mjs` ở lô 25, `check-transition.mjs` ở lô 26, `check-sfx.mjs` ở lô 27, `check-lod.mjs` ở lô 28, `check-tween.mjs` ở lô 29, `check-cast-fx.mjs` ở lô 29 (B), `check-windup-fx.mjs` ở lô 30 và `check-world-fx.mjs` ở lô 31 và `check-ct2-fx.mjs` ở lô 31 (B), `check-skill-fx.mjs` ở lô 32 (B), `check-cultivation-fx.mjs` ở lô 32 và `check-combat-fx.mjs` ở lô 33 và `check-warn-bolt-fx.mjs` ở lô 35 (B) nên còn 0): đo hiệu ứng (hạt, emitter, hoạt ảnh, âm thanh).** Đều ĐẠT cục bộ nhưng đo `__fx.stats()` / hạt Phaser / CSS theo đồng hồ nên dễ lệch ở khung chậm: mỗi tệp cần ma trận `--slow-frame` TRƯỚC khi nối, làm sau nhóm (b1):

| Tệp | Kiểm gì | Dòng | Dựng trang | `sleep` cố định | Chạy cục bộ 1 lần |
|---|---|---:|---|---:|---|
| `check-combat-fx.mjs` | hạt, rung, chữ bay, hồi máu, quái tan | 787 | dist tĩnh | 0 | ĐÃ NỐI lô 33 (#1577) |
| `check-cultivation-fx.mjs` | hiệu ứng tu luyện (lên cấp, đột phá) | 527 | dist tĩnh | 0 | ĐÃ NỐI lô 32 (#1577) |
| `check-lod.mjs` | mức chi tiết theo hồ sơ chất lượng | 370 | dist tĩnh | 0 | ĐÃ NỐI lô 28 (#1577) |
| `check-sfx.mjs` | âm thanh hiệu ứng (đếm dao động của AudioContext) | 255 | dist tĩnh | 0 | ĐÃ NỐI lô 27 (#1627) |
| `check-transition.mjs` | chuyển cảnh qua cổng (mống mắt, giảm chuyển động) | 270 | dist tĩnh | 0 | ĐÃ NỐI lô 26 (#1625) |
| `check-tween.mjs` | tween nhẹ (nhấp nhô, co giãn) | 338 | dist tĩnh | 0 | ĐÃ NỐI lô 29 (#1577) |
| `check-warn-bolt-fx.mjs` | báo trước đòn và đạn tầm xa của quái (điểm ảnh thật) | 691 | dist tĩnh | 0 | ĐÃ NỐI lô 35 (B, #1577) |
| `check-windup-fx.mjs` | chiêu vận (vòng tụ khí, hạt) | 440 | dist tĩnh | 0 | ĐÃ NỐI lô 30 (#1577) |
| `check-world-fx.mjs` | đồ rơi theo độ hiếm, nhặt đồ, cổng truyền tống | 520 | dist tĩnh | 0 | ĐÃ NỐI lô 31 (#1577) |

**(c) SỬA TRƯỚC KHI NỐI (0 tệp: `check-pbolt-fx.mjs` ĐÃ SỬA VÀ NỐI ở lô 33, `check-persist-fx.mjs` ở lô 34):** không còn tệp nào đỏ hoặc chập chờn cục bộ. Nguyên nhân đỏ cũ của cả hai là LỖI CỦA KIỂM (đo bằng nhiều lệnh CDP rời nhau trong khi vật thể sống chỉ vài trăm ms theo giờ tường), không phải lỗi trò chơi: nay đo ở thời gian ảo trong MỘT `evaluate` kèm một ca VÒNG THẬT (xem mục đã nối ở trên).

**Kịch bản mồ côi (#2953, 25/12):** `check-hu-fx.mjs` và `check-quai-cay.mjs` đã nối nightly (`e2e:hu-fx`, `e2e:quai-cay`). Từ nay mọi `check-*.mjs` / `snap-*.mjs` phải chạy trong nightly (`e2e:*` ở `server/package.json`) hoặc có dòng lý do trong `NOT_NIGHTLY` của `server/scripts/e2e-all.test.ts` (lệnh chạy tay `check:*` không tính). Ngoại lệ hiện tại: `check-credits`, `check-perf-budget` (chạy qua lệnh khác), `check-npc-wuxia` (cần gói riêng), `snap-ban-do-cay`, `snap-duel`, `snap-dungeon`, `snap-outdated`, `snap-sect` (chỉ chụp ảnh).

**Điều kiện nối một tệp (lấy từ lô 8-13):** (1) `launchChrome` (`chrome-launch.mjs`) thay `spawn("google-chrome")` + vòng chờ riêng; (2) phục vụ `client/dist` bằng máy chủ tĩnh của chính script (như `check-skill-bar.mjs`, `check-limbo-dream.mjs`) thay vì dựng Vite; (3) thay mọi `sleep` cố định bằng `waitUntilTrue` / `frames(n)` (cột `sleep` cố định ở trên = số chỗ phải sửa); (4) nhận `--slow-frame <ms>` (`slow-frame.mjs`); (5) ma trận `CI=true taskset -c 0` và `--slow-frame 25 / 36 / 50` x >= 3 lượt xanh; (6) >= 5 lượt `gh workflow run e2e.yml -f only=<tên> -f no_retry=true` tuần tự XANH (quy tắc (6) ở mục 10.3); (7) đột biến chứng minh kiểm có răng; (8) thêm `e2e:<tên>` ở `server/package.json` + `server/scripts/e2e-all.test.ts` + `CHANGELOG.md`. Mỗi lô MỘT tệp (hoặc hai tệp cùng họ).

**Bài học từ lô tháp / `tu-do` / `tao-nv` (B, 17/12; #2101, #2107, #2109): bốn kịch bản nối đủ 5 / 5 lượt CI `no_retry` lần đầu sau khi áp các điểm dưới đây.** (a) Phục vụ `client/dist` bằng `client/scripts/dist-url.mjs` (`resolveDistUrl`: chặn `..`, kiểu nội dung đúng); gói đã build có service worker (`sw.js`) phục vụ chunk lười từ kho của nó mà `Fetch.*` của CDP KHÔNG thấy, nên kịch bản nào chặn / thử tải lỗi chunk lười (`*ui-panels*`) hay chặn ảnh phải `Network.setBypassServiceWorker` (không thì ca "chunk lỗi" thấy bảng VẪN mở: đỏ oan). (b) Chờ theo KHUNG hoặc ĐIỀU KIỆN, không `sleep`: `makeFrames` (`chrome-frames.mjs`) = n khung ĐÃ VẼ trong trang; "máy chủ giả đã đáp xong" bằng bộ đếm trong trang (`window.__srvPending === 0`) chứ không chờ vài trăm ms. (c) Ca ÂM TÍNH ("không vẽ nữa", "không tải gì") không có điều kiện để chờ nên đo cửa sổ bằng KHUNG (40-60 khung), và PHẢI đi sau một bước chờ điều kiện cho "đã lắng" (vd số lần vẽ không đổi qua 15 khung liên tiếp; vòng còn sống thì số này đổi mãi, hết giờ, ĐỎ) để không xanh oan vì cửa sổ mở trước khi `IntersectionObserver` kịp báo. (d) Chạm / bấm theo toạ độ đo MỘT lần dễ trượt khi bố cục còn dịch hoặc tấm đang trượt (CI lượt 2 của `e2e:tu-do`: chạm nút Ngoại trang ở điện thoại trượt, ma trận cục bộ KHÔNG tái hiện): dùng `makeCentre` (`chrome-frames.mjs`: tâm đứng yên qua vài khung VÀ `elementFromPoint` trúng đúng phần tử). (e) `__scene.me()` của phòng giả sẵn sàng SỚM hơn `ui.init`: kiểm một phần tử do `ui.init` đặt `hidden` phải chờ điều kiện (`--slow-frame 50` đỏ 2 / 3 lần ở `tu-do` trước khi sửa); ca âm tính ("nút phải ẩn") chỉ có thể xanh oan chứ không đỏ oan nếu chờ vài chục khung. (f) Đột biến cho ca đo vòng lặp: bỏ MỘT lớp bảo vệ có thể SỐNG SÓT khi còn lớp thứ hai (`LookPreview`: bỏ riêng `cancelAnimationFrame` khi ẩn không đủ vì `loop` còn tự thoát ở `if (!this.visible) return`); phải đột biến CẢ HAI lớp mới thấy ca đỏ (254 -> 266 lần vẽ trong 60 khung).

**Rủi ro thời gian ở nightly (hạn 300 s mỗi kịch bản, `IN_TIMEOUT`):** năm tệp chậm nhất cục bộ là `check-sheet-swipe.mjs` 185 s, `check-boss-bar.mjs` 147 s, `check-limbo-confirm.mjs` 138 s, `check-ambush.mjs` 111 s, `check-warn-bolt-fx.mjs` 73 s. Runner CI chậm hơn máy dev ~1,5-2 lần (lô 13: 20-52 s trên CI so với ~7 s cục bộ), nên `check-sheet-swipe.mjs` (185 s) có thể chạm hạn 300 s: cắt `sleep` trước khi nối, hoặc chia nhỏ kịch bản. **Đã giải ở lô 26:** bản đầu sau khi bỏ `sleep` vẫn đo 285-343 s trên CI và một lượt quá 480 s (mỗi bước chạm là một vòng CDP chờ trang xử lý ở runner khung chậm); gộp bước chạm (giữ tốc độ px / ms) còn 250,5-367,0 s, nên có sàn riêng `SCRIPT_TIMEOUT_SEC['e2e:sheet-swipe'] = 900` (không thử lại vì > 600 s) và chi phí `shard-costs.ts` 300 s.

**Trùng một phần với E2E máy chủ thật:** `e2e:chieu-moi` (máy chủ thật + Chrome + phím thật, hình mới có vẽ đúng và tắt đúng giờ), `e2e:chieu-dau`, `e2e:chieu-vo-sac` phủ phần lớn việc của `check-cast-fx`, `check-ct2-fx`, `check-windup-fx`, `check-persist-fx`, `check-pbolt-fx` ở mức 'có hình, đúng giờ'; các script `check-*` đo chi tiết hạt / ngân sách emitter bằng chế độ giả lập. Nếu cần bớt việc, năm tệp này là ứng viên "không nối" (cần A hoặc người dùng chốt).

## 11. Hệ số tu vi THỬ NGHIỆM cho một nhân vật (`TEST_EXP_MULT`, `QUYET_DINH_M3.md` mục 34)

Để chính người dùng thử game (vd nhân vật `Han` tu vi x5) mà KHÔNG đụng người chơi khác. Chỉ nhân **tu vi**; không đổi rơi đồ, Linh thạch, sát thương.

- **Cấu hình:** biến môi trường `TEST_EXP_MULT` = `đạo_hiệu:hệ_số`, nhiều mục cách nhau dấu phẩy, vd `TEST_EXP_MULT=Han:5` hoặc `TEST_EXP_MULT=Han:5,Linh Nhi:2`. Mặc định rỗng = **TẮT**.
- **Luật:** đạo hiệu khớp KHÔNG phân biệt hoa thường (cùng chuẩn hoá với khoá chân linh); hệ số là **số nguyên từ 1 đến 10** (1 = không nhân). Mục sai (thiếu `:`, tên rỗng, hệ số ngoài 1-10 hoặc không nguyên) bị **bỏ kèm cảnh báo** lúc khởi động, không bao giờ kẹp lặng lẽ (gõ nhầm `Han:50` không thành x10).
- **Nhân những gì:** MỌI nguồn tu vi của nhân vật đó (hạ quái kể cả trong bí cảnh, đả tọa, đan tu vi, thưởng nhiệm vụ), áp SAU các hệ số khác (Dư âm tu hành, tinh anh, chênh bậc). Bậc cuối của cảnh giới vẫn dừng ở đầy, chờ Đột phá. Mã: `server/src/test-exp.ts` (đọc cấu hình), `gainExp` ở `server/src/systems/progression.ts` (chỗ nhân duy nhất), `WorldRoom.onJoin` (tra một lần lúc vào phòng).
- **Minh bạch (hai chỗ; người dùng bỏ nhãn ở client, mục 36):** (1) lúc khởi động máy chủ in một dòng `[CẢNH BÁO] TEST_EXP_MULT đang BẬT (chỉ để thử nghiệm): nhân tu vi của Han x5...`; (2) mỗi lần nhân vật vào phòng ghi audit `{"ev":"test.exp_mult","name":"Han","mult":5,"map":"lac_ha",...}`. Hệ số chỉ nằm phía máy chủ (`PlayerCtrl.testExpMult`), KHÔNG vào state và không gửi client nào.

### 11.1. Bật trên bản chạy thật
```bash
cd ~/TT/tien-gioi-prod
echo 'TEST_EXP_MULT=Han:5' >> .env.production          # hoặc sửa dòng đã có
cat .current-tag                                        # thẻ đang chạy, vd 0.3.1
./prod.sh up "$(cat .current-tag)"                      # nạp lại cấu hình (khởi động lại game, ~30 giây lưu hồ sơ trước khi tắt)
./prod.sh logs game 2>&1 | grep -E "TEST_EXP_MULT" | tail -3   # phải thấy dòng CẢNH BÁO "đang BẬT ... Han x5"
```
Rồi cho nhân vật `Han` vào game: log có `"ev":"test.exp_mult"` (`./prod.sh logs game | grep test.exp_mult`) và tu vi nhận được gấp đúng hệ số (so với người thường cùng điều kiện).

Nhiều nhân vật: ngăn cách bằng dấu phẩy, ghi ĐÚNG đạo hiệu như trong CSDL (có dấu, có khoảng trắng), vd `TEST_EXP_MULT=Han:5,Hàn Tuyết:3`; không có khớp gần đúng tự động (tránh trúng người khác tên na ná). Nên đặt trong dấu nháy kép khi có khoảng trắng (compose đọc đúng): `TEST_EXP_MULT="Han:5,Hàn Tuyết:3"`; kiểm dòng cảnh báo khởi động phải in đúng tên không dính nháy.

### 11.2. Tắt
```bash
cd ~/TT/tien-gioi-prod
sed -i '/^TEST_EXP_MULT=/d' .env.production             # xoá dòng
./prod.sh up "$(cat .current-tag)"
./prod.sh logs --since 2m game 2>&1 | grep -c TEST_EXP_MULT   # log của lần khởi động mới (2 phút gần nhất): phải ra 0
```
Tu vi đã tích luỹ KHÔNG bị trừ lại khi tắt (đã là tu vi thật của nhân vật). Muốn trả về thì sửa hồ sơ nhân vật thủ công (ngoài phạm vi mục này).

### 11.3. Lưu ý
- Chỉ nên dùng cho nhân vật của người vận hành tự thử game; mỗi lần bật / tắt phải khởi động lại máy chủ (biến môi trường đọc một lần lúc khởi động).
- Nhiều tiến trình / nhiều phòng: mỗi lần vào BẤT KỲ phòng nào (kể cả qua cổng, bí cảnh) đều tra lại và ghi một dòng audit.
- Máy chủ chạy dev (`npm run dev`) đặt qua `.env.local` ở gốc repo như các biến khác.

## 12. Bộ chiêu trùm nhiều chiêu (`BOSS_MOVES`, `QUYET_DINH_M3.md` mục 42, `THIET_KE_TRUM.md`)

- **Bật / tắt:** biến môi trường `BOSS_MOVES` (`on`, `1`, `true`, `yes`; không phân biệt hoa thường). Mặc định **TẮT**: khi tắt, trùm chạy đúng như cũ (đánh thường, Thiên Hàn Vương còn đập đất và lao). Giá trị lạ (gõ nhầm) coi là TẮT, không bao giờ bật ngầm. Đọc MỘT lần lúc dựng phòng; đổi phải khởi động lại máy chủ.
- **Khi bật:** trùm có bộ chiêu trong `BOSSES` (`shared/src/bosses.ts`) dùng bộ thực thi `server/src/systems/boss.ts`: mọi đòn có báo trước >= 800 ms (`fx` `warn`), chuyển giai đoạn theo khí huyết, triệu hồi quái con (không rơi đồ / tu vi), cuồng nộ ở bí cảnh, reset khi hết mục tiêu. Bộ chiêu thay hẳn đập đất / lao của loài đó.
- **Dữ liệu (từ #872 / v0.4.0):** bộ chiêu THẬT của bốn trùm (Xích Mãng, Hắc Giao, Thiên Hàn Vương, Linh Hư Yêu Vương), qua ba cổng công bằng (`bossViolations`, bot né hoàn hảo `boss-data-dodge.test.ts`, `bossBalanceViolations`); số đo ở `docs/CAN_BANG.md` mục "Trùm nhiều chiêu". **Bản chạy thật v0.4.0 bật `BOSS_MOVES=on`** (quyết định lúc phát hành, ghi ở `questions.md`); tắt = xoá dòng `BOSS_MOVES` khỏi `.env` rồi `./prod.sh up` lại (trùm về đánh thường như cũ).
- **Kiểm đã bật thật sau khi triển khai:** `./prod.sh logs --since 2m game 2>&1 | grep BOSS_MOVES` phải ra dòng `Trùm nhiều chiêu: BẬT (BOSS_MOVES): ...`; nếu ra `[CẢNH BÁO] BOSS_MOVES='...' không hợp lệ` thì giá trị trong `.env.production` bị gõ sai (chỉ `on` / `1` / `true` / `yes` mới bật) và trùm đang chạy như cũ; không ra dòng nào thì cờ chưa tới container (kiểm `.env.production`, rồi `./prod.sh up` lại).
- **Bí cảnh Linh Hư khi bật:** Linh Hư Yêu Vương có bộ chiêu (vòng nổ, truy kích người xa nhất, dịch chuyển chớp, phân thân): đội 4 người đứng yên vẫn hạ được (~4,6 phút), đội 3 người cần né. Theo dõi `/metrics` và log kiểm toán (`dungeon`) sau khi bật; thấy tỉ lệ thua bí cảnh tăng bất thường thì tắt cờ (mục trên).

## 13. Thử tải một bản đồ yêu tộc / bản đồ mới (`soak:map`, #2435)

Công cụ gọn nhẹ để kiểm chạy thật **một bản đồ duy nhất** (Hồ Lâm Hải, Ma Xà Hoang, U Hùng Lĩnh, Liệt Hổ Hoang, Linh Viên Sơn...) ngay sau khi bản đồ đó được bật sinh quái (`monsterCap`) hoặc thêm chặn đường, thay vì dựng kịch bản tay từng lần. **KHÔNG nối vào CI nightly** (chỉ chạy tay khi nghiệm thu bản đồ mới; tuân thủ trần RAM mục 92: **1 server tạm + tối đa 10 bot**).

### 13.1. Cách chạy

```bash
# Kiểm nhanh 60 giây (mặc định 10 bot đi săn, tự chọn cảnh giới + bộ chiêu + đan theo bậc quái của bản đồ)
npm run soak:map -w server -- --map=ma_xa_hoang

# Tuỳ chỉnh số bot (1..10), thời lượng (giây) và bật kiểm chặn đường (AMBUSH=on + AMBUSH_BOTS=on)
npm run soak:map -w server -- --map=ma_xa_hoang --bots=10 --secs=330 --ambush --out=/tmp/soak-mxh.json

# Bản đồ chưa khai quái (monsterCap rỗng, vd liet_ho_hoang trước lát B): báo gọn và thoát 0, không dựng server
npm run soak:map -w server -- --map=liet_ho_hoang
```

- Công cụ tự lấy cổng ngẫu nhiên bằng `freePort()` (từ chối cổng `2567` của bản chạy thật), lưu dữ liệu tạm trong `/tmp/tg-soak-map-*`, tự ngắt bot -> tắt server -> chạy `auditSavesDirectory` -> xoá sạch `/tmp` khi kết thúc.
- `--bots` bị chặn cứng ở `1..10` để không vượt trần RAM `3 GB` mỗi dev (`QUYET_DINH_M3.md` mục 92). Không chạy song song với `npm test` toàn bộ hay Chrome E2E.

### 13.2. Cách đọc kết quả & tiêu chí đạt

Cuối lượt chạy, `soak:map` in sẵn **bảng Markdown** có thể dán thẳng vào `docs/KIEM_<MAP>_<NGAY>.md`, gồm:

1. **Chỉ số vận hành & toàn vẹn:** số quái phòng `world_<mapId>` khớp tổng `monsterCap` (không thiếu / không vượt trần), tỉ lệ loài thường bị hạ `>= 1` lần, `tickP95 < 10 ms`, `VmRSS`, độ trễ vòng lặp p99, băng thông WS, `writes.failed = 0`, `0` lỗi log server (`classifyServerLogLine`), `0` lỗi phía bot, `auditSavesDirectory` sạch `0` tệp hỏng.
2. **Bảng chi tiết từng loài theo `monsterCap`:** liệt kê toàn bộ loài thường & trùm đọc tự động từ `shared/src/map.ts` (không viết cứng id). Mọi loài thường phải bị hạ `>= 1` lần; trùm chỉ báo cáo sự có mặt và số lần hạ.
3. **Mục chặn đường (khi bật `--ambush`):** số lượt `ambushOffer`, số lần vào đấu trường solo, số đấu trường treo lúc kết thúc (phải bằng `0`). Để gặp chặn đường tự nhiên, dùng `--secs>=300` để vượt `AMBUSH_LOGIN_COOLDOWN_MS` (`180 s`).

### 13.3. Khi nào chạy

- Sau mỗi PR lát B (bật `monsterCap` + chặn đường cho một bản đồ yêu tộc mới như U Hùng Lĩnh, Liệt Hổ Hoang, Linh Viên Sơn) trước khi đóng issue nghiệm thu.
- Khi sửa logic sinh quái, hồi sinh, bảng rơi hoặc AI quái đặc thù của một bản đồ cần kiểm nhanh trên server Colyseus thật.

## 14. Cờ tính năng (feature flags)

Nhiều tính năng **mặc định TẮT**, bật bằng biến môi trường nhận giá trị `on` / `1` / `true` / `yes` — **mọi giá trị khác (kể cả gõ nhầm) coi là TẮT, không bao giờ bật ngầm**. **Bật bất kỳ cờ nào trên bản chạy thật đều cần sự đồng ý riêng của người dùng.** Đổi cờ phải khởi động lại máy chủ. Riêng `DOAT_XA`, `DONG_PHU`, `LINH_THU`, `TRAN_PHAP` và `THO_NGUYEN` nhận thêm `gm` (mục 145): chỉ tài khoản trong `GM_ACCOUNTS` dùng được, người thường chơi y như khi cờ tắt; GM dùng tính năng đó thì nhân vật được tự chụp và đánh dấu đã dùng GM như khi dùng lệnh `/gm`. Linh thú của GM đang đi theo thì người khác vẫn nhìn thấy, nhưng không có tác dụng gì lên họ; trứng chỉ rơi / mua được sau khi nhân vật GM đã được đánh dấu. Trận pháp của GM người khác vẫn thấy vẽ trên đất, nhưng chỉ cộng cho chính GM (không cho đồng đội, đồng môn) và khốn trận chỉ làm chậm quái riêng của GM (quái `/gm spawn`), không làm chậm quái chung. `THO_NGUYEN=gm` chạy như `show` cho riêng tài khoản GM: tuổi chỉ trôi khi nhân vật GM đã được đánh dấu (dùng một lệnh `/gm` bất kỳ), trả về bản chụp thì tuổi và tóc về như cũ; tóc bạc của GM người khác vẫn thấy, không có tác dụng gì. Bảng dưới đọc từ `server/src/systems/*-config.ts` (mặc định & giá trị nhận tra từng tệp, KHÔNG suy từ tên cờ).

| Cờ | Mục | Mặc định | Ý nghĩa | Phụ thuộc / lưu ý |
| --- | --- | --- | --- | --- |
| `KY_NGO` | 121 B1 | TẮT | Kỳ ngộ dọc đường | ĐỘC LẬP với `DOAT_XA` (chung khung, bật riêng) |
| `DOAT_XA` | 119 | TẮT | Đoạt xá (thọ nguyên) | ĐỘC LẬP với `KY_NGO` |
| `THE_CUC` | 121 B2 | TẮT | Thế cục + quầy lễ | — |
| `DONG_PHU` | 121 B3 | TẮT | Động phủ trồng linh dược | Bảng linh dược rỗng → coi tắt |
| `LINH_THU` | 121 B4 | TẮT | Linh thú (ấp trứng / nuôi lớn) | **Cần `DONG_PHU`** mới có thức ăn; bảng loài rỗng → coi tắt |
| `TRAN_PHAP` | 121 B5 | TẮT | Trận pháp đặt ở hoang | Bảng trận rỗng → coi tắt |
| `NGU_KIEM` | 138.2 | TẮT | Ngự kiếm (bay) từ Nguyên Anh; nhận `on` / `gm` | Đủ máy chủ + client + hình (#3742); chưa bật ở bản thật. `gm` = chỉ tài khoản GM cất cánh được |
| `WORLD_BOSS` | M9.4 | TẮT | Trùm thế giới theo giờ | Lịch `WORLD_BOSS_SCHEDULE` rỗng → bật cũng không chạy |
| `AMBUSH` | 52 | TẮT | Gặp chặn đường ở hoang | Họ `AMBUSH_BOTS`, `AMBUSH_MIN_POTIONS` |
| `BOSS_MOVES` | 42 | TẮT | Bộ chiêu nhiều chiêu cho trùm | Bản chạy thật ĐÃ bật (`BOSS_MOVES=on`) |

**Phụ thuộc giữa các cờ:**

- **`LINH_THU` cần `DONG_PHU`:** thức ăn linh thú (sâm / nấm chi đỏ) chỉ trồng được ở Động phủ. Bật `LINH_THU` mà tắt `DONG_PHU` thì vẫn ấp / trứng nở nhưng **KHÔNG có thức ăn** → không nuôi lớn lên cấp 2–3 được (khởi động sẽ cảnh báo `LINH_THU bật mà DONG_PHU tắt: không trồng được thức ăn nên linh thú không lớn lên.`).
- **`KY_NGO` và `DOAT_XA` ĐỘC LẬP:** cùng dùng một khung kỳ ngộ, nhưng mỗi cờ bật riêng; bật cờ này KHÔNG đòi cờ kia.
- **Bảng dữ liệu rỗng = coi tắt:** `DONG_PHU` / `LINH_THU` / `TRAN_PHAP` / `WORLD_BOSS` — bật cờ mà bảng dữ liệu tương ứng trống thì tính năng vẫn không chạy (không để ai trả tiền / kỳ vọng một tính năng rỗng; log khởi động nói rõ `<tên tính năng>: <CỜ>=on nhưng bảng dữ liệu RỖNG: không chạy`).

**Xác nhận sau khi bật — cả 9 cờ đều in log + cảnh báo:**

Mọi cờ đều in **một dòng log lúc khởi động khi BẬT** và **cảnh báo khi gõ giá trị lạ** (in từ `server/src/index.ts` + `startup.ts`). `grep` log theo tên cờ để xác nhận cờ đã vào hiệu lực, và đọc `[CẢNH BÁO]` để phát hiện giá trị sai:

- **Bật:** `grep KY_NGO` / `grep DOAT_XA` / `grep THE_CUC` / `grep DONG_PHU` / `grep LINH_THU` / `grep TRAN_PHAP` ra dòng `<tên tính năng>: BẬT (<CỜ>)` (vd `grep KY_NGO` → "Kỳ ngộ dọc đường: BẬT (KY_NGO)"); `grep BOSS_MOVES` / `grep AMBUSH` / `grep WORLD_BOSS` ra "Trùm nhiều chiêu: BẬT …" / "Gặp chặn đường: BẬT …" / dòng lịch của trùm thế giới. Bật `WORLD_BOSS` mà lịch rỗng thì log nói rõ "không có sự kiện nào".
- **Gõ nhầm giá trị:** log ra `[CẢNH BÁO] <CỜ>='<giá trị>' không hợp lệ (dùng on hoặc off): đang TẮT.` — cờ vẫn coi là TẮT. Chỉ `on` / `1` / `true` / `yes` mới bật.
- **Bảng rỗng:** bật `DONG_PHU` / `LINH_THU` / `TRAN_PHAP` mà bảng dữ liệu trống thì log nói `<tên tính năng>: <CỜ>=on nhưng bảng dữ liệu RỖNG: không chạy`.
- Vẫn nên **thử tính năng trực tiếp trong game** (kỳ ngộ / đoạt xá / thế cục / động phủ / linh thú / trận pháp) để xác nhận cuối cùng.

## 15. Quyền GM để thử game (`GM_ACCOUNTS`, `QUYET_DINH_M3.md` mục 141, 145)

- **Bật:** đặt `GM_ACCOUNTS` trong `.env.production` là **ID tài khoản** (không phải đạo hiệu), cách nhau dấu phẩy, rồi khởi động lại dịch vụ game. Để trống = TẮT. Chỉ có tác dụng khi `AUTH_MODE=account`. Không chép giá trị vào log, issue, PR hay tài liệu.
- **Xác nhận:** `./prod.sh logs game | grep GM_ACCOUNTS` ra dòng `[CẢNH BÁO] GM_ACCOUNTS đang BẬT: N tài khoản GM` (chỉ in số lượng). Dòng báo `AUTH_MODE không phải 'account'` nghĩa là không ai là GM.
- **Dùng:** bảng nút GM (chip `GM` ở HUD) hoặc gõ `/gm ...` trong ô chat; danh sách lệnh là `GM_HELP` (`shared/src/gm.ts`). Mọi lệnh chỉ tác động lên chính nhân vật GM. Mỗi lệnh ghi một dòng nhật ký kiểm toán `gm.cmd`.
- **Nhân vật GM bị cách ly:** đang nằm trong `GM_ACCOUNTS`, hoặc đã dùng một lệnh đổi nhân vật, thì không đưa được đồ, Linh thạch, tu vi hay thành tích sang người khác.
- **Bản chụp:** trước lệnh đổi nhân vật đầu tiên, máy chủ tự chụp hồ sơ (một ô, không ghi đè). `/gm restore` trả về bản chụp và xoá dấu đã dùng GM.
- **Tắt:** bỏ ID khỏi `GM_ACCOUNTS` rồi khởi động lại. Nhân vật đã dùng lệnh GM mà chưa trả về bản chụp thì **vẫn bị cách ly**, nên trả về bản chụp trước khi gỡ quyền (gỡ rồi thì không còn gọi được `/gm restore`).
