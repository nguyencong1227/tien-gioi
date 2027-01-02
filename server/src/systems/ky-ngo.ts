// KỲ NGỘ dọc đường (QUYET_DINH_M3 mục 121 B1; `docs/THIET_KE_DOT_5.md`): máy chủ chọn sự kiện, hỏi chủ, giải quyết lựa chọn, nhớ hồi / cờ.
// Đồng hồ là THỜI GIAN CHƠI của kiếp (`life.playMs`): đăng nhập lại không rút ngắn hồi. Hộp thoại không khoá người chơi: hết giờ hoặc bị đánh thì đóng, không hậu quả.
// `fight` sinh một quái RIÊNG của người đó (chỉ chủ đánh được và chỉ nhắm chủ; không tu vi / đồ / nhiệm vụ): thắng -> `ok`, thua / bỏ đi / quá giờ -> `fail`. Đang đánh mà sắp gục thì KHÔNG mất kiếp (`kyNgoFall`).
// Chỉ số thức hải (`stat`, `requires`, `hint`) chỉ có khi cờ `DOAT_XA` bật (`KyNgoRuntime.stats`, `than-thuc.ts`); sự kiện dùng thứ máy chủ chưa trao bị bỏ qua khi chọn (`supported`).
// Suy yếu (`weakenMs`, thương thế): giảm sát thương người đó gây lên QUÁI, tính theo thời gian chơi nên đăng nhập lại không né được; không đụng thách đấu; sang kiếp mới thì hết.
import {
  ITEM_BY_ID,
  KY_NGO_COIN_DAY_CAP,
  KY_NGO_COIN_MAX,
  KY_NGO_TU_VI_PCT_MAX,
  KY_NGO_WEAKEN_MS_MAX,
  MONSTER_BY_ID,
  PLAYER_RADIUS,
  REALMS,
  dayKey,
  type ChiSoThucHai,
  type KetCucKyNgo,
  type KyNgoOfferMsg,
  type LuaChonKyNgo,
  type SuKienKyNgo,
} from "@tien-gioi/shared";
import type { Player } from "../schema";
import type { PlayerCtrl, World } from "../world";
import { fighting } from "./ambush";
import { giveItem } from "./inventory";
import { kyNgoFor } from "./ky-ngo-for";
import { gmEnter } from "./gm-prepare";
import { eggLocked } from "./linh-thu";
import { byId } from "./lookup";
import { placeMonster } from "./monster-place";
import { gainExp } from "./progression";
import { gainThucHai, thucHaiTotals } from "./than-thuc";
import { changeCoin } from "./wallet";

/** Tối đa một kỳ ngộ mỗi chừng này thời gian chơi. */
export const KY_NGO_GAP_MS = 30 * 60_000;
/** Đến hạn mà đang bận hoặc không có sự kiện hợp: chờ chừng này (thời gian chơi) rồi xét lại. */
export const KY_NGO_RETRY_MS = 30_000;
/** Không chọn trong chừng này thì đóng. */
export const KY_NGO_OFFER_MS = 60_000;
/** Trần số id nhớ trong hồ sơ (file hỏng không phình vô hạn). */
const MEMORY_MAX = 500;
/** Đang suy yếu: sát thương gây lên quái giảm chừng này phần trăm (số đề xuất, chờ mô phỏng). */
export const KY_NGO_WEAKEN_DMG_PCT = 20;

/** Đi xa chỗ bắt đầu quá chừng này (px) coi là bỏ chạy. */
export const KY_NGO_FIGHT_LEASH = 600;
export const KY_NGO_FIGHT_MS = 120_000;
/** Khí huyết sau khi gục trong trận kỳ ngộ, và hộ thể ngắn để đứng dậy rút đi. */
export const KY_NGO_FALL_HP_PCT = 30;
export const KY_NGO_FALL_SHIELD_MS = 3_000;

