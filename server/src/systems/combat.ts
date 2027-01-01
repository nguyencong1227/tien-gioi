// Chiến đấu: kỹ năng của người chơi, sát thương lên quái / người chơi, trọng thương và hồi sinh.
import {
  SKILLS,
  RESPAWN_MS,
  MONSTER_BY_ID,
  statsFor,
  equipBonus,
  killExp,
  rollCoin,
  expMultOf,
  attackOrigin,
  bodyInBeam,
  bodyInSector,
  monsterBody,
} from "@tien-gioi/shared";
import type { Player, Monster } from "../schema";
import { quantAngle, type World, type PlayerCtrl, type MonsterCtrl } from "../world";
import { applyStats, gainExp } from "./progression";
import { safeSpot, syncPublicPos } from "./movement";
import { dropLoot } from "./loot";
import { bossArmorMult, bossDespawnAdds } from "./boss-state";
import { bossKilled } from "./dungeon";
import { towerKilled } from "./tower";
import { onMonsterKilled } from "./quests";
import { killShares } from "./party";
import { dungeonFall } from "./dungeon";
import { kyNgoFall, kyNgoWeakened, kyNgoWon } from "./ky-ngo";
import { theCucDmg } from "./the-cuc";
import { thuTrieuCredit } from "./thu-trieu";
import { arenaFall } from "./arena";
import { isShielded, spareFromNetDeath } from "./net-guard";
import { beginLimbo } from "./reincarnation";
import { rollDamage } from "./damage";
import { onTreasureKill } from "./treasure";
import { duelBeam, duelSlash, reviveInPlace } from "./duel";
import { changeCoin, splitCoin } from "./wallet";
import { absorbShield, entriesOf, takenMult } from "./status-rules";
import { ELITE_COIN_MULT } from "./elite";
import { isEvading } from "./nav-chase";
import { trackSocial } from "./social";
import { tranPct } from "./tran-phap";
import { worldBossCredit, worldBossKilled } from "./world-boss";
import { gmTouched, isGmSid } from "./gm-guard";

/** Kiếm chém: hình quạt trước mặt. */
export function slash(w: World, sid: string, angle: unknown) {
  const r = w.ready(sid);
  if (!r || typeof angle !== "number" || !Number.isFinite(angle) || w.now < r.c.nextSlash) return;
  const { p, c } = r;
  const s = SKILLS.slash;
  c.nextSlash = w.now + s.cooldown;
  p.meditating = false;
  p.angle = quantAngle(angle);
  w.events.fx({ kind: "slash", by: sid, x: p.x, y: p.y, angle });
  // Xét theo THÂN đang thấy, từ gốc mà hiệu ứng mọc ra (mục 128); quái đứng sát chân thì luôn trúng
  const o = attackOrigin(p.x, p.y, angle);
  w.state.monsters.forEach((mon, id) => {
    const def = MONSTER_BY_ID[mon.kind];
    if (
      Math.hypot(mon.x - p.x, mon.y - p.y) > def.radius &&
      !bodyInSector(
        monsterBody(mon.kind, mon.x, mon.y, def.radius),
        o.x,
        o.y,
        angle,
        s.range,
        s.arc,
      )
    )
      return;
    hitMonster(w, id, mon, sid, p, s.mult);
  });
  if (w.duels.active) duelSlash(w, sid, p, angle, s.range, s.arc, s.mult);
}

/** Kiếm khí: luồng thẳng, tốn linh lực. */
export function swordQi(w: World, sid: string, angle: unknown) {
  const r = w.ready(sid);
  if (!r || typeof angle !== "number" || !Number.isFinite(angle)) return;
  const { p, c } = r;
  const s = SKILLS.sword;
  if (w.now < c.nextSword) return;
  if (p.mp < s.mp) return w.events.toast(sid, { text: "Linh lực không đủ.", tone: "bad" });
  c.nextSword = w.now + s.cooldown;
  p.mp -= s.mp;
  p.meditating = false;
  p.angle = quantAngle(angle);
  w.events.fx({ kind: "sword", by: sid, x: p.x, y: p.y, angle, range: s.range });
  const o = attackOrigin(p.x, p.y, angle);
  w.state.monsters.forEach((mon, id) => {
    const def = MONSTER_BY_ID[mon.kind];
    const body = monsterBody(mon.kind, mon.x, mon.y, def.radius);
    if (
      Math.hypot(mon.x - p.x, mon.y - p.y) > def.radius &&
      !bodyInBeam(body, o.x, o.y, angle, s.range, s.width)
    )
      return;
    hitMonster(w, id, mon, sid, p, s.mult);
  });
  if (w.duels.active) duelBeam(w, sid, p, angle, s.range, s.width, s.mult);
}

