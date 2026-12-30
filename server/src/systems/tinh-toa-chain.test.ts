// #3465 bước 4 (QUYET_DINH_M3 mục 129): test người mới đi TRỌN chuỗi nhiệm vụ "Tĩnh tọa dưỡng khí" (tinh_toa) qua MÁY CHỦ THẬT
// + hồ sơ cũ. Mọi bước chạy qua `tickWorld` (vòng lặp tick thật): ngồi đả tọa cộng dồn giây (`tickRecovery` -> `bumpSitSeconds` ->
// `advance`), rồi đạt Luyện Khí tầng 3, trả nhiệm vụ -> thưởng + qua nhiệm vụ kế. Hồ sơ cũ: đã đạt tầng 3 chỉ còn bước ngồi; đã xong
// không nhận lại; ngồi dở (count giữ trong hồ sơ) ngồi tiếp thì xong.
// Test-only: KHÔNG đụng mã game. ĐỘT BIẾN — phá `tickRecovery`/`bumpSitSeconds`/`advance` (vd `c.frac.sit = dt` thay vì `+= dt`,
// hoặc bỏ `advance` trong `bumpSitSeconds`) thì ca "trọn chuỗi" ĐỎ.

import { afterEach, describe, expect, it, vi } from "vitest";
import { QUEST_BY_ID, NPC_BY_ID, countItem } from "@tien-gioi/shared";
import type { QuestProgress } from "@tien-gioi/shared";
import type { World } from "../world";
import { makeWorld, addPlayer } from "./test-helpers";
import { acceptQuest, turnInQuest } from "./npc";
import { refreshQuests } from "./quests";
import { tickWorld } from "./tick";

const TINH_TOA = "tinh_toa";
const BUOC_VAO_TIEN_DO = "buoc_vao_tien_do"; // prev của tinh_toa (QUEST_PREV): phải đã xong mới nhận được
const NEXTOFF = "nanh_soi_ren_kiem"; // nhiệm vụ kế trong chuỗi (tinh_toa.next)
const REWARD = "tu_khi_dan";

afterEach(() => vi.restoreAllMocks());

/** Đặt người chơi sát NPC để nhận/trả nhiệm vụ (cùng mẫu `test-exp-mult.test.ts`). */
function near(w: World, sid: string, npcId: string) {
  const n = NPC_BY_ID[npcId]!;
  const p = w.state.players.get(sid)!;
  p.x = n.x + 10;
  p.y = n.y;
}

/** Dựng người chơi mới (Luyện Khí tầng 1) đã xong `buoc_vao_tien_do` -> nhận được tinh_toa. Trả PlayerCtrl. */
function newPlayer(w: World, sid: string) {
  const { c } = addPlayer(w, sid, 1, 0); // realm 1 (Luyện Khí), tier 0 (tầng 1)
  c.quests.done.push(BUOC_VAO_TIEN_DO); // đã xong nhiệm vụ trước -> nhận được tinh_toa
  return c;
}

/** Entry đang làm của một nhiệm vụ, hoặc undefined. */
function activeOf(
  c: { quests: { active: QuestProgress[] } },
  id: string,
): QuestProgress | undefined {
  return c.quests.active.find((a) => a.id === id);
}

/** Ngồi đả tọa `secs` giây qua `tickWorld` THẬT (mỗi tick = 1 giây); `on === false` là đứng dậy (dừng tích). */
function meditate(w: World, sid: string, secs: number, on = true) {
  const p = w.state.players.get(sid)!;
  p.meditating = on;
  for (let i = 0; i < secs; i++) tickWorld(w, 1000);
}

/** Đạt Luyện Khí tầng 3 (realm 1, tier 2) rồi tính lại nhiệm vụ (như server làm khi cảnh giới đổi). */
function reachTier3(w: World, sid: string) {
  const p = w.state.players.get(sid)!;
  p.realm = 1;
  p.tier = 2;
  refreshQuests(w, sid);
}

