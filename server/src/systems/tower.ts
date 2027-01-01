// Vô Nhai Uyên (tháp bí cảnh nhiều tầng), phần MÁY CHỦ (T2.2; `docs/THIET_KE_VO_NHAI_UYEN.md` mục 5, 7; hợp đồng `shared/src/tower*.ts`).
//
// Dùng LẠI vòng đời phòng tạm của bí cảnh (`systems/dungeon.ts`: sổ `Hub.runs`, mời, vào, về chỗ vào, gục không mất kiếp) với `Run.dungeonId = TOWER_RUN_ID` và `Run.tower` giữ trạng thái tầng.
// Khác bí cảnh ở: mở bằng NPC trong `TOWER_NPCS` + `towerEnter { npcId, floor }` (mỗi người trong đội phải vào được tầng đó theo `Soul.tower`), phòng KHÔNG có quái ban đầu (mỗi tầng do
// `startFloor` đặt theo `towerFloorOf`), thắng tầng khi hạ đủ MỤC TIÊU của tầng (số quái đúng vai, không phải "trùm bí cảnh"), hạn theo TỪNG tầng, đội trưởng chọn lên tầng kế.
// Quái tháp KHÔNG tu vi / đồ / Linh thạch / nhiệm vụ (`MonsterCtrl.tower`, `combat.ts`): thưởng chỉ đi qua `World.onTowerWin` khi thắng tầng (T2.3: ghi `Soul.tower`, trần ngày, trao thưởng).
//
// Server quyết định mọi thứ: tin của client chỉ là ý định, kiểm lại hết (đứng gần NPC, đội trưởng, cỡ đội, cảnh giới, còn sống, tầng mở được, hồi sau thua, số run tối đa).
import { randomBytes } from "node:crypto";
import {
  DUNGEON_INVITE_MS,
  MAX_DUNGEON_RUNS,
  MONSTER_BY_ID,
  TICK_MS,
  TOWER_DAILY_FLOORS,
  TOWER_FLOORS,
  TOWER_FLOORS_PER_RUN,
  TOWER_LOOT_MS,
  TOWER_MIN_REALM,
  TOWER_NPCS,
  TOWER_PARTY_MAX,
  TOWER_PARTY_MIN,
  TOWER_POOLS,
  TOWER_REWARD,
  TOWER_RUN_ID,
  TOWER_STATE_MS,
  parseTowerEnter,
  rewardEligible,
  stepOf,
  towerCanEnter,
  towerFloorOf,
  towerRewardsLeft,
  type DungeonMemberView,
  type MonsterKind,
  type TowerFloor,
  type TowerStateMsg,
} from "@tien-gioi/shared";
import type { MonsterCtrl, World } from "../world";
import { bossDespawnAdds } from "./boss-state";
import {
  aliveKeys,
  exitRun,
  insideMembers,
  isTowerRun,
  keyOfName,
  memberCheck,
  partyOf,
  runOfWorld,
  runReady,
  type Run,
} from "./dungeon";
import { giveItem } from "./inventory";
import { spawnLoot } from "./loot";
import { nearNpc } from "./near-npc";
import { changeCoin } from "./wallet";
import { placeMonster } from "./monster-place";
import { warmNav } from "./nav";

/** Sau khi tháp kết thúc (thua, hoặc hết giờ nhặt đồ sau tầng cuối), chờ chừng này (ms) cho client hiện kết quả rồi đưa mọi người về chỗ vào. */
export const TOWER_EXIT_DELAY_MS = 3000;
/** Gửi `towerState` mỗi chừng này tick (`TOWER_STATE_MS` / `TICK_MS`). */
const STATE_EVERY_TICKS = Math.max(1, Math.round(TOWER_STATE_MS / TICK_MS));
/** Số vị trí thử tối đa khi rải quái của một tầng (đủ cho `TOWER_MAX_MONSTERS` kể cả khi nhiều ô vướng địa hình). */
const SPOT_TRIES = 600;

const toast = (w: World, sid: string, text: string, tone: "good" | "bad" | "info" = "bad") =>
  w.events.toast(sid, { text, tone });

