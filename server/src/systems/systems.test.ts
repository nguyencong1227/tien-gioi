// Test đơn vị cho các system với một World giả (không cần server Colyseus).
import { describe, expect, it, vi, afterEach } from "vitest";
import { expToNext, statsFor, killExp, MONSTER_BY_ID, TOWN_PX, TICK_MS } from "@tien-gioi/shared";
import { makeWorld, addPlayer, addMonster } from "./test-helpers";
import { gainExp, tickRecovery } from "./progression";
import { bumpSitSeconds } from "./quests";
import { MAX_INPUT_BACKLOG, applyInputs, queueInput } from "./movement";
import { hitMonster, hurtPlayer, killMonster } from "./combat";
import { chat } from "./chat";

afterEach(() => vi.restoreAllMocks());

describe("progression", () => {
  it("tu vi dư thì lên liền nhiều bậc nhỏ, có hiệu ứng mỗi bậc", () => {
    const { w, fx } = makeWorld();
    const { p } = addPlayer(w, "a", 1, 0);
    gainExp(w, "a", p, expToNext(1, 0) + expToNext(1, 1) + 5);
    expect(p.tier).toBe(2);
    expect(p.exp).toBeCloseTo(5);
    expect(p.maxHp).toBe(statsFor(1, 2).maxHp);
    expect(fx.filter((f) => f.kind === "levelup")).toHaveLength(2);
  });

  it("tới bậc cuối của cảnh giới thì dừng ở đầy, chờ đột phá", () => {
    const { w } = makeWorld();
    const { p } = addPlayer(w, "a", 1, 8);
    gainExp(w, "a", p, 1e9);
    expect(p.realm).toBe(1);
    expect(p.tier).toBe(8);
    expect(p.exp).toBe(p.expMax);
  });

  it("đả tọa hồi khí huyết, linh lực và tăng tu vi", () => {
    const { w } = makeWorld();
    const { p, c } = addPlayer(w, "a");
    p.hp = 10;
    p.mp = 0;
    p.meditating = true;
    tickRecovery(w, "a", p, c, 1);
    expect(p.hp).toBeGreaterThan(10);
    expect(p.mp).toBeGreaterThan(0);
    expect(p.exp).toBeGreaterThan(0);
  });

  // Đả tọa đếm giây cho bước "sit" (mục 129, bước 2): máy chủ tích dt khi meditating, mỗi giây nguyên ghi vào count.
  it("đả tọa đếm giây bước sit: gửi tiến độ từng giây cho client, ngồi đủ 30 giây qua bước, đứng dậy ngồi lại giữ số giây", () => {
    const { w, quests } = makeWorld();
    const { p, c } = addPlayer(w, "a"); // Phàm Nhân: ngồi 35s không đầy thanh tu vi → không đột phá, không can thiệp bước
    c.quests.active.push({ id: "tinh_toa", step: 0, count: 0 }); // bước 1 = sit 30 giây
    p.meditating = true;
    for (let i = 0; i < 20; i++) tickRecovery(w, "a", p, c, 1); // ngồi 20 giây
    // Client nhận MỘT tin quests mỗi giây với count tăng dần (KHÔNG phải 0/30 suốt rồi nhảy thẳng sang bước sau — review A #3510)
    const sitCounts = quests.filter((q) => q.sid === "a").map((q) => q.msg.active[0]?.count);
    expect(sitCounts).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    ]);
    expect(c.quests.active[0]).toEqual({ id: "tinh_toa", step: 0, count: 20 });
    // Đứng dậy: dừng tích dt, count đã ghi giữ nguyên (đặc điểm "đứng dậy rồi ngồi lại vẫn tính")
    p.meditating = false;
    tickRecovery(w, "a", p, c, 5); // ngồi thêm 5 giây nhưng không meditating → KHÔNG cộng, KHÔNG gửi
    expect(c.quests.active[0]).toEqual({ id: "tinh_toa", step: 0, count: 20 });
    // Ngồi tiếp 15 giây: dồn lên 35 >= 30 → qua bước 1; bước 2 (reachRealm LK3) chưa đạt nên dừng ở step 1, count về 0
    p.meditating = true;
    for (let i = 0; i < 15; i++) tickRecovery(w, "a", p, c, 1);
    expect(c.quests.active[0]).toEqual({ id: "tinh_toa", step: 1, count: 0 });
  });

  it("bumpSitSeconds bỏ qua khi không có bước sit hiện tại", () => {
    const { w } = makeWorld();
    const { c } = addPlayer(w, "a");
    c.quests.active.push({ id: "tinh_toa", step: 1, count: 0 }); // đang ở bước reachRealm, KHÔNG phải sit
    bumpSitSeconds(w, "a", 30);
    expect(c.quests.active[0]).toEqual({ id: "tinh_toa", step: 1, count: 0 }); // KHÔNG cộng gì
  });
});

