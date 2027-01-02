// Bộ chiêu ĐÚNG BẬC của bot quest-walk (#1757): chọn từ `LEARNABLE_SKILLS`, xếp vào đúng ô 2-5 đã mở, bấm theo hồi chiêu / tầm / linh lực.
// Lỗi cũ cần canh: bot nạp bốn chiêu Luyện Khí cố định và gửi `cast {slot: 1}` (ô 1 là Kiếm chém: máy chủ bỏ qua vì `slotOpen(1)` sai),
// nên ở Hóa Thần trở lên chỉ có đúng một chiêu Luyện Khí chạy thật.
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client } from "colyseus.js";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAP_ID,
  LEARNABLE_SLOTS,
  MONSTER_BY_ID,
  PLAYER_RADIUS,
  getMap,
  SKILL_BY_ID,
  skillMpCost,
  slotOpen,
  MAIN_QUEST_START,
  NPC_BY_ID,
  QUEST_BY_ID,
  QUESTS,
  TRAVEL_COMBAT_LOCK_MS,
  type QuestDef,
  type SkillDef,
  type SkillSlot,
} from "@tien-gioi/shared";
import {
  BOT_SKILL_LEVEL,
  DEATH_FOE_RADIUS,
  PATROL_ENGAGE_RADIUS,
  PATROL_WIDEN_AFTER_MS,
  FLEE_CLEAR_RADIUS,
  FLEE_HP_ENTER,
  FLEE_HP_EXIT,
  FLEE_HP_SWARM,
  FLEE_LOSS_ENTER,
  FLEE_LOSS_WINDOW_MS,
  FLEE_SWARM,
  FLEE_SWARM_RADIUS,
  FLEE_TRIGGER_RADIUS,
  DEATH_SAMPLE_EVERY_MS,
  DEATH_WINDOW_MS,
  botClusterStats,
  botFleeStats,
  botKitStats,
  botPatrolStats,
  approachFailMessage,
  approachLoopSummary,
  approachPortal,
  patrolLeg,
  buildBotKit,
  huntTrailSummary,
  decideFleeState,
  fleeAngle,
  getPatrolPoints,
  isFleeThreat,
  listSideQuestsForMap,
  questGiverMapId,
  QUEST_MAP_IDS,
  pickKitCast,
  questsForWalk,
  pushDeathSample,
  pushHit,
  stallLevel,
  recentDamageRatio,
  summarizeDeath,
  travelRetryDelayMs,
  needReapproachPortal,
  walkSingleQuest,
  type BotKitSlot,
  type DeathSample,
  type HitEvent,
} from "./quest-walk";
import { defineRooms } from "../src/rooms/WorldRoom";
import { listenWithRetry } from "../src/test-port";
import { addMonster } from "../src/systems/test-helpers";
import { PORTAL_SLACK } from "../src/systems/travel";
import { assertNotProd } from "./assert-not-prod";

const SHAPES_OK = new Set(["cone", "line", "fan", "nova", "bolt", "chain"]);

/**
 * Mẫu điểm gục có ÍT NHẤT một mục `<n> tho (gần nhất <d> px)` trong danh sách quái quanh bot, ở bất kỳ vị trí nào.
 * Danh sách sắp theo số lượng giảm dần rồi theo tên (`summarizeDeath`), quái khác quanh bot là ngẫu nhiên nên `tho` không chắc đứng đầu
 * (CI 16/12: `2 lang` đứng trước `2 tho` làm regex neo vào đầu danh sách đỏ oan). Mỗi mục bắt đầu bằng `<n> ` rồi tên loài nên `da_tho` không bị tính là thỏ.
 */
const DEATH_HAS_THO =
  /quanh bot \(<= \d+ px\): (?:\d+ \w+ \(gần nhất \d+ px\), )*\d+ tho \(gần nhất \d+ px\)/;

/**
 * Hướng thoát THÔNG từ (x,y): quét 8 hướng kompas theo thứ tự ưu tiên (tây, đông, bắc, nam, rồi chéo), trả hướng ĐẦU TIÊN KHÔNG bị chặn trên
 * đoạn từ 0 tới 160 px (đủ không gian bot chạy thoát ≥ FLEE_MOVED_PX=40 dù sói đuổi). Dò LIÊN TỤC bước 16 px (ô 32 px → bắt mọi cây/đá xen
 * giữa, KHÔNG bỏ khe như dò đúng 2 điểm 56/160 px — lỗ đó khiến ca vẫn chập chờn theo địa hình, A/H #2634). Dùng cùng `map.circleBlocked` +
 * `PLAYER_RADIUS` như `fleeAngle` nên hướng trả về đúng là hướng `fleeAngle` sẽ chọn khi đàn sói đặt về phía đối diện. KHÔNG có hướng nào
 * thông (bot bị cornered — KHÔNG nên xảy ra khi săn ngoài trấn) thì trả `undefined`, để nơi gọi `expect` báo sai đúng nguyên nhân thay vì
 * âm thầm dựng ca trên địa hình bị chặn. THUẦN theo `map`.
 */
function findOpenDirection(
  map: { circleBlocked: (px: number, py: number, r: number) => boolean },
  x: number,
  y: number,
): { dx: number; dy: number } | undefined {
  const dirs: Array<[number, number]> = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-0.707, -0.707],
    [0.707, -0.707],
    [-0.707, 0.707],
    [0.707, 0.707],
  ];
  for (const [dx, dy] of dirs) {
    let open = true;
    for (let t = 0; t <= 160; t += 16) {
      if (map.circleBlocked(x + dx * t, y + dy * t, PLAYER_RADIUS)) {
        open = false;
        break;
      }
    }
    if (open) return { dx, dy };
  }
  return undefined;
}

describe("quest-walk: buildBotKit (bộ chiêu đúng bậc)", () => {
  it("cảnh giới thấp hơn Luyện Khí: chưa có ô nào mở nên bộ chiêu rỗng", () => {
    const k = buildBotKit(0);
    expect(k.plan).toEqual([]);
    expect(k.book.slots).toEqual(["", "", "", ""]);
    expect(k.book.learned).toEqual({});
  });

  it("số ô dùng được tăng theo cảnh giới đúng bảng mở ô (Luyện Khí 1, Trúc Cơ 2, Kim Đan 3, Nguyên Anh trở lên 4)", () => {
    const want: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 4, 9: 4 };
    for (const [realm, n] of Object.entries(want)) {
      expect(buildBotKit(Number(realm)).plan.length, `cảnh giới ${realm}`).toBe(n);
    }
  });

  it("mọi ô gắn chiêu ĐÚNG ô máy chủ nhận (2-5, KHÔNG BAO GIỜ ô 1), ô đã mở, sổ chiêu khớp kế hoạch", () => {
    for (let realm = 0; realm <= 9; realm++) {
      const { book, plan } = buildBotKit(realm);
      plan.forEach((k, i) => {
        expect(LEARNABLE_SLOTS as readonly number[], `cảnh giới ${realm}`).toContain(k.slot);
        expect(k.slot, `cảnh giới ${realm}`).toBe(LEARNABLE_SLOTS[i]);
        expect(slotOpen(k.slot, realm), `cảnh giới ${realm} ô ${k.slot}`).toBe(true);
        expect(book.slots[i]).toBe(k.id);
        expect(book.learned[k.id]).toBe(BOT_SKILL_LEVEL);
      });
      // ô không có trong kế hoạch phải trống
      for (let i = plan.length; i < 4; i++) expect(book.slots[i]).toBe("");
      expect(Object.keys(book.learned).sort()).toEqual(plan.map((k) => k.id).sort());
    }
  });

  it("chỉ chọn chiêu gây sát thương hướng được, đã học được ở cảnh giới đó, không trùng, tầm và linh lực hợp lý", () => {
    for (let realm = 1; realm <= 9; realm++) {
      const { plan } = buildBotKit(realm);
      expect(new Set(plan.map((k) => k.id)).size).toBe(plan.length);
      for (const k of plan) {
        const d = SKILL_BY_ID[k.id]!;
        expect(d, k.id).toBeDefined();
        expect(d.reqRealm, `${k.id} ở cảnh giới ${realm}`).toBeLessThanOrEqual(realm);
        expect(d.mult, k.id).toBeGreaterThan(0);
        expect(SHAPES_OK.has(d.shape), `${k.id}: hình ${d.shape}`).toBe(true);
        expect(k.range).toBeGreaterThanOrEqual(60);
        expect(k.range).toBeLessThanOrEqual(260);
        expect(k.cooldownMs).toBeGreaterThan(0);
        expect(k.mpPct).toBeLessThanOrEqual(0.3);
      }
    }
  });

  it("ô đứng trước mạnh hơn ô sau (hệ số công MỘT tia / hồi chiêu giảm dần)", () => {
    const score = (k: BotKitSlot) => {
      const d = SKILL_BY_ID[k.id]!;
      return d.mult / k.cooldownMs;
    };
    for (let realm = 2; realm <= 9; realm++) {
      const { plan } = buildBotKit(realm);
      for (let i = 1; i < plan.length; i++) {
        expect(score(plan[i - 1]!), `cảnh giới ${realm} ô ${plan[i]!.slot}`).toBeGreaterThanOrEqual(
          score(plan[i]!),
        );
      }
    }
  });

  it("từ Nguyên Anh trở lên bộ chiêu KHÔNG còn là bốn chiêu Luyện Khí cũ (hồi quy lỗi nạp cố định)", () => {
    const old = ["hoa_van_kiem", "thanh_tung_phi_cham", "van_thach_tran"];
    const ids = buildBotKit(5).plan.map((k) => k.id);
    expect(ids.filter((id) => old.includes(id))).toEqual([]);
  });
});

describe("quest-walk: pickKitCast (chọn ô bấm)", () => {
  const plan: BotKitSlot[] = [
    { slot: 2, id: "a", range: 200, cooldownMs: 3000, mpPct: 0.1 },
    { slot: 3, id: "b", range: 100, cooldownMs: 2000, mpPct: 0.1 },
    { slot: 4, id: "c", range: 200, cooldownMs: 1000, mpPct: 0.3 },
  ];
  const ready = (m: Record<number, number> = {}) =>
    new Map<number, number>(Object.entries(m).map(([k, v]) => [Number(k), v]));

  it("tất cả sẵn sàng: chọn ô đứng đầu kế hoạch", () => {
    expect(pickKitCast(plan, ready(), 1000, 50, 1000, 1000)?.slot).toBe(2);
  });

  it("ô đầu còn hồi chiêu: nhảy sang ô kế; hết hồi chiêu đúng mốc thì dùng lại", () => {
    const r = ready({ 2: 5000 });
    expect(pickKitCast(plan, r, 4999, 50, 1000, 1000)?.slot).toBe(3);
    expect(pickKitCast(plan, r, 5000, 50, 1000, 1000)?.slot).toBe(2);
  });

  it("quái ngoài tầm của ô thì bỏ ô đó, ô tầm xa hơn vẫn dùng được", () => {
    const r = ready({ 2: 1e9 });
    expect(pickKitCast(plan, r, 0, 150, 1000, 1000)?.slot).toBe(4); // ô 3 tầm 100 không với tới
    expect(pickKitCast(plan, r, 0, 100, 1000, 1000)?.slot).toBe(3);
  });

  it("thiếu linh lực thì bỏ ô đắt, vẫn dùng ô rẻ; hết sạch thì null", () => {
    const r = ready({ 2: 1e9, 3: 1e9 });
    const cost = skillMpCost({ mpPct: 0.3 }, 1000); // 300
    expect(pickKitCast(plan, r, 0, 50, cost - 1, 1000)).toBeNull();
    expect(pickKitCast(plan, r, 0, 50, cost, 1000)?.slot).toBe(4);
  });

  it("không có ô nào dùng được thì null; kế hoạch rỗng thì null", () => {
    expect(pickKitCast(plan, ready({ 2: 9, 3: 9, 4: 9 }), 0, 50, 1000, 1000)).toBeNull();
    expect(pickKitCast([], ready(), 0, 0, 1000, 1000)).toBeNull();
  });

  it("ô trả về luôn là ô máy chủ nhận (SkillSlot)", () => {
    const k = pickKitCast(buildBotKit(5).plan, ready(), 0, 10, 1400, 1400);
    expect(k).not.toBeNull();
    expect((LEARNABLE_SLOTS as readonly number[]).includes(k!.slot as SkillSlot)).toBe(true);
  });
});