function toastNull(w: World, sid: string, text: string): null {
  toast(w, sid, text);
  return null;
}

// ---------------------------------------------------------------------------------------------
// Điều kiện mở (hàm thuần, test được không cần World)
// ---------------------------------------------------------------------------------------------

/** Một thành viên đội nhìn từ người kiểm tra mở tháp. */
export interface TowerMemberCheck {
  name: string;
  online: boolean;
  alive: boolean;
  /** `stepOf(realm, tier)` */
  step: number;
  /** Đã nằm trong một run (bí cảnh hoặc tháp) */
  inRun: boolean;
  reconnecting: boolean;
  /** `towerCanEnter(Soul.tower, floor)` với tầng đội chọn */
  canEnterFloor: boolean;
  /** Còn phải chờ bao nhiêu ms (vừa thua một tầng) */
  retryLeftMs: number;
}

export type TowerOpenFail =
  | "not_leader"
  | "party_size"
  | "offline"
  | "dead"
  | "low_realm"
  | "busy"
  | "reconnecting"
  | "floor_locked"
  | "retry_wait"
  | "runs_full"
  | "cooldown";

export type TowerOpenCheck = { ok: true } | { ok: false; reason: TowerOpenFail; who?: string };

/**
 * Mở tháp được không: đội trưởng, cỡ đội `TOWER_PARTY_MIN..MAX`, MỌI thành viên trực tuyến, còn sống, đủ cảnh giới `TOWER_MIN_REALM`, chưa ở trong run nào, không đang rớt mạng,
 * vào được tầng đã chọn (theo chân linh của TỪNG người), không trong hồi sau thua; còn chỗ cho run mới và đội trưởng qua hồi chiêu mở. Thứ tự kiểm cố định (báo lỗi đầu tiên).
 */
export function checkTowerOpen(i: {
  isLeader: boolean;
  members: readonly TowerMemberCheck[];
  runsOpen: number;
  cooldownLeftMs: number;
}): TowerOpenCheck {
  if (!i.isLeader) return { ok: false, reason: "not_leader" };
  if (i.members.length < TOWER_PARTY_MIN || i.members.length > TOWER_PARTY_MAX)
    return { ok: false, reason: "party_size" };
  const minStep = stepOf(TOWER_MIN_REALM, 0);
  for (const m of i.members) {
    if (!m.online) return { ok: false, reason: "offline", who: m.name };
    if (!m.alive) return { ok: false, reason: "dead", who: m.name };
    if (m.inRun) return { ok: false, reason: "busy", who: m.name };
    if (m.reconnecting) return { ok: false, reason: "reconnecting", who: m.name };
    if (m.step < minStep) return { ok: false, reason: "low_realm", who: m.name };
    if (!m.canEnterFloor) return { ok: false, reason: "floor_locked", who: m.name };
    if (m.retryLeftMs > 0) return { ok: false, reason: "retry_wait", who: m.name };
  }
  if (i.runsOpen >= MAX_DUNGEON_RUNS) return { ok: false, reason: "runs_full" };
  if (i.cooldownLeftMs > 0) return { ok: false, reason: "cooldown" };
  return { ok: true };
}

function gmTowerCheck(w: World, me: string, floor: number): TowerOpenCheck {
  if (memberOf(w, me, floor).inRun) return { ok: false, reason: "busy" };
  if (w.hub.runs.size >= MAX_DUNGEON_RUNS) return { ok: false, reason: "runs_full" };
  return { ok: true };
}

