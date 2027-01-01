// Cổng lệnh GM (QUYET_DINH_M3 mục 141): tin `gm` (bảng nút) và `/gm ...` trong chat đều đi qua `gmHandle`.
// Quyền kiểm ở TỪNG lệnh theo ID tài khoản; người không phải GM bị bỏ IM LẶNG như tin lạ. Mọi lệnh chỉ tác động lên chính GM.
// Trước lệnh đổi nhân vật đầu tiên: chụp lại (một ô, không ghi đè), rồi đánh dấu `gmUsed` (xem `gm-guard.ts`).
import {
  expToNext,
  getMap,
  DEFAULT_MAP_ID,
  GM_HELP,
  GM_MSG,
  isPeak,
  ITEM_BY_ID,
  LEARNABLE_SKILLS,
  MAPS,
  MONSTER_BY_ID,
  NPC_BY_ID,
  parseGmCommand,
  QUEST_BY_ID,
  questDefAny,
  REALMS,
  type GameMap,
  type GmPlace,
  type GmCommand,
  type GmResultMsg,
  type GmStateMsg,
  type MonsterKind,
} from "@tien-gioi/shared";
import type { PlayerCtrl, World } from "../world";
import { forceAmbush } from "./ambush";
import { openDungeon } from "./dungeon";
import { equipmentOf, sanitizeEquipment, setEquipment } from "./equipment";
import { giveItem } from "./inventory";
import { forceKyNgo } from "./ky-ngo";
import { byId } from "./lookup";
import { placeMonster } from "./monster-place";
import type { GrantResult } from "./look";
import { safeSpot, syncPublicPos } from "./movement";
import { partyLeave } from "./party";
import { applyStats } from "./progression";
import { refreshQuests, sendQuests } from "./quests";
import { sendSkills } from "./skills";
import { openTower } from "./tower";
import { changeCoin } from "./wallet";

/** Phần phòng cung cấp cho cổng GM (`WorldRoom`); `World.gm` = `null` là tắt. */
export interface GmRuntime {
  /** ID tài khoản GM (`GM_ACCOUNTS`) */
  accounts: ReadonlySet<string>;
  send(sid: string, type: string, msg: GmStateMsg | GmResultMsg): void;
  /** Chụp hồ sơ + chân linh vào hồ sơ rồi lưu; đã có bản chụp thì giữ nguyên. `false` = không lưu được */
  snapshot(sid: string): Promise<boolean>;
  /** Ghi lại bản chụp và cho client vào lại. `false` = không có bản chụp hoặc không ghi được */
  restore(sid: string): Promise<boolean>;
  /** Cấp ngoại trang vào kho của chân linh GM (qua cổng cấp duy nhất) */
  grantCosmetic(sid: string, id: string): Promise<GrantResult>;
  /** Lưu với chỗ mới ở bản đồ khác rồi cho client vào lại (như qua cổng). `false` = không đi được */
  travel(sid: string, to: { mapId: string; x: number; y: number }): Promise<boolean>;
}

export function isGmAccount(w: World, c: PlayerCtrl | undefined): boolean {
  const id = c?.identity.accountId;
  return id !== undefined && w.gm?.accounts.has(id) === true;
}

function reply(w: World, sid: string, ok: boolean, text: string) {
  w.gm!.send(sid, GM_MSG.result, { ok, text });
}

export function sendGmState(w: World, sid: string): void {
  const c = w.ctrl.get(sid);
  if (!c || !isGmAccount(w, c)) return;
  w.gm!.send(sid, GM_MSG.state, {
    god: c.gmGod === true,
    snapshot: c.save.gmSnapshot !== undefined,
  });
}

export async function gmHandle(w: World, sid: string, raw: unknown): Promise<void> {
  const c = w.ctrl.get(sid);
  if (!c || !isGmAccount(w, c)) return;
  const cmd = parseGmCommand(raw);
  if (!cmd) return reply(w, sid, false, `Sai cú pháp. ${GM_HELP.join(" · ")}`);
  const r = w.ready(sid);
  w.audit?.("gm.cmd", { name: r?.p.name, op: cmd.op });
  if (!r || c.travelling || w.ghosts.has(sid))
    return reply(w, sid, false, "Lúc này chưa dùng được lệnh GM.");
  // Bí cảnh / đấu trường là phòng tạm: hồ sơ trong đó không phản ánh chỗ đứng thật
  // Trong đó chỉ bật bất tử / hồi đầy được, và chỉ khi đã có bản chụp từ trước (không chụp ở chỗ đứng tạm)
  const inside = (cmd.op === "god" || cmd.op === "heal") && c.save.gmSnapshot !== undefined;
  if ((w.runId !== null || w.arena) && !inside)
    return reply(w, sid, false, "Ra khỏi bí cảnh / đấu trường đã.");
  if (c.gmBusy) return reply(w, sid, false, "Lệnh trước chưa xong.");
  c.gmBusy = true;
  try {
    await run(w, sid, c, cmd);
  } finally {
    c.gmBusy = false;
  }
}