export interface KyNgoRuntime {
  events: readonly SuKienKyNgo[];
  /** [0, 1), tiêm vào: không `Math.random` ngầm trong tick. */
  random: () => number;
  /** Cờ `DOAT_XA`: chỉ số thức hải được cộng và dùng. */
  stats?: boolean;
  /** Khung của tài khoản GM khi có cờ đặt `gm` (mục 145). */
  gm?: KyNgoRuntime;
  /** Người thường không có khung nào. */
  gmOnly?: boolean;
}

/** Phần lưu cùng nhân vật. */
export interface KyNgoSave {
  /** `lifeId` của kiếp mà `nextAt` / `ready` / `flags` / `done` thuộc về. */
  life: string;
  /** Mốc `life.playMs` sớm nhất của kỳ ngộ kế. */
  nextAt: number;
  /** id sự kiện -> mốc `life.playMs` được gặp lại. */
  ready: Record<string, number>;
  flags: string[];
  done: string[];
  /** Trần Linh thạch theo ngày: tính qua mọi kiếp. */
  day: string;
  coin: number;
  /** Suy yếu tới mốc `life.playMs` này (thiếu: không suy yếu). */
  weakUntil?: number;
}

export interface KyNgoCtrl {
  /** Bản đã làm sạch của `save.kyNgo`. */
  mem: KyNgoSave;
  offer?: { event: SuKienKyNgo; openedAt: number };
  fight?: {
    monsterId: string;
    event: SuKienKyNgo;
    choice: LuaChonKyNgo;
    startedAt: number;
    x: number;
    y: number;
  };
}