/** Câu báo người chơi cho từng lý do không mở được. */
export function towerOpenFailMessage(reason: TowerOpenFail, who?: string): string {
  const name = who ?? "Một đồng đội";
  switch (reason) {
    case "not_leader":
      return "Chỉ đội trưởng mới mở được Vô Nhai Uyên.";
    case "party_size":
      return `Vô Nhai Uyên cần đội từ ${TOWER_PARTY_MIN} tới ${TOWER_PARTY_MAX} người.`;
    case "offline":
      return `${name} không còn trực tuyến.`;
    case "dead":
      return `${name} đang trọng thương.`;
    case "busy":
      return `${name} đang ở trong một bí cảnh hoặc tháp khác.`;
    case "reconnecting":
      return `${name} đang rớt mạng, chờ nối lại.`;
    case "low_realm":
      return `${name} chưa đủ cảnh giới (cần Nguyên Anh).`;
    case "floor_locked":
      return `${name} chưa mở tới tầng này (chỉ được vào tầng cao nhất đã thắng cộng một).`;
    case "retry_wait":
      return `${name} vừa thua một tầng, chờ một lát rồi hãy vào lại.`;
    case "runs_full":
      return "Các bí cảnh đều đang đầy, thử lại sau.";
    case "cooldown":
      return "Đợi một lát rồi hãy mở lại.";
  }
}

function memberOf(w: World, key: string, floor: number): TowerMemberCheck {
  const base = memberCheck(w, key);
  const loc = w.hub.locate(key);
  const c = loc?.w.ctrl.get(loc.sid);
  return {
    ...base,
    canEnterFloor: c !== undefined && towerCanEnter(c.soul.tower, floor),
    retryLeftMs: w.hub.runs.towerRetryLeft(key, w.now),
  };
}

// ---------------------------------------------------------------------------------------------
// Mở tháp
// ---------------------------------------------------------------------------------------------

/**
 * `towerEnter { npcId, floor }`: đội trưởng đứng gần Thủ Môn Vô Nhai chọn tầng. Kiểm LẠI mọi điều kiện (`checkTowerOpen`), lập run `gathering` có `Run.tower`, `Run.entryMapId` = bản đồ của
 * NPC (chỗ vào và chỗ về), rồi nhờ phòng tạo phòng tạm (`w.onDungeonOpen`, y hệt bí cảnh) và mời cả đội. Trả run vừa lập hoặc `null` nếu từ chối (đã báo người chơi bằng toast).
 */
export function openTower(w: World, sid: string, raw: unknown, gm = false): Run | null {
  const msg = parseTowerEnter(raw);
  if (!msg) return null; // tin rác: im lặng (đã tính vào hạn mức tin nhắn)
  // Chỉ NPC trong `TOWER_NPCS` (dữ liệu của E): bảng rỗng thì tháp chưa mở cho ai
  // GM (mục 141): không cần đứng cạnh Thủ Môn, đi một mình, bỏ qua cảnh giới / tầng đã mở
  const near = TOWER_NPCS.includes(msg.npcId)
    ? gm
      ? w.ready(sid)
      : nearNpc(w, sid, msg.npcId)
    : null;
  if (!near) return toastNull(w, sid, "Phải đứng gần Thủ Môn Vô Nhai mới vào được tháp.");
  const me = keyOfName(near.p.name);
  const { keys, isLeader } = gm ? { keys: [me], isLeader: true } : partyOf(w, me);
  const check = gm
    ? gmTowerCheck(w, me, msg.floor)
    : checkTowerOpen({
        isLeader,
        members: keys.map((k) => memberOf(w, k, msg.floor)),
        runsOpen: w.hub.runs.size,
        cooldownLeftMs: w.hub.runs.cooldownLeft(me, w.now),
      });
  if (!check.ok) return toastNull(w, sid, towerOpenFailMessage(check.reason, check.who));

  const members = new Map<string, { key: string; name: string; status: "invited" }>();
  for (const k of keys)
    members.set(k, { key: k, name: w.hub.locate(k)?.p.name ?? k, status: "invited" });
  const run: Run = {
    id: randomBytes(16).toString("hex"),
    dungeonId: TOWER_RUN_ID,
    roomId: null,
    entryMapId: w.map.def.id,
    leader: me,
    members,
    phase: "gathering",
    openedAt: w.now,
    inviteUntil: w.now + DUNGEON_INVITE_MS,
    startedAt: null,
    deadline: w.now + DUNGEON_INVITE_MS,
    exitAt: null,
    endReason: null,
    tower: {
      startFloor: msg.floor,
      floor: msg.floor,
      runFloors: 0,
      phase: "waiting",
      goalRole: "lau_la",
      goalTotal: 0,
      goalLeft: 0,
      damage: new Map(),
      awarded: new Set(),
    },
  };
  w.hub.runs._add(run, w.now);
  w.audit?.("tower.open", { run: run.id, floor: msg.floor, party: keys.length });
  if (w.onDungeonOpen) w.onDungeonOpen(run);
  else runReady(w, run, `test-${run.id.slice(0, 8)}`);
  return run;
}