describe("quest-walk: buildBotKit với bảng chiêu giả (lọc hình / tầm / cảnh giới)", () => {
  const mk = (id: string, over: Partial<SkillDef>): SkillDef =>
    ({
      id,
      name: id,
      shape: "cone",
      cooldown: 2000,
      mpPct: 0.1,
      range: 150,
      mult: 2,
      reqRealm: 1,
      reqTier: 0,
      effects: [],
      ...over,
    }) as SkillDef;

  it("bỏ chiêu hình không ngắm được dù hệ số công rất cao (ground / zone / trap / self / dash / totem / aura)", () => {
    const bad = ["ground", "zone", "trap", "self", "dash", "totem", "aura"].map((shape) =>
      mk(`bad_${shape}`, { shape: shape as SkillDef["shape"], mult: 99 }),
    );
    const good = mk("good", { mult: 1 });
    const { plan } = buildBotKit(4, 8, [...bad, good]);
    expect(plan.map((k) => k.id)).toEqual(["good"]);
  });

  it("bỏ chiêu không gây sát thương và chiêu tốn quá 30% linh lực", () => {
    const { plan } = buildBotKit(4, 8, [
      mk("heal", { mult: 0 }),
      mk("dat", { mpPct: 0.31, mult: 50 }),
      mk("ok", { mpPct: 0.3 }),
    ]);
    expect(plan.map((k) => k.id)).toEqual(["ok"]);
  });

  it("kẹp tầm vào 60..260 px", () => {
    const { plan } = buildBotKit(4, 8, [
      mk("gan", { range: 5, mult: 3 }),
      mk("xa", { range: 900, mult: 2 }),
    ]);
    expect(plan.map((k) => [k.id, k.range])).toEqual([
      ["gan", 60],
      ["xa", 260],
    ]);
  });

  it("chiêu cần cảnh giới cao hơn thì không được chọn", () => {
    const { plan } = buildBotKit(2, 8, [mk("cao", { reqRealm: 3, mult: 99 }), mk("thap", {})]);
    expect(plan.map((k) => k.id)).toEqual(["thap"]);
  });

  it("quạt nhiều tia KHÔNG được cộng thêm điểm (ở tầm bot bấm chỉ trúng 1 tia lên một quái): chiêu đơn hệ số cao hơn thắng", () => {
    const { plan } = buildBotKit(4, 8, [
      mk("don", { mult: 2 }),
      mk("quat", { shape: "fan", mult: 1, count: 5 }),
    ]);
    expect(plan.map((k) => k.id)).toEqual(["don", "quat"]);
  });

  it("cùng điểm một tia/hồi chiêu thì ưu tiên sát thương trên mỗi linh lực (mult/mpPct) cao hơn (#2032 việc 2); nhân chéo KHÔNG chia (mpPct=0 vẫn đúng)", () => {
    // Hai chiêu CÙNG mult + CÙNG cooldown → CÙNG điểm score; khác mpPct → khác mult/mpPct.
    // Đặt id alphabetically NGƯỢC với dpom (chiêu dpom cao có id "later") để bỏ tie-break (rơi về khoá id) sẽ reorder → đột biến ĐỎ.
    const { plan } = buildBotKit(4, 8, [
      mk("aaa_loati", { mult: 2, cooldown: 2000, mpPct: 0.2 }), // dpom = 10
      mk("zzz_kinhi", { mult: 2, cooldown: 2000, mpPct: 0.1 }), // dpom = 20 (cao hơn → đứng trước)
    ]);
    expect(plan.map((k) => k.id)).toEqual(["zzz_kinhi", "aaa_loati"]);
    // mpPct=0 (chiêu miễn phí) thắng tie-break mà KHÔNG chia (không NaN):
    const free = buildBotKit(4, 8, [
      mk("aaa_co_tien", { mult: 2, cooldown: 2000, mpPct: 0.1 }), // dpom = 20
      mk("zzz_mienphi", { mult: 2, cooldown: 2000, mpPct: 0 }), // dpom = vô cùng (miễn phí) → đứng trước
    ]);
    expect(free.plan.map((k) => k.id)).toEqual(["zzz_mienphi", "aaa_co_tien"]);
  });

  it("tầng thấp không học được chiêu có reqTier cao hơn dù đủ cảnh giới (theo skillReqMet của máy chủ); tầng đủ thì được", () => {
    const sk = [
      mk("cao_tang", { reqRealm: 2, reqTier: 5, mult: 99 }),
      mk("thuong", { reqRealm: 2 }),
    ];
    expect(buildBotKit(2, 4, sk).plan.map((k) => k.id)).toEqual(["thuong"]);
    expect(buildBotKit(2, 5, sk).plan.map((k) => k.id)).toEqual(["cao_tang", "thuong"]);
    // cảnh giới cao hơn thì mọi tầng đều đủ
    expect(buildBotKit(3, 0, sk).plan.map((k) => k.id)).toEqual(["cao_tang", "thuong"]);
  });
});

describe("quest-walk: dòng nối bộ chiêu vào vòng đánh (máy chủ thật)", () => {
  it("bot Luyện Khí săn thỏ ở Lạc Hà thật sự bấm chiêu của bộ chiêu (botKitStats.casts > 0) và hoàn thành nhiệm vụ", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-kit-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    // `listenWithRetry` (không `freePort` rồi `listen` rời: hai tệp song song có thể giành cùng cổng giữa hai bước -> EADDRINUSE, #376); luật cổng 2567 kiểm TRƯỚC mỗi lần nghe
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-kit-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    // GHIM KHÍ HUYẾT: bot Luyện Khí (HP thấp) săn thỏ giữa Lạc Hà THẬT, quái ngẫu nhiên gây hấn (lang/da_lang) đánh bot;
    // máy tải bot rút/hồi chậm → bot CHẾT THẬT (bot_died) giữa lúc săn, trước khi bấm chiêu xong → ca đỏ `error.toBeUndefined()`
    // oan (flake #2031, A 16/12; chạy riêng xanh, đỏ dưới full-suite tải). Ghim HP bot ĐẦY mỗi nhịp (cùng mẫu ca swarm/quan sát)
    // để quái ngẫu nhiên KHÔNG hạ bot chết; bot vẫn săn thỏ + bấm chiêu (casts>0) + hoàn thành nhiệm vụ — răng test KHÔNG đổi.
    let roomId = "";
    let sessionId = "";
    const origJoin = client.joinOrCreate.bind(client);
    client.joinOrCreate = async (...args: any[]) => {
      const rm = await (origJoin as any)(...args);
      roomId = rm.roomId;
      sessionId = rm.sessionId;
      return rm;
    };
    const hpTimer = setInterval(() => {
      if (!sessionId) return;
      const room: any = matchMaker.getLocalRoomById(roomId);
      const p = room?.world?.state?.players.get(sessionId);
      if (p) p.hp = p.maxHp; // ghim HP đầy: quái ngẫu nhiên quanh trấn KHÔNG được hạ bot chết giữa lúc săn
    }, 50);
    // Cùng nhiệm vụ thật `tru_tho` (máy chủ chỉ nhận id thật) nhưng bot nạp ở Luyện Khí để có ô chiêu mở (Phàm Nhân: mọi ô còn khoá)
    const q: QuestDef = { ...QUEST_BY_ID.tru_tho, minRealm: { realm: 1, tier: 0 } };
    botKitStats.casts = 0;
    botKitStats.sites.tiep_can = 0;
    botKitStats.sites.tu_ve = 0;
    botKitStats.confirmed = 0;
    let result;
    try {
      result = await walkSingleQuest(client, q, { silent: true, timeoutSec: 90 });
    } finally {
      clearInterval(hpTimer);
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(result.error).toBeUndefined();
    expect(result.success).toBe(true);
    expect(botKitStats.sites.tiep_can).toBeGreaterThan(0);
    // máy chủ thật sự NHẬN cast (đặt hồi chiêu ở ô 2-5 và báo lại), không chỉ bot gửi đi (cast ô 1 bị máy chủ bỏ qua)
    expect(botKitStats.confirmed).toBeGreaterThan(0);
  }, 120_000);
});

describe("quest-walk: báo điểm gục (#1757 việc 3)", () => {
  const sample = (at: number, hp: number, foes: DeathSample["foes"] = []): DeathSample => ({
    at,
    hp,
    maxHp: 7744,
    mp: 21,
    maxMp: 1400,
    foes,
  });

  it("pushDeathSample: bỏ mẫu dày hơn nhịp, giữ mẫu đúng nhịp", () => {
    const buf: DeathSample[] = [];
    pushDeathSample(buf, sample(1000, 100));
    pushDeathSample(buf, sample(1000 + DEATH_SAMPLE_EVERY_MS - 1, 90));
    expect(buf.map((s) => s.hp)).toEqual([100]);
    pushDeathSample(buf, sample(1000 + DEATH_SAMPLE_EVERY_MS, 80));
    expect(buf.map((s) => s.hp)).toEqual([100, 80]);
  });

  it("pushDeathSample: mẫu `force` (lúc gục) luôn được ghi dù dày hơn nhịp, và vẫn cắt cửa sổ cũ", () => {
    const buf: DeathSample[] = [];
    pushDeathSample(buf, sample(1000, 100));
    pushDeathSample(buf, sample(1001, 90), true);
    expect(buf.map((s) => s.hp)).toEqual([100, 90]);
    pushDeathSample(buf, sample(1001 + DEATH_WINDOW_MS + 1, 80), true);
    expect(buf.map((s) => s.hp)).toEqual([80]);
  });

  it("pushDeathSample: chỉ giữ cửa sổ DEATH_WINDOW_MS cuối (mẫu đúng mép vẫn giữ, quá mép bị bỏ)", () => {
    const buf: DeathSample[] = [];
    for (let t = 0; t <= DEATH_WINDOW_MS + 2 * DEATH_SAMPLE_EVERY_MS; t += DEATH_SAMPLE_EVERY_MS) {
      pushDeathSample(buf, sample(t, 1000 - t / 10));
    }
    const lastAt = buf[buf.length - 1]!.at;
    expect(lastAt - buf[0]!.at).toBeLessThanOrEqual(DEATH_WINDOW_MS);
    expect(lastAt - buf[0]!.at).toBe(DEATH_WINDOW_MS);
  });

  it("summarizeDeath: không có mẫu thì nói rõ, không ném lỗi", () => {
    expect(summarizeDeath([], { hp: 0, mp: 0 })).toContain("không có mẫu");
  });

  it("summarizeDeath: nêu khí huyết đầu -> cuối, thời gian, quái theo loài (đông nhất trước) kèm khoảng cách gần nhất, linh lực và số lần bấm đan", () => {
    const text = summarizeDeath(
      [
        sample(0, 7744),
        sample(9000, 657, [
          { kind: "da_lang", dist: 120 },
          { kind: "da_lang", dist: 41.4 },
          { kind: "da_lang", dist: 300 },
          { kind: "huyet_anh", dist: 200 },
        ]),
      ],
      { hp: 12, mp: 3 },
    );
    expect(text).toContain("khí huyết 7744 -> 657/7744 trong 9.0 s");
    expect(text).toContain(
      `<= ${DEATH_FOE_RADIUS} px): 3 da_lang (gần nhất 41 px), 1 huyet_anh (gần nhất 200 px)`,
    );
    expect(text).toContain("linh lực 21/1400");
    expect(text).toContain("đan hồi huyết 12 lần");
    expect(text).toContain("đan hồi linh 3 lần");
  });

  it("summarizeDeath: loài `tho` ở BẤT KỲ vị trí nào trong danh sách quái quanh bot thì mẫu vẫn khớp DEATH_HAS_THO (không phụ thuộc thứ tự theo số lượng: CI 16/12 đỏ vì `2 lang` đứng trước `2 tho`)", () => {
    const lang2Tho2 = summarizeDeath(
      [
        sample(0, 100),
        sample(1000, 50, [
          { kind: "lang", dist: 90 },
          { kind: "lang", dist: 95 },
          { kind: "tho", dist: 40 },
          { kind: "tho", dist: 60 },
        ]),
      ],
      { hp: 0, mp: 0 },
    );
    // hai loài cùng số lượng: sắp theo tên nên `lang` đứng TRƯỚC `tho` (đúng ca đỏ trên CI)
    expect(lang2Tho2).toContain("2 lang (gần nhất 90 px), 2 tho (gần nhất 40 px)");
    expect(lang2Tho2).toMatch(DEATH_HAS_THO);
    // thỏ đứng đầu, đứng giữa, đứng cuối đều khớp
    const thoFirst = summarizeDeath(
      [
        sample(0, 100),
        sample(1000, 50, [
          { kind: "tho", dist: 40 },
          { kind: "tho", dist: 60 },
          { kind: "tho", dist: 70 },
          { kind: "lang", dist: 90 },
        ]),
      ],
      { hp: 0, mp: 0 },
    );
    expect(thoFirst).toMatch(DEATH_HAS_THO);
    // không có thỏ trong bán kính thì KHÔNG khớp (kiểm có răng: regex không được lỏng thành "luôn khớp")
    const noTho = summarizeDeath([sample(0, 100), sample(1000, 50, [{ kind: "lang", dist: 90 }])], {
      hp: 0,
      mp: 0,
    });
    expect(noTho).not.toMatch(DEATH_HAS_THO);
    expect(summarizeDeath([sample(0, 100), sample(1000, 50, [])], { hp: 0, mp: 0 })).not.toMatch(
      DEATH_HAS_THO,
    );
    // tên loài kết thúc bằng `tho` (vd `da_tho`) không được tính là thỏ
    const daTho = summarizeDeath(
      [sample(0, 100), sample(1000, 50, [{ kind: "da_tho", dist: 40 }])],
      { hp: 0, mp: 0 },
    );
    expect(daTho).not.toMatch(DEATH_HAS_THO);
  });

  it("summarizeDeath: mẫu cuối cũ hơn DEATH_WINDOW_MS so với `now` thì KHÔNG in như 10 s cuối (gục ngoài vòng săn); đúng mép cửa sổ vẫn in", () => {
    const smp = [sample(0, 7744), sample(2000, 5000)];
    expect(summarizeDeath(smp, { hp: 1, mp: 1 }, 2000 + DEATH_WINDOW_MS)).toContain(
      "khí huyết 7744 -> 5000",
    );
    const stale = summarizeDeath(smp, { hp: 1, mp: 1 }, 2000 + DEATH_WINDOW_MS + 1);
    expect(stale).toContain("không có mẫu thể trạng gần đây");
    expect(stale).not.toContain("khí huyết 7744");
    // không truyền now: giữ hành vi cũ (hàm thuần, không đoán giờ)
    expect(summarizeDeath(smp, { hp: 1, mp: 1 })).toContain("khí huyết 7744 -> 5000");
  });

  it("summarizeDeath: ghi rõ số lần bấm đan là của CẢ LƯỢT chạy", () => {
    expect(summarizeDeath([sample(0, 100), sample(1000, 50)], { hp: 3, mp: 2 })).toContain(
      "CẢ LƯỢT",
    );
  });

  it("summarizeDeath: không có quái quanh thì nói không thấy quái (phân biệt với đứng giữa bầy)", () => {
    const text = summarizeDeath([sample(0, 5000), sample(2000, 0)], { hp: 0, mp: 0 });
    expect(text).toContain(`không thấy quái trong ${DEATH_FOE_RADIUS} px`);
  });

  it("máy chủ thật: bot gục (tin limbo) thì lỗi bot_died kèm '| điểm gục:' và vẫn giữ đúng chuỗi cũ", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-guc-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-guc-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    const origJoin = client.joinOrCreate.bind(client);
    client.joinOrCreate = async (...args: any[]) => {
      const rm = await (origJoin as any)(...args);
      setTimeout(() => matchMaker.getLocalRoomById(rm.roomId)?.broadcast("limbo", {}), 200);
      return rm;
    };
    let result;
    try {
      result = await walkSingleQuest(client, QUEST_BY_ID.thuoc_cho_tran, {
        silent: true,
        timeoutSec: 10,
      });
    } finally {
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(result.success).toBe(false);
    expect(result.error).toContain("bot_died");
    expect(result.error).toContain("nhận tin limbo");
    expect(result.error).toContain("| điểm gục:");
  }, 30_000);
  /** Đi một nhiệm vụ trên máy chủ thật với hạn săn ép 1,5 s (chắc chắn hết hạn khi bot còn đang đi tới bãi), trả lỗi của bot. */
  const walkHetHan = async (q: QuestDef, tag: string) => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), `tien-gioi-qw-hethan-${tag}-`));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-hethan-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    try {
      return await walkSingleQuest(client, q, {
        silent: true,
        timeoutSec: 60,
        huntTimeoutMs: 1500,
      });
    } finally {
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
  };
  const DIAG_TAIL =
    "\\[chẩn đoán săn: \\d+ ms \\/ hạn 1500 ms; vật phẩm \\d+ -> \\d+; đồ rơi thấy \\d+ \\(bỏ qua \\d+, thử nhặt rồi mà còn nằm đất \\d+\\); đòn đánh \\d+ \\(tầm \\d+ lượt\\); quái đích còn sống \\d+; đã hạ ~\\d+; bot \\(-?\\d+, -?\\d+\\); khí huyết bot [^\\]]+\\]";
  it("máy chủ thật: hết hạn SĂN QUÁI thì lỗi mang chẩn đoán '[chẩn đoán săn: ...]' (giữ dây nối `huntDiag` vào luồng thật, nit B ở #2362)", async () => {
    // `tru_tho`: hạ 5 thỏ rồi gom 3 `long_tho`; bước đầu là hạ thỏ
    const result = await walkHetHan(QUEST_BY_ID.tru_tho, "san");
    expect(result.success).toBe(false);
    expect(result.error).toMatch(
      new RegExp(`^Quá thời gian săn quái 'tho' \\(5\\)\\. ${DIAG_TAIL}`),
    );
    // đường săn phải có mẫu thật từ vòng săn (#2778)
    expect(result.error).toMatch(/đường săn: đoạn 1: \(\d+,\d+\)->\(\d+,\d+\) đi \d+ px/);
  }, 60_000);
  it("máy chủ thật: hết hạn THU THẬP đồ rơi thì lỗi cũng mang chẩn đoán (nhánh thông báo thứ hai)", async () => {
    // cùng nhiệm vụ nhưng bước duy nhất là gom 3 `long_tho` (chỉ phía bot; máy chủ không bị hỏi tới bước này vì hết hạn ngay vòng săn)
    const q: QuestDef = {
      ...QUEST_BY_ID.tru_tho,
      steps: [{ kind: "collect", itemId: "long_tho", count: 3 }],
    };
    const result = await walkHetHan(q, "nhat");
    expect(result.success).toBe(false);
    expect(result.error).toMatch(
      new RegExp(`^Quá thời gian thu thập đồ rơi 'long_tho' \\(\\d+/3\\)\\. ${DIAG_TAIL}`),
    );
  }, 60_000);
  it("máy chủ thật: gục GIỮA vòng săn (sau khi bot đã bấm chiêu) thì điểm gục có mẫu thật (quái quanh bot, linh lực), không phải 'không có mẫu'", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-guc2-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-guc2-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    let roomId = "";
    let botRoom: any = null;
    const origJoin = client.joinOrCreate.bind(client);
    client.joinOrCreate = async (...args: any[]) => {
      const rm = await (origJoin as any)(...args);
      roomId = rm.roomId;
      botRoom = rm;
      return rm;
    };
    // Khi bot đã săn đủ lâu để bấm chiêu (đang trong vòng săn, đã có mẫu) thì giả tin gục
    botKitStats.casts = 0;
    let sent = false;
    // MỎ NEO BÁM THEO BOT: đặt cạnh bot MỘT con thỏ BẤT TỬ (khí huyết cực lớn, `aggro: 0` nên KHÔNG bao giờ gây hấn/đánh bot), rồi MỖI nhịp đặt lại vị trí về sát bot VÀ vô hiệuhoá AI di
    // chuyển (home/wander theo bot, `nextWander` xa vô cùng, không mục tiêu) để anchor KHÔNG trôi khỏi bot. GỐC RỄ flake #2031: `deathNote()` lấy mẫu theo VỊ TRÍ HIỆN TẠI của bot, nên máy
    // tải thì trong khe "phát `limbo` -> client xử lý limbo" bot có thể đi vượt `DEATH_FOE_RADIUS` khỏi anchor ĐỨNG YÊN (thỏ mục tiêu thường bị hạ, mẫu hết thỏ, ca đỏ oan — đo 1/8 dưới tải
    // CPU). Sửa: neo anchor Bám theo bot MỖI nhịp, và TIẾP TỤC neo MÃI tới khi `walk` trả (kể cả SAU khi đã phát `limbo`) để lúc client nhận limbo mà `deathNote` lấy mẫu, anchor vẫn dính bot.
    const ANCHOR_OFFSET = 30;
    let anchorM: any = null;
    let anchorMc: any = null;
    let anchorId = "";
    const timer = setInterval(() => {
      if (!roomId) return;
      const room: any = matchMaker.getLocalRoomById(roomId);
      const w = room?.world;
      const me = w ? [...w.state.players.values()][0] : undefined;
      if (!me) return;
      if (!anchorM) {
        // đợi bot đã vào vòng săn (đã bấm chiêu) rồi mới đặt anchor, để mô phỏng "gục GIỮA vòng săn"
        if (botKitStats.casts === 0) return;
        const a = addMonster(w, "tho", me.x + ANCHOR_OFFSET, me.y);
        a.m.hp = a.m.maxHp = 1e9; // bất tử: KHÔNG phải mục tiêu tiêu diệt
        anchorM = a.m;
        anchorMc = a.mc;
        anchorId = [...w.state.monsters.entries()].find(([, m]) => m === a.m)![0];
        return;
      }
      // mỗi nhịp GIỮ anchor dính bot (chống bot di chuyển + AI trôi), kể cả SAU khi đã phát limbo cho tới khi walk trả
      anchorM.x = me.x + ANCHOR_OFFSET;
      anchorM.y = me.y;
      anchorMc.homeX = me.x + ANCHOR_OFFSET;
      anchorMc.homeY = me.y;
      anchorMc.wanderX = me.x + ANCHOR_OFFSET;
      anchorMc.wanderY = me.y;
      anchorMc.nextWander = w.now + 1e12; // KHÔNG bao giờ wander lại
      anchorMc.target = null; // thỏ hiền (`aggro: 0`) vốn không gây hấn; phòng vệ nếu AI có set mục tiêu
      // Chỉ phát `limbo` khi CLIENT đã thấy thỏ neo: vùng nhìn làm mới mỗi `VIEW_EVERY_TICKS` tick nên patch kế chưa chắc có nó,
      // thỏ thật quanh bot mà hết thì `deathNote` không thấy con thỏ nào (CI main đỏ sau #3625).
      if (!sent && botRoom?.state.monsters?.get(anchorId)) {
        sent = true;
        room.broadcast("limbo", {});
      }
    }, 50);
    const q: QuestDef = { ...QUEST_BY_ID.tru_tho, minRealm: { realm: 1, tier: 0 } };
    let result;
    try {
      result = await walkSingleQuest(client, q, { silent: true, timeoutSec: 90 });
    } finally {
      clearInterval(timer);
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(sent).toBe(true);
    expect(result.success).toBe(false);
    expect(result.error).toContain("| điểm gục: khí huyết");
    expect(result.error).toContain(`quanh bot (<= ${DEATH_FOE_RADIUS} px)`);
    expect(result.error).not.toContain("không có mẫu");
    // bot đang bấm chiêu vào một con thỏ nên mẫu cuối phải thấy thỏ trong bán kính (bắt đột biến thu hẹp bán kính lấy mẫu);
    // KHÔNG đòi thỏ đứng đầu danh sách: danh sách sắp theo số lượng rồi theo tên, quái khác quanh bot (ngẫu nhiên) có thể đứng trước
    expect(result.error).toMatch(DEATH_HAS_THO);
  }, 120_000);
});