describe("bước 4 #3465: người mới đi trọn chuỗi Tĩnh tọa dưỡng khí (máy chủ thật)", () => {
  it("ngồi 30 giây CỘNG DỒN (đứng dậy giữa chừng KHÔNG mất phần đã ngồi) rồi đạt LK tầng 3 -> trả nhiệm vụ, thưởng, qua nhiệm vụ kế", () => {
    const w = makeWorld().w;
    const c = newPlayer(w, "newbie");
    const p = w.state.players.get("newbie")!;

    // Nhận nhiệm vụ gần dược sư (giver của tinh_toa)
    near(w, "newbie", "duoc_su");
    acceptQuest(w, "newbie", TINH_TOA);
    let a = activeOf(c, TINH_TOA)!;
    expect(a).toBeDefined(); // đã vào sổ đang làm
    expect(a.step).toBe(0); // bước 0 = ngồi đả tọa
    expect(a.count).toBe(0);
    expect(QUEST_BY_ID[TINH_TOA].steps).toEqual([
      { kind: "sit", seconds: 30 },
      { kind: "reachRealm", realm: 1, tier: 2 },
    ]);

    // Ngồi 12 giây -> count 12, CHƯA qua bước
    meditate(w, "newbie", 12);
    a = activeOf(c, TINH_TOA)!;
    expect(a.step).toBe(0);
    expect(a.count).toBe(12);

    // Đứng dậy: tích dừng, count đã ghi GIỮ NGUYÊN (không về 0, KHÔNG tăng khi đứng).
    // Chạy VÀI TICK THẬT khi đứng (KHÔNG phải 0 tick) để ca CÓ RĂNG: mã xoá count khi thôi đả tọa
    // HOẶC vẫn đếm khi đang đứng đều làm ca ĐỎ (đột biến "đếm cả khi không ngồi" — xem ghi chú Dev F).
    meditate(w, "newbie", 5, false);
    expect(activeOf(c, TINH_TOA)!.count).toBe(12);

    // Ngồi tiếp 18 giây -> tổng 30 -> qua bước 0, sang bước 1 (đạt cảnh giới), count về 0
    meditate(w, "newbie", 18);
    a = activeOf(c, TINH_TOA)!;
    expect(a.step).toBe(1);
    expect(a.count).toBe(0);

    // Đạt Luyện Khí tầng 3 bằng cách nào cũng được -> qua bước 1 -> nhiệm vụ sẵn sàng trả
    reachTier3(w, "newbie");
    expect(activeOf(c, TINH_TOA)!.step).toBe(2); // qua hết 2 bước (steps.length = 2)

    // Trả nhiệm vụ gần dược sư -> thưởng + vào sổ xong + nhiệm vụ kế mở
    const expBefore = p.exp;
    near(w, "newbie", "duoc_su");
    turnInQuest(w, "newbie", TINH_TOA);
    expect(c.quests.done).toContain(TINH_TOA); // vào sổ đã xong
    expect(activeOf(c, TINH_TOA)).toBeUndefined(); // rời sổ đang làm
    expect(countItem(c.inv, REWARD)).toBe(1); // nhận Tụ Khí Đan
    expect(p.exp - expBefore).toBe(60); // thưởng 60 tu vi (mục 129: thưởng giữ nguyên)

    // Nhiệm vụ kế (Nanh sói cho lò rèn) giờ nhận được -> chuỗi tiếp diễn
    near(w, "newbie", "tho_ren");
    acceptQuest(w, "newbie", NEXTOFF);
    expect(activeOf(c, NEXTOFF)).toBeDefined();
  });

  it("hồ sơ cũ: đã đạt LK tầng 3 đang dở nhiệm vụ -> CHỈ còn bước ngồi 30 giây, đạt là tự xong (không kẹt)", () => {
    const w = makeWorld().w;
    const c = newPlayer(w, "old3");
    const p = w.state.players.get("old3")!;
    p.realm = 1;
    p.tier = 2; // đã đạt tầng 3 TRƯỚC khi nhận nhiệm vụ (hồ sơ cũ)
    near(w, "old3", "duoc_su");
    acceptQuest(w, "old3", TINH_TOA);
    // bước 0 = ngồi: chưa ngồi -> chưa qua; bước 1 = reachRealm tier2 (đã đạt) -> nếu qua bước 0 thì tự qua bước 1
    expect(activeOf(c, TINH_TOA)!.step).toBe(0);
    meditate(w, "old3", 30); // ngồi đủ 30 giây
    // qua bước 0 (sit) -> bước 1 (reachRealm, đã đạt) tự qua -> xong, KHÔNG cần làm gì thêm
    expect(activeOf(c, TINH_TOA)!.step).toBe(2);
    near(w, "old3", "duoc_su");
    turnInQuest(w, "old3", TINH_TOA);
    expect(c.quests.done).toContain(TINH_TOA);
    expect(countItem(c.inv, REWARD)).toBe(1);
    expect(p.exp).toBeGreaterThan(0);
  });

  it("hồ sơ cũ: ngồi dở (count = 12 trong hồ sơ) đăng nhập lại ngồi tiếp 18 giây -> xong (count giữ qua lần chơi)", () => {
    const w = makeWorld().w;
    const c = newPlayer(w, "oldinterrupt");
    near(w, "oldinterrupt", "duoc_su");
    acceptQuest(w, "oldinterrupt", TINH_TOA);
    // Giả sử đăng nhập lại: hồ sơ lưu count = 12 (ngồi dở lần trước)
    activeOf(c, TINH_TOA)!.count = 12;
    meditate(w, "oldinterrupt", 18); // ngồi tiếp 18 -> tổng 30
    expect(activeOf(c, TINH_TOA)!.step).toBe(1); // qua bước ngồi
    reachTier3(w, "oldinterrupt");
    near(w, "oldinterrupt", "duoc_su");
    turnInQuest(w, "oldinterrupt", TINH_TOA);
    expect(c.quests.done).toContain(TINH_TOA);
  });

  it("hồ sơ cũ: đã xong nhiệm vụ rồi -> KHÔNG nhận lại (không làm lại)", () => {
    const w = makeWorld().w;
    const c = newPlayer(w, "alldone");
    c.quests.done.push(TINH_TOA); // đã xong từ kiếp/lần trước
    near(w, "alldone", "duoc_su");
    acceptQuest(w, "alldone", TINH_TOA);
    expect(activeOf(c, TINH_TOA)).toBeUndefined(); // KHÔNG vào sổ đang làm
    expect(c.quests.done.filter((id) => id === TINH_TOA).length).toBe(1); // vẫn chỉ một lần xong
  });
});