// ---------------------------------------------------------------------------------------------
// Dựng tầng
// ---------------------------------------------------------------------------------------------

/**
 * `count` vị trí đặt quái quanh tâm hang (`GameMap.lairPx`, vùng được san phẳng; không có hang thì phía bắc khu an toàn), rải THEO ĐƯỜNG XOÁY (góc vàng) cách nhau đủ rộng cho quái to
 * nhất (`radius`), bỏ ô vướng địa hình / trong khu an toàn. TẤT ĐỊNH: không dùng `Math.random` (cùng bản đồ, cùng số lượng cho cùng vị trí). Không đủ chỗ thì trả ít hơn `count`.
 */
export function towerSpots(w: World, count: number, radius: number): { x: number; y: number }[] {
  const lair = w.map.lairPx;
  const cx = lair?.x ?? w.map.townPx.x;
  const cy = lair?.y ?? w.map.townPx.y - 400;
  const spacing = 2 * radius + 14;
  const c = spacing; // hệ số xoáy: khoảng cách giữa hai điểm bất kỳ của đường xoáy luôn >= c (đo: điểm 0 và 1 cách đúng c, các cặp khác xa hơn), bỏ bớt điểm vướng chỉ làm thưa thêm
  const out: { x: number; y: number }[] = [];
  for (let k = 0; k < SPOT_TRIES && out.length < count; k++) {
    const r = c * Math.sqrt(k);
    const a = k * 2.399963229728653;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (x < radius || y < radius || x > w.map.worldW - radius || y > w.map.worldH - radius)
      continue;
    if (w.map.circleBlocked(x, y, radius) || w.map.inSafe(x, y, 160)) continue;
    out.push({ x, y });
  }
  return out;
}

/**
 * Dựng sẵn lưới tìm đường của bản đồ phòng cho các cỡ quái `defs` (mặc định MỌI quái trong `TOWER_POOLS`): làm ở `onCreate` của phòng tháp để lần đuổi đầu tiên không tốn vài chục ms ngay trong
 * tick (ngân sách 10 ms), như `warmMonsterNav` của phòng thường.
 */
export function warmTowerNav(w: World, defs: readonly MonsterKind[] = towerMonsterKinds()) {
  warmNav(
    w.map,
    defs.map((d) => d.radius * 0.8),
    defs.filter((d) => d.boss).map((d) => d.radius * 0.8),
  );
}

/** Mọi loài quái xuất hiện trong bảng quái của tháp (không trùng). */
function towerMonsterKinds(): MonsterKind[] {
  const ids = new Set<string>();
  for (const band of Object.values(TOWER_POOLS))
    for (const el of Object.values(band))
      for (const role of Object.values(el)) for (const id of role) ids.add(id);
  return [...ids].map((id) => MONSTER_BY_ID[id]).filter((d) => d !== undefined);
}

/** Xoá mọi quái của tầng cũ còn sót (tầng vừa thắng có thể còn lâu la / tinh anh ngoài mục tiêu) cùng quái con của trùm tầng. */
function clearFloorMonsters(w: World) {
  for (const [id, mc] of [...w.mctrl]) {
    if (mc.tower === undefined) continue;
    if (mc.boss) bossDespawnAdds(w, mc.boss);
    w.state.monsters.delete(id);
    w.mctrl.delete(id);
  }
}

/**
 * Bắt đầu tầng `n` của run: xoá quái cũ, đặt quái theo `towerFloorOf(n)` (mỗi con gắn `MonsterCtrl.tower` = vai), đặt mục tiêu và hạn của tầng, báo thành viên. Trả `false` (và đưa run về
 * trạng thái thua) khi tầng không dựng được (bảng quái hỏng) hoặc không đặt nổi quái mục tiêu nào.
 */
