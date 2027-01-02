// Lưu nhân vật bằng file JSON (bản thử). M4 sẽ thay bằng PostgreSQL.
import type { DongPhuRecord, LinhThuRecord } from "@tien-gioi/shared";
import type { Soul } from "@tien-gioi/shared";
import type { KyNgoSave } from "./systems/ky-ngo";
import type { ThanThucSave } from "./systems/than-thuc";
import { promises as fs } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import {
  BOARD_SCAN_MAX,
  DEFAULT_MAP_ID,
  DEFAULT_ORIGIN,
  ITEM_BY_ID,
  REALMS,
  THO_NO_MAX_REALM,
  getMap,
  CLOSED_MAPS,
  isArenaMap,
  isDungeonMap,
  originOf,
  skillOf,
  type DungeonDaily,
  type Equipment,
  type Gender,
  type Inventory,
  type LifeSummary,
  type QuestProgress,
  type SkillBook,
} from "@tien-gioi/shared";

const getDir = () => path.resolve(process.env.DATA_DIR ?? "data/players");

export interface SavedPlayer {
  name: string;
  secretHash: string;
  realm: number;
  tier: number;
  exp: number;
  x?: number;
  y?: number;
  /** Giới tính nhân vật (docs/THIET_KE_GIOI_TINH_NHAN_VAT.md): chọn MỘT LẦN lúc tạo hồ sơ, không đổi sau đó; file cũ không có = nam. Đọc bằng `sanitizeGender`, không tin giá trị trong file. */
  gender?: Gender;
  /**
   * Ngoại hình theo lớp (mục 81, `shared/src/look.ts`, docs/THIET_KE_NGOAI_HINH.md mục 5.2): chuỗi `encodeLook`; hồ sơ cũ không có = `defaultLook(gender)` (không ai bị đổi hình bất ngờ).
   * Thuộc về NHÂN VẬT (sống qua luân hồi: `applyRebirth` không đụng, `persist` giữ mọi trường của `c.save`). Nạp bằng `loadLook` (`systems/look.ts`), không tin giá trị trong file.
   */
  look?: string;
  /** Đã dùng lần đổi ngoại hình gốc MIỄN PHÍ ở Thợ Tóc chưa (mục 8 của thiết kế; thiếu = chưa, nên nhân vật cũ cũng được một lần). */
  lookFreeUsed?: boolean;
  /** Túi đồ; file cũ không có thì coi như túi trống */
  inventory?: Inventory;
  /** Loại món đang khoá; nạp bằng `sanitizeLocks`, không tin giá trị trong file */
  lockedItems?: string[];
  /** Sổ nhiệm vụ; file cũ không có thì coi như chưa làm gì */
  quests?: QuestSave;
  /** Sổ chiêu (M7.2): chiêu đã học + ô L U I O; file cũ không có thì coi như chưa học gì. Đọc bằng `sanitizeSkillBook`, không tin giá trị trong file. */
  skills?: SkillBook;
  /** Đồ đang mặc; file cũ không có thì coi như mặc đồ trống */
  equipment?: Equipment;
  /** Linh thạch; file cũ không có thì coi như 0. Nạp qua addCoin: không tin giá trị trong file. */
  coin?: number;
  /**
   * Bản đồ (phòng) nhân vật đang ở, kèm `x`, `y` tính trong bản đồ đó. File cũ không có thì coi là `DEFAULT_MAP_ID`;
   * id không còn trong `MAPS` cũng vậy (đọc bằng `mapIdOf`, không tin giá trị trong file).
   */
  mapId?: string;
  /** Định danh kiếp (chống cộng Duyên hai lần, xem docs/THIET_KE_LUAN_HOI.md mục 4); file cũ không có thì sinh khi vào game */
  lifeId?: string;
  /**
   * Nhân vật đang ở Hoàng Tuyền (đã chết thật, chưa đầu thai): hồ sơ đã đặt lại về Phàm Nhân, đồ và Linh thạch của kiếp
   * cũ chỉ còn ở đây (`keepable`, `coinAtDeath`). Có thì vào game là hiện lại màn hình Hoàng Tuyền (docs/THIET_KE_LUAN_HOI.md).
   */
  limbo?: LimboRecord;
  /** Xuất thân của kiếp này (đã chọn lúc đầu thai); bỏ trống / lạ là Phàm gia */
  origin?: string;
  /** Bộ đếm thành tựu của kiếp này (dùng tính Duyên); file cũ không có thì bắt đầu từ 0 */
  life?: LifeCounters;
  /**
   * Bộ đếm thưởng hoàn thành bí cảnh theo ngày (`dayKey` UTC+7; tối đa `DUNGEON_DAILY_REWARDS` lượt mỗi ngày). Thiếu = chưa
   * nhận lượt nào. Đọc bằng `sanitizeDungeonDaily` (systems/dungeon.ts), không tin giá trị trong file.
   */
  dungeonDaily?: DungeonDaily;
  /**
   * Số lần bị chặn đường hôm nay (`dayKey` UTC+7; tối đa `AMBUSH_DAY_CAP`, mục 52). Thiếu = chưa bị lần nào. Đọc bằng `sanitizeAmbushDaily` (systems/ambush.ts), không tin giá trị trong file.
   */
  ambushDaily?: AmbushDaily;
  /** Mốc (ms, `Date.now()`) tới khi chưa bị chặn đường nữa (hồi sau lần trước): đăng nhập lại / qua cổng không xoá hồi. Đọc bằng `sanitizeAmbushUntil`. */
  ambushUntil?: number;
  /** Lúc (ms, `Date.now()`) người chơi vừa được đưa về từ đấu trường chặn đường: phòng nhận người chơi (lần vào kế tiếp trong `AMBUSH_RETURN_WINDOW_MS`) cho bảo hộ `AMBUSH_RETURN_GRACE_MS` rồi xoá trường này. Chỉ có nghĩa ngắn hạn. */
  ambushReturnAt?: number;
  /** Hồi / cờ / trần ngày của kỳ ngộ dọc đường (mục 121 B1). Đọc bằng `sanitizeKyNgo` (systems/ky-ngo.ts), không tin giá trị trong file. */
  kyNgo?: KyNgoSave;
  /** Phần cộng Thần thức / Đạo tâm và sổ trần ngày (đoạt xá, #3408). Đọc bằng `sanitizeThanThuc` (systems/than-thuc.ts), không tin giá trị trong file. */
  thanThuc?: ThanThucSave;
  /** Động phủ (mục 121 B3); giữ qua kiếp. Đọc bằng `sanitizeDongPhu` (systems/dong-phu.ts), không tin giá trị trong file. */
  dongPhu?: DongPhuRecord;
  /** Linh thú (mục 121 B4); giữ qua kiếp. Đọc bằng `sanitizeLinhThu`, không tin giá trị trong file. */
  linhThu?: LinhThuRecord;
  /** Bản chụp trước khi dùng GM (mục 141): `/gm restore` ghi lại đúng bản này. `record` không lồng `gmSnapshot` */
  gmSnapshot?: { record: SavedPlayer; soul: Soul };
  /** Đã từng dùng lệnh GM (mục 141): dính vĩnh viễn, chỉ xoá khi trả về bản chụp. Xem `systems/gm-guard.ts` */
  gmUsed?: boolean;
  /** Tài khoản đang nằm trong `GM_ACCOUNTS`; tính lại mỗi lần vào phòng (để bảng xếp hạng loại ra) */
  gmListed?: boolean;
  /** Lần đi qua cổng gần nhất (ms, `Date.now()`): hồi chiêu `TRAVEL_COOLDOWN_MS` tính qua cả các phòng */
  travelAt?: number;
  /** Id điểm dịch chuyển đã mở (mục 131); đọc bằng `systems/waypoint.ts`, không tin giá trị */
  waypoints?: string[];
  /** Chỗ cũ trước khi vào vùng ẩn (lối ra đưa về đây); đọc bằng `sanitizeHiddenReturn`, không tin giá trị */
  hiddenReturn?: { mapId: string; x: number; y: number };
  createdAt: string;
  updatedAt: string;
}