async function run(w: World, sid: string, c: PlayerCtrl, cmd: GmCommand) {
  const gm = w.gm!;
  switch (cmd.op) {
    case "snapshot": {
      if (c.save.gmSnapshot)
        return reply(w, sid, false, "Đã có bản chụp; trả về (/gm restore) rồi mới chụp lại.");
      const ok = await gm.snapshot(sid);
      reply(w, sid, ok, ok ? "Đã chụp nhân vật." : "Không lưu được bản chụp.");
      return sendGmState(w, sid);
    }
    case "restore": {
      const ok = await gm.restore(sid);
      if (!ok) reply(w, sid, false, "Không có bản chụp hoặc không ghi được.");
      return;
    }
    case "realm": {
      if (!(await prepare(w, sid, c))) return;
      const r = w.ready(sid);
      if (!r) return;
      const { p } = r;
      p.realm = cmd.realm;
      p.tier = cmd.tier;
      // Đỉnh tiên đồ không có bậc kế: tu vi kẹp như bậc thường để không phình vô hạn
      const max = expToNext(cmd.realm, cmd.tier);
      p.exp = Math.min(cmd.exp ?? 0, isPeak(cmd.realm, cmd.tier) ? max || 0 : max);
      setEquipment(p, sanitizeEquipment(equipmentOf(p), p.realm)); // hạ cảnh giới: ô chưa mở bị bỏ (trả bản chụp thì có lại)
      applyStats(p, true, c.mult);
      refreshQuests(w, sid);
      return reply(w, sid, true, `Đã đặt ${REALMS[p.realm]!.name} tầng ${p.tier + 1}.`);
    }
    case "coin": {
      if (!(await prepare(w, sid, c))) return;
      const got = changeCoin(w, sid, cmd.amount);
      return reply(w, sid, true, `Đã cộng ${got} Linh thạch.`);
    }
    case "give": {
      const def = byId(ITEM_BY_ID, cmd.itemId);
      if (!def) return reply(w, sid, false, `Không có vật phẩm "${cmd.itemId}".`);
      if (!(await prepare(w, sid, c))) return;
      const left = giveItem(w, sid, def.id, cmd.qty);
      return left < cmd.qty
        ? reply(w, sid, true, `Đã nhận ${cmd.qty - left} ${def.name}${left ? ", túi đầy" : ""}.`)
        : reply(w, sid, false, "Túi đồ đã đầy.");
    }
    case "skills": {
      if (!(await prepare(w, sid, c))) return;
      const learned = { ...c.skills.learned };
      for (const s of LEARNABLE_SKILLS) learned[s.id] ??= 1;
      c.skills = { ...c.skills, learned };
      sendSkills(w, sid);
      return reply(w, sid, true, "Đã học mọi chiêu (gắn ô như thường).");
    }
    case "cosmetic": {
      if (!(await prepare(w, sid, c))) return;
      const res = await gm.grantCosmetic(sid, cmd.id);
      return res === "added"
        ? reply(w, sid, true, "Đã nhận ngoại trang.")
        : reply(w, sid, false, res === "owned" ? "Đã có món này." : "Không cấp được món này.");
    }
    case "god": {
      if (!(await prepare(w, sid, c))) return;
      c.gmGod = cmd.on;
      reply(w, sid, true, cmd.on ? "Bật bất tử." : "Tắt bất tử.");
      return sendGmState(w, sid);
    }
    case "goto": {
      // Chỉ bản đồ thường; vùng ẩn có chỗ về ghi riêng nên không nhảy thẳng ra khỏi đó
      const map = MAPS.some((m) => m.id === cmd.mapId) ? getMap(cmd.mapId) : undefined;
      if (!map) return reply(w, sid, false, `Không tới được bản đồ "${cmd.mapId}".`);
      if (w.map.def.kind === "hidden") return reply(w, sid, false, "Ra khỏi vùng ẩn đã.");
      if (w.duels.has(sid)) return reply(w, sid, false, "Đang thách đấu.");
      const to = placeOf(w, map, cmd.at);
      if (!to) return reply(w, sid, false, "Không tìm thấy chỗ đó (trùm có thể chưa xuất hiện).");
      if (!(await prepare(w, sid, c))) return;
      const r = w.ready(sid);
      if (!r) return;
      if (map.def.id === w.map.def.id) {
        r.p.x = to.x;
        r.p.y = to.y;
        r.p.meditating = false;
        c.inputs.length = 0;
        syncPublicPos(r.p);
      } else if (!(await gm.travel(sid, { mapId: map.def.id, ...to }))) return;
      return reply(w, sid, true, `Đã tới ${map.def.name}.`);
    }
    case "questStep": {
      if (c.quests.active.length === 0) return reply(w, sid, false, "Không có nhiệm vụ đang làm.");
      if (!(await prepare(w, sid, c))) return;
      for (const a of c.quests.active) finishStep(w, sid, c, a);
      refreshQuests(w, sid);
      sendQuests(w, sid);
      return reply(w, sid, true, "Đã xong bước hiện tại của các nhiệm vụ đang làm.");
    }
    case "questJump": {
      const def = byId(QUEST_BY_ID, cmd.questId);
      if (!def) return reply(w, sid, false, `Không có nhiệm vụ "${cmd.questId}".`);
      if (!(await prepare(w, sid, c))) return;
      c.quests.done = c.quests.done.filter((id) => id !== def.id);
      delete c.quests.daily[def.id];
      c.quests.active = c.quests.active.filter((a) => a.id !== def.id);
      c.quests.active.push({ id: def.id, step: 0, count: 0 });
      refreshQuests(w, sid);
      sendQuests(w, sid);
      return reply(w, sid, true, `Đã nhận "${def.title}" từ bước đầu.`);
    }
    case "kyngo":
    case "ambush": {
      // Đánh dấu trước khi mở: phần thưởng / hậu quả của sự kiện đều thuộc lần thử GM
      if (!(await prepare(w, sid, c))) return;
      const why = cmd.op === "kyngo" ? forceKyNgo(w, sid, cmd.eventId) : forceAmbush(w, sid);
      return reply(w, sid, why === null, why ?? "Đã mở.");
    }
    case "spawn": {
      const def = byId(MONSTER_BY_ID, cmd.monsterId);
      if (!def) return reply(w, sid, false, `Không có quái "${cmd.monsterId}".`);
      const at = w.state.players.get(sid);
      if (!at || at.dead) return reply(w, sid, false, "Đang gục, chưa gọi quái được.");
      if (w.map.inSafe(at.x, at.y, 20)) return reply(w, sid, false, "Ra khỏi khu an toàn đã.");
      let live = 0;
      for (const m of w.mctrl.values()) if (m.gmUntil !== undefined && m.only === sid) live++;
      if (live + cmd.count > GM_SPAWN_LIVE_MAX)
        return reply(w, sid, false, `Đang có ${live} con, chờ chúng tan bớt.`);
      if (!(await prepare(w, sid, c))) return;
      const r = w.ready(sid);
      if (!r) return;
      let placed = 0;
      for (let i = 0; i < cmd.count; i++) {
        if (spawnBeside(w, sid, def, r.p, i)) placed++;
      }
      return placed
        ? reply(w, sid, true, `Đã gọi ${placed} ${def.name}.`)
        : reply(w, sid, false, "Quanh đây không còn chỗ trống.");
    }
    case "dungeon":
    case "tower": {
      if (w.map.def.kind === "hidden") return reply(w, sid, false, "Ra khỏi vùng ẩn đã.");
      if (!(await prepare(w, sid, c))) return;
      const run =
        cmd.op === "dungeon"
          ? openDungeon(w, sid, { dungeonId: cmd.id }, true)
          : openTower(w, sid, { npcId: cmd.npcId, floor: cmd.floor }, true);
      return reply(w, sid, run !== null, run ? "Đã mở, nhận lời mời để vào." : "Không mở được.");
    }
    case "heal": {
      if (!(await prepare(w, sid, c))) return;
      const r = w.ready(sid);
      if (!r) return;
      r.p.hp = r.p.maxHp;
      r.p.mp = r.p.maxMp;
      c.skillCd.fill(0);
      c.itemCd.clear();
      return reply(w, sid, true, "Đã hồi đầy và xoá hồi chiêu.");
    }
    default:
      return reply(w, sid, false, "Lệnh này chưa làm.");
  }
}

