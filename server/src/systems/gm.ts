// Cổng lệnh GM (QUYET_DINH_M3 mục 141): tin `gm` (bảng nút) và `/gm ...` trong chat đều đi qua `gmHandle`.
// Quyền kiểm ở TỪNG lệnh theo ID tài khoản; người không phải GM bị bỏ IM LẶNG như tin lạ. Mọi lệnh chỉ tác động lên chính GM.
// Trước lệnh đổi nhân vật đầu tiên: chụp lại (một ô, không ghi đè), rồi đánh dấu `gmUsed` (xem `gm-guard.ts`).
import {
  expToNext,
  GM_HELP,
  GM_MSG,
  isPeak,
  ITEM_BY_ID,
  LEARNABLE_SKILLS,
  parseGmCommand,
  REALMS,
  type GmCommand,
  type GmResultMsg,
  type GmStateMsg,
} from "@tien-gioi/shared";
import type { PlayerCtrl, World } from "../world";
import { equipmentOf, sanitizeEquipment, setEquipment } from "./equipment";
import { giveItem } from "./inventory";
import { byId } from "./lookup";
import type { GrantResult } from "./look";
import { partyLeave } from "./party";
import { applyStats } from "./progression";
import { refreshQuests } from "./quests";
import { sendSkills } from "./skills";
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
  if (w.runId !== null || w.arena) return reply(w, sid, false, "Ra khỏi bí cảnh / đấu trường đã.");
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