/** Bộ đếm chặn đường theo ngày trong hồ sơ: `day` là `dayKey`, `n` là số lần đã bị chặn hôm đó. */
export interface AmbushDaily {
  day: string;
  n: number;
}

/** Bản ghi Hoàng Tuyền trong hồ sơ nhân vật. */
export interface LimboRecord {
  /** `lifeId` của kiếp ĐÃ KẾT THÚC: khoá chống cộng Duyên hai lần (`Soul.lastCreditedLife`) */
  endedLifeId: string;
  summary: LifeSummary;
  /** Trang bị có thể giữ lại (id vật phẩm, lặp lại nếu có nhiều món cùng loại), chụp lúc chết */
  keepable: string[];
  /**
   * Công pháp có thể KHẮC vào chân linh khi đầu thai (M7.2c): chiêu đã học ở kiếp vừa kết thúc cộng chiêu đang khắc, id `SkillDef`, không trùng,
   * chụp lúc chết (sổ chiêu bị đặt lại ngay sau đó). Hồ sơ cũ không có trường này = [] (chưa có gì để khắc).
   */
  engravable: string[];
  /** Linh thạch lúc chết (mang theo tới `coinCarryCap`) */
  coinAtDeath: number;
  /** Kiếp này có được tính (tăng bộ đếm kiếp) hay không */
  counts: boolean;
  /** Đã cộng Duyên vào chân linh chưa (chạy lại sau sập máy thì cộng tiếp, idempotent theo `endedLifeId`) */
  credited: boolean;
}