export function startFloor(w: World, run: Run, n: number): boolean {
  const st = run.tower;
  if (!st) return false;
  const f: TowerFloor | undefined = towerFloorOf(n);
  clearFloorMonsters(w);
  if (!f) {
    finishTower(w, run, "lost", "all_dead");
    return false;
  }
  const defs = f.spawns.map((s) => MONSTER_BY_ID[s.id]).filter((d) => d !== undefined);
  warmTowerNav(w, defs); // lưới tìm đường dựng một lần mỗi bản đồ / cỡ quái: đã làm ấm ở lúc tạo phòng, đây chỉ là chốt chặn
  let maxR = 0;
  for (const d of defs) maxR = Math.max(maxR, d.radius);
  const spots = towerSpots(w, f.total, maxR || 24);
  let at = 0;
  let goalTotal = 0;
  for (const s of f.spawns) {
    const def = MONSTER_BY_ID[s.id];
    if (!def) continue;
    for (let i = 0; i < s.count && at < spots.length; i++, at++) {
      const id = placeMonster(w, def, spots[at].x, spots[at].y);
      const mc = w.mctrl.get(id);
      if (mc) mc.tower = s.role;
      if (s.role === f.kind) goalTotal++;
    }
  }
  if (goalTotal === 0) {
    clearFloorMonsters(w);
    finishTower(w, run, "lost", "all_dead");
    return false;
  }
  st.floor = n;
  st.runFloors++;
  st.phase = "fighting";
  st.goalRole = f.kind;
  st.goalTotal = goalTotal;
  st.goalLeft = goalTotal;
  st.damage = new Map();
  st.awarded = new Set();
  run.phase = "running";
  run.startedAt ??= w.now;
  run.deadline = w.now + f.timeMs;
  w.audit?.("tower.floor", { run: run.id, floor: n, monsters: at });
  for (const m of insideMembers(w, run))
    toast(
      w,
      m.sid,
      `Tầng ${n}: ${f.name}. Hạ ${goalTotal} ${roleWord(f.kind)} để qua tầng.`,
      "info",
    );
  sendTowerState(w, run);
  return true;
}

function roleWord(role: TowerFloor["kind"]): string {
  return role === "trum" ? "trùm đoạn" : role === "tinh_anh" ? "tinh anh" : "lâu la";
}

/** Người đầu tiên vào phòng tháp (`onJoin`, sau `memberJoined`): tầng đầu chưa sinh thì sinh; không thì chỉ gửi trạng thái cho người mới. */
export function towerMemberJoined(w: World, run: Run) {
  const st = run.tower;
  if (!st) return;
  if (st.phase === "waiting") startFloor(w, run, st.startFloor);
  else sendTowerState(w, run);
}

// ---------------------------------------------------------------------------------------------
// Đánh, thắng, lên tầng, thua
// ---------------------------------------------------------------------------------------------

/**
 * Một quái của tháp vừa chết (gọi từ `killMonster` SAU khi quái đã xoá khỏi state, như `bossKilled`): cộng sát thương mỗi người đã gây cho quái này vào sổ tầng (điều kiện được thưởng), nếu là vai
 * MỤC TIÊU thì giảm mục tiêu còn lại; hết mục tiêu là THẮNG tầng. Không phải tầng đang đánh (đã thắng / thua / run biến mất) thì bỏ qua.
 */
export function towerKilled(w: World, mc: MonsterCtrl) {
  const run = runOfWorld(w);
  const st = run?.tower;
  if (!run || !st || st.phase !== "fighting" || run.exitAt !== null || mc.tower === undefined)
    return;
  for (const [sid, d] of mc.damageBy) st.damage.set(sid, (st.damage.get(sid) ?? 0) + d);
  if (mc.tower !== st.goalRole) return;
  st.goalLeft = Math.max(0, st.goalLeft - 1);
  if (st.goalLeft === 0) clearFloor(w, run);
}

