// Bot gửi `gender` (#1785 mục 5, NV-02): phần THUẦN của `--gender=nam|nu|mix` cho `bots.ts`, tách riêng để test không phải nạp cả công cụ thử tải.
//   - Mặc định KHÔNG khai (như client cũ: máy chủ coi là nam), nên bench / soak / mọi lệnh bot cũ không đổi quỹ đạo.
//   - Máy chủ chỉ đọc `JoinOptions.gender` khi TẠO hồ sơ mới (`createFresh`: đường tài khoản bằng token, hoặc đạo hiệu chưa có tệp); hồ sơ có sẵn thì bỏ qua.
//     Bot chế độ cũ GHI SẴN tệp lưu trước khi vào phòng (`seedBotSaveFile`) nên phải ghi `gender` vào tệp đó; vẫn gửi `gender` trong `JoinOptions` như client thật.
import { genderCode, type Gender, type JoinOptions } from "@tien-gioi/shared";

/** Giá trị của `--gender=`: `mix` xen kẽ nữ / nam theo số thứ tự bot (tất định, không dùng `Math.random` nên không đổi quỹ đạo bench). */
export const BOT_GENDER_MODES = ["nam", "nu", "mix"] as const;
export type BotGenderMode = (typeof BOT_GENDER_MODES)[number];

/** `--gender=<giá trị>` -> chế độ hợp lệ, hoặc `undefined` nếu lạ (so khớp chính xác, không dùng `in`). */
export function parseBotGender(v: unknown): BotGenderMode | undefined {
  return typeof v === "string" && (BOT_GENDER_MODES as readonly string[]).includes(v)
    ? (v as BotGenderMode)
    : undefined;
}

/**
 * Giới tính của bot thứ `index` (đếm từ 1, như `i` trong `runLoadTest`): `undefined` khi không khai `--gender` (không gửi gì).
 * `mix`: số lẻ = nữ, số chẵn = nam (bot 1 là nữ, nên ngay một bot cũng thử đường nữ).
 */
export function botGenderFor(index: number, mode: BotGenderMode | undefined): Gender | undefined {
  if (mode === undefined) return undefined;
  if (mode === "mix") return index % 2 === 1 ? "nu" : "nam";
  return mode;
}

/**
 * `JoinOptions` của bot: đường tài khoản gửi `token`, đường cũ gửi `name` + `secret`; `gender` chỉ có khi được khai (không có thì y hệt trước đây).
 * `v` là phiên bản giao thức của bot.
 */
export function botJoinOptions(opt: {
  v: number;
  gender?: Gender;
  token?: string;
  name?: string;
  secret?: string;
}): JoinOptions | { token: string; v: number; gender?: Gender } {
  const g = opt.gender === undefined ? {} : { gender: opt.gender };
  if (opt.token !== undefined) return { token: opt.token, v: opt.v, ...g };
  return { name: opt.name ?? "", secret: opt.secret ?? "", v: opt.v, ...g };
}

/** Phần state công khai cần để kiểm (kiểu tối thiểu: `players.get(sid)?.gender`). */
export interface GenderStateLike {
  players?: { get(sid: string): { gender?: unknown } | undefined };
}

/**
 * Bot đã vào phòng: `Player.gender` (số, công khai) của chính nó khớp `genderCode(expected)` chưa? Không có state / chưa thấy người chơi / thiếu trường
 * (máy chủ cũ) = `false`. KHÔNG ném lỗi.
 */
export function genderSyncedOk(
  state: GenderStateLike | undefined,
  sid: string,
  expected: Gender,
): boolean {
  try {
    return state?.players?.get(sid)?.gender === genderCode(expected);
  } catch {
    return false;
  }
}

/** Hạn chờ nền (ms) khi ít bot; mỗi bot thêm `GENDER_WAIT_PER_BOT_MS`, trần `GENDER_WAIT_MAX_MS`. */
export const GENDER_WAIT_BASE_MS = 3000;
export const GENDER_WAIT_PER_BOT_MS = 40;
export const GENDER_WAIT_MAX_MS = 20_000;

/**
 * Hạn chờ cho `waitGenderSynced` theo số bot (nit của A ở #1801: hạn cố định 3 s báo lệch GIẢ khi thử tải rất đông, vì state tới chậm hơn khi cả trăm client cùng vào).
 * 3 s + 40 ms mỗi bot, trần 20 s (100 bot = 7 s, 425 bot trở lên = 20 s); số bot không hữu hạn / âm / 0 = 3 s. Hằng số là ước lượng, KHÔNG phải số đo: nếu thử tải
 * thật vẫn báo lệch giả thì nới `GENDER_WAIT_PER_BOT_MS` (và ghi số đo vào PR).
 */
export function genderWaitMs(botCount: number): number {
  if (!Number.isFinite(botCount) || botCount <= 0) return GENDER_WAIT_BASE_MS;
  return Math.min(
    GENDER_WAIT_MAX_MS,
    GENDER_WAIT_BASE_MS + GENDER_WAIT_PER_BOT_MS * Math.floor(botCount),
  );
}

/**
 * Chờ tới `timeoutMs` cho `Player.gender` của bot đồng bộ đúng (state tới sau khi `joinOrCreate` xong, nên thăm dò thay vì kiểm một lần).
 * `true` ngay khi khớp; hết giờ vẫn lệch = `false`. Không ném lỗi.
 */
export async function waitGenderSynced(
  room: { state?: GenderStateLike; sessionId: string },
  expected: Gender,
  timeoutMs = 3000,
  stepMs = 50,
): Promise<boolean> {
  const end = Date.now() + timeoutMs;
  for (;;) {
    if (genderSyncedOk(room.state, room.sessionId, expected)) return true;
    if (Date.now() >= end) return false;
    await new Promise<void>((r) => setTimeout(r, stepMs));
  }
}

/** Kết quả gom của các lần kiểm giới tính: số bot đã khai và số bot lệch. */
export interface GenderTallyResult {
  checked: number;
  mismatch: number;
}

/**
 * Bộ gom các lần kiểm `Player.gender` của bot (A, review #1803: `void waitGenderSynced(...).then(...)` KHÔNG ai chờ nên bot lệch chỉ được đếm SAU khi báo cáo và mã thoát đã chốt:
 * 300 bot lệch vẫn báo "0 lệch", thoát 0 = XANH GIẢ, nặng hơn báo đỏ giả ban đầu). `track` ghi một lần kiểm đang chạy; `settle` CHỜ mọi lần kiểm còn treo xong rồi trả tổng.
 * Bot đồng bộ đúng thoát vòng chờ ngay nên `settle` chỉ chờ lâu khi có bot lệch thật (tối đa tới hạn của chính nó). Lời hứa bị từ chối tính là LỆCH (không bỏ sót).
 */
export interface GenderTally {
  track(check: Promise<boolean>, onMismatch?: () => void): void;
  settle(): Promise<GenderTallyResult>;
}

export function createGenderTally(): GenderTally {
  const pending: Promise<void>[] = [];
  let checked = 0;
  let mismatch = 0;
  return {
    track(check, onMismatch) {
      checked++;
      const bad = () => {
        mismatch++;
        onMismatch?.();
      };
      pending.push(check.then((ok) => (ok ? undefined : bad()), bad));
    },
    async settle() {
      await Promise.all(pending);
      return { checked, mismatch };
    },
  };
}
