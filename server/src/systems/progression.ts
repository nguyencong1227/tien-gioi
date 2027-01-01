// Tu luyện: chỉ số theo cảnh giới, tu vi, đột phá, hồi phục / đả tọa.
import {
  MEDITATE,
  SECT_BUFF_EXP_MAX,
  SECT_BUFF_REGEN_MAX,
  meditateExpPerSec,
  BREAK_FAIL_EXP_LOSS,
  REALMS,
  statsFor,
  expToNext,
  canAttemptBreakthrough,
  isLastTier,
  isPeak,
  stepOf,
  breakthroughChanceWith,
  ageFromMy,
  type StatMult,
  expMultOf,
  SLOW_RECOVERY,
  slowRecovery,
} from "@tien-gioi/shared";
import type { Player } from "../schema";
import { takeWhole, type World, type PlayerCtrl } from "../world";
import { petMult } from "./linh-thu";
import { tranPct } from "./tran-phap";
import { bumpSitSeconds, refreshQuests } from "./quests";
import { consumeBreakAid } from "./status";
import { trackSocial } from "./social";
import { isGmTainted } from "./gm-guard";

const BREAK_COOLDOWN_MS = 3000;

/** Tính lại chỉ số tối đa theo cảnh giới; `heal` thì hồi đầy. */
export function applyStats(p: Player, heal: boolean, mult?: StatMult) {
  const s = statsFor(p.realm, p.tier, p, mult); // gồm trang bị và hệ số xuất thân
  p.maxHp = s.maxHp;
  p.maxMp = s.maxMp;
  p.expMax = expToNext(p.realm, p.tier);
  if (heal) {
    p.hp = p.maxHp;
    p.mp = p.maxMp;
  }
  p.hp = Math.min(p.hp, p.maxHp);
  p.mp = Math.min(p.mp, p.maxMp);
}

/**
 * Cộng tu vi; đủ thì tự lên bậc nhỏ. Bậc cuối của cảnh giới thì dừng ở đầy, chờ Đột phá.
 * `scale`: hệ số tốc độ tu luyện của chân linh (Dư âm tu hành, `expMultOf`): chỉ truyền cho tu vi từ HẠ QUÁI và ĐẢ TỌA;
 * đan dược (phần trăm thanh) và thưởng nhiệm vụ (số cố định) không nhân.
 * `PlayerCtrl.testExpMult` (hệ số THỬ NGHIỆM của `TEST_EXP_MULT`, chỉ khi đạo hiệu nằm trong cấu hình, QUYET_DINH_M3 mục 34) nhân SAU CÙNG, lên MỌI
 * nguồn đi qua đây (hạ quái, đả tọa, đan, nhiệm vụ, bí cảnh): hệ số ngoài 1-10 (không bao giờ đặt ra, nhưng đây là chỗ tiền tệ tu vi) bị coi là 1.
 * Trả về số tu vi THẬT đã cộng (sau mọi hệ số, đã trừ phần bị cắt khi chạm đỉnh / bậc cuối chờ Đột phá): bảng thưởng nhiệm vụ (mục 66) cần đúng số này,
 * không tự nhân lại hệ số ở chỗ khác (hai nơi nhân dễ lệch). Bước lên bậc nhỏ không làm số này đổi.
 */
export function gainExp(w: World, sid: string, p: Player, amount: number, scale = 1): number {
  amount *= scale;
  // Buff tông môn (M8.3b, mục 12.5): nhân SAU `scale`, TRƯỚC hệ số thử nghiệm; hệ số ngoài khoảng (1, `SECT_BUFF_EXP_MAX`] bị coi là 1 (hàng rào thứ hai sau `sectBuffOf`)
  const sb = w.ctrl.get(sid)?.sectBuff?.exp;
  if (sb !== undefined && sb > 1 && sb <= SECT_BUFF_EXP_MAX) amount *= sb;
  amount *= petMult(w.ctrl.get(sid), "tu_vi"); // linh thú (mục 121 B4), tối đa 3 %
  amount *= 1 + tranPct(w, sid, "tu_linh") / 100; // tụ linh trận (mục 121 B5)
  const test = w.ctrl.get(sid)?.testExpMult;
  if (test !== undefined && test > 1 && test <= 10) amount *= test;
  if (isPeak(p.realm, p.tier)) {
    const before = p.exp;
    p.exp = Math.min(p.expMax, p.exp + amount);
    return Math.max(0, p.exp - before);
  }
  p.exp += amount;
  let lost = 0; // phần vượt đầy ở bậc cuối (chờ Đột phá) bị cắt, không tính là đã cộng
  while (p.exp >= p.expMax) {
    if (isLastTier(p.realm, p.tier)) {
      lost = p.exp - p.expMax;
      p.exp = p.expMax;
      break;
    } // cần Đột phá
    p.exp -= p.expMax;
    p.tier += 1;
    if (p.realm === SLOW_RECOVERY.fromRealm && p.tier === SLOW_RECOVERY.fromTier)
      w.events.toast(sid, {
        text: "Đạo hạnh đã sâu: từ Luyện Khí tầng 5, trong trấn và khi đả tọa hồi phục chậm hơn, và phải ngừng giao chiến một lúc mới hồi.",
        tone: "info",
      });
    trackSocial(w, sid, ["realm_step", stepOf(p.realm, p.tier)]); // thành tựu (M9.5): bậc cao nhất từng đạt
    applyStats(p, true, w.ctrl.get(sid)?.mult);
    w.events.fx({ kind: "levelup", by: sid, x: p.x, y: p.y, major: false });
    refreshQuests(w, sid); // bước "reachRealm"
  }
  return Math.max(0, amount - lost);
}

