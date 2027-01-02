/**
 * Động tác quái NHIỀU KHUNG (QUYET_DINH_M3 mục 97, issue #2659; hợp đồng ở `docs/QUAI_NHIEU_KHUNG.md`). Phần THUẦN (không Phaser, không DOM, đồng hồ do người gọi đưa vào): đọc manifest của một loài
 * và chọn động tác + khung hình cho TỪNG quái theo thứ client đã thấy, KHÔNG thêm trường state / tin nhắn:
 *   - đứng / đi / chạy: suy từ tốc độ đo được của vị trí (client không có `speed` của quái: `strip-server-fields.ts` cắt khỏi bản dựng);
 *   - đánh: tin `fx` loại `mslash`; trúng đòn: tin `dmg` có `target` = quái; chết: quái biến khỏi state (như `mon-anim.ts`);
 *   - động tác riêng của loài (tru, vồ, lượn, trườn...): chơi lúc đứng yên, cách quãng ngẫu nhiên tất định theo `seed` (id quái), không bao giờ cắt ngang đi / đánh.
 * Chân KHÔNG trượt: đi / chạy chạy theo QUÃNG ĐƯỜNG (số chu kì = quãng đã đi / `stride`), không theo giờ, nên bàn chân bám đất ở mọi tốc độ. Loài chưa có manifest thì người gọi dùng đường cũ
 * `mon-anim.ts` (hai khung đi + bốn hoạt ảnh một lần): mô-đun này KHÔNG thay đường đó.
 */

export type MonAction = "idle" | "walk" | "run" | "attack" | "hurt" | "die" | "special";

/** Động tác chơi theo GIỜ (thở, đòn đánh, trúng đòn, chết, động tác riêng). */
export interface TimedAction {
  /** Số khung (>= 1). */
  n: number;
  /** Thời lượng MỖI khung (ms). */
  ms: number;
}

/** Động tác chơi theo QUÃNG ĐƯỜNG (đi, chạy): một chu kì `n` khung ứng với `stride` pixel khung hình (nhân `scale` ra pixel thế giới). */
export interface GaitAction {
  n: number;
  stride: number;
  /** Thời lượng mỗi khung theo ý hoạ sĩ (ms): chỉ dùng để suy tốc độ "tự nhiên" của dáng đi, từ đó ra ngưỡng đi / chạy mặc định. */
  ms?: number;
}

export interface MonMotionDef {
  /** Cỡ khung (pixel). */
  w: number;
  h: number;
  idle: TimedAction;
  walk: GaitAction;
  run?: GaitAction;
  /** `hit`: khung (0-based) mà đòn chạm đích. */
  attack?: TimedAction & { hit: number };
  hurt?: TimedAction;
  die?: TimedAction;
  special?: TimedAction & { name?: string; everyMs: number };
  /** Từ tốc độ này (px/s thế giới) trở lên là CHẠY. Thiếu thì suy từ `ms` của đi / chạy, không có nữa thì `DEFAULT_RUN_FROM`. */
  runFrom?: number;
}

export const DEFAULT_RUN_FROM = 60;
/** Dưới tốc độ này (px/s, sau làm mượt) coi như đứng yên; có trễ để khỏi nhấp nháy đứng / đi. */
export const MOVE_ON = 6;
export const MOVE_OFF = 3;
/** Hằng thời gian làm mượt tốc độ đo (ms): vị trí quái tới theo gói 20 Hz nên tốc độ từng khung rất nhiễu. */
export const SPEED_TAU_MS = 140;
/** Bước nhảy vị trí lớn hơn thế này trong MỘT lần đo là dịch chuyển tức thời (vào tầm nhìn, đổi bản đồ): không tính vào tốc độ. */
export const TELEPORT_PX = 96;

const MAX_FRAMES = 32;
const isInt = (v: unknown, lo: number, hi: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const isNum = (v: unknown, lo: number, hi: number): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
const isObj = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);

function timed(raw: unknown): TimedAction | null {
  if (!isObj(raw) || !isInt(raw.n, 1, MAX_FRAMES) || !isNum(raw.ms, 20, 2000)) return null;
  return { n: raw.n, ms: raw.ms };
}