/** Hoàn tất bước hiện tại; bước thu thập thì cấp đủ vật phẩm để trả được nhiệm vụ. */
function finishStep(
  w: World,
  sid: string,
  c: PlayerCtrl,
  prog: PlayerCtrl["quests"]["active"][number],
) {
  const def = questDefAny(prog.id);
  const step = def?.steps[prog.step];
  if (!step) return;
  const at = prog.step;
  if (step.kind === "collect") {
    const have = c.inv.reduce((n, s) => n + (s?.itemId === step.itemId ? s.qty : 0), 0);
    if (have < step.count) giveItem(w, sid, step.itemId, step.count - have);
  }
  if (prog.step !== at) return; // cấp đồ đã tự đẩy bước
  prog.step += 1;
  prog.count = 0;
}

/** Số quái GM gọi còn sống cùng lúc, và tuổi thọ của mỗi con. */
export const GM_SPAWN_LIVE_MAX = 15;
export const GM_SPAWN_TTL_MS = 5 * 60_000;

/** Dựng một con quái riêng của GM `sid` ở chỗ trống cạnh `at`; `i` để các con không chồng nhau. */
function spawnBeside(
  w: World,
  sid: string,
  def: MonsterKind,
  at: { x: number; y: number },
  i: number,
): boolean {
  const dist = def.radius + 96;
  for (let t = 0; t < 8; t++) {
    const a = ((i + t) * Math.PI) / 4;
    const x = at.x + Math.cos(a) * dist;
    const y = at.y + Math.sin(a) * dist;
    if (w.map.circleBlocked(x, y, def.radius) || w.map.inSafe(x, y, def.radius + 8)) continue;
    const id = placeMonster(w, def, x, y);
    const mc = w.mctrl.get(id)!;
    mc.only = sid;
    mc.gmUntil = w.now + GM_SPAWN_TTL_MS;
    return true;
  }
  return false;
}