/**
 * Thắng tầng: giai đoạn `cleared`, mở `TOWER_LOOT_MS` để nhặt đồ rồi đội trưởng chọn lên tầng kế (`towerNext`) hoặc hết giờ thì kết thúc. Mỗi người đang ở trong phòng, còn sống và đã gây sát
 * thương cho quái của tầng (`rewardEligible`) được gọi `World.onTowerWin` MỘT lần (T2.3 ghi sổ + thưởng); người gục / chưa ra đòn thì không.
 */
function clearFloor(w: World, run: Run) {
  const st = run.tower;
  if (!st || st.phase !== "fighting") return;
  st.phase = "cleared";
  run.deadline = w.now + TOWER_LOOT_MS;
  const eligible: string[] = [];
  for (const m of insideMembers(w, run)) {
    if (rewardEligible({ alive: !m.dead, present: true, damage: st.damage.get(m.sid) ?? 0 }))
      eligible.push(m.sid);
  }
  clearFloorMonsters(w); // thắng = yên: quái ngoài mục tiêu còn sót biến mất, không đánh người đang nhặt đồ (góp ý của B ở #2070; sát thương đã cộng ở `towerKilled`)
  w.audit?.("tower.clear", { run: run.id, floor: st.floor, eligible: eligible.length });
  for (const sid of eligible) w.onTowerWin?.(sid, st.floor);
  sendTowerState(w, run);
}

/**
 * Người có quyền `towerNext` lúc này: ĐỘI TRƯỞNG lúc mở (`run.leader`) nếu còn ở trong phòng và còn sống; đội trưởng gục / rời thì quyền chuyển cho thành viên còn trong phòng và còn sống
 * vào đầu danh sách đội (thứ tự lúc mở; góp ý của B ở #2070: đội trưởng thường là người mời nên hay gục đầu tiên, cả đội không được mất quyền lên tầng). Không còn ai thì `undefined`.
 */
export function towerLeaderKey(w: World, run: Run): string | undefined {
  const alive = aliveKeys(w);
  const inside = new Set(insideMembers(w, run).map((m) => m.key));
  for (const k of [run.leader, ...run.members.keys()]) if (inside.has(k) && alive.has(k)) return k;
  return undefined;
}

/**
 * `towerNext`: ĐỘI TRƯỞNG lên tầng kế sau khi thắng tầng (trong giờ nhặt đồ). Từ chối khi chưa thắng, hết giờ, đã đủ `TOWER_FLOORS_PER_RUN` tầng của lần mở này hoặc đã tới tầng cuối. Người
 * chưa mở tới tầng kế (chưa từng thắng tầng liền trước) vẫn đi cùng nhưng KHÔNG ghi tiến độ / thưởng (`towerRecordWin` từ chối nhảy tầng, T2.3).
 */
export function towerNext(w: World, sid: string) {
  const run = runOfWorld(w);
  const r = w.ready(sid);
  const st = run?.tower;
  if (!run || !st || !r) return;
  if (keyOfName(r.p.name) !== towerLeaderKey(w, run))
    return void toast(w, sid, "Chỉ đội trưởng mới chọn lên tầng kế.");
  if (st.phase !== "cleared" || run.exitAt !== null || w.now >= run.deadline) return;
  if (st.floor >= TOWER_FLOORS)
    return void toast(w, sid, "Đã tới tầng cuối của Vô Nhai Uyên.", "info");
  if (st.runFloors >= TOWER_FLOORS_PER_RUN)
    return void toast(
      w,
      sid,
      `Một lần mở chỉ đi tối đa ${TOWER_FLOORS_PER_RUN} tầng, hãy ra rồi vào lại.`,
      "info",
    );
  startFloor(w, run, st.floor + 1);
}

/**
 * Kết thúc run tháp: `lost` (hết hạn tầng, mọi người gục / rời) hoặc `won` (hết giờ nhặt đồ sau một tầng đã thắng). Đổi pha, hẹn `exitAt` đưa mọi người còn trong phòng về chỗ vào; thua thì
 * mọi thành viên (kể cả người đã gục) vào hồi `TOWER_RETRY_MS`. Idempotent.
 */