function gait(raw: unknown): GaitAction | null {
  if (!isObj(raw) || !isInt(raw.n, 1, MAX_FRAMES) || !isNum(raw.stride, 0.5, 500)) return null;
  if (raw.ms !== undefined && !isNum(raw.ms, 20, 2000)) return null;
  return {
    n: raw.n,
    stride: raw.stride,
    ...(raw.ms !== undefined ? { ms: raw.ms as number } : {}),
  };
}

/**
 * Đọc manifest của một loài (JSON từ gói). KHÔNG tin tệp: sai kiểu / ngoài khoảng / thiếu phần bắt buộc (`v: 1`, cỡ khung, `idle`, `walk`) -> `null` (người gọi rơi về hình cũ).
 * Động tác tuỳ chọn mà hỏng thì BỎ riêng động tác đó (loài vẫn dùng được, thiếu động tác ấy thì rơi về động tác gần nhất, xem `MonMotionTracker`).
 */
export function parseMonMotion(raw: unknown): MonMotionDef | null {
  if (!isObj(raw) || raw.v !== 1) return null;
  if (!isInt(raw.w, 8, 256) || !isInt(raw.h, 8, 256)) return null;
  const idle = timed(raw.idle);
  const walk = gait(raw.walk);
  if (!idle || !walk) return null;
  const def: MonMotionDef = { w: raw.w, h: raw.h, idle, walk };
  const run = raw.run === undefined ? null : gait(raw.run);
  if (run) def.run = run;
  if (isObj(raw.attack)) {
    const t = timed(raw.attack);
    const hit = raw.attack.hit;
    if (t && isInt(hit, 0, t.n - 1)) def.attack = { ...t, hit };
  }
  const hurt = raw.hurt === undefined ? null : timed(raw.hurt);
  if (hurt) def.hurt = hurt;
  const die = raw.die === undefined ? null : timed(raw.die);
  if (die) def.die = die;
  if (isObj(raw.special)) {
    const t = timed(raw.special);
    const every = raw.special.everyMs;
    if (t && isNum(every, 1000, 600000)) {
      const name = raw.special.name;
      def.special = {
        ...t,
        everyMs: every,
        ...(typeof name === "string" && name.length <= 24 ? { name } : {}),
      };
    }
  }
  if (isNum(raw.runFrom, 1, 2000)) def.runFrom = raw.runFrom;
  return def;
}

/** Tên khung trong gói: `mon-<id>-<động tác>-<số>` (số từ 0). */
export function monFrameName(kind: string, action: MonAction, index: number): string {
  return `mon-${kind}-${action}-${index}`;
}

/** Tốc độ "tự nhiên" (px/s thế giới) của dáng đi, từ `ms` của hoạ sĩ; `undefined` nếu thiếu `ms`. */
export function gaitNaturalSpeed(g: GaitAction, scale: number): number | undefined {
  return g.ms === undefined ? undefined : (g.stride * scale) / ((g.n * g.ms) / 1000);
}

/** Ngưỡng chạy (px/s thế giới): `runFrom` nếu có; không thì trung bình tốc độ tự nhiên của đi và chạy; không đủ số liệu thì `DEFAULT_RUN_FROM`. */
export function runThreshold(def: MonMotionDef, scale: number): number {
  if (def.runFrom !== undefined) return def.runFrom;
  if (!def.run) return Infinity;
  const a = gaitNaturalSpeed(def.walk, scale);
  const b = gaitNaturalSpeed(def.run, scale);
  return a !== undefined && b !== undefined ? (a + b) / 2 : DEFAULT_RUN_FROM;
}

export interface MonFrameRef {
  action: MonAction;
  /** Số khung trong động tác (0-based). */
  index: number;
}