export function setMeditating(w: World, sid: string, on: boolean) {
  const r = w.ready(sid);
  if (!r) return;
  if (on && w.duels.has(sid)) return; // trong trận thách đấu không đả tọa
  r.p.meditating = on;
  if (on) r.c.inputs.length = 0;
}

export function breakthrough(w: World, sid: string) {
  const r = w.ready(sid);
  if (!r) return;
  const { p, c } = r;
  if (w.now < c.nextBreak) return;
  if (isPeak(p.realm, p.tier))
    return w.events.toast(sid, { text: "Đã tới đỉnh tiên đồ.", tone: "info" });
  if (!canAttemptBreakthrough(p.realm, p.tier, p.exp, p.expMax)) {
    return w.events.toast(sid, {
      text: `Chưa đủ hỏa hầu. Cần đạt đỉnh ${REALMS[p.realm].name} với đầy tu vi.`,
      tone: "info",
    });
  }
  c.nextBreak = w.now + BREAK_COOLDOWN_MS;
  p.meditating = false;
  // Đan hộ đạo (#514): đọc cộng thêm rồi GỠ (tiêu hao dù thành công hay thất bại); chỉ tới đây khi đã đủ điều kiện thử, nên không mất oan
  const aid = consumeBreakAid(w, sid);
  if (Math.random() < breakthroughChanceWith(p.realm, aid)) {
    const fromRealm = p.realm; // cảnh giới VỪA hoàn tất (đo thời gian ngoài trấn + tuổi ở đây, mục 3 Số đo)
    p.realm += 1;
    p.tier = 0;
    p.exp = 0;
    trackSocial(w, sid, ["realm_step", stepOf(p.realm, p.tier)]);
    applyStats(p, true, c.mult);
    w.events.fx({ kind: "levelup", by: sid, x: p.x, y: p.y, major: true });
    refreshQuests(w, sid);
    if (!isGmTainted(c))
      w.events.sys(`⚡ ${p.name} đột phá thành công, bước vào ${REALMS[p.realm].name}!`);
    // Số đo thọ nguyên (mục 3): đột phá thành công — ghi cảnh giới vừa hoàn tất, ms ngoài trấn của cảnh giới đó, thời gian chơi, tuổi.
    // Chỉ ghi khi audit bật (null trong test/bench nên an toàn). Không ghi tên mới ngoài những gì audit cho phép.
    // `why: "breakthrough"` để phân biệt với `why: "reset"` (mất kiếp, reincarnation.ts) khi đo H_r (A, #3349).
    w.audit?.("life.realm", {
      why: "breakthrough",
      realm: fromRealm,
      outMs: c.life.outMs?.[fromRealm] ?? 0,
      playMs: c.life.playMs,
      age: ageFromMy(c.life.ageMy ?? 0),
    });
  } else {
    p.exp = Math.floor(p.exp * (1 - BREAK_FAIL_EXP_LOSS));
    p.hp = Math.max(1, Math.floor(p.hp * 0.5));
    w.events.fx({ kind: "breakfail", by: sid, x: p.x, y: p.y });
    w.events.toast(sid, {
      text: "Đột phá thất bại, chân khí nghịch loạn, tổn hao tu vi.",
      tone: "bad",
    });
  }
}

/** Hồi phục mỗi tick: đả tọa hồi nhanh + tăng tu vi; bình thường hồi chậm (nhanh hơn trong trấn). */
/** Tu vi đả tọa ghi vào state mỗi chừng này ms (thanh tu vi vẫn nhích đều từng giây) */
export const EXP_FLUSH_MS = 1000;

/**
 * Hồi khí huyết / linh lực, tu vi khi đả tọa. Mỗi tick chỉ là số lẻ nhỏ; ghi thẳng vào state thì
 * trường đó đổi 20 lần/giây, mỗi lần một số thực 8 byte gửi cho mọi client.
 * - Khí huyết / linh lực: state chỉ nhận số nguyên (takeWhole).
 * - Tu vi: để dành, ghi mỗi EXP_FLUSH_MS (số lẻ thì vẫn hiện tiến độ ở cảnh giới thấp).
 */