/** Trần các bộ đếm kiếp (ms chơi / kills / bossKills): hằng dùng chung ở store.ts và test hồ sơ lưu (đừng để hai nơi lệch). */
export const LIFE_CAP = 1_000_000_000_000;

const int = (v: unknown, max = LIFE_CAP): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0;

/** Danh sách chiêu có thể khắc đọc từ file lưu: id có trong bảng chiêu, không trùng, tối đa `ENGRAVABLE_MAX`; không phải mảng thì rỗng. */
const ENGRAVABLE_MAX = 64;
function sanitizeEngravable(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const id of raw) {
    if (out.length >= ENGRAVABLE_MAX) break;
    const def = skillOf(id);
    if (def && !out.includes(def.id)) out.push(def.id);
  }
  return out;
}

/** Đọc bản ghi Hoàng Tuyền từ file lưu: không tin file. Không phải object hợp lệ thì `undefined` (coi như không ở Hoàng Tuyền). */
export function sanitizeLimbo(raw: unknown): LimboRecord | undefined {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  const s =
    r.summary !== null && typeof r.summary === "object"
      ? (r.summary as Record<string, unknown>)
      : {};
  if (typeof r.endedLifeId !== "string" || !r.endedLifeId) return undefined;
  const keepable = (Array.isArray(r.keepable) ? r.keepable : [])
    .filter((id): id is string => typeof id === "string" && ITEM_BY_ID[id]?.type === "equip")
    .slice(0, 30);
  return {
    endedLifeId: r.endedLifeId.slice(0, 64),
    summary: {
      kiep: Math.max(1, int(s.kiep, 1_000_000)),
      realm: int(s.realm, 20),
      tier: int(s.tier, 20),
      minutes: int(s.minutes),
      kills: int(s.kills),
      bossKills: int(s.bossKills),
      gain: int(s.gain, 1_000_000_000),
    },
    keepable,
    engravable: sanitizeEngravable(r.engravable),
    coinAtDeath: int(r.coinAtDeath, 1_000_000_000),
    counts: r.counts === true,
    credited: r.credited === true,
  };
}

/** Đọc xuất thân từ file lưu: id hợp lệ trong `ORIGINS`, còn lại là Phàm gia. */
export function sanitizeOrigin(raw: unknown): string {
  return originOf(raw)?.id ?? DEFAULT_ORIGIN;
}