export function finishTower(
  w: World,
  run: Run,
  result: "won" | "lost",
  reason: "timeout" | "all_dead" | "all_left" | "cleared",
) {
  if (run.exitAt !== null || w.hub.runs.get(run.id) !== run) return;
  const st = run.tower;
  run.phase = result;
  run.endReason = result === "won" ? null : (reason as "timeout" | "all_dead" | "all_left");
  run.exitAt = w.now + TOWER_EXIT_DELAY_MS;
  if (st && result === "lost") st.phase = "failed";
  if (result === "lost") {
    for (const m of run.members.values())
      if (m.status === "inside" || m.status === "left") w.hub.runs.setTowerRetry(m.key, w.now);
  }
  w.audit?.("tower.end", { run: run.id, result, reason, floor: st?.floor ?? 0 });
  sendTowerState(w, run);
}

// ---------------------------------------------------------------------------------------------
// Nhịp mỗi tick và trạng thái cho HUD
// ---------------------------------------------------------------------------------------------

/**
 * Mỗi tick của phòng tháp (`tick.ts`): hạn của tầng, điều kiện thua (hết giờ; không ai còn đứng và không ai chờ vào), hết giờ nhặt đồ sau tầng đã thắng, đưa người về khi tới `exitAt`,
 * `towerState` mỗi `TOWER_STATE_MS`. Phòng thường và run bí cảnh thì thoát ngay. (Người gục vẫn được đưa ra bởi `tickFallen` của `tickDungeonRun`, chạy cả với run tháp.)
 */
export function tickTowerRun(w: World) {
  if (w.runId === null) return;
  const run = runOfWorld(w);
  const st = run?.tower;
  if (!run || !st || !isTowerRun(run)) return;
  if (run.exitAt !== null) {
    if (w.now >= run.exitAt) exitRun(w, run);
    else if (w.tick % STATE_EVERY_TICKS === 0) sendTowerState(w, run);
    return;
  }
  if (run.phase === "running") {
    const alive = aliveKeys(w);
    const inside = insideMembers(w, run);
    const standing = inside.some((m) => alive.has(m.key));
    const pending = [...run.members.values()].some(
      (m) => m.status === "invited" && w.now < run.inviteUntil,
    );
    if (st.phase === "fighting") {
      if (w.now >= run.deadline) return finishTower(w, run, "lost", "timeout");
      if (!standing && !pending) {
        const fell = [...run.members.values()].some((m) => m.fell);
        return finishTower(w, run, "lost", inside.length > 0 || fell ? "all_dead" : "all_left");
      }
    } else if (st.phase === "cleared") {
      // Hết giờ nhặt đồ, hoặc không còn ai trong phòng: kết thúc êm (đã thắng tầng nên không phải thua)
      if (w.now >= run.deadline || (inside.length === 0 && !pending))
        return finishTower(w, run, "won", "cleared");
    }
  }
  if (w.tick % STATE_EVERY_TICKS === 0) sendTowerState(w, run);
}

function deadlineIn(w: World, run: Run): number {
  return Math.max(0, Math.round((run.exitAt ?? run.deadline) - w.now));
}

/** Trạng thái tháp cho MỘT người nhận (`best`, `rewarded`, `canNext` là phần riêng của họ). `undefined` nếu run chưa sinh tầng. */
function stateFor(w: World, run: Run, sid: string, key: string): TowerStateMsg | undefined {
  const st = run.tower;
  const f = st ? towerFloorOf(st.floor) : undefined;
  const c = w.ctrl.get(sid);
  if (!st || st.phase === "waiting" || !f || !c) return undefined;
  const alive = aliveKeys(w);
  const members: DungeonMemberView[] = [];
  for (const m of run.members.values()) {
    if (m.status !== "inside" && m.status !== "left") continue; // chưa vào / từ chối: chưa phải người của phòng
    members.push({ name: m.name, alive: m.status === "inside" && alive.has(m.key) });
  }
  return {
    floor: st.floor,
    name: f.name,
    element: f.element,
    kind: f.kind,
    phase: st.phase,
    goalRole: st.goalRole,
    goalLeft: st.goalLeft,
    goalTotal: st.goalTotal,
    deadlineInMs: deadlineIn(w, run),
    runFloors: st.runFloors,
    best: c.soul.tower?.best ?? 0,
    rewarded: st.awarded.has(sid),
    rewardsLeft: towerRewardsLeft(c.soul.tower, w.now),
    canNext:
      key === towerLeaderKey(w, run) &&
      st.phase === "cleared" &&
      run.exitAt === null &&
      st.runFloors < TOWER_FLOORS_PER_RUN &&
      st.floor < TOWER_FLOORS,
    members,
  };
}