export function tickRecovery(w: World, sid: string, p: Player, c: PlayerCtrl, dt: number) {
  let hpRate = 0;
  let mpRate = 0.01;
  // Từ Luyện Khí tầng 5 (mục 130): đả tọa / trong trấn hồi chậm hơn và chỉ sau một lúc không giao chiến; dưới mốc đó và ngoài trấn không đả tọa: như cũ
  const slow = slowRecovery(p.realm, p.tier);
  const town = !p.meditating && w.map.inTown(p.x, p.y);
  let waitMs = 0;
  if (slow && (p.meditating || town)) {
    const calm = p.meditating ? SLOW_RECOVERY.meditateCalmMs : SLOW_RECOVERY.townCalmMs;
    waitMs = Math.max(0, Math.max(c.lastHitAt, c.lastDealtAt ?? 0) + calm - w.now);
  }
  // Ngoài đả tọa, linh lực vẫn hồi nền nên chỉ thiếu linh lực thì không có gì đang bị chặn
  const blocked = p.hp < p.maxHp || (p.meditating && p.mp < p.maxMp);
  tellRecovery(w, sid, c, blocked ? waitMs : 0);
  if (p.meditating) {
    if (!slow) {
      hpRate = MEDITATE.hpRegenPct;
      mpRate = MEDITATE.mpRegenPct;
    } else if (waitMs === 0) {
      hpRate = SLOW_RECOVERY.meditateHpPct;
      mpRate = SLOW_RECOVERY.meditateMpPct;
    }
    c.frac.exp += meditateExpPerSec(p.realm, p.tier) * dt;
    if (w.now >= c.frac.expAt) {
      gainExp(w, sid, p, c.frac.exp, expMultOf(c.soul.unlocks));
      c.frac.exp = 0;
      c.frac.expAt = w.now + EXP_FLUSH_MS;
    }
    // Đả tọa đếm giây cho bước "sit" của nhiệm vụ (mục 129, bước 2): tích dt (giây), mỗi giây nguyên ghi vào count rồi ghi lại sổ.
    // dt có thể > 1 nếu tick chậm → Math.floor lấy hết các giây đủ; đứng dậy (meditating=false) dừng tích, count đã ghi giữ nguyên.
    c.frac.sit += dt;
    if (c.frac.sit >= 1) {
      const secs = Math.floor(c.frac.sit);
      c.frac.sit -= secs;
      bumpSitSeconds(w, sid, secs);
    }
  } else if (slow && town) {
    if (waitMs === 0) hpRate = SLOW_RECOVERY.townHpPct;
  } else if (w.now - c.lastHitAt > 5000) {
    hpRate = town ? 0.08 : 0.01;
  }
  // Buff tông môn (M8.3b): hồi nhanh hơn NGOÀI đả tọa (đả tọa vốn đã hồi nhanh); chỉ khi cấp >= 2
  const rg = c.sectBuff?.regen;
  if (!p.meditating && rg !== undefined && rg > 1 && rg <= SECT_BUFF_REGEN_MAX) {
    hpRate *= rg;
    mpRate *= rg;
  }
  // Linh thú (mục 121 B4): không tính trong thách đấu và đấu trường chặn đường
  if (!p.duel && w.arena === null) {
    const pet = petMult(c, "hoi_phuc");
    hpRate *= pet;
    mpRate *= pet;
  }
  regen(c, "hp", p.hp, p.maxHp, p.maxHp * hpRate * dt, (v) => (p.hp = v));
  regen(c, "mp", p.mp, p.maxMp, p.maxMp * mpRate * dt, (v) => (p.mp = v));
}

/**
 * Báo cho RIÊNG người chơi vì sao chưa hồi (mục 130): chỉ gửi khi mốc hết chặn dời ít nhất 1 giây (sớm hơn hay muộn hơn) (client tự đếm lùi), và gửi 0 khi hết chặn sớm (đứng dậy, rời trấn, đầy máu).
 */
function tellRecovery(w: World, sid: string, c: PlayerCtrl, waitMs: number) {
  const until = waitMs > 0 ? w.now + waitMs : 0;
  const told = c.recoveryTold ?? 0;
  if (until > 0 ? told === 0 || Math.abs(until - told) >= 1000 : told > w.now) {
    w.events.recovery(sid, { waitMs });
    c.recoveryTold = until;
  } else if (until === 0 && told !== 0) c.recoveryTold = 0;
}

function regen(
  c: PlayerCtrl,
  key: "hp" | "mp",
  cur: number,
  max: number,
  amount: number,
  set: (v: number) => void,
) {
  if (cur >= max || amount <= 0) {
    c.frac[key] = 0; // đầy rồi thì không để dành phần lẻ
    return;
  }
  const add = takeWhole(c.frac, key, amount);
  if (add) set(Math.min(max, cur + add));
}