/** Bộ đếm thành tựu của kiếp hiện tại (dữ liệu riêng của server, không vào state chung). */
export interface LifeCounters {
  /** Thời gian chơi thật (ms): nhân vật ở trong game, không tính hồn lìa xác / Hoàng Tuyền */
  playMs: number;
  /** Số quái đã hạ (góp sát thương hoặc cùng đội, như tiến độ nhiệm vụ) */
  kills: number;
  /** Trong đó số trùm */
  bossKills: number;
  /**
   * Thọ nguyên (mục 118, lát 2 #3349): phần nghìn năm đã trôi kể từ `START_AGE`, CHỈ cộng khi ở NGOÀI trấn (theo `thoMinutesPerYear` từng cảnh giới).
   * Tuổi hiển thị = `START_AGE + floor(ageMy / 1000)`; lên cảnh giới thì tỉ số tuổi/thọ giảm → tóc đen lại. Cờ `THO_NGUYEN=off` thì không đổi.
   * Nhân vật cũ / kiếp mới bắt đầu từ 0 (không quy ngược tuổi, mục 2.1 [CHỐT]). `sanitizeLife` / `emptyLife` LUÔN điền (đọc dùng `?? 0`). CHỈ phía máy chủ, không vào state chung.
   */
  ageMy?: number;
  /**
   * Thời gian (ms) đã ở NGOÀI trấn tính theo từng cảnh giới (độ dài `THO_NO_MAX_REALM`, chỉ số theo `REALMS`), để đo đợt 1 và chỉnh tốc độ trôi (mục 2.3).
   * Cờ tắt thì không cộng. `sanitizeLife` / `emptyLife` LUÔN điền mảng 0 (đọc dùng `?? []`). CHỈ phía máy chủ.
   */
  outMs?: number[];
}

/** Đọc bộ đếm từ file lưu: không tin giá trị trong file (kiểu sai, âm, NaN, vô cùng, số lẻ đều về số nguyên hợp lệ). */
export function sanitizeLife(raw: unknown): LifeCounters {
  const r = raw !== null && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const n = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.min(LIFE_CAP, Math.max(0, Math.floor(v)))
      : 0;
  const kills = n(r.kills);
  // Thọ nguyên (lát 2): ageMy mặc định 0 (nhân vật cũ / kiếp mới bắt đầu từ START_AGE, không quy ngược); outMs là mảng 0 theo số cảnh giới có thọ tối đa.
  const outMsRaw = Array.isArray(r.outMs) ? r.outMs : [];
  const outMs = Array.from({ length: THO_NO_MAX_REALM }, (_, i) => n(outMsRaw[i]));
  return {
    playMs: n(r.playMs),
    kills,
    bossKills: Math.min(kills, n(r.bossKills)),
    ageMy: n(r.ageMy),
    outMs,
  };
}

/**
 * Bộ đếm kiếp mới/trống (tuổi từ `START_AGE`, chưa ngoài trấn): dùng lúc vào game (`sanitizeLife` đã đủ) và ĐẶT LẠI khi mất kiếp
 * (beginLimbo: tuổi về 16, mục 2.1 [CHỐT]). Giữ độ dài `outMs` đúng `THO_NO_MAX_REALM` để mọi nơi chung một mẫu, không ghi số cứng.
 */
export function emptyLife(): LifeCounters {
  return {
    playMs: 0,
    kills: 0,
    bossKills: 0,
    ageMy: 0,
    outMs: Array.from({ length: THO_NO_MAX_REALM }, () => 0),
  };
}

/** Định danh kiếp mới. */
export const newLifeId = () => randomUUID();

/** Đọc `lifeId` từ file lưu: không phải chuỗi hợp lý (8-64 ký tự, không ký tự điều khiển) thì sinh mã mới. */
export function sanitizeLifeId(raw: unknown): string {
  return typeof raw === "string" && /^[\x21-\x7e]{8,64}$/.test(raw) ? raw : newLifeId();
}

