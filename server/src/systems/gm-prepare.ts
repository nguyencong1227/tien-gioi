// Chụp và đánh dấu nhân vật GM trước khi đổi nó (mục 141), dùng chung cho lệnh `/gm` và tính năng mở bằng cờ `gm` (mục 145).
import { GM_MSG } from "@tien-gioi/shared";
import type { PlayerCtrl, World } from "../world";
import { isGmAccount } from "./gm-guard";
import { gmHooks } from "./gm-hooks";

export function sendGmState(w: World, sid: string): void {
  const c = w.ctrl.get(sid);
  if (!c || !isGmAccount(w, c)) return;
  w.gm!.send(sid, GM_MSG.state, {
    god: c.gmGod === true,
    snapshot: c.save.gmSnapshot !== undefined,
  });
}

/** Trước lệnh đổi nhân vật: tự chụp (nếu chưa có), đánh dấu đã dùng GM, rời đội. Không chụp được thì KHÔNG làm lệnh. */
export async function prepare(w: World, sid: string, c: PlayerCtrl): Promise<boolean> {
  if (!c.save.gmSnapshot && !(await w.gm!.snapshot(sid))) {
    w.gm!.send(sid, GM_MSG.result, {
      ok: false,
      text: "Không lưu được bản chụp nên không làm lệnh.",
    });
    return false;
  }
  if (w.ctrl.get(sid) !== c) return false; // rời phòng trong lúc lưu
  if (c.save.gmUsed !== true) {
    c.save = { ...c.save, gmUsed: true };
    const p = w.state.players.get(sid);
    if (p && w.parties.partyIdOf(p.name.toLowerCase()) !== undefined) gmHooks.leaveParty?.(w, sid);
    sendGmState(w, sid);
  }
  return true;
}

/**
 * Chạy `run` (đổi nhân vật GM qua một tính năng đang mở bằng `gm`) sau khi đã chụp và đánh dấu. Đã đánh dấu thì chạy NGAY;
 * chưa thì chụp trước rồi mới chạy. Đang bận, đang đi, trong phòng tạm (không chụp ở chỗ đứng tạm) hay chụp hỏng thì bỏ.
 */
export function gmEnter(w: World, sid: string, c: PlayerCtrl, run: () => void): void {
  if (c.save.gmUsed === true && c.save.gmSnapshot !== undefined) return run();
  if (c.gmBusy || c.travelling || w.ghosts.has(sid) || w.runId !== null || w.arena) return;
  c.gmBusy = true;
  void prepare(w, sid, c)
    .then((ok) => {
      if (ok && w.ctrl.get(sid) === c) run();
    })
    .finally(() => {
      c.gmBusy = false;
    });
}