export function hitMonster(
  w: World,
  id: string,
  mon: Monster,
  by: string,
  p: Player,
  mult: number,
) {
  const st = statsFor(p.realm, p.tier, p, w.ctrl.get(by)?.mult); // gồm trang bị và hệ số xuất thân
  const { dmg, crit } = rollDamage(st.atk, mult, st.crit); // bạo kích cộng thêm từ trang bị (M7.4)
  dealMonsterDamage(w, id, mon, by, dmg, crit);
}

/**
 * Trừ khí huyết quái `dmg` (đã tung) do `by` gây: vỡ giáp nhân sát thương nhận, ghi công cho `by`, hiện số, hạ quái nếu hết khí huyết.
 * `aggro` = false cho sát thương theo giây (`status.ts`): ghi công nhưng không kéo quái đổi mục tiêu sang người gây từ xa.
 * Không có trạng thái nào thì y hệt đòn thường (không đổi chuỗi `Math.random`, không đổi sát thương: bench có hạt giống giữ nguyên).
 */
export function dealMonsterDamage(
  w: World,
  id: string,
  mon: Monster,
  by: string,
  dmg: number,
  crit: boolean,
  aggro = true,
  combo = false,
) {
  const mc = w.mctrl.get(id);
  if (!mc || (mc.only !== undefined && by !== mc.only)) return;
  if (by && isGmSid(w, by)) {
    if (mc.wboss || mc.trieu) return; // tiến độ chung của cả máy chủ: GM không đụng vào (mục 141)
    (mc.gmSids ??= new Set()).add(by);
  }
  if (mc.st && mc.st.list.length > 0) dmg = Math.max(1, Math.round(dmg * takenMult(mc.st, w.now)));
  if (mc.boss) dmg = Math.max(1, Math.round(dmg * bossArmorMult(mc, w.now))); // giáp của trùm (`buff`, mục 42)
  if (by) dmg = kyNgoWeakened(w.ctrl.get(by), dmg); // thương thế từ kỳ ngộ
  const hpBefore = mon.hp;
  mon.hp = Math.max(0, mon.hp - dmg);
  if (by) mc.damageBy.set(by, (mc.damageBy.get(by) ?? 0) + dmg);
  if (mc.wboss && by) worldBossCredit(w, id, by, Math.min(dmg, hpBefore)); // trùm thế giới (M9.4): điểm đóng góp theo LINH HỒN, chỉ phần máu thật sự trừ
  if (mc.trieu && by) thuTrieuCredit(w, by, Math.min(dmg, hpBefore));
  if (aggro && by) {
    const bc = w.ctrl.get(by);
    if (bc) bc.lastDealtAt = w.now; // chặn đường (mục 52): vừa đánh thì chưa bị chặn
  }
  if (aggro && by && !isEvading(w, mc)) mc.target = by; // đang rút về chỗ sinh (mục 48): không bị đòn đánh kéo lại
  // `combo` (mục 51): đòn ăn combo (gỡ dấu, nhân sát thương): client vẽ vụ nổ dấu; chỉ thêm trường khi đúng (tin thường không đổi)
  w.events.dmg({
    target: id,
    amount: dmg,
    x: mon.x,
    y: mon.y - 18,
    crit,
    ...(combo ? { combo: true } : {}),
  });
  if (mon.hp <= 0) killMonster(w, id, mc);
}