const num = (v: unknown, max: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0;
const ids = (v: unknown): string[] =>
  Array.isArray(v)
    ? v.filter((x) => typeof x === "string" && x.length <= 64).slice(0, MEMORY_MAX)
    : [];

/** Làm sạch hồ sơ (không tin file). Kiếp khác / thiếu: bắt đầu lại, chỉ giữ sổ Linh thạch trong ngày. */
export function sanitizeKyNgo(raw: unknown, lifeId: string, playMs: number): KyNgoSave {
  const r = (raw !== null && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const day = typeof r.day === "string" ? r.day.slice(0, 10) : "";
  const coin = Math.floor(num(r.coin, KY_NGO_COIN_DAY_CAP));
  if (r.life !== lifeId)
    return {
      life: lifeId,
      nextAt: playMs + KY_NGO_GAP_MS,
      ready: {},
      flags: [],
      done: [],
      day,
      coin,
    };
  const ready: Record<string, number> = {};
  if (r.ready !== null && typeof r.ready === "object")
    for (const [k, v] of Object.entries(r.ready).slice(0, MEMORY_MAX))
      if (k.length <= 64) ready[k] = num(v, Number.MAX_SAFE_INTEGER);
  // mốc rác không được làm suy yếu quá trần một kết cục
  const weakUntil = Math.min(
    num(r.weakUntil, Number.MAX_SAFE_INTEGER),
    playMs + KY_NGO_WEAKEN_MS_MAX,
  );
  return {
    ...(weakUntil > playMs ? { weakUntil } : {}),
    life: lifeId,
    // nextAt rác ở tương lai xa không được treo kỳ ngộ mãi
    nextAt: num(r.nextAt, playMs + KY_NGO_GAP_MS),
    ready,
    flags: ids(r.flags),
    done: ids(r.done),
    day,
    coin,
  };
}

function ctrlOf(w: World, sid: string, c: PlayerCtrl): KyNgoCtrl {
  if (c.kyNgo && c.kyNgo.mem.life === c.lifeId) return c.kyNgo;
  if (c.kyNgo?.offer) w.events.kyNgoOffer(sid, null); // sang kiếp mới: hộp của kiếp cũ không được kẹt trên client
  if (c.kyNgo?.fight) removeFoe(w, c.kyNgo);
  c.kyNgo = { mem: sanitizeKyNgo(c.save.kyNgo, c.lifeId, c.life.playMs) };
  c.save = { ...c.save, kyNgo: c.kyNgo.mem };
  const { weakUntil } = c.kyNgo.mem;
  if (weakUntil !== undefined) tellWeak(w, sid, weakUntil - c.life.playMs); // vào lại khi còn thương thế
  return c.kyNgo;
}

function tellWeak(w: World, sid: string, ms: number): void {
  w.events.toast(sid, {
    text: `Đang suy yếu: sát thương lên quái giảm ${KY_NGO_WEAKEN_DMG_PCT}% trong ${Math.ceil(ms / 60_000)} phút.`,
    tone: "bad",
  });
}

/** Sát thương `dmg` người này gây lên quái sau khi trừ suy yếu (không suy yếu: trả đúng `dmg`). */
export function kyNgoWeakened(c: PlayerCtrl | undefined, dmg: number): number {
  const until = c?.kyNgo?.mem.weakUntil;
  if (until === undefined || c!.kyNgo!.mem.life !== c!.lifeId || c!.life.playMs >= until)
    return dmg;
  return Math.max(1, Math.round((dmg * (100 - KY_NGO_WEAKEN_DMG_PCT)) / 100));
}

const outcomes = (e: SuKienKyNgo): KetCucKyNgo[] =>
  e.choices.flatMap((c) => (c.fail ? [c.ok, c.fail] : [c.ok]));

/** Loài hợp làm tàn hồn một đấu một: có trong bảng và không phải trùm (trùm có chiêu / quái con riêng). */
function fightable(monsterId: string): boolean {
  const def = byId(MONSTER_BY_ID, monsterId);
  return def !== undefined && def.boss !== true;
}

/** Sự kiện lát này giải quyết được trọn vẹn (không hứa thứ máy chủ chưa trao). */
export function supported(e: SuKienKyNgo, stats = false): boolean {
  const hasFight = e.choices.some((c) => c.fight);
  return (
    // Trong trấn (`noi: "tran"`) là khu an toàn: quái không nhắm được (`monsters.ts` gỡ mục tiêu ngay), sự kiện có fight sẽ kẹt
    !(hasFight && e.noi === "tran") &&
    e.choices.every((c) => !c.fight || fightable(c.fight.monsterId)) &&
    outcomes(e).every((k) => stats || k.stat === undefined)
  );
}

/** Người này có đang rảnh để gặp kỳ ngộ không. */
export function kyNgoBusy(w: World, sid: string, p: Player, c: PlayerCtrl): boolean {
  return (
    w.runId !== null ||
    w.arena !== null ||
    p.dead ||
    p.fly ||
    !!c.limbo ||
    w.ghosts.has(sid) ||
    c.silent === true ||
    c.travelling === true ||
    w.duels.has(sid) ||
    c.ambush?.offer !== undefined ||
    fighting(w, sid, c)
  );
}

/** Hộp mở lúc `openedAt` còn hiệu lực không (bị đánh cùng nhịp cũng tính: kỳ ngộ mở trước khi quái đánh). */
function interrupted(w: World, sid: string, p: Player, c: PlayerCtrl, openedAt: number): boolean {
  return (
    p.dead ||
    !!c.limbo ||
    c.travelling === true ||
    w.duels.has(sid) ||
    c.ambush?.offer !== undefined ||
    c.lastHitAt >= openedAt
  );
}

/** Chọn một sự kiện hợp theo trọng số; `null` nếu không có. */
export function pickKyNgo(
  rt: KyNgoRuntime,
  p: Player,
  mem: KyNgoSave,
  playMs: number,
  inTown: boolean,
  inSafe: boolean,
): SuKienKyNgo | null {
  const pool = rt.events.filter(
    (e) =>
      supported(e, rt.stats) &&
      (e.noi === "tran" ? inTown : !inSafe) &&
      p.realm >= e.minRealm &&
      p.realm <= Math.min(e.maxRealm, REALMS.length - 1) &&
      (mem.ready[e.id] ?? 0) <= playMs &&
      !(e.oncePerLife && mem.done.includes(e.id)) &&
      (e.requiresFlag === undefined || mem.flags.includes(e.requiresFlag)),
  );
  let roll = rt.random() * pool.reduce((s, e) => s + e.weight, 0);
  for (const e of pool) {
    roll -= e.weight;
    if (roll < 0) return e;
  }
  return pool.at(-1) ?? null;
}

const NO_STATS: Record<ChiSoThucHai, number> = { thanThuc: 0, daoTam: 0 };

const statsOf = (w: World, p: Player, c: PlayerCtrl) =>
  kyNgoFor(w, c)?.stats ? thucHaiTotals(p, c) : NO_STATS;

/** Chữ gửi cho chủ, lọc theo tổng chỉ số thức hải (cờ tắt: coi như 0). */
export function kyNgoOfferMsg(e: SuKienKyNgo, stats = NO_STATS): NonNullable<KyNgoOfferMsg> {
  const hint = e.hint && stats.thanThuc >= e.hint.minThanThuc ? [e.hint.text] : [];
  return {
    eventId: e.id,
    title: e.title,
    lines: [e.text, ...(e.signs ?? []), ...hint],
    choices: e.choices
      .filter((ch) => !ch.requires || stats[ch.requires.stat] >= ch.requires.min)
      .map((ch) => ({ id: ch.id, label: ch.label })),
  };
}

function close(w: World, sid: string, k: KyNgoCtrl): void {
  k.offer = undefined;
  w.events.kyNgoOffer(sid, null);
}

function removeFoe(w: World, k: KyNgoCtrl): void {
  if (!k.fight) return;
  w.state.monsters.delete(k.fight.monsterId);
  w.mctrl.delete(k.fight.monsterId);
  k.fight = undefined;
}

function startFight(
  w: World,
  sid: string,
  p: Player,
  k: KyNgoCtrl,
  event: SuKienKyNgo,
  choice: LuaChonKyNgo,
): void {
  const def = MONSTER_BY_ID[choice.fight!.monsterId]!;
  // cạnh người chơi; vướng vật cản thì đứng ngay chỗ người chơi
  const spawnX = [64, -64]
    .map((d) => p.x + d)
    .find((sx) => !w.map.circleBlocked(sx, p.y, PLAYER_RADIUS));
  const monsterId = placeMonster(w, def, spawnX ?? p.x, p.y);
  const mc = w.mctrl.get(monsterId)!;
  mc.kyNgo = sid;
  mc.only = sid;
  mc.target = sid;
  k.fight = { monsterId, event, choice, startedAt: w.now, x: p.x, y: p.y };
}

/** Kết thúc trận: gỡ quái (nếu còn) và trao đúng một kết cục. */
function endFight(w: World, sid: string, p: Player, k: KyNgoCtrl, won: boolean): void {
  const f = k.fight;
  if (!f) return;
  removeFoe(w, k);
  grant(w, sid, p, k.mem, won ? f.choice.ok : f.choice.fail!, won ? "tanHon" : "kyNgo");
  w.audit?.("kyNgo.fight", { name: p.name, event: f.event.id, won });
}

/** Quái của trận kỳ ngộ vừa bị hạ (gọi từ `killMonster`). */
export function kyNgoWon(w: World, sid: string, monsterId: string): void {
  const k = w.ctrl.get(sid)?.kyNgo;
  const p = w.state.players.get(sid);
  if (p && k?.fight?.monsterId === monsterId) endFight(w, sid, p, k, true);
}

/** Đòn chí tử lúc đang trong trận kỳ ngộ (từ BẤT KỲ nguồn nào): thua trận, không mất kiếp. Trả `true` nếu đã đỡ. */
export function kyNgoFall(w: World, sid: string, p: Player, c: PlayerCtrl): boolean {
  if (!c.kyNgo?.fight) return false;
  p.hp = Math.max(1, Math.round((p.maxHp * KY_NGO_FALL_HP_PCT) / 100));
  c.shieldUntil = Math.max(c.shieldUntil ?? 0, w.now + KY_NGO_FALL_SHIELD_MS);
  w.shielded.add(sid);
  endFight(w, sid, p, c.kyNgo, false);
  return true;
}

/** Rời phòng giữa trận: chỉ gỡ quái, không kết cục (hồi đã tính lúc hỏi). */
export function kyNgoLeave(w: World, sid: string): void {
  const k = w.ctrl.get(sid)?.kyNgo;
  if (k) removeFoe(w, k);
}

/** Gọi mỗi tick cho mỗi người đang chơi (đường nóng: khi chưa đến hạn chỉ so hai số). */
export function tickKyNgo(w: World, sid: string, p: Player, c: PlayerCtrl): void {
  const rt = kyNgoFor(w, c);
  if (rt === null) return;
  const k = ctrlOf(w, sid, c);
  if (k.mem.weakUntil !== undefined && c.life.playMs >= k.mem.weakUntil) {
    delete k.mem.weakUntil;
    w.events.toast(sid, { text: "Thương thế đã lành, hết suy yếu.", tone: "good" });
  }
  const f = k.fight;
  if (f) {
    const fled =
      w.ghosts.has(sid) ||
      interrupted(w, sid, p, c, Infinity) ||
      w.map.inSafe(p.x, p.y, 20) || // vào khu an toàn: quái gỡ mục tiêu ngay (monsters.ts), không để đứng im ăn đòn miễn phí
      Math.hypot(p.x - f.x, p.y - f.y) > KY_NGO_FIGHT_LEASH ||
      w.now - f.startedAt >= KY_NGO_FIGHT_MS ||
      !w.mctrl.has(f.monsterId);
    if (fled) endFight(w, sid, p, k, false);
    return;
  }
  const o = k.offer;
  if (o) {
    if (w.now - o.openedAt >= KY_NGO_OFFER_MS || interrupted(w, sid, p, c, o.openedAt))
      close(w, sid, k);
    return;
  }
  const playMs = c.life.playMs;
  if (playMs < k.mem.nextAt) return;
  const inSafe = w.map.inSafe(p.x, p.y);
  const event = kyNgoBusy(w, sid, p, c)
    ? null
    : pickKyNgo(rt, p, k.mem, playMs, w.map.inTown(p.x, p.y), inSafe);
  if (!event) {
    k.mem.nextAt = playMs + KY_NGO_RETRY_MS;
    return;
  }
  // Hồi đặt NGAY lúc hỏi: đăng nhập lại để né hoặc gieo lại không được gì
  k.mem.nextAt = playMs + KY_NGO_GAP_MS;
  k.mem.ready[event.id] = playMs + event.cooldownPlayMs;
  k.offer = { event, openedAt: w.now };
  w.events.kyNgoOffer(sid, kyNgoOfferMsg(event, statsOf(w, p, c)));
}

/**
 * Mở ngay một hộp kỳ ngộ cho GM (mục 141): bỏ qua nhịp và hồi chiêu, vẫn giữ điều kiện an toàn. Trả lý do từ chối, `null` = đã mở.
 */
export function forceKyNgo(w: World, sid: string, eventId?: string): string | null {
  const p = w.state.players.get(sid);
  const c = w.ctrl.get(sid);
  const rt = c ? kyNgoFor(w, c) : null;
  if (rt === null || !p || !c) return "Kỳ ngộ đang tắt.";
  const k = ctrlOf(w, sid, c);
  if (k.offer || k.fight) return "Đang có kỳ ngộ.";
  if (kyNgoBusy(w, sid, p, c)) return "Lúc này chưa mở được kỳ ngộ.";
  const inSafe = w.map.inSafe(p.x, p.y);
  const event = eventId
    ? rt.events.find((e) => e.id === eventId && supported(e, rt.stats))
    : pickKyNgo(
        rt,
        p,
        { ...k.mem, ready: {}, done: [] },
        c.life.playMs,
        w.map.inTown(p.x, p.y),
        inSafe,
      );
  if (!event) return "Không có sự kiện hợp ở chỗ này.";
  // Sự kiện ngoài hoang mở trong khu an toàn thì đánh nhau bị huỷ ngay
  if (event.noi !== "tran" && inSafe) return "Ra ngoài khu an toàn đã.";
  k.offer = { event, openedAt: w.now };
  w.events.kyNgoOffer(sid, kyNgoOfferMsg(event, statsOf(w, p, c)));
  return null;
}

/** Gửi lại hộp đang mở cho client vừa nối lại. */
export function kyNgoResend(w: World, sid: string): void {
  const c = w.ctrl.get(sid);
  const p = w.state.players.get(sid);
  const e = c?.kyNgo?.offer?.event;
  if (c && p && e) w.events.kyNgoOffer(sid, kyNgoOfferMsg(e, statsOf(w, p, c)));
}

/** `kyNgoChoose` từ client: chỉ nhận lựa chọn đã gửi của hộp đang mở. */
export function onKyNgoChoose(w: World, sid: string, m: unknown): void {
  const c = w.ctrl.get(sid);
  const p = w.state.players.get(sid);
  const k = c?.kyNgo;
  const rt = c ? kyNgoFor(w, c) : null;
  if (!rt || !c || !p || !k?.offer || w.ghosts.has(sid)) return;
  if (k.mem.life !== c.lifeId || interrupted(w, sid, p, c, k.offer.openedAt))
    return close(w, sid, k);
  const { eventId, choiceId } = (m ?? {}) as Record<string, unknown>;
  const { event } = k.offer;
  if (eventId !== event.id) return;
  if (!kyNgoOfferMsg(event, statsOf(w, p, c)).choices.some((ch) => ch.id === choiceId)) return;
  // Sự kiện chỉ GM có (hoặc đụng chỉ số thức hải) là dùng tính năng mở bằng `gm`: chụp trước (mục 145)
  const viaGm =
    w.kyNgo!.gm === rt &&
    (!w.kyNgo!.events.includes(event) || outcomes(event).some((o) => o.stat !== undefined));
  if (!viaGm) return choose(w, sid, p, c, k, event, String(choiceId));
  gmEnter(w, sid, c, () => {
    if (k.offer?.event === event) choose(w, sid, p, c, k, event, String(choiceId));
  });
}

function choose(
  w: World,
  sid: string,
  p: Player,
  c: PlayerCtrl,
  k: KyNgoCtrl,
  event: SuKienKyNgo,
  choiceId: string,
): void {
  const choice = event.choices.find((ch) => ch.id === choiceId)!;
  close(w, sid, k);
  if (event.oncePerLife && !k.mem.done.includes(event.id)) k.mem.done.push(event.id);
  if (choice.fight) startFight(w, sid, p, k, event, choice);
  else grant(w, sid, p, k.mem, choice.ok, "kyNgo");
  w.audit?.("kyNgo.choose", { name: p.name, event: event.id, choice: choice.id });
}

/** Trao kết cục; mọi số kẹp lại theo trần của khung dù dữ liệu đã qua `kyNgoViolations`. */
function grant(
  w: World,
  sid: string,
  p: Player,
  mem: KyNgoSave,
  out: KetCucKyNgo,
  source: "kyNgo" | "tanHon",
): void {
  w.events.toast(sid, { text: out.log, tone: "info" });
  if (out.setFlag && !mem.flags.includes(out.setFlag)) mem.flags.push(out.setFlag);
  const pct = num(out.tuViPct, KY_NGO_TU_VI_PCT_MAX);
  if (pct > 0) gainExp(w, sid, p, Math.round((p.expMax * pct) / 100));
  const c = w.ctrl.get(sid);
  if (c && out.stat) gainThucHai(w, sid, p, c, out.stat, source);
  if (
    out.itemId &&
    byId(ITEM_BY_ID, out.itemId) &&
    !eggLocked(w, out.itemId, c) &&
    giveItem(w, sid, out.itemId, 1) > 0
  )
    w.events.toast(sid, { text: "Túi đầy, vật phẩm đã mất.", tone: "bad" });
  const weak = num(out.weakenMs, KY_NGO_WEAKEN_MS_MAX);
  if (c && weak > 0) {
    mem.weakUntil = Math.max(mem.weakUntil ?? 0, c.life.playMs + weak);
    tellWeak(w, sid, mem.weakUntil - c.life.playMs);
  }
  const today = dayKey(w.now);
  if (mem.day !== today) {
    mem.day = today;
    mem.coin = 0;
  }
  const coin = Math.min(Math.floor(num(out.coin, KY_NGO_COIN_MAX)), KY_NGO_COIN_DAY_CAP - mem.coin);
  if (coin > 0) mem.coin += changeCoin(w, sid, coin);
}