describe("movement", () => {
  it("mỗi tick chỉ áp tối đa ngân sách input, phần còn lại chờ tick sau (mục 41: chỉ chờ tối đa MAX_INPUT_BACKLOG, input cũ hơn bị bỏ)", () => {
    const { w } = makeWorld();
    const { p, c } = addPlayer(w, "a");
    c.moveBudget = 0;
    for (let seq = 1; seq <= 4; seq++) queueInput(w, "a", { seq, dx: 0, dy: 1 });
    applyInputs(w.map, p, c); // ngân sách 0 + 1
    expect(p.lastSeq).toBe(1);
    expect(c.inputs).toHaveLength(3); // còn chờ tick sau, không bỏ gì (4 <= 1 + backlog)
    // dồn 10: ngân sách 1 + backlog 5 = giữ 6 input MỚI NHẤT (5..10), áp seq 5, còn 5 chờ; 4 input cũ nhất bị bỏ
    const w2 = makeWorld().w;
    const b = addPlayer(w2, "a");
    b.c.moveBudget = 0;
    for (let seq = 1; seq <= 10; seq++) queueInput(w2, "a", { seq, dx: 0, dy: 1 });
    expect(applyInputs(w2.map, b.p, b.c)).toBe(4);
    expect(b.p.lastSeq).toBe(5);
    expect(b.c.inputs).toHaveLength(MAX_INPUT_BACKLOG);
  });

  it("vector hướng dài hơn 1 bị chuẩn hóa", () => {
    const { w } = makeWorld();
    const { p, c } = addPlayer(w, "a");
    p.x = TOWN_PX.x;
    p.y = TOWN_PX.y;
    queueInput(w, "a", { seq: 1, dx: 100, dy: 0 });
    applyInputs(w.map, p, c);
    expect(p.x - TOWN_PX.x).toBeCloseTo(statsFor(0, 0).speed * (TICK_MS / 1000));
  });
});

describe("combat", () => {
  it("chia tu vi theo tỉ lệ sát thương", () => {
    const { w } = makeWorld();
    const a = addPlayer(w, "a").p;
    const b = addPlayer(w, "b").p;
    const { id, mc } = addMonster(w, "lang", a.x + 20, a.y);
    mc.damageBy.set("a", 75).set("b", 25);
    killMonster(w, id, mc);
    expect(w.state.monsters.has(id)).toBe(false);
    // Chia 75% / 25% tu vi của cả con
    const full = killExp(MONSTER_BY_ID.lang, 0, 0);
    expect(b.exp).toBe(Math.round(full * 0.25));
    expect(a.exp).toBe(Math.min(a.expMax, Math.round(full * 0.75))); // Phàm Nhân: đầy thì dừng chờ đột phá
    expect(a.exp).toBeGreaterThan(b.exp);
  });

  it("đòn đánh ghi nhận sát thương và kéo quái nhắm vào người đánh", () => {
    const { w } = makeWorld();
    const { p } = addPlayer(w, "a");
    const { id, m, mc } = addMonster(w, "ho", p.x + 20, p.y);
    vi.spyOn(Math, "random").mockReturnValue(0.5); // không bạo kích, hệ số 1.0
    hitMonster(w, id, m, "a", p, 1);
    expect(m.hp).toBe(m.maxHp - statsFor(0, 0).atk);
    expect(mc.target).toBe("a");
    expect(mc.damageBy.get("a")).toBe(statsFor(0, 0).atk);
  });

  it("nhánh hồi sinh (chết không mất kiếp): trọng thương, KHÔNG mất tu vi nữa, quái bỏ mục tiêu", () => {
    const { w, toasts } = makeWorld(); // w.reincarnate mặc định tắt: dùng nhánh hồi sinh (PK thách đấu ở bước 5)
    const { p } = addPlayer(w, "a");
    const { m, mc } = addMonster(w, "lang", p.x + 20, p.y);
    mc.target = "a";
    p.exp = 20;
    hurtPlayer(w, "a", p, 1e6, m);
    expect(p.dead).toBe(true);
    expect(p.exp).toBe(20);
    expect(mc.target).toBeNull();
    expect(toasts[0]).toMatchObject({ sid: "a", msg: { tone: "bad" } });
  });
});

describe("chat", () => {
  it("bỏ ký tự điều khiển và tin rỗng", () => {
    const { w, chats } = makeWorld();
    addPlayer(w, "a");
    chat(w, "a", "\u0007\u0000   ");
    chat(w, "a", 123);
    chat(w, "a", "chào\u0000 cả nhà");
    expect(chats).toEqual([{ from: "a", text: "chào cả nhà" }]);
  });
});