export interface QuestSave {
  active: QuestProgress[];
  /** Nhiệm vụ không lặp đã xong */
  done: string[];
  /** Nhiệm vụ lặp: questId -> ngày làm xong gần nhất (dayKey) */
  daily: Record<string, string>;
}

/**
 * Bản đồ của nhân vật đã lưu: id của một bản đồ THƯỜNG (`MAPS`), còn lại (thiếu, lạ, sai kiểu) là bản đồ mặc định.
 * Bản đồ bí cảnh và đấu trường chặn đường cũng là bản đồ `getMap` tra được nhưng là phòng tạm (của một run / một vé), KHÔNG
 * BAO GIỜ là chỗ ở của nhân vật (docs/THIET_KE_BI_CANH.md mục 4.3, THIET_KE_CHAN_DUONG.md mục 5): file lưu mang id đó (sửa tay,
 * lỗi, bản cũ) thì về Lạc Hà thay vì bị đưa tới một phòng chỉ mở cho đúng run / vé (không có thì client không vào được: kẹt).
 */
export function mapIdOf(save: Pick<SavedPlayer, "mapId">): string {
  const m = getMap(save.mapId);
  // Bản đồ chưa mở cổng (`CLOSED_MAPS`) không có phòng: nhận thì hồ sơ kẹt ở `JOIN_WRONG_MAP`
  return m && !isDungeonMap(m.def.id) && !isArenaMap(m.def.id) && !CLOSED_MAPS.includes(m.def)
    ? m.def.id
    : DEFAULT_MAP_ID;
}

/**
 * Cảnh giới / tầng / tu vi đã lưu, làm sạch: không tin file (thiếu, NaN, âm, sai kiểu, số lẻ đều về số nguyên hợp lệ).
 * `realm` kẹp vào `[0, REALMS.length - 1]`, `tier` vào `[0, số tầng của cảnh giới đó - 1]`, `exp` là số hữu hạn >= 0 (làm tròn xuống;
 * không có trần trên, như trước). Trước đây `Math.min(save.realm, ...)` không chặn dưới / NaN nên `REALMS[realm].tiers` ném TypeError
 * ở `onAuth` / `onJoin` (người chơi kẹt không vào được). Thuần.
 */
export function sanitizeProgress(save: { realm?: unknown; tier?: unknown; exp?: unknown }): {
  realm: number;
  tier: number;
  exp: number;
} {
  const whole = (v: unknown, hi: number): number =>
    typeof v !== "number" || Number.isNaN(v) ? 0 : Math.min(hi, Math.max(0, Math.floor(v)));
  const realm = whole(save.realm, REALMS.length - 1);
  const tier = whole(save.tier, REALMS[realm].tiers.length - 1);
  const exp =
    typeof save.exp === "number" && Number.isFinite(save.exp) && save.exp > 0
      ? Math.floor(save.exp)
      : 0;
  return { realm, tier, exp };
}

export const hashSecret = (s: string) => createHash("sha256").update(s).digest("hex");

function fileFor(name: string) {
  const key = createHash("sha1").update(name.normalize("NFC").toLowerCase()).digest("hex");
  return path.join(getDir(), `${key}.json`);
}

/**
 * Hàng xếp hạng của một nhân vật (M9, bảng `tuvi`): CHỈ các trường cần, không kéo túi đồ / mật khẩu về. `limbo: true` = đang ở Hoàng Tuyền (hồ sơ đã đặt lại, không xếp hạng kiếp hiện tại).
 */
export interface ProfileRow {
  name: string;
  realm: number;
  tier: number;
  exp: number;
  limbo: boolean;
  /** Nhân vật GM (mục 141): không vào bảng xếp hạng nào */
  gm?: boolean;
}