/** Chia tu vi theo tỉ lệ sát thương cho những người còn sống, rơi đồ, rồi xóa quái. */
export function killMonster(w: World, id: string, mc: MonsterCtrl) {
  const mon = w.state.monsters.get(id);
  if (mc.addOf !== undefined) {
    // Quái con do trùm gọi (mục 42): KHÔNG tu vi, KHÔNG rơi đồ / Linh thạch, KHÔNG tính nhiệm vụ hay kiếp: chỉ biến mất (chống cày)
    w.state.monsters.delete(id);
    w.mctrl.delete(id);
    return;
  }
  if (mc.wboss) return worldBossKilled(w, id, mc); // trùm thế giới (M9.4): KHÔNG tu vi / đồ / Linh thạch theo đường quái thường, thưởng chia theo đóng góp ở `world-boss.ts`
  if (mc.boss) bossDespawnAdds(w, mc.boss); // trùm chết: quái con biến mất theo, không để chúng đứng lại
  if (mc.tower !== undefined) {
    // Quái của một tầng Vô Nhai Uyên: KHÔNG tu vi / đồ / Linh thạch / nhiệm vụ (thưởng đi một đường riêng khi thắng tầng, có trần ngày, `tower.ts`); chỉ biến mất rồi đếm mục tiêu tầng
    w.state.monsters.delete(id);
    w.mctrl.delete(id);
    towerKilled(w, mc);
    return;
  }
  if (mc.trieu) {
    // Quái thú triều: thưởng đi một đường riêng khi thắng (`thu-trieu.ts`); chỉ biến mất
    w.state.monsters.delete(id);
    w.mctrl.delete(id);
    return;
  }
  if (mc.arena) {
    // Quái của đấu trường chặn đường (mục 52): KHÔNG tu vi / đồ / Linh thạch / nhiệm vụ (thưởng đi một đường riêng khi thắng, `arena.ts`); chỉ biến mất
    w.state.monsters.delete(id);
    w.mctrl.delete(id);
    return;
  }
  if (mc.kyNgo !== undefined) {
    w.state.monsters.delete(id);
    w.mctrl.delete(id);
    kyNgoWon(w, mc.kyNgo, id);
    return;
  }
  // Quái GM đã đánh: chỉ GM nhận thưởng (người khác không được kéo cấp hộ), không loan tin (mục 141)
  const gm = gmTouched(mc);
  if (gm)
    for (const sid of [...mc.damageBy.keys()]) if (!mc.gmSids!.has(sid)) mc.damageBy.delete(sid);
  // Hệ số tu vi của từng người (đội chia đều có thưởng, người lẻ theo sát thương: xem killShares)
  const shares = killShares(w, mc.damageBy, mon?.x ?? 0, mon?.y ?? 0);
  for (const [sid, frac] of shares) {
    const p = w.state.players.get(sid);
    if (!p || p.dead) continue;
    // Quái càng mạnh, tu vi càng tăng theo cấp số nhân
    const share = Math.max(1, Math.round(killExp(mc.def, p.realm, p.tier) * frac));
    gainExp(w, sid, p, share, expMultOf(w.ctrl.get(sid)?.soul.unlocks));
    onMonsterKilled(w, sid, mc.def.id); // ai góp sát thương (hoặc cùng đội) cũng được tính cho nhiệm vụ
    onTreasureKill(w, sid, p); // pháp bảo (M7.4): hồi linh lực / tăng tốc khi hạ quái
    const life = w.ctrl.get(sid)?.life; // và cho thành tựu của kiếp (Duyên khi luân hồi)
    if (life) {
      life.kills++;
      if (mc.def.boss) life.bossKills++;
    }
    if (mc.def.boss) trackSocial(w, sid, [`boss:${mc.def.id}`, 1]); // thành tựu theo linh hồn (M9.5): số lần hạ từng loài trùm
  }
  if (mon) dropCoin(w, mc, mon.x, mon.y);
  if (mc.def.boss && !gm) w.events.sys(`🐉 ${mc.def.name} đã bị hạ!`);
  if (mon) dropLoot(w, mc, mon.x, mon.y);
  w.state.monsters.delete(id);
  w.mctrl.delete(id);
  if (mc.def.boss && w.runId !== null) bossKilled(w, mc); // trùm bí cảnh chết: run thắng, phát thưởng hoàn thành
}

/**
 * Linh thạch quái rơi (tung một lần cho cả con quái), cộng thẳng cho người hạ nó, không nằm trên đất.
 * Người nhận như chia tu vi (người lẻ theo sát thương; đội chia đều cho thành viên còn sống đứng trong
 * PARTY_SHARE_RANGE) nhưng KHÔNG có thưởng đội, và tổng chia ra đúng bằng số đã tung (xem `splitCoin`).
 */
function dropCoin(w: World, mc: MonsterCtrl, x: number, y: number) {
  const coin = rollCoin(mc.def.id) * (mc.elite ? ELITE_COIN_MULT : 1); // tinh anh rơi gấp đôi (`elite.ts`)
  if (coin <= 0) return;
  const weights = new Map<string, number>();
  for (const [sid, wt] of killShares(w, mc.damageBy, x, y, false)) {
    const p = w.state.players.get(sid);
    if (p && !p.dead) weights.set(sid, wt);
  }
  for (const [sid, n] of splitCoin(coin, weights)) changeCoin(w, sid, n);
}