describe("quest-walk: rút lui khi nguy (#1757 việc 1)", () => {
  const free = () => false;

  it("decideFleeState: hunt — máu thấp + quái trong tầm thì RÚT; máu thấp nhưng quái xa thì vẫn săn", () => {
    expect(decideFleeState("hunt", FLEE_HP_ENTER - 0.01, FLEE_TRIGGER_RADIUS, 0)).toBe("flee");
    expect(decideFleeState("hunt", FLEE_HP_ENTER - 0.01, FLEE_TRIGGER_RADIUS + 1, 0)).toBe("hunt");
    expect(decideFleeState("hunt", FLEE_HP_ENTER, FLEE_TRIGGER_RADIUS, 0)).toBe("hunt"); // đúng mốc: chưa rút
  });

  it("decideFleeState: hunt — bị vây >= FLEE_SWARM con khi máu dưới FLEE_HP_SWARM thì RÚT dù máu còn trên mốc thường", () => {
    expect(decideFleeState("hunt", FLEE_HP_SWARM - 0.01, 100, FLEE_SWARM)).toBe("flee");
    expect(decideFleeState("hunt", FLEE_HP_SWARM - 0.01, 100, FLEE_SWARM - 1)).toBe("hunt");
    expect(decideFleeState("hunt", FLEE_HP_SWARM, 100, FLEE_SWARM)).toBe("hunt");
    expect(FLEE_SWARM_RADIUS).toBeLessThan(FLEE_TRIGGER_RADIUS);
  });

  it("decideFleeState: độ trễ — đang rút thì giữ RÚT tới FLEE_HP_EXIT hoặc quái ra FLEE_CLEAR_RADIUS; quái xa + máu thấp thì HỒI PHỤC (không săn)", () => {
    // máu 0,6 đã trên mốc vào (0,5) nhưng chưa tới mốc ra: đang rút thì vẫn rút, chưa rút (hunt) thì săn
    expect(decideFleeState("flee", 0.6, 100, 0)).toBe("flee");
    expect(decideFleeState("hunt", 0.6, 100, 0)).toBe("hunt");
    expect(decideFleeState("flee", FLEE_HP_EXIT, 100, 0)).toBe("hunt"); // máu đã về: săn
    expect(decideFleeState("flee", 0.3, FLEE_CLEAR_RADIUS, 0)).toBe("flee"); // quái còn trong CLEAR: vẫn chạy
    // quái đã xa (> FLEE_CLEAR_RADIUS) mà máu vẫn thấp: HỒI PHỤC, KHÔNG săn — nit 4 của B ở #1992, chỗ decideFlee cũ trả hunt
    expect(decideFleeState("flee", 0.3, FLEE_CLEAR_RADIUS + 1, 0)).toBe("recover");
    expect(decideFleeState("flee", 0.6, FLEE_CLEAR_RADIUS + 1, 0)).toBe("recover");
    expect(FLEE_HP_ENTER).toBeLessThan(FLEE_HP_EXIT);
    expect(FLEE_TRIGGER_RADIUS).toBeLessThan(FLEE_CLEAR_RADIUS);
  });

  it("decideFleeState: đã rút bằng đường tốc độ mất máu ở máu CAO thì GIỮ RÚT khi cửa sổ sát thương còn nóng, thoát khi nguội (không nhấp nháy)", () => {
    expect(decideFleeState("flee", 0.9, 100, 1, FLEE_LOSS_ENTER)).toBe("flee"); // máu >= mốc ra nhưng đòn còn dồn: giữ rút
    expect(decideFleeState("flee", 0.9, 100, 1, FLEE_LOSS_ENTER - 0.01)).toBe("hunt"); // đòn nguội: thoát
    expect(decideFleeState("flee", 0.9, 100, 1, 0)).toBe("hunt");
    expect(decideFleeState("flee", 0.9, FLEE_CLEAR_RADIUS + 1, 1, 0.9)).toBe("hunt"); // quái đã xa + máu về: thoát dù cửa sổ nóng
  });

  it("decideFleeState: mất máu NHANH (>= FLEE_LOSS_ENTER trong cửa sổ) thì RÚT sớm dù máu còn cao, nhưng chỉ khi có quái trong tầm", () => {
    expect(decideFleeState("hunt", 0.8, 100, 1, FLEE_LOSS_ENTER)).toBe("flee");
    expect(decideFleeState("hunt", 0.8, 100, 1, FLEE_LOSS_ENTER - 0.01)).toBe("hunt");
    expect(decideFleeState("hunt", 0.8, FLEE_TRIGGER_RADIUS + 1, 0, 0.9)).toBe("hunt"); // không có mối đe doạ gần: không rút
    expect(decideFleeState("hunt", 0.8, 100, 1)).toBe("hunt"); // mặc định không tính tốc độ mất máu
  });

  it("decideFleeState: HỒI PHỤC — quái đã xa mà máu vẫn dưới FLEE_HP_EXIT thì đứng uống đan (không săn), cho tới khi máu về mốc ra mới săn", () => {
    // đang hồi phục, máu vẫn thấp, quái xa: tiếp tục hồi (không săn, không chạy)
    expect(decideFleeState("recover", 0.3, FLEE_CLEAR_RADIUS + 1, 0)).toBe("recover");
    expect(decideFleeState("recover", FLEE_HP_EXIT - 0.01, 500, 0)).toBe("recover");
    // máu đã về mốc ra: trở lại săn
    expect(decideFleeState("recover", FLEE_HP_EXIT, 500, 0)).toBe("hunt");
    expect(decideFleeState("recover", 1, 500, 0)).toBe("hunt");
  });

  it("decideFleeState: HỒI PHỤC — quái quay lại gần mà máu vẫn thấp thì lại RÚT (không đứng yên chịu đòn); quái gần + máu về thì săn", () => {
    expect(decideFleeState("recover", 0.4, FLEE_TRIGGER_RADIUS, 1)).toBe("flee");
    expect(decideFleeState("recover", 0.4, 100, 1, FLEE_LOSS_ENTER)).toBe("flee");
    expect(decideFleeState("recover", FLEE_HP_EXIT, 100, 1)).toBe("hunt"); // quái gần nhưng máu đã về: săn, không chạy thừa
  });

  it("decideFleeState: hunt — máu thấp nhưng quái ở khe giữa (FLEE_TRIGGER_RADIUS..FLEE_CLEAR_RADIUS) thì vẫn săn, không nhảy vọt", () => {
    expect(decideFleeState("hunt", 0.6, FLEE_TRIGGER_RADIUS + 1, 0)).toBe("hunt");
    expect(decideFleeState("hunt", FLEE_HP_ENTER - 0.01, FLEE_CLEAR_RADIUS, 0)).toBe("hunt"); // quái ngoài TRIGGER: chưa rút
  });

  it("pushHit: gom đòn, bỏ đòn cũ hơn cửa sổ, bỏ số không hợp lệ", () => {
    const buf: HitEvent[] = [];
    pushHit(buf, 1000, 100);
    pushHit(buf, 2000, 50);
    pushHit(buf, 2500, Number.NaN);
    pushHit(buf, 2600, -5);
    pushHit(buf, 2700, 0);
    expect(buf.map((h) => h.amount)).toEqual([100, 50]);
    pushHit(buf, 1000 + FLEE_LOSS_WINDOW_MS, 7); // đòn lúc 1000 đúng mép cửa sổ: còn giữ
    expect(buf.map((h) => h.amount)).toEqual([100, 50, 7]);
    pushHit(buf, 1000 + FLEE_LOSS_WINDOW_MS + 1, 9); // quá mép: bỏ
    expect(buf.map((h) => h.amount)).toEqual([50, 7, 9]);
  });

  it("recentDamageRatio: tổng sát thương trong cửa sổ / khí huyết tối đa (đan hồi huyết KHÔNG che sát thương đã nhận)", () => {
    const now = 10_000;
    const hits: HitEvent[] = [
      { at: now - 5000, amount: 900 }, // quá cửa sổ
      { at: now - 2500, amount: 100 },
      { at: now - 1000, amount: 200 },
    ];
    expect(recentDamageRatio(hits, now, 1000)).toBeCloseTo(0.3, 10);
    expect(
      recentDamageRatio([{ at: now - FLEE_LOSS_WINDOW_MS, amount: 500 }], now, 1000),
    ).toBeCloseTo(0.5, 10);
    expect(recentDamageRatio([{ at: now - FLEE_LOSS_WINDOW_MS - 1, amount: 500 }], now, 1000)).toBe(
      0,
    );
    expect(recentDamageRatio([], now, 1000)).toBe(0);
    expect(recentDamageRatio(hits, now, 0)).toBe(0);
  });

  it("isFleeThreat: chỉ quái gây hấn là mối đe doạ (thỏ hiền, loài lạ không)", () => {
    expect(isFleeThreat("lang")).toBe(true);
    expect(isFleeThreat("da_lang")).toBe(true);
    expect(isFleeThreat("tho")).toBe(false);
    expect(isFleeThreat("khong_co_loai_nay")).toBe(false);
    expect(isFleeThreat("constructor")).toBe(false); // khoá thừa kế từ Object không phải loài quái
  });

  it("travelRetryDelayMs: chờ hết khóa giao chiến khi 'Đang giao chiến'; chờ ngắn khi 'Phải đứng gần cổng'; KHÔNG retry lý do khác", () => {
    // "Đang giao chiến": server khóa qua cổng TRAVEL_COMBAT_LOCK_MS kể từ lần bị đánh cuối (systems/travel.ts)
    // -> bot phải chờ hết khóa (+ margin) rồi mới gửi lại, KHÔNG retry ngay (flake #2031 dòng 1522).
    expect(travelRetryDelayMs("Đang giao chiến, chưa qua cổng được.")).toBe(
      TRAVEL_COMBAT_LOCK_MS + 500,
    );
    // "Phải đứng gần cổng": chỉ cần chờ ngắn để vị trí hội tụ rồi gửi lại.
    expect(travelRetryDelayMs("Phải đứng gần cổng mới đi qua được.")).toBe(200);
    // Lý do khác / không có toast: 0 -> KHÔNG retry (đừng vòng lặp vô ích).
    expect(travelRetryDelayMs("Cổng vừa mở, chờ một lát.")).toBe(0);
    expect(travelRetryDelayMs("")).toBe(0);
  });

  it("needReapproachPortal: chỉ kéo lại khi 'phải đứng gần cổng' VÀ bot THẬT sự còn xa cổng (vượt portal.r + PORTAL_SLACK)", () => {
    // "Phải đứng gần cổng" + bot xa cổng (vượt ngưỡng server: portal.r=64 + PORTAL_SLACK=24 = 88): CẦN kéo lại
    // bằng moveTo trước khi gửi travel — ca cũ đứng yên retry vô ích (flake #2031 job 155026123215).
    expect(needReapproachPortal("Phải đứng gần cổng mới đi qua được.", 200, 64)).toBe(true);
    // Ngay tại biên: dist == portal.r + PORTAL_SLACK thì server ĐÃ chấp nhận (dùng `>` nên KHÔNG cần kéo).
    expect(needReapproachPortal("Phải đứng gần cổng mới đi qua được.", 64 + PORTAL_SLACK, 64)).toBe(
      false,
    );
    // Bot đã vào tầm (dist < ngưỡng): chỉ tick chậm -> gửi lại là đủ, KHÔNG gọi moveTo vô ích.
    expect(needReapproachPortal("Phải đứng gần cổng mới đi qua được.", 48, 64)).toBe(false);
    // Lý do khác ("Đang giao chiến"): KHÔNG phải kéo vị trí (chờ hết khóa), dù có xa cổng.
    expect(needReapproachPortal("Đang giao chiến, chưa qua cổng được.", 200, 64)).toBe(false);
    expect(needReapproachPortal("", 200, 64)).toBe(false);
  });

  it("fleeAngle: không có quái thì null; một con phía đông thì chạy về phía tây", () => {
    expect(fleeAngle(0, 0, [], free)).toBeNull();
    const a = fleeAngle(0, 0, [{ x: 100, y: 0 }], free)!;
    expect(Math.cos(a)).toBeCloseTo(-1, 5);
    expect(Math.sin(a)).toBeCloseTo(0, 5);
  });

  it("fleeAngle: quái gần nặng hơn quái xa (con ở phía đông cách 50 thắng hai con ở phía tây cách 300)", () => {
    const a = fleeAngle(
      0,
      0,
      [
        { x: 50, y: 0 },
        { x: -300, y: 0 },
        { x: -300, y: 1 },
      ],
      free,
    )!;
    expect(Math.cos(a)).toBeLessThan(0); // vẫn chạy về phía tây, ngược con gần
  });

  it("fleeAngle: hướng ngược bầy bị chặn thì xoay sang hướng thông (không đâm vào tường)", () => {
    // bầy ở phía đông, tường chặn mọi điểm có x < -10: hướng tây bị chặn nên phải xoay lệch
    const wall = (px: number, _py: number) => px < -10;
    const a = fleeAngle(0, 0, [{ x: 100, y: 0 }], wall)!;
    expect(wall(Math.cos(a) * 56, Math.sin(a) * 56)).toBe(false);
    expect(Math.abs(Math.sin(a))).toBeGreaterThan(0.5); // đã lệch hẳn khỏi trục đông tây
  });

  it("fleeAngle: bị chặn mọi hướng thì trả góc gốc (không ném lỗi, không null)", () => {
    const a = fleeAngle(0, 0, [{ x: 100, y: 0 }], () => true)!;
    expect(Math.cos(a)).toBeCloseTo(-1, 5);
  });
  it("máy chủ thật: bot bị sói dồn một phía khi máu thấp thì RÚT LUI ngược phía sói và KHÔNG bấm chiêu trong lúc rút", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-flee-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-flee-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    let roomId = "";
    let sessionId = "";
    const origJoin = client.joinOrCreate.bind(client);
    client.joinOrCreate = async (...args: any[]) => {
      const rm = await (origJoin as any)(...args);
      roomId = rm.roomId;
      sessionId = rm.sessionId;
      // Ghi tổng hướng (dx) của MỌI input RÚT trong cửa sổ quan sát NGAY Ở DÂY GỬI ĐI (bot tăng `botFleeStats.frames` trước khi gửi nên input nào làm `frames` tăng là input rút): bắt đột biến đảo dấu
      // ở đúng dòng gửi input. Dồn CẢ cửa sổ (KHÔNG chỉ tám đầu): dưới tải full-suite, vài khung rút đầu bot có thể đang xoay `fleeAngle` tránh vật cản (cây) => cos gần 0,
      // cộng dồn tám đầu ra ~0 (H đo +0.08, flake 3,3 %) => đỏ oan. Cửa sổ chạy đến khi bot rút net 40 px tây nên khung chạy thẳng tây chiếm đa số => net dx âm vững.
      const origSend = rm.send.bind(rm);
      rm.send = (type: string | number, message?: any, ...rest: any[]) => {
        if (type === "input" && botFleeStats.frames > seenFleeFrames) {
          seenFleeFrames = botFleeStats.frames;
          sentFleeDxSum += message?.dx ?? 0;
          sentFleeDySum += message?.dy ?? 0;
          sentFleeCount++;
        }
        return (origSend as any)(type, message, ...rest);
      };
      return rm;
    };
    // Phải có >= FLEE_DIR_MIN input rút đã gửi (răng: bot thực sự vào rút đủ lâu, KHÔNG bỏ nhánh gửi input rút).
    const FLEE_DIR_MIN = 8;
    let sentFleeDxSum = 0;
    let sentFleeDySum = 0;
    let sentFleeCount = 0;
    let seenFleeFrames = 0;
    // Hướng thoát D đã chọn (đơn vị): thả sói về -D, bot flee theo +D. Mặc định tây, đặt khi inject.
    let fleeDirX = -1;
    let fleeDirY = 0;
    // Cửa sổ có kết thúc BẰNG TIẾN ĐỘ rút (bot net-chạy >= FLEE_MOVED_PX dọc +D) hay hết hạn 8s? Răng VỮNG cho đột biến flee ngược:
    // bot flee về -D vào sói KHÔNG bao giờ đạt +40 dọc +D => hết hạn => fledViaProgress=false => ĐỎ (với MỌI hướng D, vì +D luôn thông).
    let fledViaProgress = false;
    botKitStats.casts = 0;
    botFleeStats.entered = 0;
    botFleeStats.frames = 0;
    botFleeStats.castsWhileFleeing = 0;
    let injected = false;
    let ended = false;
    let observeFrom = 0;
    // #3381: fleeAngle (quest-walk.ts) tránh TỔNG mọi quái gây hấn trong tầm bot (foeList), KHÔNG chỉ 4 sói ta thả. Quái ngẫu
    // nhiên trong phòng gần bot phía +D có thể nặng hơn sói => fleeAngle lệch / ngược => bot chạy sai hướng, fleeProgress ~0 hoặc
    // âm (mẫu đỏ CI: -553px vào sói; frames=160 vẫn đỏ). Sửa: dọn SẠCH quái gây hấn quanh bot — TRƯỚC khi thả sói VÀ giữ sạch mỗi
    // nhịp (TRỪ 4 sói ta thả) => fleeAngle chỉ về +D (xa sói), bot chạy thẳng thoát, deterministik. KHÔNG đổi cửa sổ sang đếm khung /
    // nới hạn: mẫu frames=160 mà vẫn đỏ chứng tỏ KHÔNG phải thiếu khung do tải.
    // Bán kính = DEATH_FOE_RADIUS (400): bot's foeList (quest-walk.ts) chỉ quái trong bán kính này => dọn SẠCH hết trong này thì
    // fleeAngle CHỈ còn bị 4 sói ta thả chi phối. (260 thiếu: quái 260-400 vẫn lệch fleeAngle ra khỏi hành lang +D => bot xoay vào
    // tường đứng yên — mẫu đỏ 1/12: sentFleeProgress=85.5 mà fleeProgress=4.5.)
    const FLEE_ISO_RADIUS = DEATH_FOE_RADIUS;
    const injectedWolfIds = new Set<string>();
    // Đo chỉ trong các khoảng 50 ms bot ĐANG rút (có thêm input rút): ngoài khoảng đó bot có thể vào / ra chế độ rút (khí huyết, đàn sói đổi chỗ) và đi săn, đo cả lúc đó thì đỏ oan
    // dưới tải (đã gặp: bot đuổi con thỏ về phía đông 235 px giữa hai đợt rút). Hướng rút = tổng dịch chuyển trục x của các khoảng rút; "không bấm chiêu khi rút" đo thẳng bằng
    // `botFleeStats.castsWhileFleeing` (bộ đếm trong chính mã bot), không phụ thuộc nhịp.
    let lastX = 0;
    let lastY = 0;
    let lastFrames = 0;
    // Dịch chuyển tịnh của bot DỌC TRỤC THOÁT +D (tích `(Δx·fleeDirX + Δy·fleeDirY)` trên các khoảng bot đang rút). Robust theo địa hình:
    // dù bot rẽ vật cản, net-dịch vẫn dọc +D (xa sói) vì +D là hướng đã thám thông (#2031: ca cũ đo trục x cố định → bot rơi điểm tây chặn
    // thì fleeDx flip dương = dx=+81 đỏ oan).
    let fleeProgress = 0;
    // Theo dõi bot CHẾT thật (p.dead do beginLimbo) trong cửa sổ quan sát: chết => hồi sinh về trấn (applyRebirth đặt p.x = spot.x,
    // dịch hàng trăm px ĐÔNG) làm hỏng fleeDx (#2031: A gặp fleeDx=+439). Mục tiêu là bot KHÔNG được chết => assert botDied===false dưới.
    let botDied = false;
    // Cửa sổ quan sát theo ĐIỀU KIỆN, không theo mốc thời gian cố định (chập chờn #2031: máy tải thì bot chưa kịp nhích 20 px trong 600 ms): kết thúc khi bot đã rút đủ xa
    // về phía tây hoặc hết hạn rộng (lúc đó ca đỏ thật: bot không chạy)
    const FLEE_MOVED_PX = 40;
    const FLEE_OBSERVE_MAX_MS = 8000;
    // Bot Luyện Khí thật chỉ ~176 khí huyết; bốn sói + quái ngẫu nhiên gây hấn đủ hạ bot trong cửa sổ dưới tải CI nặng (A gặp
    // fleeDx=+439 — bot chết rồi hồi sinh về trấn, dịch hàng trăm px ĐÔNG làm hỏng phép đo). Nâng maxHp lên cao rồi ghim hp ở 65 %:
    // vẫn đủ thấp để bot ở chế độ rút "bị vây >= 4 khi dưới 70 %" (hp/maxHp = 0,65), nhưng đệm khí huyết (~1300) lớn hơn bất kỳ
    // sát thương nào bốn sói gây được trong cả cửa sổ 8 s => bot KHÔNG thể chết trong lúc đo, fleeDx KHÔNG bao giờ bị hồi sinh làm hỏng.
    const FLEE_TEST_MAX_HP = 2000;
    const timer = setInterval(() => {
      const room: any = roomId ? matchMaker.getLocalRoomById(roomId) : null;
      if (!room) return;
      const w = room.world;
      const p = w.state.players.get(sessionId);
      if (!p) return;
      if (!injected && botKitStats.casts > 0) {
        // Bot đang săn: nâng maxHp, hạ khí huyết xuống 65 % rồi thả bốn sói gây hấn về phía -D (đối diện HƯỚNG THOÁT đã thám thông) cách
        // 120 px: đúng đường "bị vây >= 4 con khi dưới 70 %", đệm máu lớn (xem FLEE_TEST_MAX_HP) để bốn con đánh cùng nhịp KHÔNG hạ nổi bot.
        // Thám hướng thoát D TRƯỚC khi thả sói => `fleeAngle` cơ sở chỉ về +D (xa sói) và vì +D thông nên bot CHẠY THẲNG thoát — deterministik
        // dù path săn phân kỳ theo scheduling (#2031: ca cũ thả sói ĐÔNG + bắt bot rút TÂY cố định → bot rơi điểm tây chặn thì fleeAngle xoay
        // đông → dx=+81 đỏ oan; nay thả sói về phía đối diện hướng thoát thông nên luôn flee vào khoảng trống).
        // Bot đang đi qua lối hẹp thì KHÔNG hướng nào thông: chờ nhịp sau, bot đi tiếp sẽ ra chỗ thoáng. Trước đây báo lỗi ngay nên đỏ oan ~1/8 lượt; không bao giờ có chỗ thoáng thì
        // `injected` vẫn false và ca đỏ ở dưới.
        const fleeDir = findOpenDirection(w.map, p.x, p.y);
        if (!fleeDir) return;
        // #3381: dọn SẠCH quái gây hấn gần bot TRƯỚC khi thả sói, để fleeAngle chỉ bị 4 sói ta thả chi phối (xem FLEE_ISO_RADIUS).
        const isoIds: string[] = [];
        w.state.monsters.forEach((m: any, id: string) => {
          if (isFleeThreat(m.kind) && Math.hypot(m.x - p.x, m.y - p.y) <= FLEE_ISO_RADIUS)
            isoIds.push(id);
        });
        for (const id of isoIds) {
          w.state.monsters.delete(id);
          w.mctrl.delete(id);
        }
        injected = true;
        p.maxHp = FLEE_TEST_MAX_HP;
        p.hp = Math.floor(FLEE_TEST_MAX_HP * 0.65);
        const fleeDirXy = fleeDir!;
        fleeDirX = fleeDirXy.dx;
        fleeDirY = fleeDirXy.dy;
        const sx = p.x - fleeDirXy.dx * 120;
        const sy = p.y - fleeDirXy.dy * 120;
        for (let i = 0; i < 4; i++) {
          const wid = addMonster(w, "lang", sx + fleeDirXy.dx * (i * 20), sy + (i - 1.5) * 25);
          injectedWolfIds.add(wid.id); // TRỪ sói ta thả khỏi đợt dọn mỗi nhịp dưới
        }
        // Ép ô chiêu SẴN SÀNG và đặt một con thỏ (mục tiêu săn) sát bot phía -D: nếu bot KHÔNG đang rút thì nó sẽ bấm chiêu ngay
        botKitStats.ready?.clear();
        addMonster(w, "tho", p.x - fleeDirXy.dx * 40, p.y - fleeDirXy.dy * 40);
      }
      if (injected && !ended) {
        // Giữ maxHp cao + khí huyết ở 65 % MỌI nhịp: đan hồi huyết của bot muốn hồi máu trong vài chục ms, và applyStats (lên bậc /
        // trang bị) có thể ghi maxHp về mức Luyện Khí ~176 — ghim lại để đệm máu lớn luôn giữ, bot KHÔNG chết trong cửa sổ (#2031).
        p.maxHp = FLEE_TEST_MAX_HP;
        p.hp = Math.floor(FLEE_TEST_MAX_HP * 0.65);
        // #3381: giữ sạch quái gây hấn lọt gần bot mỗi nhịp (TRỪ 4 sói ta thả) để quái ngẫu nhiên KHÔNG xen vào fleeAngle giữa chừng
        // (mẫu đỏ frames=160: bot xoay flee tránh quái xen => net ~0). Sói ta thả được giữ bởi injectedWolfIds nên bầy vẫn >= 4 => bot ở flee.
        const isoMidIds: string[] = [];
        w.state.monsters.forEach((m: any, id: string) => {
          if (injectedWolfIds.has(id)) return;
          if (isFleeThreat(m.kind) && Math.hypot(m.x - p.x, m.y - p.y) <= FLEE_ISO_RADIUS)
            isoMidIds.push(id);
        });
        for (const id of isoMidIds) {
          w.state.monsters.delete(id);
          w.mctrl.delete(id);
        }
        // Ghi lại nếu bot VẪN chết thật (p.dead do beginLimbo) — không nên xảy ra với đệm máu lớn; assert botDied===false dưới để ca đỏ có chẩn đoán.
        if (p.dead) botDied = true;
        if (botFleeStats.frames > 0 && observeFrom === 0) {
          observeFrom = Date.now();
          lastX = p.x;
          lastY = p.y;
          lastFrames = botFleeStats.frames;
        }
        if (observeFrom > 0) {
          // Khoảng này bot ĐANG rút: cộng dịch chuyển DỌC TRỤC THOÁT +D (không phải trục x cố định — robust theo địa hình, xem khai báo fleeProgress)
          if (botFleeStats.frames > lastFrames)
            fleeProgress += (p.x - lastX) * fleeDirX + (p.y - lastY) * fleeDirY;
          lastX = p.x;
          lastY = p.y;
          lastFrames = botFleeStats.frames;
        }
        // Kết thúc cửa sổ quan sát: (1) bot đã RÚT đủ xa dọc trục thoát +D (bắt được hành vi rút); (2) hết hạn 8s (safety-net chống treo).
        // (result sẽ trả bot_died async từ tin limbo — walkSingleQuest bắt vào result.error nên đã sẵn khi await xong, không cần chờ.)
        if (observeFrom > 0) {
          // (1) bot đã RÚT đủ xa dọc trục thoát +D (bắt được hành vi rút); (2) hết hạn 8s (safety-net chống treo). Phân biệt hai lối kết
          // thúc để `fledViaProgress` làm răng: ca đúng chạy thoát via (1); đột biến flee ngược chỉ tới (2) => fledViaProgress=false => ĐỎ.
          const byProgress = fleeProgress >= FLEE_MOVED_PX && sentFleeCount >= FLEE_DIR_MIN;
          const byTimeout = Date.now() - observeFrom >= FLEE_OBSERVE_MAX_MS;
          if (byProgress || byTimeout) {
            ended = true;
            if (byProgress) fledViaProgress = true;
            room.broadcast("limbo", {}); // kết thúc lượt chạy sau cửa sổ quan sát
          }
        }
      }
    }, 50);
    const q: QuestDef = { ...QUEST_BY_ID.tru_tho, minRealm: { realm: 1, tier: 0 } };
    let result;
    try {
      // walkSingleQuest tự bắt abort (kể cả bot nhận tin limbo từ broadcast limbo dưới) và TRẢ result.error — KHÔNG throw,
      // nên result đã sẵn với .error khi await xong, KHÔNG cần vòng chờ result nữa (#2031: vòng chờ cũ vô ích vì result đã resolve).
      result = await walkSingleQuest(client, q, { silent: true, timeoutSec: 90 });
    } finally {
      clearInterval(timer);
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(injected).toBe(true);
    // Bot KHÔNG được chết thật trong cửa sổ đo: chết => hồi sinh về trấn (applyRebirth đặt p.x = spot.x, dịch hàng trăm px) làm hỏng
    // fleeProgress (#2031: A gặp fleeDx=+439). Đệm máu lớn (FLEE_TEST_MAX_HP) phải giữ bot sống — đây là răng của việc ngăn chết.
    expect(
      botDied,
      `bot chết thật trong cửa sổ đo (fleeProgress=${fleeProgress.toFixed(1)} frames=${botFleeStats.frames}): đệm máu FLEE_TEST_MAX_HP=${FLEE_TEST_MAX_HP} không giữ được bot — sói hạ nổi, cần nâng đệm hoặc khoá sát thương`,
    ).toBe(false);
    expect(
      ended,
      `kết quả: ${JSON.stringify(result)} frames=${botFleeStats.frames} entered=${botFleeStats.entered}`,
    ).toBe(true);
    expect(botFleeStats.entered).toBeGreaterThan(0);
    expect(botFleeStats.frames).toBeGreaterThan(0);
    expect(result.error).toContain("bot_died");
    // (a) RĂNG CHÍNH — bot THẬT SỰ chạy thoát: cửa sổ PHẢI kết thúc BẰNG TIẾN ĐỘ rút (bot net-chạy >= 40px dọc +D), KHÔNG phải hết hạn 8s.
    //     Vững cho đột biến flee ngược với MỌI hướng D: bot flee về -D vào sói KHÔNG bao giờ đạt +40 dọc +D => hết hạn => fledViaProgress=false
    //     => ĐỎ. Ca đúng: +D đã thám thông => bot chạy thoát >= 40px => ended via progress => GREEN, robust dưới tải full-suite (#2031: ca cũ
    //     cố định thả sói ĐÔNG + bắt rút TÂY, bot rơi điểm tây chặn thì fleeAngle xoay đông → dx=+81 đỏ oan; nay thả sói về -D của hướng thoát
    //     thông nên luôn flee vào khoảng trống).
    // CHẨN ĐOÁN LÚC ĐỎ (#3381, Refs #2031): ca đỏ CI (run 52265528915) nhận fledViaProgress=false — cửa sổ kết thúc BY TIMEOUT chứ KHÔNG by
    // progress. In đầy đủ các phép đo để lượt đỏ SAU tự chẩn (không cần tải log thủ công): fleeProgress/sentFleeCount so ngưỡng + thời gian quan
    // sát thực so hạn FLEE_OBSERVE_MAX_MS. Red => bot KHÔNG tích đủ tiến độ trong hạn dưới tải full-suite => tái hiện + sửa gốc rễ, KHÔNG chỉ nới hạn.
    expect(
      fledViaProgress,
      `fledViaProgress=false: cửa sổ quan sát kết thúc KHÔNG bằng tiến độ rút (by timeout). ` +
        `fleeProgress=${fleeProgress.toFixed(1)}px (DI CHUYỂN THẬT dọc +D, cần >= ${FLEE_MOVED_PX}) | ` +
        `sentFleeProgress=${(sentFleeDxSum * fleeDirX + sentFleeDySum * fleeDirY).toFixed(1)}px (LỆNH GỬI chiếu +D) | ` +
        `sentFleeCount=${sentFleeCount} (cần >= ${FLEE_DIR_MIN}) | ` +
        `botFleeStats.frames=${botFleeStats.frames} | ` +
        `quan sat ${observeFrom > 0 ? Math.round(Date.now() - observeFrom) + "ms" : "chưa bắt đầu"} (hạn FLEE_OBSERVE_MAX_MS=${FLEE_OBSERVE_MAX_MS}) | ` +
        `botDied=${botDied}. ` +
        `#3381 chẩn: nếu sentFleeProgress>0 nhưng fleeProgress<0 => bot GỬI đúng hướng +D nhưng SERVER đẩy ngược (bị chặn/vòng lại do va chạm) — KHÔNG phải flake tải, là lỗi đo/di chuyển; ` +
        `nếu sentFleeProgress<=0 => bot tự gửi sai hướng flee. Red => in đủ hai chiếu này để phân ca, KHÔNG chỉ nới hạn.`,
    ).toBe(true);
    // (b) Bot gửi >= FLEE_DIR_MIN input rút (răng: vào branch gửi input rút, KHÔNG bỏ) VÀ tổng chiếu hướng gửi lên +D dương mạnh
    //     (bot CHỦ ĐỘNG flee vào khoảng trống, KHÔNG chỉ trôi): mỗi input flee chiếu ~1, >= 8 khung => > 3; đột biến gửi sai hướng => ĐỎ.
    expect(sentFleeCount).toBeGreaterThanOrEqual(FLEE_DIR_MIN);
    const sentFleeProgress = sentFleeDxSum * fleeDirX + sentFleeDySum * fleeDirY;
    expect(
      sentFleeProgress,
      `tổng chiếu ${sentFleeCount} input rút lên trục thoát +D = ${sentFleeProgress.toFixed(2)} (bot phải chủ động chạy dọc +D, xa đàn sói phía -D)`,
    ).toBeGreaterThan(3);
    // (c) net-dịch chuyển của bot dọc +D > 0 (bot thực sự ra xa đàn sói; bot KHÔNG chết nên không có hồi sinh dịch chuyển làm hỏng phép đo)
    expect(
      fleeProgress,
      `bot chạy ${fleeProgress.toFixed(1)} px dọc trục thoát +D (botDied=${botDied}: bot KHÔNG chết nên không có hồi sinh dịch chuyển làm hỏng phép đo)`,
    ).toBeGreaterThan(0);
    // (d) trong lúc rút KHÔNG bấm chiêu: bắt đột biến bỏ `continue` sau khi gửi input rút (đo thẳng trong mã bot, tất định)
    expect(botFleeStats.castsWhileFleeing).toBe(0);
  }, 120_000);
  it("máy chủ thật: bot vào HỒI PHỤC khi quái đã xa mà máu thấp — đứng yên uống đan, KHÔNG bắn con mồi, giữ trạng thái cho tới khi máu về (#2032 việc 1; răng dòng nối recover trong walkSingleQuest)", async () => {
    // Răng cho dòng nối `else if (next === "recover")` + `fleeState = next` (KHÔNG phải hàm thuần decideFleeState):
    // bot đang RÚT (flee), rồi sói ra xa hơn FLEE_CLEAR_RADIUS mà máu vẫn thấp => PHẢI đứng yên HỒI PHỤC (uống đan, KHÔNG săn), chứ KHÔNG về hunt rồi bắn thỏ.
    // Bắt cả hai đột biến A/C: (W1) bỏ nhánh recover => bot quay lại săn; (W2) `fleeState = next` -> `fleeState = "hunt"` => máy trạng thái quên prevState, một khung sau lại về hunt rồi bắn.
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-recover-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-recover-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    let roomId = "";
    let sessionId = "";
    const origJoin = client.joinOrCreate.bind(client);
    client.joinOrCreate = async (...args: any[]) => {
      const rm = await (origJoin as any)(...args);
      roomId = rm.roomId;
      sessionId = rm.sessionId;
      return rm;
    };
    botKitStats.casts = 0;
    botFleeStats.entered = 0;
    botFleeStats.frames = 0;
    botFleeStats.castsWhileFleeing = 0;
    botFleeStats.recoverFrames = 0;
    let injected = false; // đã thả sói => bot vào flee
    let wolvesFar = false; // đã dời sói ra xa => bot phải quyết định: recover (đúng) hay về hunt rồi bắn (W1/W2)
    let recoverStarted = false;
    let ended = false;
    let castsAtRecoverStart = 0; // số chiêu ngay khi vào recover — đo bot KHÔNG bắn thỏ trong recover
    const RECOVER_MIN_FRAMES = 5; // >= 5 khung đứng recover (~250 ms): W2 chỉ cho ~1-2 khung rồi về hunt => tách rõ
    const timer = setInterval(() => {
      const room: any = roomId ? matchMaker.getLocalRoomById(roomId) : null;
      if (!room) return;
      const w = room.world;
      const p = w.state.players.get(sessionId);
      if (!p) return;
      // VÁ flake #3381: khoá Ô đan hồi (slot 0/1) => bot KHÔNG thể uống đan kéo máu vượt FLEE_HP_EXIT(0.8).
      // Set NULL (KHÔNG phải qty=0): useItem hồi máu TRƯỚC khi trừ ô, qty=0 vẫn hồi trọn một lượt rồi mới null => vẫn lọt máu.
      // Null ô => `def` undefined => useItem return sớm => máu CHỈ do pin `p.hp=0.65` điều khiển. Dưới tải full-suite,
      // sleep(50) của bot trong recover bị kéo dài > cooldown đan 1500ms => đan từng hồi lọt (flake thật); khoá đan dứt điểm đua này.
      const r = w.ready(sessionId);
      if (r) {
        r.c.inv[0] = null;
        r.c.inv[1] = null;
      }
      if (!injected && botKitStats.casts > 0) {
        // Bot đang săn: thả bốn sói gây hấn dồn phía ĐÔNG (100-160 px) => đường "bị vây >= 4 khi < 70 %" vào flee
        injected = true;
        for (let i = 0; i < 4; i++) addMonster(w, "lang", p.x + 100 + i * 20, p.y + (i - 1.5) * 25);
      }
      if (injected && !ended) {
        // GIỮ máu thấp MỌI khung: đan hồi của bot sẽ kéo máu về nếu để hở vài khung — một khi máu vượt mốc vào/ở flee, bot không bao giờ vào flee mà đi săn, hoàn thành nhiệm vụ rồi dứt ca (đã gặp: tru_tho xong trong 9 s, recoverFrames = 0).
        p.hp = Math.floor(p.maxHp * 0.65);
        if (!wolvesFar && botFleeStats.frames > 0) {
          // Bot đã chạy flee vài khung: DỜI BẢY sói ra xa hơn FLEE_CLEAR_RADIUS (600 px phía đông — vượt cả DEATH_FOE_RADIUS 400 nên bot coi là "đã xa"),
          // thả một con thỏ sát bot (mồi săn). Bot ở trạng thái flee mà quái đã xa + máu thấp => PHẢI vào recover (đúng), chứ KHÔNG về hunt rồi bắn (W1/W2).
          wolvesFar = true;
          for (const m of w.state.monsters.values())
            if (m && m.kind === "lang") {
              m.x = p.x + 600;
              m.y = p.y;
            }
          addMonster(w, "tho", p.x + 40, p.y);
        }
        if (wolvesFar) {
          // Giữ sói xa (theo bot đang chạy) + máu thấp suốt cửa sổ: bot ở recover liên tục cho tới RECOVER_MIN_FRAMES
          for (const m of w.state.monsters.values())
            if (m && m.kind === "lang") {
              m.x = p.x + 600;
              m.y = p.y;
            }
          if (!recoverStarted && botFleeStats.recoverFrames > 0) {
            recoverStarted = true;
            castsAtRecoverStart = botKitStats.casts;
          }
          if (recoverStarted && botFleeStats.recoverFrames >= RECOVER_MIN_FRAMES) {
            ended = true;
            room.broadcast("limbo", {}); // kết thúc lượt chạy sau khi đã quan sát đủ recover
          }
        }
      }
    }, 50);
    const q: QuestDef = { ...QUEST_BY_ID.tru_tho, minRealm: { realm: 1, tier: 0 } };
    let result;
    try {
      result = await walkSingleQuest(client, q, { silent: true, timeoutSec: 90 });
    } finally {
      clearInterval(timer);
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(injected).toBe(true);
    expect(
      ended,
      `kết quả: ${JSON.stringify(result)} recoverFrames=${botFleeStats.recoverFrames} frames=${botFleeStats.frames} entered=${botFleeStats.entered}`,
    ).toBe(true);
    // (i) bot THẬT SỰ vào recover và ở đó đủ lâu (>= 5 khung): W1 (bỏ nhánh) => recoverFrames = 0; W2 (quên prevState) => ~1-2 khung rồi về hunt
    expect(botFleeStats.recoverFrames).toBeGreaterThanOrEqual(RECOVER_MIN_FRAMES);
    // (ii) trong recover KHÔNG bắn con thỏ: casts KHÔNG tăng so với lúc vào recover (đo thẳng trong mã bot, tất định) — W1/W2 bắn thỏ => casts tăng => ĐỎ
    expect(botKitStats.casts).toBe(castsAtRecoverStart);
    // (iii) KHÔNG bấm chiêu nào khi đang rút/hồi phục (bộ đếm trong mã bot)
    expect(botFleeStats.castsWhileFleeing).toBe(0);
  }, 120_000);
  it("máy chủ thật: bot nhận đòn dồn 30 % trong tích tắc (một con sói, máu còn đầy) vẫn rút qua đường tốc độ mất máu", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-flee2-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-flee2-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    let roomId = "";
    let sessionId = "";
    const origJoin = client.joinOrCreate.bind(client);
    client.joinOrCreate = async (...args: any[]) => {
      const rm = await (origJoin as any)(...args);
      roomId = rm.roomId;
      sessionId = rm.sessionId;
      return rm;
    };
    botKitStats.casts = 0;
    botFleeStats.entered = 0;
    botFleeStats.frames = 0;
    let injected = false;
    let ended = false;
    const timer = setInterval(() => {
      const room: any = roomId ? matchMaker.getLocalRoomById(roomId) : null;
      if (!room) return;
      if (!injected && botKitStats.casts > 0) {
        const w = room.world;
        const p = w.state.players.get(sessionId);
        if (!p) return;
        injected = true;
        // MỘT con sói (swarm = 1), khí huyết ĐẦY (mốc 50 % và mốc bị vây không kích hoạt), nhưng máy chủ báo bot vừa nhận một đòn 30 % khí huyết tối đa:
        // chỉ còn đường tốc độ mất máu (tin `dmg` có `target` = sessionId của bot, như `combat.ts`)
        addMonster(w, "lang", p.x + 100, p.y);
        room.broadcast("dmg", {
          target: sessionId,
          amount: p.maxHp * 0.3,
          x: p.x,
          y: p.y,
          toPlayer: true,
        });
      }
      if (injected && !ended) {
        // ghim khí huyết ĐẦY mỗi nhịp: con sói duy nhất không được tự hạ bot dưới 50 % (khi đó đường rút thường chạy thay, đột biến bỏ dòng nối `pushHit` sống 1/9 lượt)
        const p = room.world.state.players.get(sessionId);
        if (p) p.hp = p.maxHp;
      }
      if (injected && !ended && botFleeStats.frames > 0) {
        ended = true;
        room.broadcast("limbo", {});
      }
    }, 50);
    const q: QuestDef = { ...QUEST_BY_ID.tru_tho, minRealm: { realm: 1, tier: 0 } };
    let result;
    try {
      result = await walkSingleQuest(client, q, { silent: true, timeoutSec: 90 });
    } finally {
      clearInterval(timer);
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(injected).toBe(true);
    expect(botFleeStats.entered).toBeGreaterThan(0);
    expect(botFleeStats.frames).toBeGreaterThan(0);
    expect(result.error).toContain("bot_died");
  }, 120_000);
});

describe("quest-walk: mở rộng tuần tra khi bí (#1757, quái đích không thấy)", () => {
  const uyVan = getMap("uy_van")!;
  const ngaQuy = MONSTER_BY_ID["nga_quy"]!;

  it("widen = 0 giữ NGUYÊN điểm tuần tra cũ (hồi quy): sáu điểm của nga_quy ở Uy Vân Kinh", () => {
    expect(getPatrolPoints(uyVan, ngaQuy)).toEqual([
      { x: 2640, y: 3280 },
      { x: 1488, y: 3280 },
      { x: 1360, y: 3024 },
      { x: 1744, y: 2512 },
      { x: 2384, y: 2384 },
      { x: 2640, y: 2768 },
    ]);
    expect(getPatrolPoints(uyVan, ngaQuy, 0)).toEqual(getPatrolPoints(uyVan, ngaQuy));
  });

  it("mức mở rộng 1, 2: nhiều điểm hơn, tới vùng nguy hiểm sâu hơn (quái không khai vùng sinh rải tới mọi nơi dangerAt >= minDanger), điểm nào cũng đi được và ngoài khu an toàn", () => {
    const maxDanger = (pts: { x: number; y: number }[]) =>
      Math.max(...pts.map((p) => uyVan.dangerAt(p.x, p.y)));
    const p0 = getPatrolPoints(uyVan, ngaQuy, 0);
    const p1 = getPatrolPoints(uyVan, ngaQuy, 1);
    const p2 = getPatrolPoints(uyVan, ngaQuy, 2);
    expect(p1.length).toBeGreaterThan(p0.length);
    expect(p2.length).toBeGreaterThanOrEqual(p1.length);
    expect(maxDanger(p0)).toBeLessThanOrEqual(ngaQuy.minDanger + 0.35 + 1e-9);
    expect(maxDanger(p1)).toBeGreaterThan(maxDanger(p0));
    // mức 1 phải vươn qua dải `minDanger + 0,35` của mức 0 (không chỉ chọn thêm điểm trong cùng dải)
    expect(maxDanger(p1)).toBeGreaterThan(ngaQuy.minDanger + 0.35);
    expect(maxDanger(p2)).toBeGreaterThanOrEqual(maxDanger(p1));
    for (const p of [...p1, ...p2]) {
      expect(uyVan.isBlockedPx(p.x, p.y), `(${p.x}, ${p.y}) bị chặn`).toBe(false);
      expect(uyVan.inSafe(p.x, p.y), `(${p.x}, ${p.y}) trong khu an toàn`).toBe(false);
      expect(uyVan.dangerAt(p.x, p.y)).toBeGreaterThanOrEqual(ngaQuy.minDanger - 1e-9);
    }
  });

  it("sói / hổ ở Lạc Hà: hổ (không phải thỏ / sói) được mở rộng thêm điểm", () => {
    const lacHa = getMap("lac_ha")!;
    const ho = MONSTER_BY_ID["ho"]!;
    expect(getPatrolPoints(lacHa, ho, 1).length).toBeGreaterThan(
      getPatrolPoints(lacHa, ho, 0).length,
    );
  });

  it("thỏ và sói giữ dải hẹp: mở rộng không đổi điểm tuần tra (luật sinh riêng)", () => {
    const lacHa = getMap("lac_ha")!;
    for (const id of ["tho", "lang"]) {
      const def = MONSTER_BY_ID[id]!;
      expect(getPatrolPoints(lacHa, def, 2), id).toEqual(getPatrolPoints(lacHa, def, 0));
    }
  });

  it("mức mở rộng không hợp lệ (âm, lẻ, NaN) được kẹp: không ném lỗi, không nhiều điểm hơn mức hợp lệ gần nhất", () => {
    const n = (w: number) => getPatrolPoints(uyVan, ngaQuy, w).length;
    expect(n(-3)).toBe(n(0));
    expect(n(1.9)).toBe(n(1));
    expect(n(Number.NaN)).toBe(n(0));
  });

  it("stallLevel: dưới mốc 1 là 0, đúng mốc 1 là 1, đúng mốc 2 là 2 (mốc là ngưỡng đóng)", () => {
    const [a, b] = PATROL_WIDEN_AFTER_MS;
    expect(stallLevel(0, [a, b])).toBe(0);
    expect(stallLevel(a - 1, [a, b])).toBe(0);
    expect(stallLevel(a, [a, b])).toBe(1);
    expect(stallLevel(b - 1, [a, b])).toBe(1);
    expect(stallLevel(b, [a, b])).toBe(2);
    expect(stallLevel(1e9, [a, b])).toBe(2);
  });

  it("PATROL_ENGAGE_RADIUS là 600 px (bán kính bot bỏ tuần tra để đánh; cũng là ngưỡng 'đã thấy quái đích')", () => {
    expect(PATROL_ENGAGE_RADIUS).toBe(600);
  });

  it("mốc mặc định tăng dần và dương", () => {
    expect(PATROL_WIDEN_AFTER_MS[0]).toBeGreaterThan(0);
    expect(PATROL_WIDEN_AFTER_MS[1]).toBeGreaterThan(PATROL_WIDEN_AFTER_MS[0]);
  });

  it("máy chủ thật: bot lâu không thấy quái đích thì NÂNG mức tuần tra (botPatrolStats)", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-widen-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-widen-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    let roomId = "";
    const origJoin = client.joinOrCreate.bind(client);
    client.joinOrCreate = async (...args: any[]) => {
      const rm = await (origJoin as any)(...args);
      roomId = rm.roomId;
      return rm;
    };
    botPatrolStats.widened = 0;
    botPatrolStats.level = 0;
    botPatrolStats.before = 0;
    botPatrolStats.after = 0;
    let ended = false;
    const timer = setInterval(() => {
      const room: any = roomId ? matchMaker.getLocalRoomById(roomId) : null;
      if (!room) return;
      const w = room.world;
      // Xoá sạch hổ (loài đích của nhiệm vụ) mỗi nhịp: bot không bao giờ thấy quái đích nên bị "bí"
      const ids: string[] = [];
      w.state.monsters.forEach((m: any, id: string) => {
        if (m.kind === "ho") ids.push(id);
      });
      for (const id of ids) {
        w.state.monsters.delete(id);
        w.mctrl.delete(id);
      }
      if (!ended && botPatrolStats.widened > 0) {
        ended = true;
        room.broadcast("limbo", {}); // kết thúc lượt chạy ngay khi đã thấy bot mở rộng tuần tra
      }
    }, 50);
    let result;
    try {
      result = await walkSingleQuest(client, QUEST_BY_ID.lac_ha_tru_ho, {
        silent: true,
        timeoutSec: 60,
        patrolWidenAfterMs: [200, 600],
      });
    } finally {
      clearInterval(timer);
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(ended, `kết quả: ${JSON.stringify(result)}`).toBe(true);
    expect(botPatrolStats.widened).toBeGreaterThan(0);
    expect(botPatrolStats.level).toBeGreaterThanOrEqual(1);
    // mức nâng phải thật sự đổi bộ điểm tuần tra đang dùng (bắt đột biến chỉ đếm mà không gán lại)
    expect(botPatrolStats.after).toBeGreaterThan(botPatrolStats.before);
    expect(result.error).toContain("bot_died");
  }, 120_000);
  it("máy chủ thật: MỘT con hổ ở rất xa (nằm trong vùng nhìn nhưng ngoài 600 px) KHÔNG đặt lại đồng hồ bí: bot vẫn mở rộng tuần tra", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-widen2-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-widen2-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    let roomId = "";
    let sessionId = "";
    const origJoin = client.joinOrCreate.bind(client);
    client.joinOrCreate = async (...args: any[]) => {
      const rm = await (origJoin as any)(...args);
      roomId = rm.roomId;
      sessionId = rm.sessionId;
      return rm;
    };
    botPatrolStats.widened = 0;
    botPatrolStats.level = 0;
    let farId = "";
    let ended = false;
    const timer = setInterval(() => {
      const room: any = roomId ? matchMaker.getLocalRoomById(roomId) : null;
      if (!room) return;
      const w = room.world;
      const p = w.state.players.get(sessionId);
      if (!p) return;
      // Giữ đúng MỘT con hổ, cách bot ~900 px (trong vùng nhìn, ngoài PATROL_ENGAGE_RADIUS); xoá mọi con hổ khác
      const ids: string[] = [];
      w.state.monsters.forEach((m: any, id: string) => {
        if (m.kind === "ho" && id !== farId) ids.push(id);
      });
      for (const id of ids) {
        w.state.monsters.delete(id);
        w.mctrl.delete(id);
      }
      const far = farId ? w.state.monsters.get(farId) : null;
      if (!far) {
        const dir = p.x > w.map.worldW / 2 ? -1 : 1;
        const before = new Set<string>(); // id mới sinh bởi addMonster
        w.state.monsters.forEach((_m: any, id: string) => before.add(id));
        addMonster(w, "ho", p.x + dir * 900, p.y);
        w.state.monsters.forEach((m: any, id: string) => {
          if (m.kind === "ho" && !before.has(id)) farId = id;
        });
      } else {
        // Bám theo bot ở đúng ~900 px mỗi nhịp (bot tuần tra di chuyển nên đứng yên là sẽ rời vùng nhìn 1100 / 1300 px): luôn THẤY được nhưng ngoài PATROL_ENGAGE_RADIUS
        const dir = p.x > w.map.worldW / 2 ? -1 : 1;
        far.x = p.x + dir * 900;
        far.y = p.y;
      }
      if (!ended && botPatrolStats.widened > 0) {
        ended = true;
        room.broadcast("limbo", {});
      }
    }, 50);
    let result;
    try {
      result = await walkSingleQuest(client, QUEST_BY_ID.lac_ha_tru_ho, {
        silent: true,
        timeoutSec: 60,
        patrolWidenAfterMs: [200, 600],
      });
    } finally {
      clearInterval(timer);
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(ended, `kết quả: ${JSON.stringify(result)}`).toBe(true);
    expect(botPatrolStats.widened).toBeGreaterThan(0);
  }, 120_000);
  it("máy chủ thật: bot ĐANG THẤY quái đích gần (300 px) thì KHÔNG mở rộng tuần tra (ca âm: bắt đột biến bỏ đặt lại đồng hồ bí)", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-widen3-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-widen3-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    let roomId = "";
    let sessionId = "";
    const origJoin = client.joinOrCreate.bind(client);
    client.joinOrCreate = async (...args: any[]) => {
      const rm = await (origJoin as any)(...args);
      roomId = rm.roomId;
      sessionId = rm.sessionId;
      return rm;
    };
    botPatrolStats.widened = 0;
    botPatrolStats.level = 0;
    const OBSERVE_MS = 6500; // dài hơn hai nhịp 2 s của dòng [HUNT]
    let farId = "";
    let startedAt = 0;
    let ended = false;
    const timer = setInterval(() => {
      const room: any = roomId ? matchMaker.getLocalRoomById(roomId) : null;
      if (!room) return;
      const w = room.world;
      const p = w.state.players.get(sessionId);
      if (!p) return;
      p.hp = p.maxHp; // bot không được chết / rút trong lúc quan sát
      // Xoá mọi con hổ khác, giữ MỘT con bám theo bot ở 300 px (trong 600 px: bot thấy và đánh nó), hồi đầy máu để nó không chết
      const ids: string[] = [];
      w.state.monsters.forEach((m: any, id: string) => {
        if (m.kind === "ho" && id !== farId) ids.push(id);
      });
      for (const id of ids) {
        w.state.monsters.delete(id);
        w.mctrl.delete(id);
      }
      const near = farId ? w.state.monsters.get(farId) : null;
      if (!near) {
        const before = new Set<string>();
        w.state.monsters.forEach((_m: any, id: string) => before.add(id));
        addMonster(w, "ho", p.x + 300, p.y);
        w.state.monsters.forEach((m: any, id: string) => {
          if (m.kind === "ho" && !before.has(id)) farId = id;
        });
        startedAt = Date.now();
      } else {
        near.hp = near.maxHp;
        near.x = p.x + 300;
        near.y = p.y;
      }
      if (!ended && startedAt > 0 && Date.now() - startedAt >= OBSERVE_MS) {
        ended = true;
        room.broadcast("limbo", {});
      }
    }, 50);
    let result;
    try {
      result = await walkSingleQuest(client, QUEST_BY_ID.lac_ha_tru_ho, {
        silent: true,
        timeoutSec: 60,
        patrolWidenAfterMs: [200, 600],
      });
    } finally {
      clearInterval(timer);
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(ended, `kết quả: ${JSON.stringify(result)}`).toBe(true);
    expect(botPatrolStats.widened).toBe(0);
  }, 120_000);
});

describe("quest-walk: botClusterStats — dòng nối hướng cụm vùng chết có RĂNG (máy chủ thật, #2630 vá điều 2 review A)", () => {
  it("máy chủ thật: con hổ ở vùng chết (1050px, ngoài 1000px chọn mục tiêu, TRONG VIEW_ENTER=1100 nên bot thấy) CÓ đường → bot CHỦ ĐỘNG lái về (botClusterStats.steered > 0); bỏ khối cluster thì steered vẫn 0 → ca này đỏ (đảm bảo dòng nối KHÔNG chỉ đếm hàm thuần)", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-cluster-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-cluster-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    let roomId = "";
    let sessionId = "";
    const origJoin = client.joinOrCreate.bind(client);
    client.joinOrCreate = async (...args: any[]) => {
      const rm = await (origJoin as any)(...args);
      roomId = rm.roomId;
      sessionId = rm.sessionId;
      return rm;
    };
    botClusterStats.steered = 0;
    let clusterId = "";
    let ended = false;
    const timer = setInterval(() => {
      const room: any = roomId ? matchMaker.getLocalRoomById(roomId) : null;
      if (!room) return;
      const w = room.world;
      const p = w.state.players.get(sessionId);
      if (!p) return;
      // Giữ MỘT con hổ bám theo bot ở 1050px: NGOÀI HUNT_SELECT_RADIUS=1000 → targetId null → bot vào khối cluster;
      // TRONG VIEW_ENTER=1100 → quái được THÊM vào view nên bot thấy (interest.ts: >1100 thì KHÔNG bao giờ được thêm,
      // nên phải <1100; <1300 VIEW_EXIT để không bị bỏ). Về phía giữa bản đồ để có nhiều chỗ trống cho đường đi.
      const dir = p.x > w.map.worldW / 2 ? -1 : 1;
      const ids: string[] = [];
      w.state.monsters.forEach((m: any, id: string) => {
        if (m.kind === "ho" && id !== clusterId) ids.push(id);
      });
      for (const id of ids) {
        w.state.monsters.delete(id);
        w.mctrl.delete(id);
      }
      const mon = clusterId ? w.state.monsters.get(clusterId) : null;
      if (!mon) {
        const before = new Set<string>();
        w.state.monsters.forEach((_m: any, id: string) => before.add(id));
        addMonster(w, "ho", p.x + dir * 1050, p.y);
        w.state.monsters.forEach((m: any, id: string) => {
          if (m.kind === "ho" && !before.has(id)) clusterId = id;
        });
      } else {
        mon.x = p.x + dir * 1050; // bám theo bot → khoảng cách luôn ~1050px, bot KHÔNG khép vào (<1000) nên targetId luôn null
        mon.y = p.y;
        mon.hp = mon.maxHp; // đừng để bot hạ trong lúc quan sát
      }
      if (!ended && botClusterStats.steered > 0) {
        ended = true;
        room.broadcast("limbo", {}); // kết thúc ngay khi đã thấy bot lái về cụm (dòng nối fired)
      }
    }, 50);
    let result;
    try {
      result = await walkSingleQuest(client, QUEST_BY_ID.lac_ha_tru_ho, {
        silent: true,
        timeoutSec: 60,
      });
    } finally {
      clearInterval(timer);
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(ended, `kết quả: ${JSON.stringify(result)}`).toBe(true);
    expect(botClusterStats.steered).toBeGreaterThan(0);
  }, 120_000);
});

// ---------- Việc phụ theo bản đồ (#2041) ----------

/** Tập id của chuỗi chính (đi từ MAIN_QUEST_START theo `next`), giống logic `--chain` / `listSideQuestsForMap`. */
function mainChainIdSet(quests = QUESTS): Set<string> {
  const set = new Set<string>();
  let cur: string | undefined = MAIN_QUEST_START;
  const byId = Object.fromEntries(quests.map((q) => [q.id, q]));
  while (cur && !set.has(cur)) {
    set.add(cur);
    cur = byId[cur]?.next;
  }
  return set;
}

/** Khoá cảnh giới số cho việc dễ so sánh thứ tự (realm*10 + tier). */
function realmKey(q: QuestDef): number {
  return (q.minRealm?.realm ?? 0) * 10 + (q.minRealm?.tier ?? 0);
}

/** Dựng QuestDef tối giản cho test tổng hợp; `map` gắn vào `__map` để `giverMapId` đọc (NPC_BY_ID giả). */
function mkSideQuest(
  id: string,
  opts: { map: string; realm?: number; tier?: number; next?: string },
): QuestDef {
  const q: Record<string, unknown> = {
    id,
    title: id,
    giver: `npc_${id}`,
    desc: "",
    steps: [{ kind: "kill", monster: "tho", count: 1 }],
    rewards: { exp: 1 },
    talk: { offer: [], progress: [], complete: [] },
    __map: opts.map,
  };
  if (opts.realm !== undefined) q.minRealm = { realm: opts.realm, tier: opts.tier ?? 0 };
  if (opts.next) q.next = opts.next;
  return q as unknown as QuestDef;
}

describe("quest-walk: listSideQuestsForMap (việc phụ theo bản đồ, #2041)", () => {
  it("dữ liệu thật: mọi việc phụ trả về đều có giver ở bản đồ đích (hiệu lực) và KHÔNG thuộc chuỗi chính (nhiều bản đồ)", () => {
    const chain = mainChainIdSet();
    for (const mapId of ["lac_ha", "hac_phong", "am_suong", "lang_hoang", "uy_van"]) {
      const out = listSideQuestsForMap(mapId);
      for (const q of out) {
        // Dùng questGiverMapId (có ?? DEFAULT_MAP_ID): NPC ở bản đồ mặc định KHÔNG khai mapId nên phải quy về DEFAULT_MAP_ID.
        expect(questGiverMapId(q), `${mapId}: ${q.id}`).toBe(mapId);
        expect(chain.has(q.id), `${mapId}: ${q.id} lọt chuỗi chính`).toBe(false);
      }
    }
  });

  it("dữ liệu thật: --phu=lac_ha KHÔNG bỏ sót — bản đồ mặc định trả việc phụ (NPC không khai mapId, trước đây ra 0)", () => {
    const lacHa = listSideQuestsForMap("lac_ha");
    expect(lacHa.length, "lac_ha phải có việc phụ (NPC mặc định không khai mapId)").toBeGreaterThan(
      0,
    );
    expect(
      lacHa.some((q) => q.id === "lac_ha_tru_ho"),
      "phải chứa lac_ha_tru_ho",
    ).toBe(true);
  });

  it("dữ liệu thật: mọi bản đồ — chuỗi chính ∪ việc phụ = đúng tập nhiệm vụ có giver, mỗi nhiệm vụ MỘT lần (KHÔNG bỏ sót/trùng)", () => {
    // Bất biến phủ: với mọi bản đồ có NPC giao việc (QUEST_MAP_IDS = MAP_ORDER + nhánh phụ), hợp của việc phụ phải khít với mọi nhiệm vụ KHÔNG thuộc chuỗi chính.
    // Đây là ca bắt được loại lỗi "bản đồ mặc định không khai mapId" cho MỌI bản đồ sau này (không chỉ lac_ha hôm nay).
    const main = mainChainIdSet();
    const sideUnion = new Set<string>();
    let sideTotal = 0;
    for (const mId of QUEST_MAP_IDS) {
      const side = listSideQuestsForMap(mId);
      sideTotal += side.length;
      for (const q of side) sideUnion.add(q.id);
    }
    // Không trùng giữa các bản đồ: tổng độ dài = kích thước hợp.
    expect(sideTotal, "việc phụ phải KHÔNG trùng giữa các bản đồ").toBe(sideUnion.size);
    // Không bỏ sót / không trùng lặp chính-phụ: mỗi nhiệm vụ thuộc CHÍNH HOẶC PHỤ đúng một lần (XOR).
    for (const q of QUESTS) {
      expect(
        main.has(q.id) !== sideUnion.has(q.id),
        `${q.id}: phải thuộc CHÍNH hoặc PHỤ đúng một lần (không thiếu, không trùng)`,
      ).toBe(true);
    }
  });

  it("dữ liệu thật: việc phụ Hắc Phong gồm đủ 3 việc phụ đã biết, KHÔNG lọt việc chính, xếp cảnh giới tăng dần", () => {
    const out = listSideQuestsForMap("hac_phong");
    const ids = out.map((q) => q.id);
    for (const id of ["hac_phong_nanh_soi", "hac_phong_da_ho_ao", "hac_phong_don_duong"]) {
      expect(ids, `thiếu việc phụ ${id}`).toContain(id);
    }
    for (let i = 1; i < ids.length; i++) {
      expect(
        realmKey(out[i - 1]!) <= realmKey(out[i]!),
        `hac_phong chưa xếp tăng dần tại ${ids[i]}`,
      ).toBe(true);
    }
  });

  it("dữ liệu thật: gọi hai lần cho cùng một thứ tự (xác định)", () => {
    const a = listSideQuestsForMap("am_suong").map((q) => q.id);
    const b = listSideQuestsForMap("am_suong").map((q) => q.id);
    expect(b).toEqual(a);
  });

  it("tổng hợp: việc có giver ở bản đồ khác KHÔNG lọt", () => {
    const quests = [
      mkSideQuest("p1", { map: "m" }),
      mkSideQuest("p2", { map: "other" }),
      mkSideQuest("p3", { map: "m" }),
    ];
    const out = listSideQuestsForMap("m", {
      quests,
      start: "start",
      questById: {},
      giverMapId: (q) => (q as unknown as { __map: string }).__map,
    });
    expect(out.map((q) => q.id)).toEqual(["p1", "p3"]);
  });

  it("tổng hợp: việc thuộc chuỗi chính (từ start theo next) KHÔNG lọt dù giver ở bản đồ", () => {
    // start -> mid -> end là chuỗi chính; p_side là việc phụ cùng bản đồ.
    const quests = [
      mkSideQuest("start", { map: "m", next: "mid" }),
      mkSideQuest("mid", { map: "m", next: "end" }),
      mkSideQuest("end", { map: "m" }),
      mkSideQuest("p_side", { map: "m" }),
    ];
    const questById = Object.fromEntries(quests.map((q) => [q.id, q]));
    const out = listSideQuestsForMap("m", {
      quests,
      start: "start",
      questById,
      giverMapId: (q) => (q as unknown as { __map: string }).__map,
    });
    expect(out.map((q) => q.id)).toEqual(["p_side"]);
  });

  it("tổng hợp: tôn trọng QUEST_PREV — nhiệm vụ phụ thuộc đứng SAU nhiệm vụ trước dù cảnh giới thấp hơn", () => {
    // B phụ thuộc A (A là prev của B); B có cảnh giới THẤP hơn A nên nếu chỉ xếp cảnh giới sẽ đứng trước — sai.
    const quests = [
      mkSideQuest("A", { map: "m", realm: 5, tier: 0 }),
      mkSideQuest("B", { map: "m", realm: 1, tier: 0 }),
    ];
    const out = listSideQuestsForMap("m", {
      quests,
      start: "start",
      questById: {},
      giverMapId: (q) => (q as unknown as { __map: string }).__map,
      prevOf: (id) => (id === "B" ? "A" : undefined),
    });
    expect(out.map((q) => q.id)).toEqual(["A", "B"]);
  });

  it("tổng hợp: việc dễ trước việc khó khi KHÔNG có phụ thuộc (xếp cảnh giới + bậc + id)", () => {
    const quests = [
      mkSideQuest("z_kho", { map: "m", realm: 2, tier: 0 }),
      mkSideQuest("a_doi", { map: "m", realm: 1, tier: 0 }),
      mkSideQuest("b_doi", { map: "m", realm: 1, tier: 0 }),
    ];
    const out = listSideQuestsForMap("m", {
      quests,
      start: "start",
      questById: {},
      giverMapId: (q) => (q as unknown as { __map: string }).__map,
    });
    expect(out.map((q) => q.id)).toEqual(["a_doi", "b_doi", "z_kho"]);
  });
});

describe("quest-walk: questsForWalk — chọn nhiệm vụ theo cờ --quest/--map/--chain/--phu (#2041)", () => {
  it("không cờ: trả toàn bộ QUESTS (mặc định)", () => {
    expect(questsForWalk({})).toBe(QUESTS);
    expect(questsForWalk({}).length).toBe(QUESTS.length);
  });

  it("--quest <id>: trả đúng một nhiệm vụ; id lạ ném lỗi", () => {
    expect(questsForWalk({ questId: "nhap_the" }).map((q) => q.id)).toEqual(["nhap_the"]);
    expect(() => questsForWalk({ questId: "khong_co" })).toThrow(/Không tìm thấy nhiệm vụ/);
  });

  it("--chain: đúng chuỗi chính, bắt đầu từ MAIN_QUEST_START, không trùng, đủ hết", () => {
    const chain = questsForWalk({ chain: true });
    const main = mainChainIdSet();
    expect(chain[0]?.id).toBe(MAIN_QUEST_START);
    expect(chain.length).toBe(main.size);
    expect(new Set(chain.map((q) => q.id))).toEqual(main);
  });

  it("--map <id>: chỉ nhiệm vụ có giver ở bản đồ đó (thật: hac_phong, phân biệt với lac_ha)", () => {
    const onHacPhong = questsForWalk({ mapId: "hac_phong" });
    expect(onHacPhong.length).toBeGreaterThan(0);
    // mọi quest trong kết quả: giver có mapId rõ là hac_phong
    for (const q of onHacPhong) {
      expect(NPC_BY_ID[q.giver]?.mapId).toBe("hac_phong");
    }
    // loại trừ nhiệm vụ ở bản đồ khác: `nhap_the` nhận ở lac_ha (giver truong_tran mặc định lac_ha)
    expect(onHacPhong.some((q) => q.id === "nhap_the")).toBe(false);
  });

  it("--phu <mapId>: đúng tập việc phụ có giver ở bản đồ đó (thật: uy_van có 2)", () => {
    const phu = questsForWalk({ phu: "uy_van" });
    expect(phu.map((q) => q.id).sort()).toEqual(["uv_chuong_thu_hon", "uv_dan_huyet_te"]);
    // việc phụ KHÔNG thuộc chuỗi chính
    const main = mainChainIdSet();
    for (const q of phu) expect(main.has(q.id)).toBe(false);
    // khớp với listSideQuestsForMap (nguồn dữ liệu chung)
    expect(phu.map((q) => q.id).sort()).toEqual(
      listSideQuestsForMap("uy_van")
        .map((q) => q.id)
        .sort(),
    );
  });

  it("--phu all: hợp của việc phụ mọi bản đồ, KHÔNG lặp, KHÔNG có nhiệm vụ chính", () => {
    const phu = questsForWalk({ phu: "all" });
    const expected = new Set<string>();
    for (const mId of QUEST_MAP_IDS) for (const q of listSideQuestsForMap(mId)) expected.add(q.id);
    const got = phu.map((q) => q.id);
    expect(new Set(got).size).toBe(got.length); // không trùng
    expect(new Set(got)).toEqual(expected);
    const main = mainChainIdSet();
    for (const id of got) expect(main.has(id)).toBe(false); // không có việc chính
  });

  it("dữ liệu thật: --phu all dài bằng tổng việc phụ (tính từ dữ liệu, KHÔNG viết cứng — bắt được bỏ sót bản đồ mặc định)", () => {
    const phu = questsForWalk({ phu: "all" });
    const got = phu.map((q) => q.id);
    expect(new Set(got).size, "--phu all KHÔNG trùng").toBe(got.length);
    // ĐỘC LẬP với listSideQuestsForMap: việc phụ = MỌI nhiệm vụ KHÔNG thuộc chuỗi chính.
    // Dưới lỗi (thiếu ?? DEFAULT_MAP_ID) phu all = 36, tập độc lập = 43 -> ĐỎ.
    const main = mainChainIdSet();
    const sideIds = new Set(QUESTS.filter((q) => !main.has(q.id)).map((q) => q.id));
    expect(new Set(got), "--phu all phải khít mọi nhiệm vụ không thuộc chuỗi chính").toEqual(
      sideIds,
    );
    expect(got.length).toBe(sideIds.size);
  });
});

describe("quest-walk: bot đi VIỆC PHỤ trên máy chủ thật (#2041, mục 83)", () => {
  it("bot Trúc Cơ hoàn thành việc phụ 'Hắc Hổ gây họa' (hac_phong) bằng máy chủ thật", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-phu-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    // `listenWithRetry` (không `freePort` rồi `listen` rời: hai tệp song song giành cùng cổng -> EADDRINUSE, #376)
    const port = await listenWithRetry({
      listen: (p) => {
        assertNotProd(p, "quest-walk-phu-test");
        return server.listen(p);
      },
    });
    const client = new Client(`ws://127.0.0.1:${port}`);
    // Việc phụ thật `hp_ho_sach` (giver ở hac_phong, yêu cầu Trúc Cơ): hạ 6 Hắc Hổ rồi trả.
    // Nhanh nhất trong các việc phụ (ít sát thương nhất); phần lớn thời gian là dịch chuyển lac_ha → hac_phong + trả NPC.
    let result;
    try {
      result = await walkSingleQuest(client, QUEST_BY_ID.hp_ho_sach, {
        silent: true,
        timeoutSec: 120,
      });
    } finally {
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(result.error).toBeUndefined();
    expect(result.success).toBe(true);
    expect(result.mapId).toBe("hac_phong");
    // Hạn 300 s (trước 180 s): vòng áp sát cổng nay có hạn theo tiến độ tới trần `APPROACH_CAP_MS` 240 s (#2031); hạn của vitest phải ĐỨNG TRÊN trần đó + phần săn / trả,
    // nếu không bot chậm nhưng vẫn tiến bị vitest cắt ngang bằng thông báo hết giờ mù. Ca xanh vẫn xong trong ~75-100 s. Hạn này tính cho CẢ ca (áp sát + săn + trả): hai lần áp sát cùng chạm trần vẫn có thể bị vitest cắt, ca xấu nhất đó chấp nhận.
  }, 300_000);
});

describe("quest-walk: chẩn đoán áp sát cổng (#2778)", () => {
  const s = (x: number, y: number, lastSeq: number) => ({
    x,
    y,
    lastSeq,
    hp: 100,
    foes: 0,
    nearest: null,
  });

  it("dao động tại chỗ: đi nhiều px nhưng khung nhỏ; không mẫu thì nói rõ", () => {
    const out = approachLoopSummary([s(0, 0, 1), s(10, 0, 2), s(0, 0, 3), s(10, 0, 4)]);
    expect(out).toContain("(0,0)->(10,0) đi 30 px trong khung 10x0, 4 mẫu, seq 1->4");
    expect(approachLoopSummary([])).toBe("không có mẫu");
  });

  it("đường săn chia ba đoạn theo thời gian; rỗng thì nói rõ", () => {
    const out = huntTrailSummary([0, 1, 2, 3, 4, 5, 6].map((i) => s(i * 10, 0, i)));
    expect(out).toContain("đoạn 1: (0,0)->(20,0) đi 20 px");
    expect(out).toContain("; đoạn 2: (30,0)->(50,0)");
    expect(out).toContain("; đoạn 3: (60,0)->(60,0)");
    expect(out).not.toContain("đoạn 4");
    expect(huntTrailSummary([])).toBe("không có mẫu");
  });

  it("bot kẹt: approachPortal ghi đường đi từng lượt (giữ lượt đầu + ba lượt cuối) vào thông báo lỗi", async () => {
    const me = { x: 100, y: 100, hp: 50, maxHp: 50, lastSeq: 7 };
    const room = {
      sessionId: "a",
      state: {
        players: new Map([["a", me]]),
        monsters: new Map([["m", { x: 150, y: 100, hp: 10, kind: "ho" }]]),
      },
      send: () => {},
    } as unknown as Parameters<typeof approachPortal>[0];
    const r = await approachPortal(room, { x: 1536, y: 112 }, DEFAULT_MAP_ID, () => {}, {
      moveWaitMs: 60,
      stallMs: 900,
    });
    expect(r.arrived).toBe(false);
    expect(r.loops).toBeGreaterThan(4);
    expect(r.trace).toMatch(/^lượt 1: \(100,100\)->\(100,100\) đi 0 px/);
    expect(r.trace).toContain("; ...; ");
    expect(r.trace).toContain(`lượt ${r.loops} (đi thẳng): `);
    // mẫu lấy trong TỪNG khung của moveTo, không chỉ một mẫu sau khi xong
    expect(r.trace).not.toContain(" 1 mẫu");
    expect(r.trace).toContain("seq 7->7, khí huyết 50, quái gần 1, gần nhất ho 50 px");
    expect(approachFailMessage("lac_ha_bac", r, "T")).toContain(`[đường đi: ${r.trace}] Toast: T`);
  });
});

describe("quest-walk: hết tiến thì thôi né quái (#2778)", () => {
  const portal = { x: 1536, y: 112 };
  /** Phòng giả chạy va chạm thật của Lạc Hà; mỗi input đi `step` px. `chaser`: một con quái luôn đứng chắn giữa bot và cổng (ca tất định của dao động do phạt né quái). */
  const fakeRoom = (step: number, chaser: boolean) => {
    const map = getMap(DEFAULT_MAP_ID)!;
    const me = { x: 1504, y: 600, hp: 100, maxHp: 100, lastSeq: 0 };
    const monster = { x: me.x, y: me.y - 200, hp: 10, kind: "ho", aggro: 400 };
    return {
      sessionId: "a",
      state: {
        players: new Map([["a", me]]),
        monsters: new Map(chaser ? [["m", monster]] : []),
      },
      send: (type: string, m: { seq: number; dx: number; dy: number }) => {
        if (type !== "input") return;
        Object.assign(
          me,
          map.moveWithCollision(me.x, me.y, m.dx * step, m.dy * step, PLAYER_RADIUS),
        );
        me.lastSeq = m.seq;
        monster.x = me.x;
        monster.y = me.y - 200;
      },
    } as unknown as Parameters<typeof approachPortal>[0];
  };

  it("quái chắn đường đi theo bot: lượt né quái không tiến, lượt sau đi thẳng và tới cổng", async () => {
    const r = await approachPortal(fakeRoom(8, true), portal, DEFAULT_MAP_ID, () => {}, {
      moveWaitMs: 2500,
      stallMs: 8000,
    });
    expect(r.trace).toContain("lượt 2 (đi thẳng): ");
    expect(r.arrived).toBe(true);
  }, 20_000);

  it("tuần tra săn: quái chắn đường thì lượt hết giờ tắt né quái, lượt sau tới điểm tuần tra (#2778)", async () => {
    const room = fakeRoom(8, true);
    const nav = { avoid: true };
    const me = () => room.state.players.get("a")!;
    const left = () => Math.hypot(me().x - portal.x, me().y - portal.y);
    await patrolLeg(room, portal, DEFAULT_MAP_ID, nav, { waitMs: 2500 });
    expect(nav.avoid).toBe(false);
    expect(left()).toBeGreaterThan(200);
    await patrolLeg(room, portal, DEFAULT_MAP_ID, nav, { waitMs: 8000 });
    expect(left()).toBeLessThanOrEqual(48);
  }, 20_000);

  it("tuần tra săn: lượt có tiến, hoặc bị ngắt giữa chừng, thì vẫn né quái (ca âm)", async () => {
    const nav = { avoid: true };
    await patrolLeg(fakeRoom(8, false), portal, DEFAULT_MAP_ID, nav, { waitMs: 2500 });
    expect(nav.avoid).toBe(true);
    await patrolLeg(fakeRoom(8, true), portal, DEFAULT_MAP_ID, nav, { abortIf: () => true });
    expect(nav.avoid).toBe(true);
  }, 20_000);

  it("lượt chưa tới nhưng CÓ tiến thì vẫn né quái (ca âm)", async () => {
    const r = await approachPortal(fakeRoom(8, false), portal, DEFAULT_MAP_ID, () => {}, {
      moveWaitMs: 2500,
      stallMs: 8000,
    });
    expect(r.arrived).toBe(true);
    expect(r.loops).toBeGreaterThan(1);
    expect(r.trace).not.toContain("đi thẳng");
  }, 20_000);
});