/** Rút `ProfileRow` từ dữ liệu nhân vật thô (file / jsonb); không tin kiểu: thiếu tên hoặc sai kiểu thì `null`. */
export function profileRowOf(raw: unknown): ProfileRow | null {
  if (raw === null || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.name !== "string" || r.name === "") return null;
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
  return {
    name: r.name,
    realm: n(r.realm),
    tier: n(r.tier),
    exp: n(r.exp),
    limbo: r.limbo !== undefined && r.limbo !== null,
    ...(r.gmUsed === true || r.gmListed === true ? { gm: true } : {}),
  };
}

/** Liệt kê hồ sơ nhân vật từ thư mục dữ liệu (M9): chỉ `*.json` ở cấp trên cùng (không vào `souls/`), tối đa `limit`, sắp theo tên chuẩn hoá. Bản ghi hỏng bị bỏ qua. */
export async function listPlayerProfiles(limit = BOARD_SCAN_MAX): Promise<ProfileRow[]> {
  let names: string[];
  try {
    names = await fs.readdir(getDir());
  } catch (e: any) {
    if (e?.code === "ENOENT") return [];
    throw e;
  }
  const out: ProfileRow[] = [];
  for (const name of names.filter((n) => n.endsWith(".json")).sort()) {
    if (out.length >= BOARD_SCAN_MAX) break; // trần quét (tên tệp là băm nên muốn cắt theo tên phải đọc đủ rồi mới sắp)
    try {
      const row = profileRowOf(JSON.parse(await fs.readFile(path.join(getDir(), name), "utf8")));
      if (row) out.push(row);
    } catch {
      // tệp hỏng / đang ghi dở: bỏ qua
    }
  }
  return out
    .sort((a, b) => {
      const x = a.name.normalize("NFC").toLowerCase();
      const y = b.name.normalize("NFC").toLowerCase();
      return x < y ? -1 : x > y ? 1 : 0;
    })
    .slice(0, limit);
}

export async function loadPlayer(name: string): Promise<SavedPlayer | null> {
  try {
    return JSON.parse(await fs.readFile(fileFor(name), "utf8"));
  } catch {
    return null;
  }
}

/** Hàng đợi ghi theo từng file: các lần lưu cùng một nhân vật chạy lần lượt, đúng thứ tự gọi. */
const writing = new Map<string, Promise<unknown>>();

/**
 * Lưu nhân vật (ghi tệp tạm rồi `rename`). Các lần lưu cùng một nhân vật được xếp hàng: lưu định kỳ, lưu lúc rớt mạng
 * và lưu lúc đi qua cổng có thể chồng nhau; nếu cùng ghi một tệp tạm thì lần `rename` thứ hai hỏng (ENOENT) hoặc bản
 * cũ ghi đè bản mới. Xếp hàng thì bản gọi sau luôn là bản cuối cùng trong file. Một lần lỗi không chặn các lần sau.
 */
export function savePlayer(p: SavedPlayer): Promise<void> {
  const file = fileFor(p.name);
  const run = async () => {
    await fs.mkdir(getDir(), { recursive: true });
    const tmp = `${file}.tmp`;
    await fs.writeFile(tmp, JSON.stringify({ ...p, updatedAt: new Date().toISOString() }, null, 1));
    await fs.rename(tmp, file);
  };
  const prev = writing.get(file) ?? Promise.resolve();
  const next = prev.then(run, run);
  writing.set(file, next);
  const done = () => {
    if (writing.get(file) === next) writing.delete(file);
  };
  next.then(done, done);
  return next;
}

/** Xoá nhân vật theo tên. Xếp hàng cùng tệp như savePlayer. */
export function deletePlayer(name: string): Promise<boolean> {
  const file = fileFor(name);
  const run = async () => {
    try {
      await fs.unlink(file);
      return true;
    } catch (e: any) {
      if (e?.code === "ENOENT") return false;
      throw e;
    }
  };
  const prev = writing.get(file) ?? Promise.resolve();
  const next = prev.then(run, run);
  writing.set(file, next);
  const done = () => {
    if (writing.get(file) === next) writing.delete(file);
  };
  next.then(done, done);
  return next;
}