/**
 * Quái đánh người chơi (một ĐÒN). Trả `true` nếu đòn ĐÃ TRÚNG (qua hết các luật bất tử / né: người chết, hồn lìa xác, đang thách đấu, đang né đều trả `false`), để
 * người gọi gắn thêm hiệu ứng đi kèm đòn (độc của `poisoner`) chỉ khi đòn trúng; khiên hộ thể đỡ hết sát thương vẫn tính là TRÚNG.
 * `how`: `melee` (mặc định) thì thông báo gục ghi "đánh trọng thương", `bolt` (đạn của quái tầm xa) ghi "bắn trọng thương".
 */
export function hurtPlayer(
  w: World,
  sid: string,
  p: Player,
  dmg: number,
  from: Pick<Monster, "kind">,
  how: "melee" | "bolt" = "melee",
): boolean {
  const c = w.ctrl.get(sid);
  if (!c || p.dead || c.gmGod || p.fly) return false; // đang ngự kiếm: ngoài tầm đòn
  if (w.ghosts.has(sid)) return false; // rớt mạng, đang chờ nối lại: bất tử
  if (isShielded(w, sid)) return false; // hộ thể sau nối lại / có tin lại / được tha chết do mạng (mục 33): bất tử
  if (w.duels.has(sid)) return false; // đang thách đấu: bất tử trước quái (không để một con hổ đi ngang giết người thật)
  if (c.dodgeUntil !== undefined && w.now < c.dodgeUntil) return false; // đang né (chiêu bộ pháp): đòn trượt, không ngắt đả tọa / hồi phục
  damagePlayer(
    w,
    sid,
    p,
    c,
    tranGuard(w, sid, theCucDmg(w, from.kind, dmg)),
    `Bị ${MONSTER_BY_ID[from.kind].name} ${how === "bolt" ? "bắn" : "đánh"} trọng thương, tạm ngã xuống.`,
  );
  return true;
}

/** Hộ trận (mục 121 B5): giảm đòn của quái, ít nhất còn 1. */
function tranGuard(w: World, sid: string, dmg: number): number {
  const pct = tranPct(w, sid, "ho_tran");
  return pct > 0 ? Math.max(1, Math.round(dmg * (1 - pct / 100))) : dmg;
}

/**
 * Sát thương THEO GIÂY (độc / bỏng / chảy máu, `systems/status.ts`) lên người chơi. Khác `hurtPlayer`: không phải một ĐÒN nên chiêu né (`dodgeUntil`) KHÔNG
 * tránh được; vẫn bất tử khi hồn lìa xác / đang thách đấu; khiên hộ thể vẫn đỡ trước; ngắt đả tọa. **KHÔNG BAO GIỜ GIẾT** (quyết định A 15/11/2026, theo
 * nhận xét của B ở #567): chết thật là mất kiếp, không để một vết thương nhỏ lấy kiếp sau khi người chơi đã sống sót qua đòn chính; khí huyết dừng ở 1,
 * đòn kế tiếp của quái mới là đòn kết liễu. Nên không có đường gục / Hoàng Tuyền / bí cảnh ngã từ đây.
 */
export function hurtPlayerDot(w: World, sid: string, p: Player, dmg: number) {
  const c = w.ctrl.get(sid);
  if (!c || p.dead || c.gmGod || p.fly) return;
  if (w.ghosts.has(sid)) return;
  if (isShielded(w, sid)) return;
  if (w.duels.has(sid)) return;
  damagePlayer(w, sid, p, c, dmg, null);
}

/**
 * Phần CHUNG của mọi sát thương lên người chơi (đòn quái, sát thương theo giây): khiên hộ thể hấp thụ trước, phần còn lại trừ khí huyết, gửi số sát thương, và xử lý gục
 * (bí cảnh -> `dungeonFall`; chết thật -> Hoàng Tuyền; còn lại nằm chờ hồi sinh với thông báo `fallText`). `fallText = null`: sát thương KHÔNG gây chết (khí huyết
 * dừng ở 1, chỉ gửi phần thật sự trừ). Người gọi đã kiểm bất tử / né.
 */