/** Đứng cách trùm bấy nhiêu px (không đè lên trùm). */
const BOSS_STAND_OFF = 160;

/** Đổi điểm đến của lệnh `goto` thành toạ độ đứng được trong `map`; `undefined` = không có chỗ đó. */
function placeOf(w: World, map: GameMap, at: GmPlace | undefined) {
  const spot = (x?: number, y?: number) => {
    const s = safeSpot(map, x, y);
    return { x: s.x, y: s.y };
  };
  if (!at) return spot(map.townPx.x, map.townPx.y);
  if (at.kind === "point") return spot(Math.min(at.x, map.worldW), Math.min(at.y, map.worldH));
  if (at.kind === "portal") {
    const portal = map.portal(at.id);
    return portal && spot(portal.spawn.x, portal.spawn.y);
  }
  if (at.kind === "npc") {
    const npc = byId(NPC_BY_ID, at.id);
    return npc && (npc.mapId ?? DEFAULT_MAP_ID) === map.def.id ? spot(npc.x, npc.y) : undefined;
  }
  // Trùm đang sống ở phòng của bản đồ đích; không thấy thì hang trùm cố định (nếu có)
  const room =
    map.def.id === w.map.def.id ? w : [...w.hub.worlds].find((o) => o.map.def.id === map.def.id);
  for (const m of room?.state.monsters.values() ?? [])
    if (m.kind === at.id && m.hp > 0) return spot(m.x + BOSS_STAND_OFF, m.y);
  return map.lairPx && spot(map.lairPx.x, map.lairPx.y);
}

/** Trước lệnh đổi nhân vật: tự chụp (nếu chưa có), đánh dấu đã dùng GM, rời đội. Không chụp được thì KHÔNG làm lệnh. */
async function prepare(w: World, sid: string, c: PlayerCtrl): Promise<boolean> {
  if (!c.save.gmSnapshot && !(await w.gm!.snapshot(sid))) {
    reply(w, sid, false, "Không lưu được bản chụp nên không làm lệnh.");
    return false;
  }
  if (w.ctrl.get(sid) !== c) return false; // rời phòng trong lúc lưu
  if (c.save.gmUsed !== true) {
    c.save = { ...c.save, gmUsed: true };
    const p = w.state.players.get(sid);
    if (p && w.parties.partyIdOf(p.name.toLowerCase()) !== undefined) partyLeave(w, sid);
    sendGmState(w, sid);
  }
  return true;
}