/** Số ngẫu nhiên tất định trong [0, 1) từ hai số nguyên (không dùng `Math.random`: bench có seed nhạy với số lần gọi). */
function hash01(a: number, b: number): number {
  let h = Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 13), 0x165667b1);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Trần tốc độ khung đi / chạy (khung/giây, #3970). Loài bước ngắn mà đuổi nhanh (rắn con 100 khung/giây) bị bỏ tư thế, nhìn thành nhấp nháy; dưới 30 thì màn 30 Hz vẫn vẽ đủ.
 * Quá trần thì chân trượt một phần.
 */
export const MAX_GAIT_FPS = 27;

/** Một động tác chơi một lần: bắt đầu lúc nào, kéo dài bao lâu (ms). */
interface Span {
  start: number;
  total: number;
}

/**
 * Trạng thái động tác của MỘT quái. Gọi `step(now, x, y)` mỗi khung vẽ (cùng đồng hồ với `markAttack` / `markHurt` / `markDie`), nhận động tác + số khung cần vẽ.
 * Ưu tiên: chết > trúng đòn > đánh > động tác riêng > chạy / đi > đứng. Trúng đòn cắt ngang đánh và động tác riêng; chết giữ khung cuối mãi mãi.
 * Động tác tuỳ chọn thiếu ở manifest: không có `run` thì chạy bằng khung đi (tốc độ khung theo quãng đường nên vẫn không trượt); không có `attack` / `hurt` / `die` thì động tác ấy bị bỏ qua
 * (đứng / đi tiếp), người gọi có thể dùng `has()` để quyết định dùng hoạt ảnh cũ cho riêng động tác đó.
 */
export class MonMotionTracker {
  private speed = 0;
  private moving = false;
  private running = false;
  private lx = NaN;
  private ly = NaN;
  private lt = NaN;
  /** Số chu kì đã đi (phần nguyên bỏ đi khi tràn; chỉ phần lẻ có nghĩa). */
  private phase = 0;
  /** Ba đồng hồ RIÊNG như `mon-anim.ts`: trúng đòn cắt ngang (đòn đánh dở vẫn chạy tiếp theo giờ thật và hiện ra khi hết giật lùi), không ai bắt đầu lại ai. */
  private atk: Span | null = null;
  private hurt: Span | null = null;
  private spec: Span | null = null;
  private dieAt = -1;
  private nextSpecial: number;
  private specials = 0;
  private readonly runAt: number;

  constructor(
    private readonly def: MonMotionDef,
    /** Hệ số phóng hình ra thế giới (pixel thế giới / pixel khung): nhân vào `stride`. */
    private readonly scale = 1,
    /** Mầm cho động tác riêng (id số của quái): hai quái cùng loài không tru cùng lúc. */
    private readonly seed = 0,
    now = 0,
  ) {
    this.runAt = runThreshold(def, scale);
    this.nextSpecial = now + (def.special ? this.specialGap(0) * 0.6 : Infinity);
  }

  /** Loài có động tác `a` không (người gọi quyết định rơi về hoạt ảnh cũ cho động tác thiếu). */
  has(a: MonAction): boolean {
    switch (a) {
      case "idle":
      case "walk":
        return true;
      default:
        return this.def[a] !== undefined;
    }
  }

  /** Tốc độ đo được đã làm mượt (px/s thế giới), để test / chẩn đoán. */
  get measuredSpeed(): number {
    return this.speed;
  }

  /** Khung (0-based) mà đòn chạm đích và độ trễ từ lúc bắt đầu đánh (ms), để căn hiệu ứng trúng; `undefined` nếu loài không có động tác đánh. */
  attackHit(): { frame: number; atMs: number } | undefined {
    const a = this.def.attack;
    return a ? { frame: a.hit, atMs: a.hit * a.ms } : undefined;
  }

  markAttack(now: number): void {
    const a = this.def.attack;
    if (!a || this.dieAt >= 0) return;
    // tin `mslash` có thể tới dồn: đòn đang chơi thì không bắt đầu lại giữa chừng
    if (this.atk && now < this.atk.start + this.atk.total) return;
    this.atk = { start: now, total: a.n * a.ms };
    this.spec = null; // đánh thắng động tác riêng
  }

  markHurt(now: number): void {
    const h = this.def.hurt;
    if (!h || this.dieAt >= 0) return;
    this.hurt = { start: now, total: h.n * h.ms };
    this.spec = null; // giật lùi cắt động tác riêng (đòn đánh dở thì chạy tiếp, xem `step`)
  }

  /** Quái biến khỏi state: chơi chết một lần rồi giữ khung cuối. Không có động tác chết thì không làm gì (người gọi dọn quái ngay). */
  markDie(now: number): void {
    if (!this.def.die || this.dieAt >= 0) return;
    this.dieAt = now;
    this.atk = this.hurt = this.spec = null;
  }

  /** Thời lượng chết (ms), 0 nếu không có động tác chết. Người gọi dọn quái sau chừng này. */
  dieMs(): number {
    return this.def.die ? this.def.die.n * this.def.die.ms : 0;
  }

  private specialGap(k: number): number {
    const sp = this.def.special;
    return sp ? sp.everyMs * (0.6 + 0.8 * hash01(this.seed, k)) : Infinity;
  }

  step(now: number, x: number, y: number): MonFrameRef {
    this.measure(now, x, y);
    const d = this.def;

    // chết: một lần, giữ khung cuối
    if (this.dieAt >= 0 && d.die) {
      return {
        action: "die",
        index: Math.min(d.die.n - 1, Math.floor((now - this.dieAt) / d.die.ms)),
      };
    }

    // động tác một lần đang chơi: trúng đòn > đánh > động tác riêng (hết giờ thì bỏ)
    for (const [key, span, t] of [
      ["hurt", this.hurt, d.hurt],
      ["attack", this.atk, d.attack],
      ["special", this.spec, d.special],
    ] as const) {
      if (!span || !t) continue;
      if (now >= span.start + span.total) {
        if (key === "hurt") this.hurt = null;
        else if (key === "attack") this.atk = null;
        else this.spec = null;
        continue;
      }
      return { action: key, index: Math.min(t.n - 1, Math.floor((now - span.start) / t.ms)) };
    }

    if (this.moving) {
      const g = this.running && d.run ? d.run : d.walk;
      const action: MonAction = this.running && d.run ? "run" : "walk";
      return { action, index: Math.floor(this.phase * g.n) % g.n };
    }

    // đứng yên: có thể đến lúc làm động tác riêng
    if (d.special && now >= this.nextSpecial) {
      this.spec = { start: now, total: d.special.n * d.special.ms };
      this.specials++;
      this.nextSpecial = now + this.spec.total + this.specialGap(this.specials);
      return { action: "special", index: 0 };
    }
    return { action: "idle", index: Math.floor(now / d.idle.ms) % d.idle.n };
  }

  /** Cập nhật tốc độ (làm mượt), cờ đi / chạy (có trễ) và pha bước chân theo quãng đường. */
  private measure(now: number, x: number, y: number): void {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (!Number.isFinite(this.lt)) {
      this.lx = x;
      this.ly = y;
      this.lt = now;
      return;
    }
    const dt = now - this.lt;
    if (!(dt > 0)) return; // cùng khung / đồng hồ lùi: không đo
    const dist = Math.hypot(x - this.lx, y - this.ly);
    this.lx = x;
    this.ly = y;
    this.lt = now;
    if (dist > TELEPORT_PX) {
      this.speed = 0;
      this.moving = false;
      this.running = false;
      return;
    }
    const inst = (dist * 1000) / dt;
    const a = 1 - Math.exp(-dt / SPEED_TAU_MS);
    this.speed += (inst - this.speed) * a;
    this.moving = this.moving ? this.speed > MOVE_OFF : this.speed > MOVE_ON;
    if (!this.moving) {
      this.running = false;
      return;
    }
    this.running = this.running ? this.speed > this.runAt * 0.85 : this.speed > this.runAt;
    // pha theo quãng đường THẬT đã đi (không theo tốc độ làm mượt): bàn chân bám đất
    const g = this.running && this.def.run ? this.def.run : this.def.walk;
    this.phase =
      (this.phase + Math.min(dist / (g.stride * this.scale), (dt * MAX_GAIT_FPS) / 1000 / g.n)) % 1;
  }
}