function damagePlayer(
  w: World,
  sid: string,
  p: Player,
  c: PlayerCtrl,
  dmg: number,
  fallText: string | null,
) {
  // Giáp từ trang bị (M7.4, `EquipStats.guard`, điểm %, đã kẹp theo `STAT_CAPS.guard`; ô chưa mở không tính): giảm sát thương nhận TRƯỚC khiên hộ thể, ít nhất 1
  const guard = equipBonus(p, p.realm).guard;
  if (guard > 0) dmg = Math.max(1, Math.round(dmg * (1 - guard / 100)));
  if (c.st && c.st.list.length > 0) {
    // Hộ thể: khiên hấp thụ trước, phần còn lại mới trừ khí huyết (đòn trúng khiên vẫn ngắt đả tọa và hồi phục)
    const a = absorbShield(c.st, dmg, w.now);
    if (a.changed) w.events.status(sid, { list: entriesOf(c.st, w.now) });
    dmg = a.left;
    if (dmg <= 0) {
      p.meditating = false;
      c.lastHitAt = w.now;
      return;
    }
  }
  if (fallText === null) dmg = Math.min(dmg, Math.max(0, p.hp - 1)); // không giết: chừa lại 1 khí huyết (người đang 1 khí huyết thì không mất thêm)
  p.hp = Math.max(0, p.hp - dmg);
  p.meditating = false;
  c.lastHitAt = w.now;
  if (dmg > 0) {
    const msg = { target: sid, amount: dmg, x: p.x, y: p.y - 20, toPlayer: true };
    // Đòn thật: người đứng gần cũng thấy. Sát thương theo giây (`fallText === null`): chỉ chủ (client phát tiếng đánh + giật mình cho mỗi `dmg` trong tầm nhìn)
    if (fallText === null) w.events.dmgTo(sid, msg);
    else w.events.dmg(msg);
  }
  if (fallText === null) return;
  if (p.hp <= 0) {
    // Mạng chập chờn (client im lặng từ 2 giây trước): TỪ CHỐI cho chết, hồi ở điểm an toàn (mục 33; trước bí cảnh vì ở đó gục vẫn mất lượt)
    if (spareFromNetDeath(w, sid, p, c)) return;
    if (kyNgoFall(w, sid, p, c)) return; // trận kỳ ngộ: thua không mất kiếp
    // Trong phòng bí cảnh: gục KHÔNG mất kiếp (bị đẩy ra, mất lượt; quyết định 11/11/2026, systems/dungeon.ts `dungeonFall`)
    if (dungeonFall(w, sid, p, c)) return;
    // Trong ĐẤU TRƯỜNG chặn đường: khi luân hồi bật, gục lúc đang đánh = CHẾT THẬT (mục 53): `arenaFall` trả false để `beginLimbo` chạy ngay sau;
    // nhánh nằm-rồi-đứng-dậy (không mất kiếp) chỉ còn khi luân hồi tắt (bản thử / bench) hoặc gục ngoài lúc đánh
    if (arenaFall(w, sid, p, c)) return;
    // Chết thật = luân hồi (docs/THIET_KE_LUAN_HOI.md): nhân vật của kiếp mất hẳn, linh hồn vào Hoàng Tuyền
    if (w.reincarnate) return beginLimbo(w, sid, p, c);
    // Nhánh hồi sinh (chết không mất kiếp, vd PK thách đấu ở bước 5): nằm tại chỗ RESPAWN_MS rồi hồi sinh ở trấn, không mất gì
    p.dead = true;
    c.deadAt = w.now;
    c.inputs.length = 0;
    w.events.toast(sid, { text: fallText, tone: "bad" });
    for (const m of w.mctrl.values()) if (m.target === sid) m.target = null;
  }
}

/** Trọng thương đủ lâu thì hồi sinh ở Lạc Hà Trấn với đầy khí huyết. */
export function tickRespawn(w: World, p: Player, c: PlayerCtrl) {
  // Gục vì thua thách đấu (không phải chết thật): đứng dậy TẠI CHỖ sau `DUEL_KO_MS`, không về trấn
  if (c.reviveAt !== undefined) {
    if (w.now >= c.reviveAt) reviveInPlace(p, c);
    return;
  }
  if (w.now - c.deadAt < RESPAWN_MS) return;
  const s = safeSpot(w.map);
  p.x = s.x;
  p.y = s.y;
  syncPublicPos(p); // dịch chuyển tức thời: người khác thấy ngay
  p.dead = false;
  p.meditating = false;
  applyStats(p, true, c.mult);
}