/** Gửi `towerState` cho mọi thành viên đang ở trong phòng (HUD). */
export function sendTowerState(w: World, run: Run) {
  for (const m of insideMembers(w, run)) {
    const msg = stateFor(w, run, m.sid, m.key);
    if (msg) w.events.towerState(m.sid, msg);
  }
}

// ---------------------------------------------------------------------------------------------
// Thưởng tầng (T2.3)
// ---------------------------------------------------------------------------------------------

/**
 * Trao thưởng tầng `floor` cho MỘT người (gọi SAU khi `Soul.tower` đã ghi sổ xong, xem `WorldRoom.towerWin`: ghi sổ TRƯỚC, trao SAU, nên sập giữa chừng chỉ có thể MẤT thưởng, không bao giờ nhân đôi):
 * Linh thạch cố định + từng món theo xác suất (tung riêng cho người này) từ `TOWER_REWARD[dải][loại tầng]`. Túi không đủ chỗ thì phần thừa rơi dưới chân, chủ là người đó. (`giveItem` đã tự làm mới tiến độ nhiệm vụ thu thập qua `sendInv`.) Đánh dấu `Run.tower.awarded`
 * (cờ `rewarded` của `towerState`) và báo toast + HUD. Trả phần đã trao, hoặc `undefined` nếu tầng không có định nghĩa / người không còn trong phòng.
 */
export function payTowerFloorReward(
  w: World,
  sid: string,
  floor: number,
): { coin: number; items: { itemId: string; qty: number }[] } | undefined {
  const f = towerFloorOf(floor);
  const p = w.state.players.get(sid);
  if (!f || !p) return undefined;
  const reward = TOWER_REWARD[f.band][f.kind];
  const coin = Math.max(0, changeCoin(w, sid, reward.coin));
  const items: { itemId: string; qty: number }[] = [];
  for (const r of reward.items) {
    if (!(r.chance >= 1) && !(Math.random() < r.chance)) continue;
    const left = giveItem(w, sid, r.itemId, r.qty);
    if (left > 0) spawnLoot(w, r.itemId, left, p.x, p.y, sid);
    items.push({ itemId: r.itemId, qty: r.qty });
  }
  const run = runOfWorld(w);
  if (run?.tower && run.tower.floor === floor) run.tower.awarded.add(sid);
  w.audit?.("tower.reward", { name: p.name, floor, coin, items: items.length });
  toast(
    w,
    sid,
    `Thưởng tầng ${floor}: +${coin} Linh thạch${items.length > 0 ? ` và ${items.length} vật phẩm` : ""}.`,
    "good",
  );
  if (run) sendTowerState(w, run);
  return { coin, items };
}

/** Nhảy tầng (người đi cùng chưa mở tới tầng này, `towerRecordWin` từ chối): KHÔNG ghi tiến độ, không thưởng, nhưng báo rõ lý do thay vì im lặng. */
export function towerNotOpen(w: World, sid: string, floor: number): void {
  toast(w, sid, `Tầng ${floor} chưa mở cho ngươi: không ghi tiến độ, không thưởng.`, "info");
}

/** Thắng tầng nhưng KHÔNG được thưởng vì hết lượt ngày (`TOWER_DAILY_FLOORS`): báo rõ lý do (tiến độ vẫn ghi). */
export function towerNoReward(w: World, sid: string, floor: number): void {
  toast(
    w,
    sid,
    `Tầng ${floor} đã thắng, nhưng hôm nay đã đủ ${TOWER_DAILY_FLOORS} tầng tính thưởng.`,
    "info",
  );
}
